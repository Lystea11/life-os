-- ============================================================
-- Seed finance data — transactions + budget goals
-- ============================================================
-- IMPORTANT: Replace YOUR_USER_ID_HERE with your actual user UUID
-- from Supabase Dashboard > Authentication > Users

DO $$
DECLARE
  uid uuid := 'YOUR_USER_ID_HERE';
BEGIN

  -- ── Budget Goals ────────────────────────────────────────────
  INSERT INTO budget_goals (user_id, category, budget) VALUES
    (uid, 'Food',           15000),
    (uid, 'Investing',      10000),
    (uid, 'Projects',       35000),
    (uid, 'Transport',       5000),
    (uid, 'Health',          3000),
    (uid, 'Entertainment',   5000),
    (uid, 'Shopping',        5000),
    (uid, 'Subscriptions',   2000),
    (uid, 'Utilities',       3000),
    (uid, 'Technology',      5000)
  ON CONFLICT (user_id, category) DO UPDATE SET budget = EXCLUDED.budget;

  -- ── Transactions ────────────────────────────────────────────
  INSERT INTO transactions (id, user_id, date, type, amount, currency, category, description, note) VALUES
    ('e3573951-aa69-440a-b39c-1aa78c14bac3', uid, '2026-02-01', 'income',   50000, 'JPY', 'Allowance',  'February Allowance',      ''),
    ('765d2299-bd4a-47da-8274-701b7f43aab5', uid, '2026-03-04', 'expense',   -486, 'JPY', 'Food',       'Onigiri + drink',         ''),
    ('a124cf91-2e77-4d76-90ad-2ab12da1c2a5', uid, '2026-03-05', 'expense',  -3500, 'JPY', 'Investing',  'Litecoin purchase',       ''),
    ('c781a0d4-83e3-4e03-b6e9-f8d03ff71a92', uid, '2026-03-05', 'expense',  -2500, 'JPY', 'Investing',  'Ethereum purchase',       ''),
    ('d92b0a11-3f52-4a1c-b09e-7e64a5c3e890', uid, '2026-03-10', 'expense',  -1200, 'JPY', 'Food',       'Ramen lunch',             ''),
    ('f4e2c8a7-6d19-42b5-a3c1-9b87d4f50e21', uid, '2026-03-12', 'expense',   -680, 'JPY', 'Food',       'Convenience store snacks', ''),
    ('b7a93d15-8e42-4f6a-c217-3d9a8b6e1f04', uid, '2026-03-14', 'expense', -31799, 'JPY', 'Projects',   'Metaframe',               'x2'),
    ('19c6e4a8-5b37-4d92-8f1a-6c0d2e9b7a35', uid, '2026-03-15', 'expense',   -350, 'JPY', 'Food',       'Vending machine drinks',  ''),
    ('ae52b1d9-7c43-4e8f-9216-8a5f3d0c4b67', uid, '2026-03-16', 'expense',   -890, 'JPY', 'Food',       'Bento box',               '')
  ON CONFLICT (id) DO NOTHING;

END $$;
