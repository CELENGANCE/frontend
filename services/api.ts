import axios from "axios";

const api = axios.create({
  baseURL:
    process.env.NEXT_PUBLIC_API_URL ||
    "https://backend-celengance-production.up.railway.app",
  timeout: 30000,
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("celengance_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export type AdminMember = {
  id: number;
  name: string;
  email: string;
  status: "active" | "suspended" | "blocked";
  status_reason: string | null;
  created_at: string;
};

export type AdminProfile = {
  id: number;
  name: string;
  email: string;
  created_at: string;
  updated_at: string;
};

export type AdminAnalytics = {
  total_members: number;
  active_members: number;
  suspended_members: number;
  blocked_members: number;
  daily_active_members: number;
  active_savings_plans: number;
  members_with_goals: number;
  members_with_completed_goal: number;
  goal_success_rate: number;
  pending_ai_reviews: number;
  flagged_ai_reviews: number;
  daily_active_members_trend: { date: string; active_members: number }[];
};

export type AdminAiReview = {
  id: number;
  allocation_year: number;
  allocation_month: number;
  needs_percent: number;
  savings_percent: number;
  invest_percent: number;
  raw_needs_percent: number | null;
  raw_savings_percent: number | null;
  raw_invest_percent: number | null;
  raw_percentages_valid: number | boolean;
  allocation_reasoning: string | null;
  review_status: "pending" | "approved" | "flagged";
  review_note: string | null;
  reviewed_at: string | null;
};

export type Category = {
  id: number;
  name: string;
  type: "income" | "expense";
};

export type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
};

export type DashboardSummary = {
  income: number;
  expense: number;
  balance: number;
  active_goals: number;
};

export type FinancialProfile = {
  income: number;
  daily_expense: number;
  biggest_expense: string;
  consumption_habit: string;
};

export type FinancialHealth = {
  score: number;
  category: string;
  financial_status: string;
};

export type ReceiptExtraction = {
  name: string;
  amount: number;
  category: string;
  suggested_type: "income" | "expense";
  date: string;
  confidence: number;
};

export type ApiNotification = {
  id: number;
  title: string;
  body: string;
  source: string;
  target: string;
  category: string | null;
  action: string | null;
  created_at: string;
};

export type ApiTransaction = {
  id: number;
  type: "income" | "expense";
  amount: number;
  description: string;
  transaction_date: string;
  category_name: string;
};

export type ApiGoal = {
  id: number;
  name: string;
  target_amount: number;
  current_amount: number;
  deadline?: string | null;
  percentage?: number;
  created_at?: string;
  updated_at?: string;
  remaining_amount?: number;
};

export type GoalAllocation = {
  goal_id: number;
  amount: number;
};

export type GoalAllocationResult = {
  remaining_savings_amount: number;
  goals: {
    id: number;
    current_amount: number;
    goal_contribution_amount: number;
  }[];
};

export type FinancialAdviceData = {
  financial_summary?: {
    income: number;
    expense: number;
    balance: number;
  };
  ai_insights?: {
    summary?: string;
    habit_analysis?: string;
    goal_analysis?: string;
    recommendations?: string[];
  } | string | null;
  advice?: { type: string; title: string; message: string }[];
  financial_analysis?: { financial_status?: string };
  ai_allocation: {
    savings: {
      amount: number;
      percentage: number;
    };
    remaining_savings_amount: number;
    goal_contributions: {
      goal_id: number;
      goal_name: string;
      amount: number;
    }[];
  } | null;
  ai_error: string | null;
};

export type FinancialPersonality = {
  personality?: string;
  score?: number | string;
  insight?: string;
};

export function getApiErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) return error.response?.data?.message || fallback;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export const auth = {
  login: (email: string, password: string) => api.post("/api/auth/login", { email, password }),
  register: (name: string, email: string, password: string) =>
    api.post("/api/auth/register", { name, email, password }),
};

export const dashboardApi = {
  summary: () => api.get<ApiResponse<DashboardSummary>>("/api/users/dashboard"),
  financialProfile: () =>
    api.get<ApiResponse<FinancialProfile | null>>("/api/users/financial-profile"),
  saveOnboarding: (data: {
    income: number;
    daily_expense: number;
    biggest_expense: string;
    consumption_habit: string;
  }) => api.put("/api/users/onboarding", data),
};

export const goalsApi = {
  list: () => api.get<ApiResponse<ApiGoal[]>>("/api/goals"),
  get: (id: number) => api.get<ApiResponse<ApiGoal>>(`/api/goals/${id}`),
  create: (data: {
    name: string;
    target_amount: number;
    deadline: string;
  }) => api.post<ApiResponse<ApiGoal>>("/api/goals", data),
  deposit: (id: number, amount: number) =>
    api.post<ApiResponse<{ current_amount: number; remaining_savings_amount: number }>>(
      `/api/goals/${id}/deposit`,
      { amount },
    ),
  allocate: (allocations: GoalAllocation[]) =>
    api.post<ApiResponse<GoalAllocationResult>>("/api/goals/allocate", {
      allocations,
    }),
  transfer: (sourceGoalId: number, targetGoalId: number, amount: number) =>
    api.post<
      ApiResponse<{
        source_goal: { id: number; current_amount: number };
        target_goal: { id: number; current_amount: number };
      }>
    >(`/api/goals/${sourceGoalId}/transfer`, {
      target_goal_id: targetGoalId,
      amount,
    }),
  update: (
    id: number,
    data: { name: string; target_amount: number; deadline: string },
  ) => api.put<{ success: boolean; message: string }>(`/api/goals/${id}`, data),
  delete: (id: number) =>
    api.delete<{ success: boolean; message: string }>(`/api/goals/${id}`),
};

export const transactionsApi = {
  list: () => api.get<ApiResponse<ApiTransaction[]>>("/api/transactions"),
  categories: () => api.get<ApiResponse<Category[]>>("/api/categories"),
  create: (data: {
    category_id: number;
    type: "income" | "expense";
    amount: number;
    description: string;
    transaction_date: string;
    goal_debits?: GoalAllocation[];
  }) => api.post<ApiResponse<{ id: number }>>("/api/transactions", data),
};

export const notificationsApi = {
  list: () => api.get<ApiResponse<ApiNotification[]>>("/api/notifications"),
};

export const profileApi = {
  get: () => api.get<{ data: AdminProfile }>("/api/users/me"),
  update: (data: { name: string; email: string }) =>
    api.put("/api/users/me", data),
};

export const adminApi = {
  dashboard: () =>
    api.get<{ data: AdminAnalytics }>("/api/admin/dashboard"),
  members: (params: { search?: string; status?: string; page?: number } = {}) =>
    api.get<{
      data: {
        members: AdminMember[];
        total: number;
        page: number;
        page_size: number;
      };
    }>("/api/admin/members", { params }),
  createMember: (data: { name: string; email: string; password: string }) =>
    api.post("/api/admin/members", data),
  updateMember: (
    id: number,
    data: { name: string; email: string },
  ) => api.patch(`/api/admin/members/${id}`, data),
  setMemberStatus: (
    id: number,
    data: { status: AdminMember["status"]; reason?: string },
  ) => api.patch(`/api/admin/members/${id}/status`, data),
  blockMember: (id: number, reason?: string) =>
    api.delete(`/api/admin/members/${id}`, { data: { reason } }),
  aiReviews: (status = "pending") =>
    api.get<{ data: AdminAiReview[] }>("/api/admin/ai-reviews", {
      params: { status },
    }),
  reviewAiAllocation: (
    id: number,
    data: { status: "approved" | "flagged"; note?: string },
  ) => api.patch(`/api/admin/ai-reviews/${id}`, data),
  notificationsHistory: () => api.get("/api/notifications/history"),
  sendAnnouncement: (data: { title: string; body: string }) =>
    api.post("/api/notifications", data),
};

export const aiApi = {
  chat: (message: string) =>
    api.post<{ success: boolean; reply: string }>(
      "/api/ai/chat",
      JSON.stringify({ message }),
      { headers: { "Content-Type": "application/json" } },
    ),
  advice: () => api.get<ApiResponse<FinancialAdviceData>>("/api/ai/advice"),
  financialHealth: () =>
    api.get<ApiResponse<FinancialHealth>>("/api/ai/financial-health"),
  personality: () =>
    api.get<ApiResponse<FinancialPersonality>>("/api/ai/personality"),
  extractReceipt: (text: string) => api.post("/api/ai/receipt", { text }),
  extractReceiptImage: (image_base64: string, mime_type: string) =>
    api.post<ApiResponse<ReceiptExtraction>>("/api/ai/receipt/image", {
      image_base64,
      mime_type,
    }),
};

export default api;