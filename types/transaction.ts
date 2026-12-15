export type TransactionType = "Income" | "Expense";

export type TransactionCategory =
  | "Food & Dining"
  | "Transportation"
  | "Income"
  | "Entertainment"
  | "Shopping"
  | "Bills & Utilities"
  | "Health"
  | "Others";

export interface TransactionItem {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  subtitle: string;
  category: TransactionCategory;
  type: TransactionType;
  amount: number;
  amountDisplayOverride?: string;
}
