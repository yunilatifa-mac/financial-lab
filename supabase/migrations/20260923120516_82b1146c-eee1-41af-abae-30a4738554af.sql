DROP POLICY "Users read own profile or admins read all" ON public.profiles;
DROP POLICY "Users update own profile or admins update all" ON public.profiles;
DROP POLICY "Students read own activity or admins read all" ON public.student_activity_logs;
DROP POLICY "Students read own snapshots or admins read all" ON public.financial_snapshots;
DROP POLICY "Students read own requests or admins read all" ON public.withdrawal_requests;
DROP POLICY "Admins review withdrawal requests" ON public.withdrawal_requests;

CREATE POLICY "Users read own profile or admins read all"
ON public.profiles FOR SELECT TO authenticated
USING (
  auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM public.user_roles r WHERE r.user_id = auth.uid() AND r.role = 'admin'
  )
);
CREATE POLICY "Users update own profile or admins update all"
ON public.profiles FOR UPDATE TO authenticated
USING (
  auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM public.user_roles r WHERE r.user_id = auth.uid() AND r.role = 'admin'
  )
)
WITH CHECK (
  auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM public.user_roles r WHERE r.user_id = auth.uid() AND r.role = 'admin'
  )
);
CREATE POLICY "Students read own activity or admins read all"
ON public.student_activity_logs FOR SELECT TO authenticated
USING (
  auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM public.user_roles r WHERE r.user_id = auth.uid() AND r.role = 'admin'
  )
);
CREATE POLICY "Students read own snapshots or admins read all"
ON public.financial_snapshots FOR SELECT TO authenticated
USING (
  auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM public.user_roles r WHERE r.user_id = auth.uid() AND r.role = 'admin'
  )
);
CREATE POLICY "Students read own requests or admins read all"
ON public.withdrawal_requests FOR SELECT TO authenticated
USING (
  auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM public.user_roles r WHERE r.user_id = auth.uid() AND r.role = 'admin'
  )
);
CREATE POLICY "Admins review withdrawal requests"
ON public.withdrawal_requests FOR UPDATE TO authenticated
USING (
  EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = auth.uid() AND r.role = 'admin')
)
WITH CHECK (
  EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = auth.uid() AND r.role = 'admin')
);

REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon, authenticated, service_role;
DROP FUNCTION public.has_role(uuid, public.app_role);