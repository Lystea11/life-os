-- ============================================================
-- Google Calendar integration
-- ============================================================

-- Table for storing connected Google accounts with encrypted refresh tokens
CREATE TABLE IF NOT EXISTS google_calendar_accounts (
  id                       uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                  uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  google_email             text NOT NULL,
  encrypted_refresh_token  text NOT NULL,
  access_token             text,
  token_expiry             timestamptz,
  connected_at             timestamptz NOT NULL DEFAULT now(),
  last_synced_at           timestamptz,
  UNIQUE(user_id, google_email)
);

CREATE INDEX IF NOT EXISTS idx_gcal_accounts_user_id ON google_calendar_accounts(user_id);
ALTER TABLE google_calendar_accounts ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "gcal_accounts_rls" ON google_calendar_accounts FOR ALL USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- Extend schedule_events for Google Calendar sync
ALTER TABLE schedule_events ADD COLUMN IF NOT EXISTS google_event_id text;
ALTER TABLE schedule_events ADD COLUMN IF NOT EXISTS google_calendar_id text;

-- Drop the old source check constraint and add 'google' as a valid source
ALTER TABLE schedule_events DROP CONSTRAINT IF EXISTS schedule_events_source_check;
ALTER TABLE schedule_events ADD CONSTRAINT schedule_events_source_check
  CHECK (source IN ('notion', 'manual', 'google'));

-- Unique constraint for Google event upsert
ALTER TABLE schedule_events ADD CONSTRAINT schedule_events_user_google_unique
  UNIQUE (user_id, google_event_id);
