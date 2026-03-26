-- ============================================================
-- 010 — College Overhaul
-- Adds Scorecard integration, application portals, portal-based essays
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- 1. Extend colleges table with Scorecard fields
-- ────────────────────────────────────────────────────────────

alter table colleges
  add column if not exists scorecard_id   int,
  add column if not exists city           text,
  add column if not exists state          text,
  add column if not exists ownership      smallint,
  add column if not exists locale         smallint,
  add column if not exists scorecard_data jsonb;

-- Prevent duplicate adds of the same school per user
create unique index if not exists idx_colleges_user_scorecard
  on colleges (user_id, scorecard_id)
  where scorecard_id is not null;

-- ────────────────────────────────────────────────────────────
-- 2. Application portals (Common App, Coalition, etc.)
-- ────────────────────────────────────────────────────────────

create table if not exists application_portals (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  name       text not null,
  slug       text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_application_portals_user_id
  on application_portals(user_id);

alter table application_portals enable row level security;

create policy "Users can only access their own portals"
  on application_portals for all using (auth.uid() = user_id);

-- ────────────────────────────────────────────────────────────
-- 3. Junction: college <-> portal (many-to-many)
-- ────────────────────────────────────────────────────────────

create table if not exists college_portals (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  college_id uuid not null references colleges(id) on delete cascade,
  portal_id  uuid not null references application_portals(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (college_id, portal_id)
);

create index if not exists idx_college_portals_user_id
  on college_portals(user_id);

alter table college_portals enable row level security;

create policy "Users can only access their own college_portals"
  on college_portals for all using (auth.uid() = user_id);

-- ────────────────────────────────────────────────────────────
-- 4. Extend college_essays with portal support
-- ────────────────────────────────────────────────────────────

alter table college_essays
  add column if not exists portal_id   uuid references application_portals(id) on delete set null,
  add column if not exists essay_type  text not null default 'supplemental'
    check (essay_type in ('portal', 'supplemental'));
