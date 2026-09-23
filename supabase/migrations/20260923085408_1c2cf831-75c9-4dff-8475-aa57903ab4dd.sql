CREATE TABLE public.live_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE CHECK (code ~ '^[A-Z0-9]{6}$'),
  teacher_token_hash text NOT NULL,
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 100),
  mission_slug text NOT NULL CHECK (char_length(mission_slug) BETWEEN 1 AND 80),
  current_step integer NOT NULL DEFAULT 0 CHECK (current_step BETWEEN 0 AND 7),
  sequence_locked boolean NOT NULL DEFAULT true,
  duration_minutes integer NOT NULL DEFAULT 70 CHECK (duration_minutes BETWEEN 10 AND 180),
  status text NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting','active','paused','finished')),
  teacher_journal text NOT NULL DEFAULT '' CHECK (char_length(teacher_journal) <= 4000),
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.live_sessions TO service_role;
ALTER TABLE public.live_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role manages live sessions" ON public.live_sessions FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE TABLE public.live_participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.live_sessions(id) ON DELETE CASCADE,
  student_token_hash text NOT NULL UNIQUE,
  display_name text NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 40),
  class_name text NOT NULL DEFAULT 'VI' CHECK (char_length(class_name) BETWEEN 1 AND 20),
  group_name text CHECK (group_name IS NULL OR char_length(group_name) <= 30),
  status text NOT NULL DEFAULT 'joined' CHECK (status IN ('joined','active','waiting','submitted','finished','offline')),
  current_step integer NOT NULL DEFAULT 0 CHECK (current_step BETWEEN 0 AND 7),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (session_id, display_name)
);
GRANT ALL ON public.live_participants TO service_role;
ALTER TABLE public.live_participants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role manages live participants" ON public.live_participants FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE TABLE public.live_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.live_sessions(id) ON DELETE CASCADE,
  participant_id uuid NOT NULL REFERENCES public.live_participants(id) ON DELETE CASCADE,
  step integer NOT NULL CHECK (step BETWEEN 0 AND 7),
  kind text NOT NULL CHECK (kind IN ('activity','argument','reflection','group_discussion')),
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  ai_feedback jsonb,
  submitted_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (participant_id, step, kind)
);
GRANT ALL ON public.live_submissions TO service_role;
ALTER TABLE public.live_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role manages live submissions" ON public.live_submissions FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE TABLE public.live_assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.live_sessions(id) ON DELETE CASCADE,
  participant_id uuid NOT NULL REFERENCES public.live_participants(id) ON DELETE CASCADE,
  phase text NOT NULL CHECK (phase IN ('diagnostic','posttest')),
  numeracy_score integer NOT NULL CHECK (numeracy_score BETWEEN 1 AND 4),
  argumentation_score integer NOT NULL CHECK (argumentation_score BETWEEN 1 AND 4),
  decision_score integer NOT NULL CHECK (decision_score BETWEEN 1 AND 4),
  reflection_score integer NOT NULL CHECK (reflection_score BETWEEN 1 AND 4),
  notes text NOT NULL DEFAULT '' CHECK (char_length(notes) <= 1000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (participant_id, phase)
);
GRANT ALL ON public.live_assessments TO service_role;
ALTER TABLE public.live_assessments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role manages live assessments" ON public.live_assessments FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE INDEX live_participants_session_idx ON public.live_participants(session_id);
CREATE INDEX live_submissions_session_idx ON public.live_submissions(session_id);
CREATE INDEX live_submissions_participant_idx ON public.live_submissions(participant_id);
CREATE INDEX live_assessments_session_idx ON public.live_assessments(session_id);

CREATE OR REPLACE FUNCTION public.set_live_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_live_sessions_updated_at BEFORE UPDATE ON public.live_sessions FOR EACH ROW EXECUTE FUNCTION public.set_live_updated_at();
CREATE TRIGGER set_live_participants_updated_at BEFORE UPDATE ON public.live_participants FOR EACH ROW EXECUTE FUNCTION public.set_live_updated_at();
CREATE TRIGGER set_live_submissions_updated_at BEFORE UPDATE ON public.live_submissions FOR EACH ROW EXECUTE FUNCTION public.set_live_updated_at();
CREATE TRIGGER set_live_assessments_updated_at BEFORE UPDATE ON public.live_assessments FOR EACH ROW EXECUTE FUNCTION public.set_live_updated_at();