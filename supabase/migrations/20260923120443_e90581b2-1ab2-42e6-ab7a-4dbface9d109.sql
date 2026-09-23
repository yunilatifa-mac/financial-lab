CREATE TYPE public.app_role AS ENUM ('admin', 'student');

CREATE TABLE public.profiles (
  user_id uuid PRIMARY KEY,
  username text NOT NULL UNIQUE,
  display_name text NOT NULL,
  class_name text NOT NULL DEFAULT 'VI',
  allowance_amount integer NOT NULL DEFAULT 0,
  allowance_period text NOT NULL DEFAULT 'harian',
  dream_target text,
  savings_balance integer NOT NULL DEFAULT 0,
  last_active_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT profiles_username_format CHECK (username ~ '^[a-z0-9._-]{3,30}$'),
  CONSTRAINT profiles_allowance_nonnegative CHECK (allowance_amount >= 0),
  CONSTRAINT profiles_balance_nonnegative CHECK (savings_balance >= 0),
  CONSTRAINT profiles_period_valid CHECK (allowance_period IN ('harian', 'mingguan'))
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO service_role;

CREATE POLICY "Users read own profile or admins read all"
ON public.profiles FOR SELECT TO authenticated
USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Users create own profile"
ON public.profiles FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own profile or admins update all"
ON public.profiles FOR UPDATE TO authenticated
USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'))
WITH CHECK (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Users read own roles"
ON public.user_roles FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE TABLE public.student_activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  activity_type text NOT NULL,
  activity_label text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.student_activity_logs TO authenticated;
GRANT ALL ON public.student_activity_logs TO service_role;
ALTER TABLE public.student_activity_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students create own activity"
ON public.student_activity_logs FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Students read own activity or admins read all"
ON public.student_activity_logs FOR SELECT TO authenticated
USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE INDEX student_activity_logs_user_created_idx ON public.student_activity_logs(user_id, created_at DESC);
CREATE INDEX student_activity_logs_type_idx ON public.student_activity_logs(activity_type, created_at DESC);

CREATE TABLE public.financial_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  balance integer NOT NULL DEFAULT 0,
  period text NOT NULL DEFAULT 'harian',
  recorded_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT financial_snapshots_balance_nonnegative CHECK (balance >= 0),
  CONSTRAINT financial_snapshots_period_valid CHECK (period IN ('harian', 'mingguan'))
);
GRANT SELECT, INSERT ON public.financial_snapshots TO authenticated;
GRANT ALL ON public.financial_snapshots TO service_role;
ALTER TABLE public.financial_snapshots ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students create own financial snapshots"
ON public.financial_snapshots FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Students read own snapshots or admins read all"
ON public.financial_snapshots FOR SELECT TO authenticated
USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE INDEX financial_snapshots_recorded_idx ON public.financial_snapshots(recorded_at DESC);
CREATE INDEX financial_snapshots_user_recorded_idx ON public.financial_snapshots(user_id, recorded_at DESC);

CREATE TABLE public.withdrawal_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  amount integer NOT NULL,
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT withdrawal_amount_positive CHECK (amount > 0),
  CONSTRAINT withdrawal_status_valid CHECK (status IN ('pending', 'approved', 'rejected'))
);
GRANT SELECT, INSERT, UPDATE ON public.withdrawal_requests TO authenticated;
GRANT ALL ON public.withdrawal_requests TO service_role;
ALTER TABLE public.withdrawal_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students create own withdrawal requests"
ON public.withdrawal_requests FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id AND status = 'pending');
CREATE POLICY "Students read own requests or admins read all"
ON public.withdrawal_requests FOR SELECT TO authenticated
USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins review withdrawal requests"
ON public.withdrawal_requests FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE INDEX withdrawal_requests_status_idx ON public.withdrawal_requests(status, created_at DESC);

CREATE OR REPLACE FUNCTION public.set_account_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
CREATE TRIGGER set_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_account_updated_at();
CREATE TRIGGER set_withdrawal_requests_updated_at BEFORE UPDATE ON public.withdrawal_requests FOR EACH ROW EXECUTE FUNCTION public.set_account_updated_at();