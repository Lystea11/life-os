-- ============================================================
-- Finance module: Investing replacement
-- ============================================================

-- Add 'investment' to transaction types
ALTER TABLE transactions DROP CONSTRAINT IF EXISTS transactions_type_check;
ALTER TABLE transactions ADD CONSTRAINT transactions_type_check CHECK (type IN ('income', 'expense', 'investment'));

-- Rename budget_goals to financial_goals for better semantics
ALTER TABLE budget_goals RENAME TO financial_goals;
ALTER TABLE financial_goals RENAME CONSTRAINT budget_goals_pkey TO financial_goals_pkey;
ALTER TABLE financial_goals RENAME CONSTRAINT budget_goals_user_id_fkey TO financial_goals_user_id_fkey;
ALTER TABLE financial_goals RENAME CONSTRAINT budget_goals_user_id_category_key TO financial_goals_user_id_category_key;

-- If index exists, rename it
DROP INDEX IF EXISTS idx_budget_goals_user_id;
CREATE INDEX idx_financial_goals_user_id ON financial_goals(user_id);
