"use client";

import React, { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ApiNotification,
  aiApi,
  Category,
  dashboardApi,
  getApiErrorMessage,
  ApiGoal,
  goalsApi,
  notificationsApi,
  ReceiptExtraction,
  transactionsApi,
} from "@/services/api";
import {
  TransactionCategory,
  TransactionItem,
  TransactionType,
} from "@/types/transaction";

const QUICK_PROMPTS = [
  "Analisis pengeluaran saya bulan ini",
  "Apakah pengeluaran saya masih terkendali?",
  "Bagaimana cara menabung lebih konsisten?",
];

function formatRupiah(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

function formatDateParts(dateStr: string): { day: string; month: string } {
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { day: "--", month: "---" };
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
  if (Number.isNaN(parsed.getTime())) return "";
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
    case "Bills & Utilities":
      return {
        circleBg: "#fef08a",
        pillBg: "bg-[#fef08a]/85",
        pillText: "text-[#854d0e]",
      };
    case "Health":
      return {
        circleBg: "#bfdbfe",
        pillBg: "bg-[#bfdbfe]/85",
        pillText: "text-[#1e40af]",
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
  if (lower.includes("bill") || lower.includes("tagihan")) {
    return "Bills & Utilities";
  }
  if (lower.includes("health") || lower.includes("kesehatan")) {
    return "Health";
  }
  return "Others";
}

function getStoredUserName(): string {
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

export default function TransactionsPage() {
  const router = useRouter();
  const [userName] = useState<string>(() => getStoredUserName());

  // Top & Filter states
  const [topSearch, setTopSearch] = useState("");
  const [tableSearch, setTableSearch] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("All Months");
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [hideBalance, setHideBalance] = useState(false);
  const [showNotifPopover, setShowNotifPopover] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Financial Summary & Transactions state
  const [balance, setBalance] = useState(0);
  const [monthlyIncome, setMonthlyIncome] = useState(0);
  const [monthlyExpenses, setMonthlyExpenses] = useState(0);
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [apiCategories, setApiCategories] = useState<Category[]>([]);
  const [goals, setGoals] = useState<ApiGoal[]>([]);
  const [notifications, setNotifications] = useState<ApiNotification[] | null>(null);
  const [dataError, setDataError] = useState("");

  // Interactive AI Assistant Mini Chat
  const [aiInput, setAiInput] = useState("");
  const [aiReply, setAiReply] = useState<string | null>(null);
  const [aiError, setAiError] = useState("");
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Add Transaction Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formType, setFormType] = useState<TransactionType>("Expense");
  const [formTitle, setFormTitle] = useState("");
  const [formSubtitle, setFormSubtitle] = useState("");
  const [formCategory, setFormCategory] =
    useState<TransactionCategory>("Food & Dining");
  const [formAmount, setFormAmount] = useState("");
  const [formDate, setFormDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isScanningReceipt, setIsScanningReceipt] = useState(false);
  const [receiptStatus, setReceiptStatus] = useState("");
  const [selectedGoalIds, setSelectedGoalIds] = useState<number[]>([]);
  const [toastMessage, setToastMessage] = useState("");
  const receiptInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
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
      transactionsApi.categories(),
      transactionsApi.list(),
      goalsApi.list(),
    ]).then(([summaryResult, categoriesResult, transactionsResult, goalsResult]) => {
      const errors: string[] = [];
      if (summaryResult.status === "fulfilled") {
        setBalance(Number(summaryResult.value.data.data.balance) || 0);
      } else {
        errors.push(getApiErrorMessage(summaryResult.reason, "Ringkasan gagal dimuat."));
      }

      if (categoriesResult.status === "fulfilled") {
        setApiCategories(categoriesResult.value.data.data);
      } else {
        errors.push(getApiErrorMessage(categoriesResult.reason, "Kategori gagal dimuat."));
      }

      if (transactionsResult.status === "fulfilled") {
        const mapped: TransactionItem[] = transactionsResult.value.data.data.map((tx) => {
          const type: TransactionType = tx.type === "income" ? "Income" : "Expense";
          return {
            id: String(tx.id),
            date: tx.transaction_date?.slice(0, 10) || "",
            title: tx.description || tx.category_name || "Transaction",
            subtitle: tx.category_name || type,
            category: normalizeCategory(tx.category_name || "", type),
            type,
            amount: Number(tx.amount) || 0,
          };
        });
        setTransactions(mapped);
        const currentMonth = new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" });
        const monthly = mapped.filter((tx) => getMonthKey(tx.date) === currentMonth);
        setMonthlyIncome(monthly.reduce((sum, tx) => sum + (tx.type === "Income" ? tx.amount : 0), 0));
        setMonthlyExpenses(monthly.reduce((sum, tx) => sum + (tx.type === "Expense" ? tx.amount : 0), 0));
      } else {
        errors.push(getApiErrorMessage(transactionsResult.reason, "Transaksi gagal dimuat."));
      }
      if (goalsResult.status === "fulfilled") {
        setGoals(goalsResult.value.data.data);
      } else {
        errors.push(getApiErrorMessage(goalsResult.reason, "Target tabungan gagal dimuat."));
      }
      setDataError(errors.join(" "));
    });
  }, [router]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage("");
    }, 3000);
  };

  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach((tx) => set.add(getMonthKey(tx.date)));
    return ["All Months", ...Array.from(set).filter(Boolean)];
  }, [transactions]);
  const availableCategories = useMemo(
    () =>
      Array.from(
        new Set(
          apiCategories.map((category) =>
            normalizeCategory(
              category.name,
              category.type === "income" ? "Income" : "Expense",
            ),
          ),
        ),
      ),
    [apiCategories],
  );
  const formCategories = useMemo(
    () =>
      Array.from(
        new Set(
          apiCategories
            .filter((category) =>
              category.type === (formType === "Income" ? "income" : "expense"),
            )
            .map((category) => normalizeCategory(category.name, formType)),
        ),
      ),
    [apiCategories, formType],
  );
  const totalGoalSavings = goals.reduce(
    (total, goal) => total + (Number(goal.current_amount) || 0),
    0,
  );
  const formNumericAmount = Number(formAmount) || 0;
  const availableBalance = balance - totalGoalSavings;
  const savingsShortfall = Math.max(0, formNumericAmount - availableBalance);
  const requiredGoalDebit = Math.min(savingsShortfall, totalGoalSavings);
  const selectedGoalBalance = goals
    .filter((goal) => selectedGoalIds.includes(goal.id))
    .reduce((total, goal) => total + (Number(goal.current_amount) || 0), 0);

  const handleReceiptSelected = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setReceiptStatus("");

    if (!file.type.startsWith("image/")) {
      setReceiptStatus("Pilih file gambar struk.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setReceiptStatus("Ukuran gambar maksimal 8 MB.");
      return;
    }

    setIsScanningReceipt(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") resolve(reader.result);
          else reject(new Error("File struk tidak dapat dibaca."));
        };
        reader.onerror = () => reject(new Error("File struk tidak dapat dibaca."));
        reader.readAsDataURL(file);
      });
      const imageBase64 = dataUrl.split(",")[1];
      if (!imageBase64) throw new Error("Format gambar struk tidak valid.");

      const response = await aiApi.extractReceiptImage(
        imageBase64,
        file.type || "image/jpeg",
      );
      const receipt: ReceiptExtraction = response.data.data;
      const receiptType: TransactionType =
        receipt.suggested_type === "income" ? "Income" : "Expense";
      const normalizedReceiptCategory = normalizeCategory(
        receipt.category,
        receiptType,
      );
      const availableReceiptCategories = apiCategories
        .filter((category) => category.type === (receiptType === "Income" ? "income" : "expense"))
        .map((category) => normalizeCategory(category.name, receiptType));

      setFormTitle(receipt.name || "");
      if (Number(receipt.amount) > 0) setFormAmount(String(Math.round(receipt.amount)));
      setFormType(receiptType);
      if (
        receiptType === "Expense" &&
        availableReceiptCategories.includes(normalizedReceiptCategory)
      ) {
        setFormCategory(normalizedReceiptCategory);
      }
      if (/^\d{4}-\d{2}-\d{2}$/.test(receipt.date)) {
        setFormDate(receipt.date);
      }
      setReceiptStatus(
        Number(receipt.amount) > 0
          ? "Struk berhasil dibaca. Periksa kembali detail sebelum menyimpan."
          : "Struk terbaca, tetapi totalnya tidak jelas. Masukkan nominal secara manual.",
      );
    } catch (requestError: unknown) {
      setReceiptStatus(
        getApiErrorMessage(requestError, "Struk gagal diproses oleh backend."),
      );
    } finally {
      setIsScanningReceipt(false);
    }
  };

  const filteredTransactions = useMemo(() => {
    const query = (tableSearch || topSearch).trim().toLowerCase();

    return transactions
      .filter((tx) => {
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
      })
      .sort(
        (left, right) =>
          right.date.localeCompare(left.date) ||
          Number(right.id) - Number(left.id),
      );
  }, [tableSearch, topSearch, selectedMonth, selectedCategory, transactions]);

  const handleAiPrompt = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isAiLoading) return;
    setAiError("");
    setAiReply(null);
    setIsAiLoading(true);
    try {
      const response = await aiApi.chat(trimmed);
      const reply = response.data.reply?.trim();
      if (!reply) throw new Error("AI tidak mengembalikan jawaban.");
      setAiReply(reply);
    } catch (requestError: unknown) {
      setAiError(getApiErrorMessage(requestError, "AI gagal terhubung. Coba lagi."));
    } finally {
      setIsAiLoading(false);
    }
    setAiInput("");
  };

  const handleAiFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    handleAiPrompt(aiInput);
  };

  const handleAddTransaction = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const numericAmount = Number(formAmount);
    if (
      !formTitle.trim() ||
      !Number.isSafeInteger(numericAmount) ||
      numericAmount <= 0
    ) {
      return;
    }

    if (formType === "Expense" && selectedGoalBalance < requiredGoalDebit) {
      setDataError(
        `Pilih goal untuk menutup kekurangan ${formatRupiah(requiredGoalDebit)} dari tabungan.`,
      );
      return;
    }

    setIsSubmitting(true);

    const effectiveCategory: TransactionCategory =
      formType === "Income" ? "Income" : formCategory;

    const newItem: TransactionItem = {
      id: "",
      date: formDate,
      title: formTitle.trim(),
      subtitle: formSubtitle.trim() || effectiveCategory,
      category: effectiveCategory,
      type: formType,
      amount: numericAmount,
    };

    const matchedCategory = apiCategories.find(
      (category) =>
        category.type === (formType === "Income" ? "income" : "expense") &&
        normalizeCategory(category.name, formType) === effectiveCategory,
    );
    if (!matchedCategory) {
      setDataError("Kategori transaksi tidak tersedia. Muat ulang halaman lalu coba lagi.");
      setIsSubmitting(false);
      return;
    }

    try {
      let remainingDebit = formType === "Expense" ? requiredGoalDebit : 0;
      const goalDebits = goals
        .filter((goal) => selectedGoalIds.includes(goal.id))
        .sort((left, right) => left.id - right.id)
        .flatMap((goal) => {
          const debit = Math.min(
            Number(goal.current_amount) || 0,
            remainingDebit,
          );
          remainingDebit -= debit;
          return debit > 0 ? [{ goal_id: goal.id, amount: debit }] : [];
        });
      const response = await transactionsApi.create({
        category_id: matchedCategory.id,
        type: formType === "Income" ? "income" : "expense",
        amount: numericAmount,
        transaction_date: formDate,
        description: formSubtitle.trim()
          ? `${formTitle.trim()} - ${formSubtitle.trim()}`
          : formTitle.trim(),
        goal_debits: goalDebits,
      });
      newItem.id = String(response.data.data.id);
      if (goalDebits.length) {
        const debitsByGoalId = new Map(
          goalDebits.map((debit) => [debit.goal_id, debit.amount]),
        );
        setGoals((previous) =>
          previous.map((goal) => ({
            ...goal,
            current_amount:
              (Number(goal.current_amount) || 0) -
              (debitsByGoalId.get(goal.id) || 0),
          })),
        );
      }
    } catch (requestError: unknown) {
      setDataError(getApiErrorMessage(requestError, "Transaksi gagal disimpan."));
      setIsSubmitting(false);
      return;
    }

    setTransactions((prev) => [newItem, ...prev]);
    if (getMonthKey(formDate) === new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }) && formType === "Income") {
      setMonthlyIncome((prev) => prev + numericAmount);
    } else if (getMonthKey(formDate) === new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }) && formType === "Expense") {
      setMonthlyExpenses((prev) => prev + numericAmount);
    }

    if (formType === "Income") {
      setBalance((prev) => prev + numericAmount);
    } else {
      setBalance((prev) => prev - numericAmount);
    }

    setFormTitle("");
    setFormSubtitle("");
    setFormAmount("");
    setFormDate(new Date().toISOString().slice(0, 10));
    setFormType("Expense");
    setFormCategory("Food & Dining");
    setSelectedGoalIds([]);
    setReceiptStatus("");
    setIsSubmitting(false);
    setIsAddModalOpen(false);
    setDataError("");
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
            {aiError && (
              <p className="mt-3 text-xs text-rose-700" role="alert">
                {aiError}
              </p>
            )}
            {isAiLoading && (
              <p className="mt-3 text-xs text-slate-500" role="status">
                AI sedang menyiapkan jawaban...
              </p>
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
      {dataError && (
        <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
          {dataError}
        </p>
      )}
      <section className="mt-7">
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
                    disabled={isAiLoading}
                    onClick={() => handleAiPrompt(prompt)}
                    className="rounded-full bg-[#ffc2d1]/75 px-3 py-1.5 text-left text-[10.5px] font-semibold text-[#8c2d49] transition-colors hover:bg-[#ffb3c6] disabled:cursor-not-allowed disabled:opacity-50"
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
              {availableCategories.map((cat) => (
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
              <input
                ref={receiptInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleReceiptSelected}
              />
              <button
                type="button"
                onClick={() => receiptInputRef.current?.click()}
                disabled={isScanningReceipt}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-rose-200 bg-rose-50/60 px-4 py-3 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-50 disabled:opacity-60"
              >
                {isScanningReceipt ? "Membaca struk..." : "Scan receipt with AI"}
              </button>
              {receiptStatus && (
                <p className="text-xs text-slate-600" role="status">
                  {receiptStatus}
                </p>
              )}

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
                    {formCategories.map((cat) => (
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

              {formType === "Expense" && requiredGoalDebit > 0 && (
                <fieldset className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-3.5">
                  <legend className="px-1 text-xs font-semibold text-[#1b4332]">
                    Use savings from goals
                  </legend>
                  <p className="mb-2 text-[11px] leading-relaxed text-slate-600">
                    Saldo tersedia tidak cukup. Pilih goal untuk menutup{" "}
                    {formatRupiah(requiredGoalDebit)}.
                    {savingsShortfall > totalGoalSavings
                      ? ` Semua tabungan goal (${formatRupiah(totalGoalSavings)}) akan digunakan.`
                      : ""}
                  </p>
                  <div className="max-h-36 space-y-2 overflow-y-auto">
                    {goals
                      .filter((goal) => Number(goal.current_amount) > 0)
                      .map((goal) => (
                        <label
                          key={goal.id}
                          className="flex cursor-pointer items-center justify-between gap-3 text-xs text-[#253b2f]"
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <input
                              type="checkbox"
                              checked={selectedGoalIds.includes(goal.id)}
                              onChange={(event) =>
                                setSelectedGoalIds((previous) =>
                                  event.target.checked
                                    ? [...previous, goal.id]
                                    : previous.filter((id) => id !== goal.id),
                                )
                              }
                              className="accent-[#1b4332]"
                            />
                            <span className="truncate">{goal.name}</span>
                          </span>
                          <span className="shrink-0 text-slate-500">
                            {formatRupiah(Number(goal.current_amount) || 0)}
                          </span>
                        </label>
                      ))}
                  </div>
                  <p
                    className={`mt-2 text-[11px] font-semibold ${
                      selectedGoalBalance >= requiredGoalDebit
                        ? "text-emerald-700"
                        : "text-rose-700"
                    }`}
                    aria-live="polite"
                  >
                    Dipilih {formatRupiah(selectedGoalBalance)} /{" "}
                    {formatRupiah(requiredGoalDebit)}
                  </p>
                </fieldset>
              )}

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
                  disabled={isSubmitting || isScanningReceipt}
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
