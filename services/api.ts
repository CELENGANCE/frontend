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

export type Transaction = {
  id: number;
  type: "income" | "expense";
  amount: number;
  description: string | null;
  transaction_date: string;
  category_id?: number;
  category_name: string;
};

export type Goal = {
  id: number;
  name: string;
  target_amount: number;
  current_amount: number;
  deadline: string;
  percentage: number;
  remaining_amount: number;
};

export type Summary = { income: number; expense: number; balance: number; active_goals: number };
export type Profile = { id: number; name: string; email: string };
export type Category = { id: number; name: string; type: "income" | "expense" };

export function getApiErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError(error)) return error.response?.data?.message || fallback;
  return fallback;
}

export const auth = {
  login: (email: string, password: string) => api.post("/api/auth/login", { email, password }),
  register: (name: string, email: string, password: string) => api.post("/api/auth/register", { name, email, password }),
};

export const dashboardApi = {
  summary: () => api.get("/api/users/dashboard"),
  profile: () => api.get("/api/users/me"),
  updateProfile: (data: { name: string; email: string }) => api.put("/api/users/me", data),
  saveOnboarding: (data: { income: number; daily_expense: number; biggest_expense: string; consumption_habit: string }) => api.put("/api/users/onboarding", data),
};

export const transactionsApi = {
  list: () => api.get<{ data: Transaction[] }>("/api/transactions"),
  create: (data: { category_id: number; type: string; amount: number; description: string }) => api.post("/api/transactions", data),
  categories: (type?: string) => api.get(`/api/categories${type ? `?type=${type}` : ""}`),
};

export const goalsApi = {
  list: () => api.get<{ data: Goal[] }>("/api/goals"),
  create: (data: { name: string; target_amount: number; deadline: string }) => api.post("/api/goals", data),
  deposit: (id: number, amount: number) => api.post(`/api/goals/${id}/deposit`, { amount }),
};

export const aiApi = {
  insights: (payload: Record<string, unknown>) => api.post("/api/ai/insights", payload),
  advice: () => api.get("/api/ai/advice"),
  extractReceipt: (text: string) => api.post("/api/ai/receipt", { text }),
};

export const adminApi = {
  dashboard: () => api.get("/api/admin/dashboard"),
  members: () => api.get("/api/admin/members"),
  createMember: (data: { name: string; email: string; password: string }) =>
    api.post("/api/admin/members", data),
  setMemberStatus: (id: number, status: "active" | "suspended" | "blocked") =>
    api.patch(`/api/admin/members/${id}/status`, { status }),
  notificationsHistory: () => api.get("/api/notifications/history"),
  sendAnnouncement: (data: { title: string; body: string }) =>
    api.post("/api/notifications", data),
};

export default api;