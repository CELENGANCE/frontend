export interface GoalContribution {
  id: string;
  goalId: string;
  type: "Income" | "Withdrawal";
  label: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g. 09:17am
  amount: number;
}

export interface GoalBalancePoint {
  month: string;
  balance: number;
}

export interface GoalItem {
  id: string;
  slug: string;
  title: string;
  category: "Vehicle" | "Clothing" | "Book" | "House" | "Emergency" | "Travel" | "Investment" | "Custom" | "Other" | "Savings Goal";
  currentAmount: number;
  targetAmount: number;
  deadline?: string | null;
  progressPercentage: number;
  imageUrl: string;
  lastUpdatedDate: string;
  lastUpdatedTime: string;
  savingTips: string[];
  balanceHistory: GoalBalancePoint[];
  contributions: GoalContribution[];
  backendId?: number;
}

export type GoalDetail = GoalItem;
export type GoalSavingsTransaction = GoalContribution;
