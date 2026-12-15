"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ExpenseDonutChart, {
  ExpenseSlice,
} from "@/components/dashboard/ExpenseDonutChart";
import {
  aiApi,
  ApiNotification,
  ApiTransaction,
  dashboardApi,
  FinancialHealth,
  getApiErrorMessage,
  goalsApi,
  notificationsApi,
  transactionsApi,
} from "@/services/api";

interface RecentTxItem {
  id: string;
  title: string;
  category: string;
  amountLabel: string;
  timeLabel: string;
  circleBg: string;
}

type PeriodKey = "This Month" | "Last Month" | "This Quarter";

const EXPENSE_COLORS = [
  "#f472b6",
  "#fb7185",
  "#fb923c",
  "#facc15",
  "#c4b5fd",
  "#b6c0ba",
];

function isInPeriod(value: string, period: PeriodKey, now = new Date()): boolean {
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return false;
  if (period === "This Month") {
    return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
  }
  if (period === "Last Month") {
    const previousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    return date.getFullYear() === previousMonth.getFullYear() &&
      date.getMonth() === previousMonth.getMonth();
  }
  const quarterStartMonth = Math.floor(now.getMonth() / 3) * 3;
  return date >= new Date(now.getFullYear(), quarterStartMonth, 1) &&
    date <= now;
}

function getExpenseBreakdown(
  transactions: ApiTransaction[],
  period: PeriodKey,
): { total: number; slices: ExpenseSlice[] } {
  const totals = new Map<string, number>();
  transactions
    .filter((transaction) =>
      transaction.type === "expense" &&
      isInPeriod(transaction.transaction_date, period)
    )
    .forEach((transaction) => {
      const category = transaction.category_name || "Others";
      totals.set(category, (totals.get(category) ?? 0) + Number(transaction.amount || 0));
    });

  const total = [...totals.values()].reduce((sum, amount) => sum + amount, 0);
  const slices = [...totals.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, amount], index) => ({
      name,
      amount,
      percentage: total > 0 ? Math.round((amount / total) * 100) : 0,
      color: EXPENSE_COLORS[index % EXPENSE_COLORS.length],
    }));

  return { total, slices };
}

function formatRupiah(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

function getFinancialHealthBadgeClass(score: number | null): string {
  if (score === null) return "bg-slate-100 text-slate-600";
  if (score >= 90) return "bg-[#d8f3dc] text-[#1f6e3d]";
  if (score >= 70) return "bg-emerald-100 text-emerald-800";
  if (score >= 50) return "bg-amber-100 text-amber-800";
  return "bg-rose-100 text-rose-800";
}

function getCategoryCircleColor(category: string, type: "income" | "expense") {
  if (type === "income") return "#bbf7c4";
  const lower = category.toLowerCase();
  if (lower.includes("food") || lower.includes("makan")) return "#f5c4e2";
  if (lower.includes("transport")) return "#fba5a5";
  if (lower.includes("entertain") || lower.includes("hiburan")) return "#ddd6fe";
  return "#fde68a";
}

function getStoredDisplayName(): string {
  if (typeof window === "undefined") return "User";
  try {
    const raw = localStorage.getItem("celengance_user");
    if (!raw) return "User";
    const parsed = JSON.parse(raw) as { name?: string };
    const first = parsed.name?.trim().split(/\s+/)[0];
    return first || "User";
  } catch {
    return "User";
  }
}

function subscribeToDisplayNameChange(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

export default function DashboardPage() {
  const router = useRouter();
  const userName = useSyncExternalStore(
    subscribeToDisplayNameChange,
    getStoredDisplayName,
    () => "User",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [hideBalance, setHideBalance] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodKey>("This Month");
  const [showNotifPopover, setShowNotifPopover] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const [balance, setBalance] = useState(0);
  const [activeGoals, setActiveGoals] = useState(0);
  const [goalSaved, setGoalSaved] = useState(0);
  const [goalTarget, setGoalTarget] = useState(0);
  const [goalDeadline, setGoalDeadline] = useState<string | null>(null);
  const [allTransactions, setAllTransactions] = useState<ApiTransaction[]>([]);
  const [financialHealth, setFinancialHealth] = useState<FinancialHealth | null>(null);
  const [isFinancialHealthLoading, setIsFinancialHealthLoading] = useState(true);
  const [notifications, setNotifications] = useState<ApiNotification[] | null>(null);
  const [dataError, setDataError] = useState("");

  useEffect(() => {
    const storedUser = localStorage.getItem("celengance_user");
    if (storedUser) {
      try {
        const user = JSON.parse(storedUser) as { role?: string };
        if (user.role === "admin") {
          router.replace("/admin");
          return;
        }
      } catch {
        // Continue to the user dashboard when stored user data is invalid.
      }
    }

    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("celengance_token")
        : null;
    if (!token) {
      router.replace("/sign-in");
      return;
    }
    Promise.allSettled([
      dashboardApi.summary(),
      goalsApi.list(),
      transactionsApi.list(),
      aiApi.financialHealth(),
    ]).then(([summaryResult, goalsResult, transactionsResult, healthResult]) => {
      const errors: string[] = [];
      if (summaryResult.status === "fulfilled") {
        setBalance(Number(summaryResult.value.data.data.balance) || 0);
      } else {
        errors.push(getApiErrorMessage(summaryResult.reason, "Ringkasan gagal dimuat."));
      }

      if (goalsResult.status === "fulfilled") {
        const list = goalsResult.value.data.data;
        setActiveGoals(list.length);
        setGoalSaved(list.reduce((sum, goal) => sum + Number(goal.current_amount || 0), 0));
        setGoalTarget(list.reduce((sum, goal) => sum + Number(goal.target_amount || 0), 0));
        setGoalDeadline(
          list
            .map((goal) => goal.deadline)
            .filter((deadline): deadline is string => Boolean(deadline))
            .sort()[0] ?? null,
        );
      } else {
        errors.push(getApiErrorMessage(goalsResult.reason, "Target tabungan gagal dimuat."));
      }

      if (transactionsResult.status === "fulfilled") {
        setAllTransactions(transactionsResult.value.data.data);
      } else {
        errors.push(getApiErrorMessage(transactionsResult.reason, "Transaksi gagal dimuat."));
      }

      if (healthResult.status === "fulfilled") {
        setFinancialHealth(healthResult.value.data.data);
      } else {
        errors.push(
          getApiErrorMessage(
            healthResult.reason,
            "Skor kesehatan finansial gagal dimuat.",
          ),
        );
      }
      setIsFinancialHealthLoading(false);

      setDataError(errors.join(" "));
    });
  }, [router]);

  const monthlyTransactions = useMemo(
    () => allTransactions.filter((tx) => isInPeriod(tx.transaction_date, "This Month")),
    [allTransactions],
  );
  const monthlyIncome = monthlyTransactions.reduce(
    (sum, tx) => sum + (tx.type === "income" ? Number(tx.amount) : 0),
    0,
  );
  const monthlyExpenses = monthlyTransactions.reduce(
    (sum, tx) => sum + (tx.type === "expense" ? Number(tx.amount) : 0),
    0,
  );
  const monthlySavings = monthlyIncome - monthlyExpenses;

  const goalPercentage = useMemo(() => {
    if (goalTarget <= 0) return 0;
    return Math.min(100, Math.round((goalSaved / goalTarget) * 100));
  }, [goalSaved, goalTarget]);

  const filteredTransactions = useMemo(() => {
    const recent: RecentTxItem[] = [...allTransactions]
      .sort(
        (left, right) =>
          right.transaction_date.slice(0, 10).localeCompare(left.transaction_date.slice(0, 10)) ||
          right.id - left.id,
      )
      .slice(0, 4)
      .map((tx) => ({
        id: String(tx.id),
        title: tx.description || tx.category_name || "Transaction",
        category: tx.category_name || (tx.type === "income" ? "Income" : "Others"),
        amountLabel: `${tx.type === "income" ? "+" : "-"}${formatRupiah(Number(tx.amount) || 0)}`,
        timeLabel: tx.transaction_date?.slice(0, 10) || "",
        circleBg: getCategoryCircleColor(tx.category_name || "", tx.type),
      }));
    const q = searchQuery.trim().toLowerCase();
    if (!q) return recent;
    return recent.filter(
      (tx) =>
        tx.title.toLowerCase().includes(q) ||
        tx.category.toLowerCase().includes(q) ||
        tx.timeLabel.toLowerCase().includes(q)
    );
  }, [searchQuery, allTransactions]);

  const activePeriodData = useMemo(
    () => getExpenseBreakdown(allTransactions, selectedPeriod),
    [allTransactions, selectedPeriod],
  );
  const deadlineLabel = goalDeadline
    ? new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(
        new Date(`${goalDeadline.slice(0, 10)}T00:00:00`),
      )
    : "No deadline set";
  const deadlineRemaining = goalDeadline
    ? Math.max(
        0,
        Math.ceil(
          (new Date(`${goalDeadline.slice(0, 10)}T00:00:00`).getTime() -
            new Date(new Date().toDateString()).getTime()) /
            86400000,
        ),
      )
    : null;
  const initial = userName.charAt(0).toUpperCase() || "U";

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("celengance_token");
      localStorage.removeItem("celengance_user");
    }
    router.push("/");
  };

  const metricCards = [
    {
      id: "income",
      label: "Monthly Income",
      value: formatRupiah(monthlyIncome),
      trend: "Dari transaksi tercatat",
      barColor: "bg-[#2d8a4e]",
      labelColor: "text-[#2d8a4e]",
      trendColor: "text-[#2d8a4e]",
    },
    {
      id: "expenses",
      label: "Monthly Expenses",
      value: formatRupiah(monthlyExpenses),
      trend: "Dari transaksi tercatat",
      barColor: "bg-[#fb6f92]",
      labelColor: "text-[#fb6f92]",
      trendColor: "text-[#fb6f92]",
    },
    {
      id: "savings",
      label: "Monthly Savings",
      value: formatRupiah(monthlySavings),
      trend: "Pendapatan dikurangi pengeluaran",
      barColor: "bg-[#1b4332]",
      labelColor: "text-[#1b4332]",
      trendColor: "text-[#2d6a4f]",
    },
    {
      id: "active-goals",
      label: "Active Savings Goals",
      value: String(activeGoals),
      trend: "Dari target tabungan Anda",
      barColor: "bg-[#143326]",
      labelColor: "text-[#143326]",
      trendColor: "text-[#2d6a4f]",
    },
  ];

  return (
    <main className="mx-auto max-w-[1220px] px-5 pb-12 pt-5 sm:px-8 lg:px-10">
      {/* TOP BAR: Search Capsule Left-Center + Bell & User Avatar Pill Right */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 sm:max-w-[740px]">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8b9891]"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search transactions, goals, or insights..."
            aria-label="Search transactions, goals, or insights"
            className="h-11 w-full rounded-full border border-slate-100/90 bg-white pl-11 pr-5 text-[13.5px] text-[#11241a] shadow-[0_6px_22px_rgba(20,51,38,0.05)] placeholder:text-[#8f9b94] focus:border-[#749c75] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
          />
        </div>

        {/* Right Actions: Bell + User Avatar (U) + Label "User •••" */}
        <div className="flex items-center gap-3.5">
          {/* Notification Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={async () => {
                setShowNotifPopover((prev) => !prev);
                setShowUserMenu(false);
                if (!notifications) {
                  try {
                    const response = await notificationsApi.list();
                    setNotifications(response.data.data);
                  } catch (requestError: unknown) {
                    setDataError(
                      getApiErrorMessage(requestError, "Notifikasi gagal dimuat."),
                    );
                    setNotifications([]);
                  }
                }
              }}
              aria-label="Notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#1f3128] transition-colors hover:bg-white/80"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
            </button>

            {showNotifPopover && (
              <div className="absolute right-0 z-30 mt-2 w-72 rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_18px_46px_rgba(20,51,38,0.12)]">
                <p className="text-xs font-bold text-[#10241a]">Notifications</p>
                {notifications === null ? (
                  <p className="mt-2.5 text-xs text-slate-500">Loading notifications...</p>
                ) : notifications.length ? (
                  <ul className="mt-2.5 max-h-64 space-y-2 overflow-y-auto text-xs">
                    {notifications.slice(0, 5).map((notification) => (
                      <li key={notification.id} className="rounded-xl bg-emerald-50/70 p-2.5 text-[#1b4332]">
                        <strong>{notification.title}</strong>
                        <p className="mt-1">{notification.body}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2.5 text-xs text-slate-500">You have no notifications.</p>
                )}
              </div>
            )}
          </div>

          {/* User Avatar + "User •••" Trigger */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowUserMenu((prev) => !prev);
                setShowNotifPopover(false);
              }}
              className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-white/80"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#c9d3cc] text-[13.5px] font-extrabold text-[#10241a]">
                {initial}
              </span>
              <span className="hidden text-[13.5px] font-semibold text-[#182a20] sm:inline">
                {userName}
              </span>
              <span
                className="text-sm font-bold tracking-widest text-[#56675e]"
                aria-hidden="true"
              >
                •••
              </span>
            </button>

            {showUserMenu && (
              <div className="absolute right-0 z-30 mt-2 w-48 rounded-2xl border border-slate-100 bg-white p-2 shadow-[0_18px_46px_rgba(20,51,38,0.12)]">
                <Link
                  href="/settings"
                  onClick={() => setShowUserMenu(false)}
                  className="block rounded-xl px-3.5 py-2 text-xs font-semibold text-[#1c3025] transition-colors hover:bg-[#f2f8f3]"
                >
                  Settings &amp; Profile
                </Link>
                <Link
                  href="/goals"
                  onClick={() => setShowUserMenu(false)}
                  className="block rounded-xl px-3.5 py-2 text-xs font-semibold text-[#1c3025] transition-colors hover:bg-[#f2f8f3]"
                >
                  Goals Target
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-1 w-full rounded-xl px-3.5 py-2 text-left text-xs font-semibold text-rose-500 transition-colors hover:bg-rose-50"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {dataError && (
        <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
          {dataError}
        </p>
      )}

      {/* GREETING SECTION */}
      <section className="mt-6">
        <h1 className="mt-0.5 text-[30px] font-extrabold leading-tight tracking-[-0.03em] text-[#0e261a] sm:text-[36px]">
          Hello, {userName}!
        </h1>
        <p className="mt-1 text-[13.5px] text-[#6d7d74]">
          Here&apos;s your financial overview today
        </p>
      </section>

      {/* ROW 1: 3 PRIMARY SUMMARY CARDS */}
      <section className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Card 1 (Left): Stacked Soft-Sage Balance Card + Financial Health Score Card */}
        <div className="flex flex-col gap-3 lg:col-span-4">
          {/* Top Sub-Card: Soft Sage Balance */}
          <div className="flex items-center justify-between rounded-[22px] border border-emerald-100/90 bg-emerald-50/70 px-5 py-4 shadow-[0_8px_24px_rgba(20,51,38,0.03)]">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg text-[#143326]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <rect x="2.5" y="5.5" width="19" height="13" rx="2.5" />
                  <circle cx="12" cy="12" r="2.75" />
                  <path d="M6 12h.01M18 12h.01" />
                </svg>
              </span>
              <span className="text-[22px] font-extrabold tracking-tight text-[#0f2419] sm:text-[24px]">
                {hideBalance ? "Rp ••••••••" : formatRupiah(balance)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setHideBalance((prev) => !prev)}
              aria-label={hideBalance ? "Show balance" : "Hide balance"}
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#1f3128] transition-colors hover:bg-emerald-100/70"
            >
              {hideBalance ? (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4.5 w-4.5"
                >
                  <path d="M2.25 12s3.5-6.5 9.75-6.5S21.75 12 21.75 12s-3.5 6.5-9.75 6.5S2.25 12 2.25 12Z" />
                  <circle cx="12" cy="12" r="2.75" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4.5 w-4.5"
                >
                  <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                  <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.25 0 9.75 7 9.75 7a16.8 16.8 0 0 1-3.17 4.22" />
                  <path d="M6.61 6.61A16.5 16.5 0 0 0 2.25 12s3.5 7 9.75 7a9.74 9.74 0 0 0 4.61-1.14" />
                  <line x1="3" y1="3" x2="21" y2="21" />
                </svg>
              )}
            </button>
          </div>

          {/* Bottom Sub-Card: Financial Health Score */}
          <div className="rounded-[22px] border border-slate-100 bg-white px-5 py-4 shadow-[0_10px_28px_rgba(20,51,38,0.04)]">
            <div className="flex items-center gap-1.5 text-[12.5px] font-bold text-[#142a1e]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4 text-[#1b4332]"
                aria-hidden="true"
              >
                <path d="M19.5 12.57 12 20l-7.5-7.43A5 5 0 1 1 12 6a5 5 0 1 1 7.5 6.57Z" />
              </svg>
              <span>Financial Health Score</span>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-2.5">
              <span className="text-[28px] font-extrabold leading-none tracking-tight text-[#0f2419]">
                {financialHealth?.score ?? (isFinancialHealthLoading ? "..." : "--")}
              </span>
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${getFinancialHealthBadgeClass(financialHealth?.score ?? null)}`}>
                {financialHealth?.category ?? (isFinancialHealthLoading ? "Analyzing..." : "Unavailable")}
              </span>
              <span className="text-[11.5px] font-semibold text-[#6d7d74]">
                {financialHealth ? "AI assessment" : "Based on your financial data"}
              </span>
            </div>
          </div>
        </div>

        {/* Card 2 (Middle): Total Goals Progress */}
        <div className="flex flex-col justify-between rounded-[24px] border border-slate-100 bg-white p-5 shadow-[0_10px_28px_rgba(20,51,38,0.04)] lg:col-span-4">
          <div>
            <div className="flex items-center gap-2 text-[13.5px] font-bold text-[#142a1e]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4.5 w-4.5 text-[#1b4332]"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" />
                <circle cx="12" cy="12" r="5" />
                <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
              </svg>
              <span>Total Goals Progress</span>
            </div>

            <p className="mt-3.5 text-[20px] font-extrabold tracking-tight text-[#0f2419]">
              {formatRupiah(goalSaved)}
            </p>
            <p className="mt-0.5 text-[12px] font-medium text-[#7b8a82]">
              of {formatRupiah(goalTarget)}
            </p>
          </div>

          <div className="mt-5">
            <div className="flex items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-rose-50">
                <div
                  className="h-full rounded-full bg-[#2d6a4f] transition-all duration-500"
                  style={{ width: `${goalPercentage}%` }}
                  role="progressbar"
                  aria-valuenow={goalPercentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Total goals progress"
                />
              </div>
              <span className="text-[11.5px] font-bold text-[#2d6a4f]">
                {goalPercentage}%
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between text-[11.5px] font-medium text-[#7b8a82]">
              <span>Target: {deadlineLabel}</span>
              <span>
                {deadlineRemaining === null
                  ? `${activeGoals} active goals`
                  : `${deadlineRemaining} days left`}
              </span>
            </div>
          </div>
        </div>

        {/* Card 3 (Right): AI entry point */}
        <div className="flex flex-col justify-between rounded-[24px] border border-rose-100 bg-rose-50/80 p-5 shadow-[0_10px_28px_rgba(251,111,146,0.08)] lg:col-span-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#fb6f92]">
              <span className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-white text-[10px] text-[#fb6f92] shadow-2xs">
                ✦
              </span>
              <span>AI Financial Assistant</span>
            </div>

            <h2 className="mt-3 text-[15.5px] font-extrabold leading-snug text-[#111c16]">
              Get guidance based on your financial activity
            </h2>
          </div>

          <div className="mt-5 flex items-end justify-between gap-3">
            <p className="max-w-[175px] text-[11.5px] leading-snug text-[#79686e]">
              Ask the assistant about your transactions and savings goals.
            </p>
            <Link
              href="/ai-insight"
              className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-rose-400 px-3.5 py-2 text-[11.5px] font-semibold text-white shadow-[0_6px_14px_rgba(251,113,133,0.28)] transition-colors hover:bg-rose-500"
            >
              <span>View Insight</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ROW 2: 4 HORIZONTAL METRIC CARDS WITH VERTICAL LEFT ACCENT BAR */}
      <section className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metricCards.map((card) => (
          <div
            key={card.id}
            className="flex items-stretch gap-3.5 rounded-[22px] border border-slate-100 bg-white px-5 py-4 shadow-[0_10px_26px_rgba(20,51,38,0.04)]"
          >
            <span
              className={`w-1 shrink-0 rounded-full ${card.barColor}`}
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className={`text-[12px] font-semibold ${card.labelColor}`}>
                {card.label}
              </p>
              <p className="mt-0.5 truncate text-[18.5px] font-extrabold tracking-tight text-[#0f2419]">
                {card.value}
              </p>
              <p
                className={`mt-0.5 text-[11px] font-semibold ${card.trendColor}`}
              >
                {card.trend}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* ROW 3: 2 COLUMNS — EXPENSE BREAKDOWN (7) & RECENT TRANSACTIONS (5) */}
      <section
        id="reports"
        className="mt-5 grid scroll-mt-10 grid-cols-1 gap-5 lg:grid-cols-12"
      >
        {/* Left Column: Expense Breakdown */}
        <div className="rounded-[26px] border border-slate-100 bg-white p-6 shadow-[0_12px_36px_rgba(20,51,38,0.05)] lg:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[18px] font-extrabold text-[#10241a]">
              Expense Breakdown
            </h2>

            <select
              aria-label="Select expense breakdown period"
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value as PeriodKey)}
              className="rounded-xl border border-transparent bg-transparent px-2 py-1 text-[12.5px] font-semibold text-[#6e7e76] transition-colors hover:bg-[#f4f8f5] hover:text-[#1b4332] focus:outline-none"
            >
              <option value="This Month">This Month</option>
              <option value="Last Month">Last Month</option>
              <option value="This Quarter">This Quarter</option>
            </select>
          </div>

          <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-between">
            <ExpenseDonutChart
              data={activePeriodData.slices}
              totalLabel={formatRupiah(activePeriodData.total)}
            />

            {/* 3-Column Legend: Dot+Category | % | Rupiah */}
            <ul className="w-full flex-1 space-y-3">
              {activePeriodData.slices.length === 0 ? (
                <li className="py-8 text-center text-sm text-[#75857d]">
                  No expense transactions recorded for this period.
                </li>
              ) : activePeriodData.slices.map((slice) => (
                <li
                  key={slice.name}
                  className="grid grid-cols-[1fr_auto_auto] items-center gap-3 text-[12.5px]"
                >
                  <span className="flex min-w-0 items-center gap-2.5 text-[#22352b]">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: slice.color }}
                    />
                    <span className="truncate font-medium">{slice.name}</span>
                  </span>
                  <span className="w-10 text-right font-semibold text-[#475950]">
                    {slice.percentage}%
                  </span>
                  <span className="w-[88px] text-right font-bold text-[#10241a]">
                    {formatRupiah(slice.amount)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Column: Recent Transactions */}
        <div className="rounded-[26px] border border-slate-100 bg-white p-6 shadow-[0_12px_36px_rgba(20,51,38,0.05)] lg:col-span-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[18px] font-extrabold text-[#10241a]">
              Recent Transactions
            </h2>

            <Link
              href="/transactions"
              className="rounded-xl bg-[#d8f3dc]/85 px-3.5 py-1.5 text-[12px] font-bold text-[#1b4332] transition-colors hover:bg-[#c5ebd0]"
            >
              View All
            </Link>
          </div>

          <div className="mt-5 space-y-4">
            {filteredTransactions.length === 0 ? (
              <p className="py-10 text-center text-[13px] text-[#75857d]">
                {searchQuery
                  ? `No transactions match “${searchQuery}”.`
                  : "No transactions recorded yet."}
              </p>
            ) : (
              filteredTransactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span
                      className="h-10 w-10 shrink-0 rounded-full"
                      style={{ backgroundColor: tx.circleBg }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-bold text-[#10241a]">
                        {tx.title}
                      </p>
                      <p className="truncate text-[11.5px] font-medium text-[#7b8a82]">
                        {tx.category}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-[13.5px] font-extrabold text-[#0f2419]">
                      {tx.amountLabel}
                    </p>
                    <p className="text-[11px] font-medium text-[#8a9890]">
                      {tx.timeLabel}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* ROW 4: BOTTOM MOTIVATION BANNER */}
      <section className="mt-5">
        <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-rose-100 bg-rose-50/60 p-5 shadow-[0_10px_28px_rgba(251,111,146,0.06)] sm:flex-row sm:items-center sm:px-7">
          <div className="flex items-center gap-4">
            <span
              className="h-11 w-11 shrink-0 rounded-full bg-white shadow-2xs"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-[16.5px] font-extrabold text-[#10241a]">
                You&apos;re on the right track!
              </h2>
              <p className="mt-0.5 text-[12.5px] text-[#6e6468]">
                Keep up your saving habit to reach your goals faster
              </p>
            </div>
          </div>

          <Link
            href="/goals"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-rose-400 px-5 py-2.5 text-[12.5px] font-semibold text-white shadow-[0_8px_18px_rgba(251,113,133,0.28)] transition-colors hover:bg-rose-500"
          >
            <span>View Financial Goals</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
