-- ============================================================
-- Hub (life-os) — initial database schema
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- FINANCE
-- ────────────────────────────────────────────────────────────

create table finance_categories (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  name        text not null,
  color       text,
  icon        text,
  created_at  timestamptz not null default now()
);

create index idx_finance_categories_user_id on finance_categories(user_id);
alter table finance_categories enable row level security;
create policy "Users can only access their own rows"
  on finance_categories for all using (auth.uid() = user_id);

create table transactions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  amount      numeric(12,2) not null,
  currency    text not null default 'USD',
  category    uuid references finance_categories(id) on delete set null,
  description text,
  date        date not null default current_date,
  created_at  timestamptz not null default now()
);

create index idx_transactions_user_id on transactions(user_id);
alter table transactions enable row level security;
create policy "Users can only access their own rows"
  on transactions for all using (auth.uid() = user_id);

-- ────────────────────────────────────────────────────────────
-- GRADES
-- ────────────────────────────────────────────────────────────

create table subjects (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  name        text not null,
  teacher     text,
  period      text,
  color       text,
  created_at  timestamptz not null default now()
);

create index idx_subjects_user_id on subjects(user_id);
alter table subjects enable row level security;
create policy "Users can only access their own rows"
  on subjects for all using (auth.uid() = user_id);

create table grade_entries (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  subject_id  uuid not null references subjects(id) on delete cascade,
  title       text not null,
  score       numeric(7,2) not null,
  max_score   numeric(7,2) not null,
  weight      numeric(5,2) default 1,
  date        date not null default current_date,
  source      text not null default 'manual' check (source in ('manual', 'edsby')),
  created_at  timestamptz not null default now()
);

create index idx_grade_entries_user_id on grade_entries(user_id);
alter table grade_entries enable row level security;
create policy "Users can only access their own rows"
  on grade_entries for all using (auth.uid() = user_id);

-- ────────────────────────────────────────────────────────────
-- SCHEDULE
-- ────────────────────────────────────────────────────────────

create table schedule_events (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  title           text not null,
  description     text,
  start_time      timestamptz not null,
  end_time        timestamptz not null,
  all_day         boolean not null default false,
  source          text not null default 'manual' check (source in ('notion', 'manual')),
  notion_page_id  text,
  color           text,
  created_at      timestamptz not null default now()
);

create index idx_schedule_events_user_id on schedule_events(user_id);
alter table schedule_events enable row level security;
create policy "Users can only access their own rows"
  on schedule_events for all using (auth.uid() = user_id);

create table recurring_classes (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  subject_id  uuid not null references subjects(id) on delete cascade,
  day_of_week smallint not null check (day_of_week between 0 and 6),
  start_time  time not null,
  end_time    time not null,
  room        text,
  created_at  timestamptz not null default now()
);

create index idx_recurring_classes_user_id on recurring_classes(user_id);
alter table recurring_classes enable row level security;
create policy "Users can only access their own rows"
  on recurring_classes for all using (auth.uid() = user_id);

-- ────────────────────────────────────────────────────────────
-- TESTS
-- ────────────────────────────────────────────────────────────

create table test_types (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  name        text not null,
  category    text not null check (category in ('standardized', 'inschool')),
  created_at  timestamptz not null default now()
);

create index idx_test_types_user_id on test_types(user_id);
alter table test_types enable row level security;
create policy "Users can only access their own rows"
  on test_types for all using (auth.uid() = user_id);

create table test_scores (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  test_type_id  uuid not null references test_types(id) on delete cascade,
  subject_area  text,
  score         numeric(7,2) not null,
  max_score     numeric(7,2) not null,
  date          date not null default current_date,
  notes         text,
  source        text not null default 'manual' check (source in ('manual', 'edsby')),
  created_at    timestamptz not null default now()
);

create index idx_test_scores_user_id on test_scores(user_id);
alter table test_scores enable row level security;
create policy "Users can only access their own rows"
  on test_scores for all using (auth.uid() = user_id);

create table test_goals (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  test_type_id  uuid not null references test_types(id) on delete cascade,
  target_score  numeric(7,2) not null,
  target_date   date,
  created_at    timestamptz not null default now()
);

create index idx_test_goals_user_id on test_goals(user_id);
alter table test_goals enable row level security;
create policy "Users can only access their own rows"
  on test_goals for all using (auth.uid() = user_id);

-- ────────────────────────────────────────────────────────────
-- COLLEGE
-- ────────────────────────────────────────────────────────────

create table colleges (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  name        text not null,
  country     text,
  website     text,
  status      text not null default 'researching'
                check (status in ('researching','applying','applied','accepted','rejected','waitlisted','enrolled')),
  created_at  timestamptz not null default now()
);

create index idx_colleges_user_id on colleges(user_id);
alter table colleges enable row level security;
create policy "Users can only access their own rows"
  on colleges for all using (auth.uid() = user_id);

create table college_deadlines (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  college_id    uuid not null references colleges(id) on delete cascade,
  type          text not null check (type in ('ed','ea','rd','scholarship')),
  deadline_date date not null,
  notes         text,
  created_at    timestamptz not null default now()
);

create index idx_college_deadlines_user_id on college_deadlines(user_id);
alter table college_deadlines enable row level security;
create policy "Users can only access their own rows"
  on college_deadlines for all using (auth.uid() = user_id);

create table college_essays (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  college_id  uuid references colleges(id) on delete set null,
  prompt      text,
  word_limit  integer,
  status      text not null default 'not_started'
                check (status in ('not_started','drafting','reviewing','done')),
  content     text,
  created_at  timestamptz not null default now()
);

create index idx_college_essays_user_id on college_essays(user_id);
alter table college_essays enable row level security;
create policy "Users can only access their own rows"
  on college_essays for all using (auth.uid() = user_id);

create table college_requirements (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  college_id  uuid not null references colleges(id) on delete cascade,
  requirement text not null,
  completed   boolean not null default false,
  created_at  timestamptz not null default now()
);

create index idx_college_requirements_user_id on college_requirements(user_id);
alter table college_requirements enable row level security;
create policy "Users can only access their own rows"
  on college_requirements for all using (auth.uid() = user_id);
