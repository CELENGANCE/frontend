"use client";

import React, { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ApiGoal,
  ApiNotification,
  aiApi,
  dashboardApi,
  FinancialAdviceData,
  getApiErrorMessage,
  goalsApi,
  notificationsApi,
} from "@/services/api";
import { formatGoalRupiah } from "@/data/goalsData";
import { GoalItem } from "@/types/goal";

const GOAL_CATEGORIES = ["House", "Vehicle", "Emergency", "Travel", "Investment", "Custom"] as const;

function mapApiGoal(goal: ApiGoal): GoalItem {
  const current = Number(goal.current_amount) || 0;
  const target = Number(goal.target_amount) || 0;
  const categoryName = goal.name.split(":")[0]?.trim();
  const category = GOAL_CATEGORIES.includes(
    categoryName as (typeof GOAL_CATEGORIES)[number],
  )
    ? (categoryName as GoalItem["category"])
    : "Other";

  return {
    id: String(goal.id),
    slug: String(goal.id),
    title: goal.name,
    category,
    currentAmount: current,
    targetAmount: target,
    deadline: goal.deadline,
    progressPercentage: target > 0
      ? Math.min(100, Math.round((current / target) * 100))
      : 0,
    imageUrl: "/images/goals/dust-la-stella.svg",
    lastUpdatedDate: goal.updated_at?.slice(0, 10) || "",
    lastUpdatedTime: "",
    savingTips: [],
    balanceHistory: [],
    contributions: [],
    backendId: goal.id,
  };
}

function getAllocationAmounts(
  allocation: FinancialAdviceData["ai_allocation"],
): Record<number, number> {
  return Object.fromEntries(
    (allocation?.goal_contributions ?? []).map((contribution) => [
      contribution.goal_id,
      Number(contribution.amount) || 0,
    ]),
  );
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

export default function GoalsCatalogPage() {
  const router = useRouter();
  const [userName] = useState<string>(() => getStoredUserName());
  const [searchQuery, setSearchQuery] = useState("");
  const [goals, setGoals] = useState<GoalItem[]>([]);
  const [currentBalance, setCurrentBalance] = useState(0);
  const [dataError, setDataError] = useState("");
  const [notifications, setNotifications] = useState<ApiNotification[] | null>(null);
  const [showNotifPopover, setShowNotifPopover] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [monthlySavingsAllocation, setMonthlySavingsAllocation] = useState(0);
  const [remainingSavingsAllocation, setRemainingSavingsAllocation] = useState(0);
  const [goalAllocations, setGoalAllocations] = useState<Record<number, number>>({});
  const [savedGoalAllocations, setSavedGoalAllocations] = useState<Record<number, number>>({});
  const [allocationError, setAllocationError] = useState("");
  const [isSavingAllocations, setIsSavingAllocations] = useState(false);
  const [editingGoal, setEditingGoal] = useState<GoalItem | null>(null);
  const [editGoalName, setEditGoalName] = useState("");
  const [editGoalTarget, setEditGoalTarget] = useState("");
  const [editGoalDeadline, setEditGoalDeadline] = useState("");
  const [editGoalError, setEditGoalError] = useState("");
  const [isSavingGoalEdit, setIsSavingGoalEdit] = useState(false);
  const [transferSourceGoal, setTransferSourceGoal] = useState<GoalItem | null>(null);
  const [transferTargetGoalId, setTransferTargetGoalId] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [transferError, setTransferError] = useState("");
  const [isTransferring, setIsTransferring] = useState(false);

  // Quick "+ New Transaction" (Deposit to Goal) Modal
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [depositGoalId, setDepositGoalId] = useState("");
  const [depositAmount, setDepositAmount] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const [isSubmittingDeposit, setIsSubmittingDeposit] = useState(false);

  const loadGoalAllocation = useCallback(async () => {
    try {
      const response = await aiApi.advice();
      const advice = response.data.data;
      const allocation = advice.ai_allocation;
      if (!allocation) {
        setMonthlySavingsAllocation(0);
        setRemainingSavingsAllocation(0);
        setGoalAllocations({});
        setSavedGoalAllocations({});
        setAllocationError(advice.ai_error || "Alokasi savings bulan ini belum tersedia.");
        return;
      }

      const amounts = getAllocationAmounts(allocation);
      setMonthlySavingsAllocation(Number(allocation.savings.amount) || 0);
      setRemainingSavingsAllocation(
        Number(allocation.remaining_savings_amount) || 0,
      );
      setGoalAllocations(amounts);
      setSavedGoalAllocations(amounts);
      setAllocationError(advice.ai_error || "");
    } catch (requestError: unknown) {
      setMonthlySavingsAllocation(0);
      setRemainingSavingsAllocation(0);
      setGoalAllocations({});
      setSavedGoalAllocations({});
      setAllocationError(
        getApiErrorMessage(requestError, "Alokasi savings gagal dimuat."),
      );
    }
  }, []);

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
      goalsApi.list(),
      aiApi.advice(),
    ]).then(
      ([summaryResult, goalsResult, adviceResult]) => {
        const errors: string[] = [];
        if (summaryResult.status === "fulfilled") {
          setCurrentBalance(Number(summaryResult.value.data.data.balance) || 0);
        } else {
          errors.push(getApiErrorMessage(summaryResult.reason, "Saldo gagal dimuat."));
        }

        if (goalsResult.status === "fulfilled") {
          const list = goalsResult.value.data.data;
          setGoals(list.map(mapApiGoal));
          setDepositGoalId((current) => current || String(list[0]?.id ?? ""));
        } else {
          errors.push(getApiErrorMessage(goalsResult.reason, "Target tabungan gagal dimuat."));
        }
        if (adviceResult.status === "fulfilled") {
          const advice = adviceResult.value.data.data;
          const allocation = advice.ai_allocation;
          if (allocation) {
            const amounts = getAllocationAmounts(allocation);
            setMonthlySavingsAllocation(Number(allocation.savings.amount) || 0);
            setRemainingSavingsAllocation(
              Number(allocation.remaining_savings_amount) || 0,
            );
            setGoalAllocations(amounts);
            setSavedGoalAllocations(amounts);
            setAllocationError(advice.ai_error || "");
          } else {
            setAllocationError(
              advice.ai_error || "Alokasi savings bulan ini belum tersedia.",
            );
          }
        } else {
          setAllocationError(
            getApiErrorMessage(adviceResult.reason, "Alokasi savings gagal dimuat."),
          );
        }
        setDataError(errors.join(" "));
      },
    );
  }, [router]);

  const filteredGoals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return goals;
    return goals.filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q)
    );
  }, [searchQuery, goals]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3000);
  };

  const totalGoalAllocation = Object.values(goalAllocations).reduce(
    (total, amount) => total + amount,
    0,
  );
  const draftRemainingAllocation = Math.max(
    monthlySavingsAllocation - totalGoalAllocation,
    0,
  );
  const hasAllocationChanges = goals.some(
    (goal) =>
      goal.backendId !== undefined &&
      (goalAllocations[goal.backendId] || 0) !==
        (savedGoalAllocations[goal.backendId] || 0),
  );

  const handleSaveGoalAllocations = async () => {
    if (!goals.length || isSavingAllocations) return;
    if (totalGoalAllocation > monthlySavingsAllocation) {
      setAllocationError("Total alokasi melebihi pool savings bulanan.");
      return;
    }

    setIsSavingAllocations(true);
    try {
      const allocations = goals.flatMap((goal) =>
        goal.backendId === undefined
          ? []
          : [{
              goal_id: goal.backendId,
              amount: goalAllocations[goal.backendId] || 0,
            }],
      );
      if (allocations.length !== goals.length) {
        throw new Error("Goal ID tidak valid. Muat ulang halaman lalu coba lagi.");
      }
      const response = await goalsApi.allocate(
        allocations,
      );
      const result = response.data.data;
      const updatedAmounts = Object.fromEntries(
        result.goals.map((goal) => [
          goal.id,
          Number(goal.goal_contribution_amount) || 0,
        ]),
      );
      const updatedBalances = new Map(
        result.goals.map((goal) => [goal.id, Number(goal.current_amount) || 0]),
      );

      setGoals((previous) =>
        previous.map((goal) => {
          const current = updatedBalances.get(goal.backendId || -1);
          if (current === undefined) return goal;
          return {
            ...goal,
            currentAmount: current,
            progressPercentage: goal.targetAmount > 0
              ? Math.min(100, Math.round((current / goal.targetAmount) * 100))
              : 0,
          };
        }),
      );
      setGoalAllocations(updatedAmounts);
      setSavedGoalAllocations(updatedAmounts);
      setRemainingSavingsAllocation(result.remaining_savings_amount);
      setAllocationError("");
      showToast("Alokasi savings berhasil disimpan.");
    } catch (requestError: unknown) {
      setAllocationError(
        getApiErrorMessage(requestError, "Alokasi savings gagal disimpan."),
      );
    } finally {
      setIsSavingAllocations(false);
    }
  };

  const handleGoalEditSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingGoal?.backendId) return;
    const targetAmount = Number(editGoalTarget);
    if (
      !editGoalName.trim() ||
      !Number.isSafeInteger(targetAmount) ||
      targetAmount < editingGoal.currentAmount ||
      !editGoalDeadline
    ) {
      setEditGoalError(
        `Nama, tenggat, dan target minimal ${formatGoalRupiah(editingGoal.currentAmount)} wajib diisi.`,
      );
      return;
    }

    setIsSavingGoalEdit(true);
    setEditGoalError("");
    try {
      await goalsApi.update(editingGoal.backendId, {
        name: editGoalName.trim(),
        target_amount: targetAmount,
        deadline: editGoalDeadline,
      });
      const editedCategoryName = editGoalName.split(":")[0]?.trim();
      const editedCategory = GOAL_CATEGORIES.includes(
        editedCategoryName as (typeof GOAL_CATEGORIES)[number],
      )
        ? (editedCategoryName as GoalItem["category"])
        : "Other";
      setGoals((previous) =>
        previous.map((goal) =>
          goal.backendId === editingGoal.backendId
            ? {
                ...goal,
                title: editGoalName.trim(),
                category: editedCategory,
                targetAmount,
                deadline: editGoalDeadline,
                progressPercentage: targetAmount > 0
                  ? Math.min(100, Math.round((goal.currentAmount / targetAmount) * 100))
                  : 0,
              }
            : goal,
        ),
      );
      setEditingGoal(null);
      showToast("Goal berhasil diperbarui.");
    } catch (requestError: unknown) {
      setEditGoalError(
        getApiErrorMessage(requestError, "Goal gagal diperbarui."),
      );
    } finally {
      setIsSavingGoalEdit(false);
    }
  };

  const handleDeleteGoal = async (goal: GoalItem) => {
    const goalId = goal.backendId;
    if (goalId === undefined || !window.confirm(`Hapus goal "${goal.title}"?`)) return;
    try {
      await goalsApi.delete(goalId);
      setGoals((previous) =>
        previous.filter((item) => item.backendId !== goalId),
      );
      setGoalAllocations((previous) => {
        const next = { ...previous };
        delete next[goalId];
        return next;
      });
      setSavedGoalAllocations((previous) => {
        const next = { ...previous };
        delete next[goalId];
        return next;
      });
      setDepositGoalId((current) =>
        current === String(goalId) ? "" : current,
      );
      await loadGoalAllocation();
      showToast("Goal berhasil dihapus.");
    } catch (requestError: unknown) {
      setDataError(getApiErrorMessage(requestError, "Goal gagal dihapus."));
    }
  };

  const handleTransferSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const amount = Number(transferAmount);
    const target = goals.find(
      (goal) => String(goal.backendId) === transferTargetGoalId,
    );
    if (!transferSourceGoal?.backendId || !target?.backendId) return;
    if (
      !Number.isSafeInteger(amount) ||
      amount <= 0 ||
      amount > transferSourceGoal.currentAmount ||
      amount > target.targetAmount - target.currentAmount
    ) {
      setTransferError("Nominal harus positif dan tidak melebihi saldo/sisa target.");
      return;
    }

    setIsTransferring(true);
    setTransferError("");
    try {
      const response = await goalsApi.transfer(
        transferSourceGoal.backendId,
        target.backendId,
        amount,
      );
      const { source_goal: source, target_goal: destination } =
        response.data.data;
      const balances = new Map([
        [source.id, Number(source.current_amount)],
        [destination.id, Number(destination.current_amount)],
      ]);
      setGoals((previous) =>
        previous.map((goal) => {
          const current = balances.get(goal.backendId || -1);
          if (current === undefined) return goal;
          return {
            ...goal,
            currentAmount: current,
            progressPercentage: goal.targetAmount > 0
              ? Math.min(100, Math.round((current / goal.targetAmount) * 100))
              : 0,
          };
        }),
      );
      await loadGoalAllocation();
      setTransferSourceGoal(null);
      setTransferAmount("");
      showToast(
        `${formatGoalRupiah(amount)} dipindahkan ke ${target.title}.`,
      );
    } catch (requestError: unknown) {
      setTransferError(
        getApiErrorMessage(requestError, "Perpindahan savings gagal."),
      );
    } finally {
      setIsTransferring(false);
    }
  };

  const handleDepositSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const numericAmount = Number(depositAmount);
    if (!Number.isSafeInteger(numericAmount) || numericAmount <= 0) return;

    const targetGoal = goals.find((g) => g.slug === depositGoalId);
    if (!targetGoal) return;

    const goalId = targetGoal.backendId;
    if (goalId === undefined) return;

    setIsSubmittingDeposit(true);
    try {
      const response = await goalsApi.deposit(goalId, numericAmount);
      const updatedCurrent = Number(response.data.data.current_amount);
      setGoals((prev) =>
        prev.map((goal) =>
          goal.slug === depositGoalId
            ? {
                ...goal,
                currentAmount: updatedCurrent,
                progressPercentage: goal.targetAmount > 0
                  ? Math.min(100, Math.round((updatedCurrent / goal.targetAmount) * 100))
                  : 0,
              }
            : goal,
        ),
      );
      const updatedContribution =
        (savedGoalAllocations[goalId] || 0) + numericAmount;
      setGoalAllocations((previous) => ({
        ...previous,
        [goalId]: updatedContribution,
      }));
      setSavedGoalAllocations((previous) => ({
        ...previous,
        [goalId]: updatedContribution,
      }));
      setRemainingSavingsAllocation(
        Number(response.data.data.remaining_savings_amount) || 0,
      );
      setDepositAmount("");
      setIsDepositOpen(false);
      setDataError("");
      showToast(
        `Saved ${formatGoalRupiah(numericAmount)} toward ${targetGoal.title}!`,
      );
    } catch (requestError: unknown) {
      setDataError(getApiErrorMessage(requestError, "Setoran gagal disimpan."));
    } finally {
      setIsSubmittingDeposit(false);
    }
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
      {/* TOP BAR */}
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
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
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

      {/* MAIN WHITE CONTAINER CARD */}
      {dataError && (
        <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
          {dataError}
        </p>
      )}
      <section className="mt-7 rounded-[32px] border border-slate-100 bg-white/95 p-7 shadow-[0_20px_56px_rgba(20,51,38,0.05)] sm:p-10 md:p-12">
        {/* Centered Greeting Header with 2 Soft Pink Sparkles */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center gap-3">
            <h1 className="text-[34px] font-extrabold tracking-[-0.03em] text-[#0e261a] sm:text-[42px]">
              Hello, {userName}
            </h1>
            <span
              aria-hidden="true"
              className="relative -mt-4 inline-flex items-start"
            >
              <svg
                viewBox="0 0 24 24"
                fill="#f8b4d0"
                className="h-7 w-7"
              >
                <path d="M12 2.5C12.5 8 16 11.5 21.5 12C16 12.5 12.5 16 12 21.5C11.5 16 8 12.5 2.5 12C8 11.5 11.5 8 12 2.5Z" />
              </svg>
              <svg
                viewBox="0 0 24 24"
                fill="#f48fb1"
                className="-ml-1.5 -mt-2 h-4 w-4"
              >
                <path d="M12 2.5C12.5 8 16 11.5 21.5 12C16 12.5 12.5 16 12 21.5C11.5 16 8 12.5 2.5 12C8 11.5 11.5 8 12 2.5Z" />
              </svg>
            </span>
          </div>
          <p className="mt-1.5 text-[14.5px] font-medium text-[#5f6f66]">
            Turn dreams into balance
          </p>
        </div>

        {/* Balance Card (Left) + Stacked Action Buttons (Right) */}
        <div className="mt-9 flex flex-col items-stretch justify-between gap-5 sm:flex-row sm:items-center">
          {/* Left: Current Balance (Rupiah) */}
          <div className="rounded-2xl border border-emerald-100/80 bg-emerald-50/70 px-6 py-4 shadow-[0_6px_18px_rgba(20,51,38,0.03)] sm:min-w-[300px]">
            <p className="text-[13px] font-semibold text-[#54685d]">
              Current Balance (Rupiah)
            </p>
            <p className="mt-1 text-[30px] font-extrabold tracking-tight text-[#0d261a] sm:text-[34px]">
              {formatGoalRupiah(currentBalance)}
            </p>
          </div>

          {/* Right: 2 Stacked Buttons */}
          <div className="flex flex-col items-stretch gap-2.5 sm:items-end">
            <Link
              href="/goals/new"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-5 py-2.5 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-100 sm:min-w-[140px]"
            >
              + New Goal
            </Link>
            <button
              type="button"
              onClick={() => setIsDepositOpen(true)}
              disabled={goals.length === 0}
              className="inline-flex items-center justify-center rounded-xl border border-rose-100 bg-rose-50 px-5 py-2.5 text-xs font-semibold text-rose-700 shadow-2xs transition-colors hover:bg-rose-100 sm:min-w-[160px]"
            >
              + New Transaction
            </button>
          </div>
        </div>

        <section className="mt-8 rounded-[24px] border border-emerald-100 bg-emerald-50/55 p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-[17px] font-extrabold text-[#10241a]">
                Monthly savings allocation
              </h2>
              <p className="mt-1 text-xs text-[#64756b]">
                Alokasikan pool savings dari AI ke setiap goal. Total setoran
                tersimpan tidak boleh melebihi pool bulanan.
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] font-semibold text-[#64756b]">
                Savings pool
              </p>
              <p className="text-lg font-extrabold text-[#1b4332]">
                {formatGoalRupiah(monthlySavingsAllocation)}
              </p>
            </div>
          </div>

          {allocationError && (
            <p className="mt-3 rounded-xl bg-white/80 px-3 py-2 text-xs text-rose-700" role="status">
              {allocationError}
            </p>
          )}

          {goals.length === 0 ? (
            <p className="mt-4 rounded-xl bg-white/80 px-4 py-3 text-xs text-slate-600">
              Buat goal terlebih dahulu untuk membagi alokasi savings.
            </p>
          ) : (
            <>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {goals.map((goal) => {
                  const goalId = goal.backendId;
                  if (goalId === undefined) return null;
                  const currentAllocation = goalAllocations[goalId] || 0;
                  const previousAllocation = savedGoalAllocations[goalId] || 0;
                  const remainingTarget = Math.max(
                    goal.targetAmount - goal.currentAmount + previousAllocation,
                    0,
                  );
                  const maxForGoal = Math.max(
                    0,
                    Math.min(
                      monthlySavingsAllocation -
                        (totalGoalAllocation - currentAllocation),
                      remainingTarget,
                    ),
                  );

                  return (
                    <label
                      key={goalId}
                      className="flex items-center justify-between gap-3 rounded-xl bg-white px-3.5 py-3"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-bold text-[#23372b]">
                          {goal.title}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          Saved {formatGoalRupiah(goal.currentAmount)}
                        </span>
                      </span>
                      <span className="shrink-0 text-right">
                        <span className="mb-1 block text-[10px] font-semibold text-slate-500">
                          Allocate this month
                        </span>
                        <input
                          type="number"
                          min={0}
                          max={maxForGoal}
                          step={1000}
                          value={currentAllocation}
                          onChange={(event) => {
                            const nextAmount = Number(event.target.value) || 0;
                            setGoalAllocations((previous) => ({
                              ...previous,
                              [goalId]: Math.min(Math.max(nextAmount, 0), maxForGoal),
                            }));
                          }}
                          aria-label={`Monthly allocation for ${goal.title}`}
                          className="h-9 w-36 rounded-lg border border-slate-200 px-2 text-right text-xs font-semibold text-[#10241a] focus:border-[#1b4332] focus:outline-none"
                        />
                      </span>
                    </label>
                  );
                })}
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-semibold text-[#52655a]">
                  Belum dialokasikan:{" "}
                  {formatGoalRupiah(draftRemainingAllocation)}
                  {remainingSavingsAllocation !== draftRemainingAllocation &&
                    !hasAllocationChanges &&
                    ` (saldo tersimpan: ${formatGoalRupiah(remainingSavingsAllocation)})`}
                </p>
                <button
                  type="button"
                  onClick={handleSaveGoalAllocations}
                  disabled={
                    !hasAllocationChanges ||
                    isSavingAllocations ||
                    monthlySavingsAllocation <= 0
                  }
                  className="rounded-xl bg-[#1b4332] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#143326] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSavingAllocations ? "Menyimpan..." : "Simpan alokasi"}
                </button>
              </div>
            </>
          )}
        </section>

        {/* 3x2 Goals Grid */}
        <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredGoals.length === 0 ? (
            <div className="col-span-full py-12 text-center text-sm text-[#6f7f76]">
              {searchQuery
                ? `No goals match “${searchQuery}”.`
                : "You have not created any savings goals yet."}
            </div>
          ) : (
            filteredGoals.map((goal) => (
              <article
                key={goal.id}
                className="rounded-[22px] border border-slate-100 bg-white p-4 shadow-[0_10px_28px_rgba(20,51,38,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#cce4d2] hover:shadow-[0_16px_36px_rgba(20,51,38,0.09)]"
              >
                <Link
                  href={`/goals/${goal.slug}`}
                  className="group flex items-center gap-4"
                >
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-slate-100/80 bg-[#fbfcfb] p-1.5">
                    <Image
                      src={goal.imageUrl}
                      alt={goal.title}
                      fill
                      sizes="96px"
                      className="object-contain p-1 transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-[#8a9890]">
                        {goal.category}
                      </p>
                      <h2 className="truncate text-[16px] font-extrabold text-[#10241a] transition-colors group-hover:text-[#1b4332]">
                        {goal.title}
                      </h2>
                    </div>

                  </div>

                  {/* Progress Percentage & Bar */}
                  <div className="mt-2.5">
                    <p className="text-[10.5px] font-semibold text-[#77877e]">
                      {goal.progressPercentage}%
                    </p>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#e6ebe8]">
                      <div
                        className="h-full rounded-full bg-[#1b4332] transition-all duration-500"
                        style={{ width: `${goal.progressPercentage}%` }}
                      />
                    </div>
                  </div>

                  {/* Current / Target Nominal */}
                  <p className="mt-2.5 truncate text-[13px] font-extrabold text-[#0f2419]">
                    {formatGoalRupiah(goal.currentAmount)}{" "}
                    <span className="text-[10.5px] font-medium text-[#8b9991]">
                      /{formatGoalRupiah(goal.targetAmount)}
                    </span>
                  </p>
                  </div>
                </Link>
                <div className="mt-3 flex justify-end gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingGoal(goal);
                      setEditGoalName(goal.title);
                      setEditGoalTarget(String(goal.targetAmount));
                      setEditGoalDeadline(
                        goal.deadline?.slice(0, 10) ||
                          new Date().toISOString().slice(0, 10),
                      );
                      setEditGoalError("");
                    }}
                    className="rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-[#1b4332] hover:bg-emerald-50"
                  >
                    Edit
                  </button>
                  {goal.currentAmount > 0 && goals.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        const target = goals.find(
                          (candidate) =>
                            candidate.backendId !== goal.backendId &&
                            candidate.currentAmount < candidate.targetAmount,
                        );
                        if (!target) {
                          showToast("Tidak ada goal lain dengan sisa target.");
                          return;
                        }
                        setTransferSourceGoal(goal);
                        setTransferTargetGoalId(String(target.backendId));
                        setTransferAmount("");
                        setTransferError("");
                      }}
                      className="rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-[#1b4332] hover:bg-emerald-50"
                    >
                      Transfer
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleDeleteGoal(goal)}
                    className="rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      {editingGoal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-goal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f261b]/35 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleGoalEditSubmit}
            className="w-full max-w-md space-y-4 rounded-[28px] border border-slate-100 bg-white p-7 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 id="edit-goal-title" className="text-lg font-extrabold text-[#0f2419]">
                Edit Goal
              </h2>
              <button
                type="button"
                onClick={() => setEditingGoal(null)}
                aria-label="Close edit goal"
                className="rounded-full px-2 py-1 text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>
            <label className="block text-xs font-semibold text-[#4c5e54]">
              Goal name
              <input
                required
                value={editGoalName}
                onChange={(event) => setEditGoalName(event.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-[#10241a] focus:border-[#1b4332] focus:outline-none"
              />
            </label>
            <label className="block text-xs font-semibold text-[#4c5e54]">
              Target amount (Rp)
              <input
                required
                type="number"
                min={editingGoal.currentAmount}
                step={1}
                value={editGoalTarget}
                onChange={(event) => setEditGoalTarget(event.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-[#10241a] focus:border-[#1b4332] focus:outline-none"
              />
            </label>
            <label className="block text-xs font-semibold text-[#4c5e54]">
              Target date
              <input
                required
                type="date"
                value={editGoalDeadline}
                onChange={(event) => setEditGoalDeadline(event.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-[#10241a] focus:border-[#1b4332] focus:outline-none"
              />
            </label>
            {editGoalError && (
              <p role="alert" className="text-xs text-rose-700">
                {editGoalError}
              </p>
            )}
            <div className="flex justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setEditingGoal(null)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingGoalEdit}
                className="rounded-xl bg-[#1b4332] px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-60"
              >
                {isSavingGoalEdit ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      {transferSourceGoal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="transfer-goal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f261b]/35 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleTransferSubmit}
            className="w-full max-w-md space-y-4 rounded-[28px] border border-slate-100 bg-white p-7 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 id="transfer-goal-title" className="text-lg font-extrabold text-[#0f2419]">
                Transfer Between Goals
              </h2>
              <button
                type="button"
                onClick={() => setTransferSourceGoal(null)}
                aria-label="Close transfer"
                className="rounded-full px-2 py-1 text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-slate-600">
              From <strong>{transferSourceGoal.title}</strong> · Available{" "}
              {formatGoalRupiah(transferSourceGoal.currentAmount)}
            </p>
            <label className="block text-xs font-semibold text-[#4c5e54]">
              Destination goal
              <select
                required
                value={transferTargetGoalId}
                onChange={(event) => setTransferTargetGoalId(event.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-[#10241a] focus:border-[#1b4332] focus:outline-none"
              >
                {goals
                  .filter(
                    (goal) =>
                      goal.backendId !== transferSourceGoal.backendId &&
                      goal.currentAmount < goal.targetAmount,
                  )
                  .map((goal) => (
                    <option key={goal.backendId} value={goal.backendId}>
                      {goal.title} · remaining{" "}
                      {formatGoalRupiah(goal.targetAmount - goal.currentAmount)}
                    </option>
                  ))}
              </select>
            </label>
            <label className="block text-xs font-semibold text-[#4c5e54]">
              Transfer amount (Rp)
              <input
                required
                type="number"
                min={1}
                max={transferSourceGoal.currentAmount}
                step={1}
                value={transferAmount}
                onChange={(event) => setTransferAmount(event.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 text-sm text-[#10241a] focus:border-[#1b4332] focus:outline-none"
              />
            </label>
            <p className="text-[11px] text-slate-500">
              Total savings tetap sama; hanya saldo antar-goal yang berubah.
            </p>
            {transferError && (
              <p role="alert" className="text-xs text-rose-700">
                {transferError}
              </p>
            )}
            <div className="flex justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setTransferSourceGoal(null)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isTransferring || !transferTargetGoalId}
                className="rounded-xl bg-[#1b4332] px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-60"
              >
                {isTransferring ? "Transferring..." : "Transfer"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* QUICK DEPOSIT / + NEW TRANSACTION MODAL */}
      {isDepositOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="goal-deposit-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f261b]/35 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-[28px] border border-slate-100 bg-white p-7 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2
                id="goal-deposit-title"
                className="text-[19px] font-extrabold text-[#0f2419]"
              >
                Add Goal Savings
              </h2>
              <button
                type="button"
                onClick={() => setIsDepositOpen(false)}
                aria-label="Close modal"
                className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleDepositSubmit} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#4c5e54]">
                  Select Goal
                </label>
                <select
                  value={depositGoalId}
                  onChange={(e) => setDepositGoalId(e.target.value)}
                  className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-[#10241a] focus:border-[#1b4332] focus:outline-none"
                >
                  {goals.map((g) => (
                    <option key={g.slug} value={g.slug}>
                      {g.title} ({g.progressPercentage}%)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#4c5e54]">
                  Deposit Amount (Rp)
                </label>
                <input
                  type="number"
                  min={1000}
                  required
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  placeholder="e.g. 100000"
                  className="h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm text-[#10241a] focus:border-[#1b4332] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsDepositOpen(false)}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingDeposit || !depositGoalId}
                  className="rounded-xl bg-[#1b4332] px-6 py-2.5 text-xs font-semibold text-white shadow-[0_8px_18px_rgba(27,67,50,0.22)] hover:bg-[#143326] disabled:opacity-60"
                >
                  {isSubmittingDeposit ? "Saving..." : "Add Deposit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
