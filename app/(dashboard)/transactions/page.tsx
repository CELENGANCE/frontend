"use client";

import React, { FormEvent, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Category,
  dashboardApi,
  transactionsApi,
} from "@/services/api";
import {
  TransactionCategory,
  TransactionItem,
  TransactionType,
} from "@/types/transaction";

const INITIAL_TRANSACTIONS: TransactionItem[] = [
  {
    id: "tx-1",
    date: "2026-09-20",
    title: "Starbucks",
    subtitle: "Iced Latte",
    category: "Food & Dining",
    type: "Expense",
    amount: 75000,
    amountDisplayOverride: "- Rp 75.000",
  },
  {
    id: "tx-2",
    date: "2026-09-20",
    title: "Gojek",
    subtitle: "GoRide",
    category: "Transportation",
    type: "Expense",
    amount: 32000,
    amountDisplayOverride: "-Rp 32.000",
  },
  {
    id: "tx-3",
    date: "2026-09-19",
    title: "Salary",
    subtitle: "September Salary",
    category: "Income",
    type: "Income",
    amount: 12500000,
    amountDisplayOverride: "-Rp 12.500.000",
  },
  {
    id: "tx-4",
    date: "2026-09-18",
    title: "Disney+",
    subtitle: "Subscription",
    category: "Entertainment",
    type: "Expense",
    amount: 54000,
    amountDisplayOverride: "-Rp 54.000",
  },
  {
    id: "tx-5",
    date: "2026-09-18",
    title: "Tokopedia",
    subtitle: "Wireless Mouse",
    category: "Shopping",
    type: "Expense",
    amount: 250000,
    amountDisplayOverride: "-Rp 250.000",
  },
  {
    id: "tx-6",
    date: "2026-09-17",
    title: "Shell",
    subtitle: "Fuel",
    category: "Transportation",
    type: "Expense",
    amount: 300000,
    amountDisplayOverride: "-Rp 300.000",
  },
  {
    id: "tx-7",
    date: "2026-09-16",
    title: "McDonald's",
    subtitle: "Big Mac",
    category: "Food & Dining",
    type: "Expense",
    amount: 85000,
    amountDisplayOverride: "-Rp 85.000",
  },
];

const QUICK_PROMPTS = [
  "Why did my food spending increase?",
  "Show my expenses this month",
  "Give me a saving tip",
];

const CATEGORY_OPTIONS: TransactionCategory[] = [
  "Food & Dining",
  "Transportation",
  "Income",
  "Entertainment",
  "Shopping",
  "Others",
];

function formatRupiah(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

function formatDateParts(dateStr: string): { day: string; month: string } {
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { day: "20", month: "SEP" };
  }
  return {
    day: String(parsed.getDate()).padStart(2, "0"),
    month: parsed
      .toLocaleDateString("en-US", { month: "short" })
      .toUpperCase(),
  };
}

function getMonthKey(dateStr: string): string {
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return "Sep 2026";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

function getCategoryVisual(category: string): {
  circleBg: string;
  pillBg: string;
  pillText: string;
} {
  switch (category) {
    case "Food & Dining":
      return {
        circleBg: "#f5c4e2",
        pillBg: "bg-[#f8c8e2]/85",
        pillText: "text-[#7a2854]",
      };
    case "Transportation":
      return {
        circleBg: "#fba5a5",
        pillBg: "bg-[#fba5a5]/80",
        pillText: "text-[#822727]",
      };
    case "Income":
      return {
        circleBg: "#bbf7c4",
        pillBg: "bg-[#bbf7c4]/85",
        pillText: "text-[#165b33]",
      };
    case "Entertainment":
      return {
        circleBg: "#ddd6fe",
        pillBg: "bg-[#ddd6fe]/85",
        pillText: "text-[#4c3496]",
      };
    case "Shopping":
      return {
        circleBg: "#fed7aa",
        pillBg: "bg-[#fed7aa]/85",
        pillText: "text-[#8a4314]",
      };
    default:
      return {
        circleBg: "#d8f3dc",
        pillBg: "bg-[#d8f3dc]/85",
        pillText: "text-[#1b4332]",
      };
  }
}

function normalizeCategory(
  name: string,
  type: TransactionType
): TransactionCategory {
  if (type === "Income") return "Income";
  const lower = name.toLowerCase();
  if (lower.includes("food") || lower.includes("makan") || lower.includes("dining")) {
    return "Food & Dining";
  }
  if (lower.includes("transport") || lower.includes("fuel")) {
    return "Transportation";
  }
  if (lower.includes("entertain") || lower.includes("hiburan")) {
    return "Entertainment";
  }
  if (lower.includes("shop") || lower.includes("belanja")) {
    return "Shopping";
  }
  return "Others";
}

function getStoredUserName(): string {
  if (typeof window === "undefined") return "Amril";
  try {
    const raw = localStorage.getItem("celengance_user");
    if (!raw) return "Amril";
    const parsed = JSON.parse(raw) as { name?: string };
    const first = parsed.name?.trim().split(/\s+/)[0];
    return first || "Amril";
  } catch {
    return "Amril";
  }
}

export default function TransactionsPage() {
  const router = useRouter();
  const [userName] = useState<string>(() => getStoredUserName());

  // Top & Filter states
  const [topSearch, setTopSearch] = useState("");
  const [tableSearch, setTableSearch] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("Sep 2026");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [hideBalance, setHideBalance] = useState(false);
  const [showNotifPopover, setShowNotifPopover] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Financial Summary & Transactions state
  const [balance, setBalance] = useState(4200000);
  const [monthlyIncome, setMonthlyIncome] = useState(12500000);
  const [monthlyExpenses, setMonthlyExpenses] = useState(8300000);
  const [transactions, setTransactions] =
    useState<TransactionItem[]>(INITIAL_TRANSACTIONS);
  const [apiCategories, setApiCategories] = useState<Category[]>([]);

  // Interactive AI Assistant Mini Chat
  const [aiInput, setAiInput] = useState("");
  const [aiReply, setAiReply] = useState<string | null>(null);

  // Add Transaction Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formType, setFormType] = useState<TransactionType>("Expense");
  const [formTitle, setFormTitle] = useState("");
  const [formSubtitle, setFormSubtitle] = useState("");
  const [formCategory, setFormCategory] =
    useState<TransactionCategory>("Food & Dining");
  const [formAmount, setFormAmount] = useState("");
  const [formDate, setFormDate] = useState("2026-09-20");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  // Hydrate live data from backend API if logged in
  useEffect(() => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("celengance_token")
        : null;
    if (!token || token === "demo-token") return;

    dashboardApi
      .summary()
      .then((res) => {
        const s = res.data?.data;
        if (!s) return;
        if (Number(s.balance) > 0) setBalance(Number(s.balance));
        if (Number(s.income) > 0) setMonthlyIncome(Number(s.income));
        if (Number(s.expense) > 0) setMonthlyExpenses(Number(s.expense));
      })
      .catch(() => {});

    transactionsApi
      .categories()
      .then((res) => {
        const cats = res.data?.data;
        if (Array.isArray(cats)) setApiCategories(cats);
      })
      .catch(() => {});

    transactionsApi
      .list()
      .then((res) => {
        const list = res.data?.data;
        if (!Array.isArray(list) || list.length === 0) return;
        const mapped: TransactionItem[] = list.map((tx) => {
          const type: TransactionType =
            tx.type === "income" ? "Income" : "Expense";
          const category = normalizeCategory(tx.category_name || "", type);
          return {
            id: String(tx.id),
            date: tx.transaction_date?.slice(0, 10) || "2026-09-20",
            title: tx.description || tx.category_name || "Transaction",
            subtitle: tx.category_name || type,
            category,
            type,
            amount: Number(tx.amount) || 0,
          };
        });
        setTransactions(mapped);
      })
      .catch(() => {});
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage("");
    }, 3000);
  };

  const availableMonths = useMemo(() => {
    const set = new Set<string>(["Sep 2026", "Aug 2026"]);
    transactions.forEach((tx) => set.add(getMonthKey(tx.date)));
    return ["All Months", ...Array.from(set)];
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const query = (tableSearch || topSearch).trim().toLowerCase();

    return transactions.filter((tx) => {
      const matchesQuery =
        !query ||
        tx.title.toLowerCase().includes(query) ||
        tx.subtitle.toLowerCase().includes(query) ||
        tx.category.toLowerCase().includes(query);

      const matchesMonth =
        selectedMonth === "All Months" ||
        getMonthKey(tx.date) === selectedMonth;

      const matchesCategory =
        selectedCategory === "All Categories" ||
        tx.category === selectedCategory;

      return matchesQuery && matchesMonth && matchesCategory;
    });
  }, [tableSearch, topSearch, selectedMonth, selectedCategory, transactions]);

  const handleAiPrompt = (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;
    const lower = trimmed.toLowerCase();

    if (lower.includes("food")) {
      setAiReply(
        "Food & Dining makes up 28% of your monthly spending (Rp 2.324.000), driven by coffee & dining out. Brewing at home 3x/week saves ~Rp 450.000/month!"
      );
    } else if (lower.includes("expense")) {
      setAiReply(
        `Your total monthly expenses are ${formatRupiah(
          monthlyExpenses
        )} across ${transactions.filter((t) => t.type === "Expense").length} logged activities. Transportation and Food lead this month.`
      );
    } else if (lower.includes("saving") || lower.includes("tip")) {
      setAiReply(
        "Tip: Auto-transfer 15% right after payday and review unused subscriptions — you can reach your goal 3 months earlier!"
      );
    } else {
      setAiReply(
        `Got it, ${userName}! Based on your ${transactions.length} transactions, your net cashflow stays healthy at ${formatRupiah(
          balance
        )}.`
      );
    }
    setAiInput("");
  };

  const handleAiFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    handleAiPrompt(aiInput);
  };

  const handleAddTransaction = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const numericAmount = Number(formAmount.replace(/[^0-9]/g, ""));
    if (!formTitle.trim() || !numericAmount || numericAmount <= 0) return;

    setIsSubmitting(true);

    const effectiveCategory: TransactionCategory =
      formType === "Income" ? "Income" : formCategory;

    const newItem: TransactionItem = {
      id: `tx-${Date.now()}`,
      date: formDate || "2026-09-20",
      title: formTitle.trim(),
      subtitle: formSubtitle.trim() || effectiveCategory,
      category: effectiveCategory,
      type: formType,
      amount: numericAmount,
    };

    // Attempt backend persistence if authenticated
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("celengance_token")
        : null;
    if (token && token !== "demo-token") {
      try {
        const matchedCat = apiCategories.find(
          (c) =>
            c.type === formType.toLowerCase() &&
            c.name.toLowerCase().includes(effectiveCategory.toLowerCase().split(" ")[0])
        );
        const fallbackCat = apiCategories.find(
          (c) => c.type === formType.toLowerCase()
        );
        await transactionsApi.create({
          category_id: matchedCat?.id || fallbackCat?.id || 1,
          type: formType === "Income" ? "income" : "expense",
          amount: numericAmount,
          description: formSubtitle.trim()
            ? `${formTitle.trim()} - ${formSubtitle.trim()}`
            : formTitle.trim(),
        });
      } catch {
        // Keep optimistic UI update if backend is offline
      }
    }

    setTransactions((prev) => [newItem, ...prev]);
    if (formType === "Income") {
      setMonthlyIncome((prev) => prev + numericAmount);
      setBalance((prev) => prev + numericAmount);
    } else {
      setMonthlyExpenses((prev) => prev + numericAmount);
      setBalance((prev) => Math.max(0, prev - numericAmount));
    }

    setFormTitle("");
    setFormSubtitle("");
    setFormAmount("");
    setFormType("Expense");
    setFormCategory("Food & Dining");
    setIsSubmitting(false);
    setIsAddModalOpen(false);
    showToast(`Transaction "${newItem.title}" added successfully.`);
  };

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("celengance_token");
      localStorage.removeItem("celengance_user");
    }
    router.push("/");
  };

  const initial = userName.charAt(0).toUpperCase() || "A";

  return (
    <main className="mx-auto max-w-[1260px] px-5 pb-14 pt-5 sm:px-8 lg:px-10">
      {/* TOP BAR: Brand + Search Capsule + Bell & Profile Avatar "Amril •••" */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2.5 text-[#0d2b1d] transition-opacity hover:opacity-90"
        >
          <Image
            src="/images/Vector@2x.webp"
            alt="Celengance Logo"
            width={32}
            height={32}
            priority
            className="h-8 w-8 object-contain"
          />
          <span className="text-[19px] font-extrabold tracking-tight">
            Celengance
          </span>
        </Link>

        {/* Center Search Bar */}
        <div className="order-3 w-full sm:order-2 sm:max-w-[540px] sm:flex-1 lg:max-w-[640px]">
          <div className="relative">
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
              value={topSearch}
              onChange={(e) => setTopSearch(e.target.value)}
              placeholder="Search transactions, goals, or insights..."
              aria-label="Search transactions, goals, or insights"
              className="h-11 w-full rounded-full border border-slate-100/90 bg-white pl-11 pr-5 text-[13.5px] text-[#11241a] shadow-[0_6px_22px_rgba(20,51,38,0.05)] placeholder:text-[#8f9b94] focus:border-[#749c75] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
            />
          </div>
        </div>

        {/* Right Bell & Amril Avatar */}
        <div className="order-2 flex items-center gap-3 sm:order-3">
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
                    <strong className="text-rose-500">Spending Alert:</strong>{" "}
                    Starbucks &amp; Food Dining up 12% this month.
                  </div>
                  <div className="rounded-xl bg-emerald-50/70 p-2.5 text-[#1b4332]">
                    <strong>Income Logged:</strong> September Salary recorded.
                  </div>
                </div>
              </div>
            )}
          </div>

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
                  href="/dashboard"
                  onClick={() => setShowUserMenu(false)}
                  className="block rounded-xl px-3.5 py-2 text-xs font-semibold text-[#1c3025] transition-colors hover:bg-[#f2f8f3]"
                >
                  Dashboard
                </Link>
                <Link
                  href="/settings"
                  onClick={() => setShowUserMenu(false)}
                  className="block rounded-xl px-3.5 py-2 text-xs font-semibold text-[#1c3025] transition-colors hover:bg-[#f2f8f3]"
                >
                  Settings &amp; Profile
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

      {/* PAGE HEADER */}
      <section className="mt-7">
        <p className="text-[12.5px] font-medium text-[#6f7f76]">
          Sunday, 20 September 2026
        </p>
        <h1 className="mt-0.5 text-[32px] font-extrabold leading-tight tracking-[-0.03em] text-[#0e261a] sm:text-[38px]">
          Transactions
        </h1>
        <p className="mt-1 text-[13.5px] text-[#6d7d74]">
          Track and manage your financial activities
        </p>
      </section>

      {/* MAIN 2-COLUMN GRID */}
      <div className="mt-6 grid grid-cols-1 items-start gap-5 lg:grid-cols-[260px_minmax(0,1fr)] xl:grid-cols-[276px_minmax(0,1fr)]">
        {/* LEFT COLUMN: SUMMARY WIDGETS + INTERACTIVE AI ASSISTANT CARD */}
        <aside className="space-y-3.5">
          {/* 1. Active Balance Card */}
          <div className="flex items-center justify-between rounded-2xl border border-emerald-100/90 bg-emerald-50/70 px-4 py-4 shadow-[0_8px_22px_rgba(20,51,38,0.03)]">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center text-[#143326]">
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
              <span className="text-[19px] font-extrabold tracking-tight text-[#0f2419]">
                {hideBalance ? "Rp ••••••••" : formatRupiah(balance)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setHideBalance((prev) => !prev)}
              aria-label={hideBalance ? "Show balance" : "Hide balance"}
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#1f3128] transition-colors hover:bg-emerald-100/70"
            >
              {hideBalance ? (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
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
                  className="h-4 w-4"
                >
                  <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                  <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.25 0 9.75 7 9.75 7a16.8 16.8 0 0 1-3.17 4.22" />
                  <path d="M6.61 6.61A16.5 16.5 0 0 0 2.25 12s3.5 7 9.75 7a9.74 9.74 0 0 0 4.61-1.14" />
                  <line x1="3" y1="3" x2="21" y2="21" />
                </svg>
              )}
            </button>
          </div>

          {/* 2. Monthly Income Card */}
          <div className="flex items-stretch gap-3 rounded-[20px] border border-slate-100 bg-white px-4 py-4 shadow-[0_8px_24px_rgba(20,51,38,0.04)]">
            <span
              className="w-1 shrink-0 rounded-full bg-[#2d8a4e]"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-[12px] font-semibold text-[#2d8a4e]">
                Monthly Income
              </p>
              <p className="mt-0.5 truncate text-[18px] font-extrabold tracking-tight text-[#0f2419]">
                {formatRupiah(monthlyIncome)}
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-[#2d8a4e]">
                ↑ 8% from last month
              </p>
            </div>
          </div>

          {/* 3. Monthly Expenses Card */}
          <div className="flex items-stretch gap-3 rounded-[20px] border border-slate-100 bg-white px-4 py-4 shadow-[0_8px_24px_rgba(20,51,38,0.04)]">
            <span
              className="w-1 shrink-0 rounded-full bg-[#fb6f92]"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-[12px] font-semibold text-[#fb6f92]">
                Monthly Expenses
              </p>
              <p className="mt-0.5 truncate text-[18px] font-extrabold tracking-tight text-[#0f2419]">
                {formatRupiah(monthlyExpenses)}
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-[#fb6f92]">
                ↑ 8% from last month
              </p>
            </div>
          </div>

          {/* 4. Interactive Soft Pink AI Assistant Card */}
          <div className="flex min-h-[430px] flex-col justify-between rounded-3xl border border-rose-100 bg-rose-50/80 p-4.5 shadow-[0_12px_34px_rgba(251,111,146,0.09)]">
            {/* Top Pill Badge */}
            <div>
              <Link
                href="/ai-insight"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#fb6f92] px-3 py-1 text-[11.5px] font-bold text-white shadow-2xs transition-colors hover:bg-[#ef567d]"
              >
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white text-[9px] text-[#fb6f92]">
                  ✦
                </span>
                AI Assistant
              </Link>

              {/* Center Glow Orb + Greeting */}
              <div className="mt-4 text-center">
                <div
                  aria-hidden="true"
                  className="mx-auto h-24 w-24 rounded-full"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(251,111,146,0.92) 0%, rgba(255,168,190,0.48) 44%, rgba(255,229,236,0) 75%)",
                  }}
                />
                <h2 className="mt-2 text-[13.5px] font-extrabold text-[#c44569]">
                  Hi, {userName}!
                </h2>
                <p className="mx-auto mt-1 max-w-[210px] text-[11px] leading-relaxed text-[#7c6a70]">
                  I can help you understand your transactions, find spending
                  patterns, or give personalized suggestions.
                </p>
              </div>

              {/* Dynamic AI Reply Box */}
              {aiReply && (
                <div className="mt-3 rounded-2xl border border-rose-100 bg-white/90 p-3 text-[11.5px] leading-relaxed text-[#3a2a30] shadow-2xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#fb6f92]">
                      ✦ AI Response
                    </span>
                    <button
                      type="button"
                      onClick={() => setAiReply(null)}
                      className="text-[10px] font-semibold text-slate-400 hover:text-slate-600"
                    >
                      Clear
                    </button>
                  </div>
                  <p className="mt-1">{aiReply}</p>
                </div>
              )}
            </div>

            {/* Bottom Quick Prompts + Mini Chat Input */}
            <div className="mt-5">
              <div className="flex flex-col items-start gap-1.5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleAiPrompt(prompt)}
                    className="rounded-full bg-[#ffc2d1]/75 px-3 py-1.5 text-left text-[10.5px] font-semibold text-[#8c2d49] transition-colors hover:bg-[#ffb3c6]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {/* Mini Chat Input Bar */}
              <form
                onSubmit={handleAiFormSubmit}
                className="mt-3.5 flex items-center gap-2"
              >
                <button
                  type="button"
                  onClick={() =>
                    showToast("Attach receipt feature coming soon.")
                  }
                  aria-label="Attach file"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#c44569] transition-colors hover:bg-rose-100"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                  >
                    <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
                  </svg>
                </button>

                <div className="flex h-9 flex-1 items-center rounded-full bg-white pl-3 pr-1 shadow-2xs ring-1 ring-rose-100 focus-within:ring-rose-300">
                  <input
                    type="text"
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    placeholder="Ask AI..."
                    className="w-full bg-transparent text-[11.5px] text-[#2a1d22] placeholder:text-[#b299a1] focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Send message to AI"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#fb6f92] text-white transition-colors hover:bg-[#eb567d]"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-3.5 w-3.5"
                    >
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </aside>

        {/* RIGHT COLUMN: FILTER BAR + RECENT TRANSACTIONS TABLE */}
        <section className="min-w-0">
          {/* Control & Filter Bar */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Search Input */}
            <div className="relative min-w-[220px] flex-1">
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
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
                placeholder="Search transactions, e.g. Starbucks, Gojek..."
                aria-label="Filter transactions"
                className="h-11 w-full rounded-full border border-slate-100 bg-white pl-10 pr-4 text-[13px] text-[#11241a] shadow-[0_6px_18px_rgba(20,51,38,0.04)] placeholder:text-[#8f9b94] focus:border-[#749c75] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
              />
            </div>

            {/* Month Dropdown */}
            <select
              aria-label="Filter by month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="h-11 rounded-full border border-slate-100 bg-white px-4 text-[12.5px] font-semibold text-[#182c21] shadow-[0_6px_18px_rgba(20,51,38,0.04)] focus:border-[#1b4332] focus:outline-none"
            >
              {availableMonths.map((month) => (
                <option key={month} value={month}>
                  {month}
                </option>
              ))}
            </select>

            {/* Category Dropdown */}
            <select
              aria-label="Filter by category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="h-11 rounded-full border border-slate-100 bg-white px-4 text-[12.5px] font-semibold text-[#182c21] shadow-[0_6px_18px_rgba(20,51,38,0.04)] focus:border-[#1b4332] focus:outline-none"
            >
              <option value="All Categories">All Categories</option>
              {CATEGORY_OPTIONS.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {/* + Add Transaction Primary CTA */}
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-[#1b4332] px-5 py-2.5 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(27,67,50,0.22)] transition-all hover:bg-[#143326] active:scale-[0.98]"
            >
              <span>+ Add Transaction</span>
            </button>
          </div>

          {/* Recent Transactions Table Container */}
          <div className="mt-4 rounded-[32px] border border-slate-100 bg-white p-6 shadow-[0_14px_40px_rgba(20,51,38,0.05)] sm:p-7">
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] font-extrabold text-[#10241a]">
                Recent Transactions
              </h2>
              <span className="text-[12px] font-medium text-[#7b8a82]">
                {filteredTransactions.length} entries
              </span>
            </div>

            <div className="mt-4 overflow-x-auto">
              <div className="min-w-[640px]">
                {/* Soft Grey Table Header */}
                <div className="grid grid-cols-[74px_1.5fr_1.1fr_0.9fr_1fr] items-center rounded-2xl bg-[#eceeed]/80 px-4 py-3 text-[12.5px] font-semibold text-[#77857d]">
                  <span>Date</span>
                  <span>Description</span>
                  <span className="text-center">Category</span>
                  <span className="text-center">Type</span>
                  <span className="text-right">Amount</span>
                </div>

                {/* Transaction Rows */}
                <div className="mt-2 divide-y divide-slate-100/80">
                  {filteredTransactions.length === 0 ? (
                    <div className="py-12 text-center text-[13.5px] text-[#75857d]">
                      No transactions found matching your filter criteria.
                    </div>
                  ) : (
                    filteredTransactions.map((tx) => {
                      const { day, month } = formatDateParts(tx.date);
                      const visual = getCategoryVisual(tx.category);
                      const isIncome = tx.type === "Income";
                      const amountText =
                        tx.amountDisplayOverride ||
                        `${isIncome ? "+" : "-"}${formatRupiah(tx.amount)}`;

                      return (
                        <div
                          key={tx.id}
                          className="grid grid-cols-[74px_1.5fr_1.1fr_0.9fr_1fr] items-center px-4 py-4 transition-colors hover:bg-[#fafcfa]"
                        >
                          {/* Vertical Date Box */}
                          <div className="flex w-11 flex-col items-center justify-center rounded-xl bg-[#f3f5f4] py-1.5 leading-tight">
                            <span className="text-[14px] font-extrabold text-[#10241a]">
                              {day}
                            </span>
                            <span className="text-[10px] font-bold tracking-wider text-[#6e7d75]">
                              {month}
                            </span>
                          </div>

                          {/* Description with Pastel Circle Avatar */}
                          <div className="flex min-w-0 items-center gap-3.5 pr-3">
                            <span
                              className="h-9 w-9 shrink-0 rounded-full"
                              style={{ backgroundColor: visual.circleBg }}
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-[14px] font-bold text-[#10241a]">
                                {tx.title}
                              </p>
                              <p className="truncate text-[11.5px] font-medium text-[#7b8a82]">
                                {tx.subtitle}
                              </p>
                            </div>
                          </div>

                          {/* Pastel Category Badge Pill */}
                          <div className="flex justify-center">
                            <span
                              className={`inline-flex rounded-full px-3.5 py-1 text-[11px] font-semibold ${visual.pillBg} ${visual.pillText}`}
                            >
                              {tx.category}
                            </span>
                          </div>

                          {/* Type Indicator */}
                          <div className="flex justify-center">
                            <span
                              className={`inline-flex items-center gap-1 text-[12px] font-semibold ${
                                isIncome
                                  ? "text-[#2d8a4e]"
                                  : "text-[#fb6f92]"
                              }`}
                            >
                              <span aria-hidden="true">
                                {isIncome ? "↑" : "↓"}
                              </span>
                              <span>{tx.type}</span>
                            </span>
                          </div>

                          {/* Bold Amount */}
                          <div className="text-right text-[13.5px] font-extrabold text-[#0f2419]">
                            {amountText}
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
      </div>

      {/* MODAL: + ADD TRANSACTION */}
      {isAddModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-transaction-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f261b]/35 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-[28px] border border-slate-100 bg-white p-7 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2
                id="add-transaction-title"
                className="text-[20px] font-extrabold text-[#0f2419]"
              >
                Add Transaction
              </h2>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                aria-label="Close modal"
                className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddTransaction} className="mt-5 space-y-4">
              {/* Type Segmented Toggle */}
              <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#f1f5f2] p-1">
                {(["Expense", "Income"] as TransactionType[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setFormType(t);
                      if (t === "Income") setFormCategory("Income");
                      else if (formCategory === "Income")
                        setFormCategory("Food & Dining");
                    }}
                    className={`rounded-xl py-2 text-xs font-bold transition-all ${
                      formType === t
                        ? t === "Expense"
                          ? "bg-rose-400 text-white shadow-xs"
                          : "bg-[#1b4332] text-white shadow-xs"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {t === "Expense" ? "↓ Expense" : "↑ Income"}
                  </button>
                ))}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#4c5e54]">
                  Description / Merchant
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Starbucks, Gojek, Salary"
                  className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm text-[#10241a] focus:border-[#1b4332] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#4c5e54]">
                  Note (Optional)
                </label>
                <input
                  type="text"
                  value={formSubtitle}
                  onChange={(e) => setFormSubtitle(e.target.value)}
                  placeholder="e.g. Iced Latte, GoRide"
                  className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm text-[#10241a] focus:border-[#1b4332] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#4c5e54]">
                    Category
                  </label>
                  <select
                    value={formType === "Income" ? "Income" : formCategory}
                    disabled={formType === "Income"}
                    onChange={(e) =>
                      setFormCategory(e.target.value as TransactionCategory)
                    }
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#10241a] focus:border-[#1b4332] focus:outline-none disabled:bg-slate-50"
                  >
                    {CATEGORY_OPTIONS.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#4c5e54]">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-[#10241a] focus:border-[#1b4332] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#4c5e54]">
                  Amount (Rp)
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={formAmount}
                  onChange={(e) => setFormAmount(e.target.value)}
                  placeholder="e.g. 75000"
                  className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm text-[#10241a] focus:border-[#1b4332] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-xl bg-[#1b4332] px-6 py-2.5 text-xs font-semibold text-white shadow-[0_8px_18px_rgba(27,67,50,0.22)] transition-colors hover:bg-[#143326] disabled:opacity-60"
                >
                  {isSubmitting ? "Saving..." : "Save Transaction"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Subtle Feedback Toast */}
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
