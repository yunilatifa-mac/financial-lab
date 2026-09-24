CREATE TABLE public.quiz_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  level integer NOT NULL,
  attempt_number integer NOT NULL,
  answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  literacy_score integer NOT NULL DEFAULT 0,
  numeracy_score integer NOT NULL DEFAULT 0,
  integration_score integer NOT NULL DEFAULT 0,
  total_score integer NOT NULL DEFAULT 0,
  passed boolean NOT NULL DEFAULT false,
  practice_areas text[] NOT NULL DEFAULT '{}'::text[],
  points integer NOT NULL DEFAULT 0,
  completed_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT quiz_attempts_level_valid CHECK (level BETWEEN 1 AND 3),
  CONSTRAINT quiz_attempts_number_positive CHECK (attempt_number > 0),
  CONSTRAINT quiz_attempts_literacy_score_valid CHECK (literacy_score BETWEEN 0 AND 100),
  CONSTRAINT quiz_attempts_numeracy_score_valid CHECK (numeracy_score BETWEEN 0 AND 100),
  CONSTRAINT quiz_attempts_integration_score_valid CHECK (integration_score BETWEEN 0 AND 100),
  CONSTRAINT quiz_attempts_total_score_valid CHECK (total_score BETWEEN 0 AND 100),
  CONSTRAINT quiz_attempts_points_valid CHECK (points BETWEEN 0 AND 1000),
  UNIQUE (user_id, level, attempt_number)
);
GRANT SELECT ON public.quiz_attempts TO authenticated;
GRANT ALL ON public.quiz_attempts TO service_role;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students read own quiz attempts or admins read all"
ON public.quiz_attempts FOR SELECT TO authenticated
USING (
  auth.uid() = user_id
  OR EXISTS (
    SELECT 1 FROM public.user_roles r
    WHERE r.user_id = auth.uid() AND r.role = 'admin'::public.app_role
  )
);
CREATE INDEX quiz_attempts_user_level_idx ON public.quiz_attempts(user_id, level, completed_at DESC);
CREATE INDEX quiz_attempts_completed_idx ON public.quiz_attempts(completed_at DESC);
CREATE TRIGGER set_quiz_attempts_updated_at
BEFORE UPDATE ON public.quiz_attempts
FOR EACH ROW EXECUTE FUNCTION public.set_account_updated_at();