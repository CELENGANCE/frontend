import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000",
  timeout: 5000,
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("celengance_token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export type AdminDashboard = {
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
export type AdminMember = {
  id: number;
  name: string;
  email: string;
  status: "active" | "suspended" | "blocked";
  status_reason: string | null;
  created_at: string;
};
export type AdminNotification = {
  id: number;
  title: string;
  body: string;
  source: "announcement" | "system";
  target: "all_users";
  created_at: string;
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
export type AuthSession = {
  token: string;
  data: { id: number; name: string; email: string; role: string; onboarding_completed: boolean };
};

export function getApiErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) return error.response?.data?.message || fallback;
  return fallback;
}

export const auth = {
  login: (email: string, password: string) =>
    api.post<AuthSession>("/api/auth/login", { email, password }),
};

export const adminApi = {
  dashboard: () => api.get<{ data: AdminDashboard }>("/api/admin/dashboard"),
  members: (params: { search?: string; status?: string; page?: number } = {}) =>
    api.get<{ data: { members: AdminMember[]; total: number; page: number; page_size: number } }>("/api/admin/members", { params }),
  createMember: (data: { name: string; email: string; password: string }) =>
    api.post<{ data: { id: number; name: string; email: string; status: "active" } }>("/api/admin/members", data),
  setMemberStatus: (id: number, status: AdminMember["status"], reason?: string) =>
    api.patch(`/api/admin/members/${id}/status`, { status, reason }),
  blockMember: (id: number) => api.delete(`/api/admin/members/${id}`),
  aiReviews: (status = "pending") =>
    api.get<{ data: AdminAiReview[] }>("/api/admin/ai-reviews", { params: { status } }),
  reviewAi: (id: number, status: "approved" | "flagged", note?: string) =>
    api.patch(`/api/admin/ai-reviews/${id}`, { status, note }),
  notifications: () =>
    api.get<{ data: AdminNotification[] }>("/api/notifications/history"),
  sendNotification: (title: string, body: string) =>
    api.post<{ data: AdminNotification }>("/api/notifications", { title, body }),
};

export default api;