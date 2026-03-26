-- ============================================================
-- Finance module adjustments
-- Aligns the transactions table with the FinanceOS app schema
-- and adds a budget_goals table.
-- ============================================================

-- Drop FK constraint so category can be a plain text label
ALTER TABLE transactions DROP CONSTRAINT IF EXISTS transactions_category_fkey;

-- Convert category from uuid to text
ALTER TABLE transactions ALTER COLUMN category TYPE text USING category::text;

-- Add type column (income / expense)
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS type text NOT NULL DEFAULT 'expense'
  CHECK (type IN ('income', 'expense'));

-- Add note column
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS note text;

-- ── Budget goals ──────────────────────────────────────────────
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
CREATE POLICY "Users can only access their own rows"
  ON budget_goals FOR ALL USING (auth.uid() = user_id);
