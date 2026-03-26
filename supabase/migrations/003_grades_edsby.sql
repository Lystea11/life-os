-- ============================================================
-- Grades module — extend grade_entries for Edsby sync
-- ============================================================

-- Allow null subject_id for Edsby-sourced entries (no manual subject mapping needed)
ALTER TABLE grade_entries ALTER COLUMN subject_id DROP NOT NULL;

-- Edsby assignment identifier (used as upsert key)
ALTER TABLE grade_entries ADD COLUMN IF NOT EXISTS edsby_id text;

-- Edsby class identifier (e.g. "AP_CSA", "PHYSICS")
ALTER TABLE grade_entries ADD COLUMN IF NOT EXISTS class_id text;

-- JSONB blob for strand-level data, teacher comments, flags
ALTER TABLE grade_entries ADD COLUMN IF NOT EXISTS metadata jsonb;

-- Unique constraint for upsert by (user_id, edsby_id)
ALTER TABLE grade_entries ADD CONSTRAINT grade_entries_user_edsby_unique UNIQUE (user_id, edsby_id);

-- Fast lookup by class_id
CREATE INDEX IF NOT EXISTS idx_grade_entries_class_id
  ON grade_entries(user_id, class_id) WHERE class_id IS NOT NULL;
