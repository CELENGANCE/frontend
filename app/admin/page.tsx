"use client";

import React, { FormEvent, useEffect, useMemo, useState } from "react";
import UserActivityBarChart, {
  DailyActivityPoint,
} from "@/components/admin/UserActivityBarChart";
import AdminAiReviewSection from "@/components/admin/AdminAiReviewSection";
import {
  AdminSectionId,
  useAdminSection,
} from "@/components/admin/AdminSectionContext";
import { adminApi } from "@/services/api";

type MemberStatus = "Active" | "Suspended" | "Blocked";

interface AdminUserRow {
  id: number;
  name: string;
  email: string;
  dateJoined: string;
  status: MemberStatus;
}

interface NotificationLogItem {
  id: string;
  title: string;
  message: string;
  sentAt: string;
  target: string;
}

const DEFAULT_ACTIVITY_DATA: DailyActivityPoint[] = [
  { day: "Mon", users: 18 },
  { day: "Tue", users: 12 },
  { day: "Wed", users: 42 },
  { day: "Thu", users: 51 },
  { day: "Fri", users: 66 },
  { day: "Sat", users: 60 },
  { day: "Sun", users: 48 },
];

const INITIAL_USERS: AdminUserRow[] = [
  { id: 1, name: "Jin", email: "gugu@gmail.com", dateJoined: "5 Oct 2026", status: "Active" },
  { id: 2, name: "Amril", email: "amril@celengance.id", dateJoined: "5 Oct 2026", status: "Active" },
  { id: 3, name: "Nadia", email: "nadia.putri@gmail.com", dateJoined: "5 Oct 2026", status: "Active" },
  { id: 4, name: "Raka", email: "raka.pratama@gmail.com", dateJoined: "5 Oct 2026", status: "Active" },
  { id: 5, name: "Salsa", email: "salsa.ramadhani@gmail.com", dateJoined: "5 Oct 2026", status: "Active" },
  { id: 6, name: "Dimas", email: "dimas.wijaya@gmail.com", dateJoined: "5 Oct 2026", status: "Active" },
  { id: 7, name: "Keisha", email: "keisha.mahendra@gmail.com", dateJoined: "5 Oct 2026", status: "Active" },
  { id: 8, name: "Bagas", email: "bagas.santoso@gmail.com", dateJoined: "5 Oct 2026", status: "Active" },
];

const NEWEST_ACTIVITIES = [
  {
    id: "act-1",
    title: "New users sign up",
    subtitle: "1 new user registered",
    time: "10.30",
  },
  {
    id: "act-2",
    title: "The AI analysis successfully processed",
    subtitle: "AI financial consultant",
    time: "08.45",
  },
  {
    id: "act-3",
    title: "User updates profile",
    subtitle: "Account information has been updated",
    time: "08.30",
  },
];

function formatNowTime(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${hh}.${mm}`;
}

function normalizeStatus(raw: string | undefined): MemberStatus {
  const lower = (raw || "active").toLowerCase();
  if (lower === "suspended") return "Suspended";
  if (lower === "blocked") return "Blocked";
  return "Active";
}

function formatShortDate(dateInput?: string): string {
  if (!dateInput) return "5 Oct 2026";
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "5 Oct 2026";
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function AdminDashboardPage() {
  const { setActiveSection } = useAdminSection();

  // KPI & Chart State (seeded with reference values, hydrated from backend if admin token is present)
  const [users, setUsers] = useState<AdminUserRow[]>(INITIAL_USERS);
  const [activeToday, setActiveToday] = useState(0);
  const [activeSavingsPlan, setActiveSavingsPlan] = useState(9);
  const [aiReviewPending, setAiReviewPending] = useState(0);
  const [goalsAchievedPct, setGoalsAchievedPct] = useState(14);
  const [activityData, setActivityData] = useState<DailyActivityPoint[]>(
    DEFAULT_ACTIVITY_DATA
  );

  // User Management Controls
  const [userSearch, setUserSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All Status" | MemberStatus>(
    "All Status"
  );

  // Notifications & Admin Announcement
  const [notifTitle, setNotifTitle] = useState("");
  const [notifBody, setNotifBody] = useState("");
  const [sendingNotif, setSendingNotif] = useState(false);
  const [notificationHistory, setNotificationHistory] = useState<
    NotificationLogItem[]
  >([]);

  // Subtle Feedback Toast
  const [toastMessage, setToastMessage] = useState("");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3000);
  };

  // Scroll Spy: automatically track active section in permanent Admin Sidebar
  useEffect(() => {
    const sectionIds: AdminSectionId[] = [
      "dashboard",
      "user-management",
      "ai-consultant",
      "system-monitoring",
    ];

    // Sync initial section if navigated via hash (e.g. /admin#ai-consultant)
    const initialHash = window.location.hash.replace("#", "") as AdminSectionId;
    if (sectionIds.includes(initialHash)) {
      setActiveSection(initialHash);
    } else {
      setActiveSection("dashboard");
    }

    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visible.length > 0) {
          const topId = visible[0].target.id as AdminSectionId;
          if (sectionIds.includes(topId)) {
            setActiveSection(topId);
          }
        }
      },
      {
        rootMargin: "-15% 0px -55% 0px",
        threshold: [0, 0.2, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));

    const handleScrollBounds = () => {
      const scrollY = window.scrollY;
      if (scrollY < 120) {
        setActiveSection("dashboard");
        return;
      }
      const nearBottom =
        window.innerHeight + scrollY >=
        document.documentElement.scrollHeight - 80;
      if (nearBottom) {
        setActiveSection("system-monitoring");
      }
    };

    window.addEventListener("scroll", handleScrollBounds, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleScrollBounds);
    };
  }, [setActiveSection]);

  // Attempt live backend hydration when authenticated with an admin JWT
  useEffect(() => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("celengance_token")
        : null;
    if (!token || token === "demo-token") return;

    adminApi
      .dashboard()
      .then((res) => {
        const d = res.data?.data;
        if (!d) return;
        if (typeof d.daily_active_members === "number") {
          setActiveToday(d.daily_active_members);
        }
        if (typeof d.active_savings_plans === "number") {
          setActiveSavingsPlan(d.active_savings_plans);
        }
        if (typeof d.pending_ai_reviews === "number") {
          setAiReviewPending(d.pending_ai_reviews);
        }
        if (typeof d.goal_success_rate === "number") {
          setGoalsAchievedPct(d.goal_success_rate);
        }
        if (
          Array.isArray(d.daily_active_members_trend) &&
          d.daily_active_members_trend.length > 0
        ) {
          const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
          const mapped: DailyActivityPoint[] = d.daily_active_members_trend.map(
            (row: { date: string; active_members: number }, idx: number) => {
              const dt = new Date(`${row.date}T00:00:00`);
              const label = Number.isNaN(dt.getTime())
                ? dayLabels[idx % 7]
                : dt.toLocaleDateString("en-US", { weekday: "short" });
              return {
                day: label,
                users: Number(row.active_members) || 0,
              };
            }
          );
          setActivityData(mapped);
        }
      })
      .catch(() => {});

    adminApi
      .members()
      .then((res) => {
        const rows = res.data?.data?.members;
        if (!Array.isArray(rows) || rows.length === 0) return;
        const mapped: AdminUserRow[] = rows.map(
          (m: {
            id: number;
            name: string;
            email: string;
            created_at?: string;
            status?: string;
          }) => ({
            id: Number(m.id),
            name: m.name || "User",
            email: m.email || "",
            dateJoined: formatShortDate(m.created_at),
            status: normalizeStatus(m.status),
          })
        );
        setUsers(mapped);
      })
      .catch(() => {});

    adminApi
      .notificationsHistory()
      .then((res) => {
        const rows = res.data?.data;
        if (!Array.isArray(rows) || rows.length === 0) return;
        const mapped: NotificationLogItem[] = rows.map(
          (n: {
            id: number | string;
            title: string;
            body: string;
            created_at?: string;
            target?: string;
          }) => {
            const d = n.created_at ? new Date(n.created_at) : null;
            const timeLabel =
              d && !Number.isNaN(d.getTime())
                ? `${String(d.getHours()).padStart(2, "0")}.${String(
                    d.getMinutes()
                  ).padStart(2, "0")}`
                : "Recent";
            return {
              id: String(n.id),
              title: n.title,
              message: n.body,
              sentAt: timeLabel,
              target: n.target === "all_users" ? "All Users" : "System",
            };
          }
        );
        setNotificationHistory(mapped);
      })
      .catch(() => {});
  }, []);

  const totalUsersCount = users.length;
  const activeUsersCount = useMemo(
    () => users.filter((u) => u.status === "Active").length,
    [users]
  );

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      const matchesQuery =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === "All Status" || u.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [users, userSearch, statusFilter]);

  async function handleToggleUserStatus(
    user: AdminUserRow,
    targetAction: "Suspended" | "Blocked"
  ) {
    const nextStatus: MemberStatus =
      user.status === targetAction ? "Active" : targetAction;

    setUsers((prev) =>
      prev.map((row) =>
        row.id === user.id ? { ...row, status: nextStatus } : row
      )
    );

    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("celengance_token")
        : null;
    if (token && token !== "demo-token") {
      try {
        await adminApi.setMemberStatus(
          user.id,
          {
            status:
              nextStatus === "Active"
                ? "active"
                : nextStatus === "Suspended"
                  ? "suspended"
                  : "blocked",
          }
        );
      } catch {
        // Keep optimistic UI state when backend is unavailable
      }
    }

    showToast(`${user.name} status updated to ${nextStatus}.`);
  }

  async function handleSendAnnouncement(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const title = notifTitle.trim();
    const message = notifBody.trim();
    if (!title || !message) return;

    setSendingNotif(true);

    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("celengance_token")
        : null;
    if (token && token !== "demo-token") {
      try {
        await adminApi.sendAnnouncement({ title, body: message });
      } catch {
        // Keep optimistic UI history entry
      }
    }

    const entry: NotificationLogItem = {
      id: `notif-${Date.now()}`,
      title,
      message,
      sentAt: formatNowTime(),
      target: "All Users",
    };

    setNotificationHistory((prev) => [entry, ...prev]);
    setNotifTitle("");
    setNotifBody("");
    setSendingNotif(false);
    showToast("Announcement sent to all users.");
  }

  const kpiCards = [
    {
      id: "total-users",
      label: "Total Users",
      value: String(totalUsersCount),
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="10" cy="7" r="4" />
          <path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
    },
    {
      id: "active-users",
      label: "Active Users",
      value: String(activeUsersCount),
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m5 12 4 4L19 6" />
          <circle cx="12" cy="12" r="9" />
        </svg>
      ),
    },
    {
      id: "active-today",
      label: "Active Today",
      value: String(activeToday),
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 12h4l3-8 4 16 3-8h4" />
        </svg>
      ),
    },
    {
      id: "active-savings-plans",
      label: "Active Savings Plans",
      value: String(activeSavingsPlan),
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M8 12h8M12 8v8" />
        </svg>
      ),
    },
    {
      id: "pending-ai-reviews",
      label: "Pending AI Reviews",
      value: String(aiReviewPending),
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 8v4l3 2" />
          <circle cx="12" cy="12" r="9" />
        </svg>
      ),
    },
    {
      id: "goals-achieved",
      label: "Goals Achieved",
      value: `${goalsAchievedPct}%`,
      icon: (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="5" />
          <circle cx="12" cy="12" r="1" />
        </svg>
      ),
    },
  ];

  const aiMonitorCards = [
    {
      id: "ai-review-pending",
      label: "Pending Reviews",
      value: String(aiReviewPending),
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 8v4l3 2" />
          <circle cx="12" cy="12" r="9" />
        </svg>
      ),
    },
    {
      id: "ai-activity",
      label: "Daily Active Members",
      value: String(activeToday),
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 12h4l3-8 4 16 3-8h4" />
        </svg>
      ),
    },
    {
      id: "ai-savings-plans",
      label: "Active Savings Plans",
      value: String(activeSavingsPlan),
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M8 12h8M12 8v8" />
        </svg>
      ),
    },
    {
      id: "ai-goal-success",
      label: "Goal Success Rate",
      value: `${goalsAchievedPct}%`,
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="5" />
          <circle cx="12" cy="12" r="1" />
        </svg>
      ),
    },
  ];

  return (
    <main className="mx-auto max-w-[1160px] px-6 pb-16 pt-6 sm:px-8 lg:px-10">
      {/* TOP HEADER BAR & GREETING */}
      <header
        id="dashboard"
        className="flex scroll-mt-6 items-start justify-between gap-4"
      >
        <div>
          <p className="text-[12.5px] font-medium text-[#6f7f76]">
            Sunday, 20 September 2026{" "}
            <span className="mx-1 text-[#2d8a4e]">•</span>
            <span className="font-semibold text-[#2d8a4e]">System Online</span>
          </p>
          <h1 className="mt-0.5 text-[30px] font-extrabold leading-tight tracking-[-0.03em] text-[#0e261a] sm:text-[36px]">
            Good morning, Admin!
          </h1>
        </div>

        {/* Right: Admin Avatar Pill */}
        <div className="flex shrink-0 items-center gap-2.5 pt-1">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#c9d3cc] text-[13.5px] font-extrabold text-[#10241a]">
            A
          </span>
          <span className="text-[13.5px] font-semibold text-[#182a20]">
            Admin
          </span>
        </div>
      </header>

      {/* SECTION 1: 6 KPI SUMMARY CARDS (3 COLUMNS x 2 ROWS) */}
      <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpiCards.map((card) => (
          <div
            key={card.id}
            className="flex items-center gap-4 rounded-2xl border border-emerald-100/80 bg-emerald-50/50 p-5 shadow-[0_8px_24px_rgba(20,51,38,0.03)] transition-shadow hover:shadow-[0_12px_28px_rgba(20,51,38,0.06)]"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/85 text-[#0f261b] shadow-2xs">
              {card.icon}
            </div>
            <div>
              <p className="text-[12px] font-semibold text-[#2d8a4e]">
                {card.label}
              </p>
              <p className="mt-0.5 text-[24px] font-extrabold leading-none tracking-tight text-[#0e261a]">
                {card.value}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* SECTION 2: USER ACTIVITY BAR CHART & NEWEST ACTIVITIES */}
      <section className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: User Activity (The past 7 days) */}
        <div className="rounded-[28px] border border-slate-100 bg-white p-6 shadow-sm lg:col-span-7">
          <div className="flex items-baseline gap-2.5">
            <h2 className="text-[17px] font-extrabold text-[#10241a]">
              User Activity
            </h2>
            <span className="text-[12.5px] font-medium text-[#7b8a82]">
              The past 7 days
            </span>
          </div>

          <UserActivityBarChart data={activityData} />
        </div>

        {/* Right: Newest Activities */}
        <div className="rounded-[28px] border border-slate-100 bg-white p-6 shadow-sm lg:col-span-5">
          <h2 className="text-[17px] font-extrabold text-[#10241a]">
            Newest Activities
          </h2>

          <div className="mt-4 divide-y divide-slate-100">
            {NEWEST_ACTIVITIES.map((act) => (
              <div
                key={act.id}
                className="flex items-start justify-between gap-4 py-4 first:pt-2 last:pb-1"
              >
                <div className="min-w-0">
                  <p className="text-[13.5px] font-bold text-[#10241a]">
                    {act.title}
                  </p>
                  <p className="mt-0.5 text-[11.5px] font-medium text-[#7b8a82]">
                    {act.subtitle}
                  </p>
                </div>
                <span className="shrink-0 text-[12px] font-semibold text-[#7b8a82]">
                  {act.time}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: USER MANAGEMENT */}
      <section id="user-management" className="mt-10 scroll-mt-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex-1">
            <h2 className="text-[20px] font-extrabold tracking-tight text-[#0e261a]">
              User Management
            </h2>

            {/* Search Capsule */}
            <div className="relative mt-3 max-w-md">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a9790]"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                suppressHydrationWarning
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search name or email..."
                aria-label="Search user name or email"
                className="h-10 w-full rounded-full border border-slate-200/80 bg-white pl-10 pr-4 text-[13px] text-[#10241a] shadow-2xs placeholder:text-[#8f9b94] focus:border-[#1b4332] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
              />
            </div>
          </div>

          {/* User Status Filter */}
          <div className="flex flex-wrap items-center gap-2.5 sm:items-end">
            <select
              suppressHydrationWarning
              aria-label="Filter users by status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value as "All Status" | MemberStatus
                )
              }
              className="h-9 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#1d2f25] shadow-2xs focus:border-[#1b4332] focus:outline-none"
            >
              <option value="All Status">All Status</option>
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
              <option value="Blocked">Blocked</option>
            </select>
          </div>
        </div>

        {/* Users Table Card */}
        <div className="mt-4 rounded-[28px] border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="overflow-x-auto">
            <div className="min-w-[620px]">
              {/* Soft Grey Header Bar */}
              <div className="grid grid-cols-[1.6fr_1fr_0.9fr_1.1fr] items-center rounded-2xl bg-[#eceeed]/75 px-5 py-3 text-[12px] font-semibold text-[#77857d]">
                <span>User</span>
                <span className="text-center">Date Joined</span>
                <span className="text-center">Status</span>
                <span className="text-right">Action</span>
              </div>

              {/* Rows */}
              <div className="mt-1 divide-y divide-slate-100/80">
                {filteredUsers.length === 0 ? (
                  <p className="py-10 text-center text-sm text-[#76867e]">
                    No users match your search or status filter.
                  </p>
                ) : (
                  filteredUsers.map((row) => {
                    const statusBadgeClass =
                      row.status === "Active"
                        ? "bg-[#d8f3dc] text-[#1f6e3d]"
                        : row.status === "Suspended"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-rose-100 text-rose-700";

                    return (
                      <div
                        key={row.id}
                        className="grid grid-cols-[1.6fr_1fr_0.9fr_1.1fr] items-center px-5 py-3.5 transition-colors hover:bg-[#fafcfa]"
                      >
                        {/* User Avatar + Name & Email */}
                        <div className="flex min-w-0 items-center gap-3 pr-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e6efe8] text-xs font-extrabold text-[#1b4332]">
                            {row.name.charAt(0).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[13.5px] font-bold text-[#10241a]">
                              {row.name}
                            </p>
                            <p className="truncate text-[11.5px] text-[#7c8b83]">
                              {row.email}
                            </p>
                          </div>
                        </div>

                        {/* Date Joined */}
                        <div className="text-center text-[12.5px] font-medium text-[#6f7f76]">
                          {row.dateJoined}
                        </div>

                        {/* Status Pill */}
                        <div className="flex justify-center">
                          <span
                            className={`inline-flex rounded-full px-3.5 py-1 text-[11px] font-bold ${statusBadgeClass}`}
                          >
                            {row.status}
                          </span>
                        </div>

                        {/* Interactive Actions: Suspend & Block */}
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            suppressHydrationWarning
                            onClick={() =>
                              handleToggleUserStatus(row, "Suspended")
                            }
                            className={`rounded-lg border px-3 py-1 text-[11px] font-semibold transition-colors ${
                              row.status === "Suspended"
                                ? "border-amber-300 bg-amber-50 text-amber-800"
                                : "border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:bg-amber-50/70 hover:text-amber-800"
                            }`}
                          >
                            {row.status === "Suspended"
                              ? "Activate"
                              : "Suspend"}
                          </button>

                          <button
                            type="button"
                            suppressHydrationWarning
                            onClick={() =>
                              handleToggleUserStatus(row, "Blocked")
                            }
                            className={`rounded-lg border px-3 py-1 text-[11px] font-semibold transition-colors ${
                              row.status === "Blocked"
                                ? "border-rose-300 bg-rose-50 text-rose-700"
                                : "border-rose-200 bg-white text-rose-500 hover:bg-rose-50 hover:text-rose-700"
                            }`}
                          >
                            {row.status === "Blocked" ? "Unblock" : "Block"}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: AI CONSULTANT MONITORING */}
      <section id="ai-consultant" className="mt-10 scroll-mt-8">
        <h2 className="text-[20px] font-extrabold tracking-tight text-[#0e261a]">
          AI Consultant Monitoring
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {aiMonitorCards.map((card) => (
            <div
              key={card.id}
              className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-[#9e3b4e]">
                {card.icon}
              </div>
              <div>
                <p className="text-[11.5px] font-semibold text-[#788880]">
                  {card.label}
                </p>
                <p className="mt-0.5 text-[22px] font-extrabold leading-none tracking-tight text-[#d96b7e]">
                  {card.value}
                </p>
              </div>
            </div>
          ))}
        </div>

        <AdminAiReviewSection />
      </section>

      {/* SECTION 5: NOTIFICATIONS & ADMIN ANNOUNCEMENT */}
      <section className="mt-10">
        <h2 className="text-[20px] font-extrabold tracking-tight text-[#0e261a]">
          Notifications
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Left: Admin Announcement Form */}
          <form
            onSubmit={handleSendAnnouncement}
            className="flex flex-col justify-between rounded-[28px] border border-slate-100 bg-white p-6 shadow-sm"
          >
            <div>
              <div className="rounded-xl border border-emerald-100 bg-emerald-50/75 px-4 py-2.5 text-center text-xs font-bold text-[#1b4332]">
                Admin Announcement
              </div>

              <div className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="notif-title"
                    className="mb-1.5 block text-xs font-semibold text-[#1d2f25]"
                  >
                    Notification Title
                  </label>
                  <input
                    id="notif-title"
                    type="text"
                    required
                    suppressHydrationWarning
                    value={notifTitle}
                    onChange={(e) => setNotifTitle(e.target.value)}
                    placeholder="Example: System Maintenance"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-[#10241a] placeholder:text-slate-400 focus:border-[#1b4332] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="notif-body"
                    className="mb-1.5 block text-xs font-semibold text-[#1d2f25]"
                  >
                    Message Content
                  </label>
                  <textarea
                    id="notif-body"
                    rows={4}
                    required
                    suppressHydrationWarning
                    value={notifBody}
                    onChange={(e) => setNotifBody(e.target.value)}
                    placeholder="Enter information for the user..."
                    className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#10241a] placeholder:text-slate-400 focus:border-[#1b4332] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              suppressHydrationWarning
              disabled={sendingNotif}
              className="mt-5 w-full rounded-xl bg-[#1b4332] py-3 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#143326] disabled:opacity-65"
            >
              {sendingNotif ? "Sending..." : "Send Information"}
            </button>
          </form>

          {/* Right: Notification History (Real-Time Updates) */}
          <div className="flex min-h-[320px] flex-col rounded-[28px] border border-slate-100 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-extrabold text-[#10241a]">
                Notification History
              </h3>
              <span className="rounded-full bg-[#f0f7f2] px-3 py-1 text-[11px] font-bold text-[#1b4332]">
                {notificationHistory.length} sent
              </span>
            </div>

            {notificationHistory.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-[#2d6a4f]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                  </svg>
                </div>
                <p className="mt-3 text-xs font-semibold text-[#55675e]">
                  No announcements sent yet
                </p>
                <p className="mt-1 max-w-xs text-[11.5px] text-[#83928a]">
                  Fill out the Admin Announcement form on the left and click
                  &ldquo;Send Information&rdquo; to broadcast to users.
                </p>
              </div>
            ) : (
              <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1">
                {notificationHistory.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-slate-100 bg-[#f9fbf9] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-[13.5px] font-bold text-[#10241a]">
                        {item.title}
                      </p>
                      <span className="shrink-0 text-[11px] font-semibold text-[#7b8a82]">
                        {item.sentAt}
                      </span>
                    </div>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-[#5c6d64]">
                      {item.message}
                    </p>
                    <span className="mt-2 inline-flex rounded-full bg-[#d8f3dc]/80 px-2.5 py-0.5 text-[10.5px] font-bold text-[#1b4332]">
                      {item.target}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 6: SYSTEM MONITORING */}
      <section id="system-monitoring" className="mt-10 scroll-mt-8">
        <h2 className="text-[20px] font-extrabold tracking-tight text-[#0e261a]">
          System Monitoring
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Left: Service Status */}
          <div className="rounded-[28px] border border-slate-100 bg-white p-6 shadow-sm">
            <h3 className="text-[15.5px] font-extrabold text-[#10241a]">
              Service Status
            </h3>

            <div className="mt-4 divide-y divide-slate-100 text-[13.5px]">
              <div className="flex items-center justify-between py-3.5">
                <span className="font-semibold text-[#1f3128]">
                  Backend Server
                </span>
                <span className="font-bold text-[#2d8a4e]">Online</span>
              </div>
              <div className="flex items-center justify-between py-3.5">
                <span className="font-semibold text-[#1f3128]">Database</span>
                <span className="font-bold text-[#2d8a4e]">Connected</span>
              </div>
              <div className="flex items-center justify-between py-3.5">
                <span className="font-semibold text-[#1f3128]">
                  AI Consultant
                </span>
                <span className="font-bold text-[#2d8a4e]">Running</span>
              </div>
            </div>
          </div>

          {/* Right: Log and Backup */}
          <div className="rounded-[28px] border border-slate-100 bg-white p-6 shadow-sm">
            <h3 className="text-[15.5px] font-extrabold text-[#10241a]">
              Log and Backup
            </h3>

            <div className="mt-4 divide-y divide-slate-100 text-[13.5px]">
              <div className="flex items-center justify-between py-3.5">
                <span className="font-semibold text-[#1f3128]">
                  Backup Database
                </span>
                <span className="font-semibold text-[#6e7e76]">
                  17 Nov, 02.00
                </span>
              </div>
              <div className="flex items-center justify-between py-3.5">
                <span className="font-semibold text-[#1f3128]">
                  App error within 24 hours
                </span>
                <span className="font-extrabold text-[#10241a]">0</span>
              </div>
              <div className="flex items-center justify-between py-3.5">
                <span className="font-semibold text-[#1f3128]">
                  Last admin login
                </span>
                <span className="font-semibold text-[#2d8a4e]">Just Now</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Subtle Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 rounded-2xl bg-[#1b4332] px-5 py-3 text-xs font-semibold text-white shadow-xl"
        >
          ✓ {toastMessage}
        </div>
      )}
    </main>
  );
}
