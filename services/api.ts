import axios from "axios";

const api = axios.create({
  baseURL:
    process.env.NEXT_PUBLIC_API_URL ||
    "https://backend-celengance-production.up.railway.app",
  timeout: 5000,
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
  review_status: "pending" | "approved" | "flagged";
  review_note: string | null;
  reviewed_at: string | null;
};

export type Category = {
  id: number;
  name: string;
  type: "income" | "expense";
};

export function getApiErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) return error.response?.data?.message || fallback;
  return fallback;
}

export const auth = {
  login: (email: string, password: string) => api.post("/api/auth/login", { email, password }),
  register: (name: string, email: string, password: string) =>
    api.post("/api/auth/register", { name, email, password }),
};

export const dashboardApi = {
  summary: () => api.get("/api/users/dashboard"),
};

export const goalsApi = {
  list: () => api.get("/api/goals"),
  create: (data: {
    name: string;
    target_amount: number;
    deadline: string;
  }) => api.post("/api/goals", data),
  deposit: (id: number, amount: number) =>
    api.post(`/api/goals/${id}/deposit`, { amount }),
};

export const transactionsApi = {
  list: () => api.get("/api/transactions"),
  categories: () => api.get("/api/categories"),
  create: (data: {
    category_id: number;
    type: "income" | "expense";
    amount: number;
    description: string;
  }) => api.post("/api/transactions", data),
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
  advice: () => api.get("/api/ai/advice"),
  extractReceipt: (text: string) => api.post("/api/ai/receipt", { text }),
};

export default api;