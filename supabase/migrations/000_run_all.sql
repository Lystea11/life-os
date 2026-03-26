-- ============================================================
-- Combined idempotent migration — safe to re-run
-- ============================================================

-- ── FINANCE ─────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS finance_categories (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name        text NOT NULL,
  color       text,
  icon        text,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_finance_categories_user_id ON finance_categories(user_id);
ALTER TABLE finance_categories ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "finance_categories_rls" ON finance_categories FOR ALL USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS transactions (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount      numeric(12,2) NOT NULL,
  currency    text NOT NULL DEFAULT 'USD',
  category    text,
  description text,
  date        date NOT NULL DEFAULT current_date,
  type        text NOT NULL DEFAULT 'expense' CHECK (type IN ('income', 'expense')),
  note        text,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "transactions_rls" ON transactions FOR ALL USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS budget_goals (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category    text NOT NULL,
  budget      numeric(12,2) NOT NULL DEFAULT 0,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, category)
);
CREATE INDEX IF NOT EXISTS idx_budget_goals_user_id ON budget_goals(user_id);
ALTER TABLE budget_goals ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "budget_goals_rls" ON budget_goals FOR ALL USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ── GRADES ──────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS subjects (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name        text NOT NULL,
  teacher     text,
  period      text,
  color       text,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_subjects_user_id ON subjects(user_id);
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "subjects_rls" ON subjects FOR ALL USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS grade_entries (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_id  uuid REFERENCES subjects(id) ON DELETE CASCADE,
  edsby_id    text,
  class_id    text,
  title       text NOT NULL,
  score       numeric(7,2) NOT NULL,
  max_score   numeric(7,2) NOT NULL,
  weight      numeric(5,2) DEFAULT 1,
  date        date NOT NULL DEFAULT current_date,
  source      text NOT NULL DEFAULT 'manual' CHECK (source IN ('manual', 'edsby')),
  metadata    jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_grade_entries_user_id ON grade_entries(user_id);
ALTER TABLE grade_entries ADD CONSTRAINT grade_entries_user_edsby_unique UNIQUE (user_id, edsby_id);
CREATE INDEX IF NOT EXISTS idx_grade_entries_class_id
  ON grade_entries(user_id, class_id) WHERE class_id IS NOT NULL;
ALTER TABLE grade_entries ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "grade_entries_rls" ON grade_entries FOR ALL USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ── SCHEDULE ────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS schedule_events (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title           text NOT NULL,
  description     text,
  start_time      timestamptz NOT NULL,
  end_time        timestamptz NOT NULL,
  all_day         boolean NOT NULL DEFAULT false,
  source          text NOT NULL DEFAULT 'manual' CHECK (source IN ('notion', 'manual')),
  notion_page_id  text,
  color           text,
  created_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_schedule_events_user_id ON schedule_events(user_id);
ALTER TABLE schedule_events ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "schedule_events_rls" ON schedule_events FOR ALL USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS recurring_classes (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_id  uuid NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  day_of_week smallint NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  start_time  time NOT NULL,
  end_time    time NOT NULL,
  room        text,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_recurring_classes_user_id ON recurring_classes(user_id);
ALTER TABLE recurring_classes ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "recurring_classes_rls" ON recurring_classes FOR ALL USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ── TESTS ───────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS test_types (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name        text NOT NULL,
  category    text NOT NULL CHECK (category IN ('standardized', 'inschool')),
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_test_types_user_id ON test_types(user_id);
ALTER TABLE test_types ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "test_types_rls" ON test_types FOR ALL USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS test_scores (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  test_type_id  uuid NOT NULL REFERENCES test_types(id) ON DELETE CASCADE,
  subject_area  text,
  score         numeric(7,2) NOT NULL,
  max_score     numeric(7,2) NOT NULL,
  date          date NOT NULL DEFAULT current_date,
  notes         text,
  source        text NOT NULL DEFAULT 'manual' CHECK (source IN ('manual', 'edsby')),
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_test_scores_user_id ON test_scores(user_id);
ALTER TABLE test_scores ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "test_scores_rls" ON test_scores FOR ALL USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS test_goals (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  test_type_id  uuid NOT NULL REFERENCES test_types(id) ON DELETE CASCADE,
  target_score  numeric(7,2) NOT NULL,
  target_date   date,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_test_goals_user_id ON test_goals(user_id);
ALTER TABLE test_goals ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "test_goals_rls" ON test_goals FOR ALL USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- ── COLLEGE ─────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS colleges (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name        text NOT NULL,
  country     text,
  website     text,
  status      text NOT NULL DEFAULT 'researching'
                CHECK (status IN ('researching','applying','applied','accepted','rejected','waitlisted','enrolled')),
  metadata    jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_colleges_user_id ON colleges(user_id);
ALTER TABLE colleges ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "colleges_rls" ON colleges FOR ALL USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS college_deadlines (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  college_id    uuid NOT NULL REFERENCES colleges(id) ON DELETE CASCADE,
  type          text NOT NULL CHECK (type IN ('ed','ea','rd','scholarship')),
  deadline_date date NOT NULL,
  notes         text,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_college_deadlines_user_id ON college_deadlines(user_id);
ALTER TABLE college_deadlines ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "college_deadlines_rls" ON college_deadlines FOR ALL USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS college_essays (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  college_id  uuid REFERENCES colleges(id) ON DELETE SET NULL,
  prompt      text,
  word_limit  integer,
  status      text NOT NULL DEFAULT 'not_started'
                CHECK (status IN ('not_started','drafting','reviewing','done')),
  content     text,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_college_essays_user_id ON college_essays(user_id);
ALTER TABLE college_essays ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "college_essays_rls" ON college_essays FOR ALL USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS college_requirements (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  college_id  uuid NOT NULL REFERENCES colleges(id) ON DELETE CASCADE,
  requirement text NOT NULL,
  completed   boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_college_requirements_user_id ON college_requirements(user_id);
ALTER TABLE college_requirements ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "college_requirements_rls" ON college_requirements FOR ALL USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
