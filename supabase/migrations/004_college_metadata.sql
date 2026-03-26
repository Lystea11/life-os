-- Add metadata JSONB column to colleges table
ALTER TABLE colleges ADD COLUMN IF NOT EXISTS metadata jsonb;
