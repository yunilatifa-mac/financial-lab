CREATE OR REPLACE FUNCTION public.record_savings_transaction(p_amount integer, p_kind text, p_period text, p_dream_target text DEFAULT NULL)
RETURNS TABLE(id uuid, amount integer, balance integer, created_at timestamptz)
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public
AS $$
DECLARE
  v_user uuid := auth.uid();
  v_balance integer;
  v_id uuid;
  v_created timestamptz;
BEGIN
  IF v_user IS NULL THEN RAISE EXCEPTION 'LOGIN_REQUIRED'; END IF;
  IF p_amount IS NULL OR p_amount <= 0 OR p_kind IS NULL OR p_kind NOT IN ('deposit', 'withdrawal') THEN
    RAISE EXCEPTION 'INVALID_TRANSACTION';
  END IF;
  IF p_period IS NULL OR p_period NOT IN ('harian', 'mingguan') THEN RAISE EXCEPTION 'INVALID_PERIOD'; END IF;
  SELECT profiles.savings_balance INTO v_balance FROM public.profiles WHERE user_id = v_user FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'PROFILE_NOT_FOUND'; END IF;
  IF p_kind = 'withdrawal' AND p_amount > v_balance THEN RAISE EXCEPTION 'INSUFFICIENT_BALANCE'; END IF;
  v_balance := v_balance + CASE WHEN p_kind = 'deposit' THEN p_amount ELSE -p_amount END;
  UPDATE public.profiles SET savings_balance = v_balance, last_active_at = now() WHERE user_id = v_user;
  INSERT INTO public.financial_snapshots(user_id, balance, period) VALUES (v_user, v_balance, p_period);
  INSERT INTO public.student_activity_logs(user_id, activity_type, activity_label, metadata)
  VALUES (v_user, CASE WHEN p_kind = 'deposit' THEN 'savings_deposit' ELSE 'savings_withdrawal' END,
    CASE WHEN p_kind = 'deposit' THEN 'Menabung ' ELSE 'Mengambil ' END || p_amount::text || ' rupiah',
    jsonb_build_object('amount', p_amount, 'balance', v_balance))
  RETURNING student_activity_logs.id, student_activity_logs.created_at INTO v_id, v_created;
  RETURN QUERY SELECT v_id, p_amount, v_balance, v_created;
END;
$$;
REVOKE ALL ON FUNCTION public.record_savings_transaction(integer, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.record_savings_transaction(integer, text, text, text) TO authenticated;
COMMENT ON FUNCTION public.record_savings_transaction(integer, text, text, text) IS 'Atomically accumulates the authenticated student balance and its audit/snapshot; row lock prevents stale device balances overwriting prior savings.';