export interface Transaction {
  id: string;
  date: string;
  description: string;
  category: string;
  amount: number;
  type: "income" | "expense" | "investment";
  note: string;
}

export interface FinancialGoal {
  category: string;
  budget: number;
}

export interface BudgetGoalRow {
  id: string;
  user_id: string;
  category: string;
  budget: number;
  created_at: string;
}

export interface TransactionRow {
  id: string;
  user_id: string;
  amount: number;
  currency: string;
  category: string;
  description: string;
  date: string;
  type: string;
  note: string;
  created_at: string;
}
