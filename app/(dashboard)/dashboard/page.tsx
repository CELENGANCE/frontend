"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ExpenseDonutChart, {
  ExpenseSlice,
} from "@/components/dashboard/ExpenseDonutChart";
import {
  dashboardApi,
  goalsApi,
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

const EXPENSE_DATA_BY_PERIOD: Record<
  PeriodKey,
  { total: number; slices: ExpenseSlice[] }
> = {
  "This Month": {
    total: 8300000,
    slices: [
      { name: "Food & Dining", percentage: 28, amount: 2324000, color: "#f472b6" },
      { name: "Transportation", percentage: 18, amount: 1494000, color: "#fb7185" },
      { name: "Shopping", percentage: 15, amount: 1245000, color: "#fb923c" },
      { name: "Bills & Utilities", percentage: 12, amount: 996000, color: "#facc15" },
      { name: "Entertainment", percentage: 8, amount: 664000, color: "#c4b5fd" },
      { name: "Others", percentage: 19, amount: 1577000, color: "#b6c0ba" },
    ],
  },
  "Last Month": {
    total: 7650000,
    slices: [
      { name: "Food & Dining", percentage: 25, amount: 1912500, color: "#f472b6" },
      { name: "Transportation", percentage: 20, amount: 1530000, color: "#fb7185" },
      { name: "Shopping", percentage: 17, amount: 1300500, color: "#fb923c" },
      { name: "Bills & Utilities", percentage: 14, amount: 1071000, color: "#facc15" },
      { name: "Entertainment", percentage: 9, amount: 688500, color: "#c4b5fd" },
      { name: "Others", percentage: 15, amount: 1147500, color: "#b6c0ba" },
    ],
  },
  "This Quarter": {
    total: 23900000,
    slices: [
      { name: "Food & Dining", percentage: 27, amount: 6453000, color: "#f472b6" },
      { name: "Transportation", percentage: 19, amount: 4541000, color: "#fb7185" },
      { name: "Shopping", percentage: 16, amount: 3824000, color: "#fb923c" },
      { name: "Bills & Utilities", percentage: 13, amount: 3107000, color: "#facc15" },
      { name: "Entertainment", percentage: 8, amount: 1912000, color: "#c4b5fd" },
      { name: "Others", percentage: 17, amount: 4063000, color: "#b6c0ba" },
    ],
  },
};

const DEFAULT_RECENT_TRANSACTIONS: RecentTxItem[] = [
  {
    id: "tx-1",
    title: "Starbucks",
    category: "Food & Dining",
    amountLabel: "-Rp 75.000",
    timeLabel: "Today, 09:24",
    circleBg: "#f5c4e2",
  },
  {
    id: "tx-2",
    title: "Gojek",
    category: "Transportation",
    amountLabel: "-Rp 32.000",
    timeLabel: "Today, 08:12",
    circleBg: "#fba5a5",
  },
  {
    id: "tx-3",
    title: "Salary",
    category: "Income",
    amountLabel: "-Rp 12.500.000",
    timeLabel: "Yesterday, 17:00",
    circleBg: "#bbf7c4",
  },
  {
    id: "tx-4",
    title: "Disney+",
    category: "Entertainment",
    amountLabel: "-Rp 54.000",
    timeLabel: "16 Sep 2026",
    circleBg: "#ddd6fe",
  },
];

function formatRupiah(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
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

export default function DashboardPage() {
  const router = useRouter();
  const [userName] = useState<string>(() => getStoredDisplayName());
  const [searchQuery, setSearchQuery] = useState("");
  const [hideBalance, setHideBalance] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodKey>("This Month");
  const [showNotifPopover, setShowNotifPopover] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Core Financial Metrics (default matching reference mockup, hydrated via backend services)
  const [balance, setBalance] = useState(4200000);
  const [monthlyIncome, setMonthlyIncome] = useState(12500000);
  const [monthlyExpenses, setMonthlyExpenses] = useState(8300000);
  const [monthlySavings, setMonthlySavings] = useState(4200000);
  const [investments] = useState(6100000);

  const [goalSaved, setGoalSaved] = useState(120000000);
  const [goalTarget, setGoalTarget] = useState(200000000);
  const [transactions, setTransactions] = useState<RecentTxItem[]>(
    DEFAULT_RECENT_TRANSACTIONS
  );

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
    if (!token || token === "demo-token") return;

    dashboardApi
      .summary()
      .then((res) => {
        const summary = res.data?.data;
        if (!summary) return;
        const inc = Number(summary.income);
        const exp = Number(summary.expense);
        const bal = Number(summary.balance);
        if (inc > 0) setMonthlyIncome(inc);
        if (exp > 0) setMonthlyExpenses(exp);
        if (bal > 0) setBalance(bal);
        if (inc > 0 && exp >= 0 && inc > exp) setMonthlySavings(inc - exp);
      })
      .catch(() => {
        // Keep seeded defaults when API is unreachable
      });

    goalsApi
      .list()
      .then((res) => {
        const list = res.data?.data;
        if (!Array.isArray(list) || list.length === 0) return;
        const totalCurrent = list.reduce(
          (sum, g) => sum + (Number(g.current_amount) || 0),
          0
        );
        const totalTarget = list.reduce(
          (sum, g) => sum + (Number(g.target_amount) || 0),
          0
        );
        if (totalTarget > 0) {
          setGoalSaved(totalCurrent);
          setGoalTarget(totalTarget);
        }
      })
      .catch(() => {});

    transactionsApi
      .list()
      .then((res) => {
        const list = res.data?.data;
        if (!Array.isArray(list) || list.length === 0) return;
        const mapped: RecentTxItem[] = list.slice(0, 4).map((tx) => ({
          id: String(tx.id),
          title: tx.description || tx.category_name || "Transaction",
          category:
            tx.category_name || (tx.type === "income" ? "Income" : "Others"),
          amountLabel: `${tx.type === "income" ? "+" : "-"}${formatRupiah(
            Number(tx.amount) || 0
          )}`,
          timeLabel: tx.transaction_date?.slice(0, 10) || "Recent",
          circleBg: getCategoryCircleColor(tx.category_name || "", tx.type),
        }));
        setTransactions(mapped);
      })
      .catch(() => {});
  }, [router]);

  const goalPercentage = useMemo(() => {
    if (goalTarget <= 0) return 0;
    return Math.min(100, Math.round((goalSaved / goalTarget) * 100));
  }, [goalSaved, goalTarget]);

  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return transactions;
    return transactions.filter(
      (tx) =>
        tx.title.toLowerCase().includes(q) ||
        tx.category.toLowerCase().includes(q) ||
        tx.timeLabel.toLowerCase().includes(q)
    );
  }, [searchQuery, transactions]);

  const activePeriodData = EXPENSE_DATA_BY_PERIOD[selectedPeriod];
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
      trend: "↑ 8% from last month",
      barColor: "bg-[#2d8a4e]",
      labelColor: "text-[#2d8a4e]",
      trendColor: "text-[#2d8a4e]",
    },
    {
      id: "expenses",
      label: "Monthly Expenses",
      value: formatRupiah(monthlyExpenses),
      trend: "↑ 8% from last month",
      barColor: "bg-[#fb6f92]",
      labelColor: "text-[#fb6f92]",
      trendColor: "text-[#fb6f92]",
    },
    {
      id: "savings",
      label: "Monthly Savings",
      value: formatRupiah(monthlySavings),
      trend: "↑ 20% from last month",
      barColor: "bg-[#1b4332]",
      labelColor: "text-[#1b4332]",
      trendColor: "text-[#2d6a4f]",
    },
    {
      id: "investments",
      label: "Investments",
      value: formatRupiah(investments),
      trend: "↑ 15% from last month",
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
              onClick={() => {
                setShowNotifPopover((prev) => !prev);
                setShowUserMenu(false);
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
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-400 ring-2 ring-[#fcfdfc]" />
            </button>

            {showNotifPopover && (
              <div className="absolute right-0 z-30 mt-2 w-72 rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_18px_46px_rgba(20,51,38,0.12)]">
                <p className="text-xs font-bold text-[#10241a]">Notifications</p>
                <div className="mt-2.5 space-y-2 text-xs">
                  <div className="rounded-xl bg-rose-50/80 p-2.5 text-[#5b3843]">
                    <strong className="text-rose-500">AI Insight:</strong> Food
                    spending increased 12% this month.
                  </div>
                  <div className="rounded-xl bg-emerald-50/70 p-2.5 text-[#1b4332]">
                    <strong>Goals:</strong> Total progress reached{" "}
                    {goalPercentage}%.
                  </div>
                </div>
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

      {/* GREETING SECTION */}
      <section className="mt-6">
        <p className="text-[12.5px] font-medium text-[#6f7f76]">
          Sunday, 20 September 2026
        </p>
        <h1 className="mt-0.5 text-[30px] font-extrabold leading-tight tracking-[-0.03em] text-[#0e261a] sm:text-[36px]">
          Good morning, {userName}!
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
                82
              </span>
              <span className="rounded-full bg-[#d8f3dc] px-2.5 py-0.5 text-[11px] font-bold text-[#1f6e3d]">
                Excellent
              </span>
              <span className="text-[11.5px] font-semibold text-[#2d8a4e]">
                ↑ 5% from last month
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
              <span>Target: Dec 2028</span>
              <span>1y 3m left</span>
            </div>
          </div>
        </div>

        {/* Card 3 (Right): AI Recommendation (Soft Blush Pink) */}
        <div className="flex flex-col justify-between rounded-[24px] border border-rose-100 bg-rose-50/80 p-5 shadow-[0_10px_28px_rgba(251,111,146,0.08)] lg:col-span-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#fb6f92]">
              <span className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-white text-[10px] text-[#fb6f92] shadow-2xs">
                ✦
              </span>
              <span>AI Recommendation</span>
            </div>

            <h2 className="mt-3 text-[15.5px] font-extrabold leading-snug text-[#111c16]">
              Your spending on food increased 12% this month
            </h2>
          </div>

          <div className="mt-5 flex items-end justify-between gap-3">
            <p className="max-w-[175px] text-[11.5px] leading-snug text-[#79686e]">
              Try reducing dining expenses to reach your goals faster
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
              {activePeriodData.slices.map((slice) => (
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
                No transactions match &ldquo;{searchQuery}&rdquo;.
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
