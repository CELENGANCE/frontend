"use client";

import React, { FormEvent, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { dashboardApi, goalsApi } from "@/services/api";
import {
  DEFAULT_GOAL_IMAGE,
  formatGoalRupiah,
  INITIAL_GOALS,
  loadStoredCustomGoals,
  resolveGoalImage,
  slugifyGoalTitle,
} from "@/data/goalsData";
import { GoalItem } from "@/types/goal";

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

export default function GoalsCatalogPage() {
  const router = useRouter();
  const [userName] = useState<string>(() => getStoredUserName());
  const [searchQuery, setSearchQuery] = useState("");
  const [goals, setGoals] = useState<GoalItem[]>(() => [
    ...loadStoredCustomGoals(),
    ...INITIAL_GOALS,
  ]);
  const [currentBalance, setCurrentBalance] = useState(24000000);
  const [showNotifPopover, setShowNotifPopover] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Quick "+ New Transaction" (Deposit to Goal) Modal
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [depositGoalId, setDepositGoalId] = useState<string>("dust-la-stella");
  const [depositAmount, setDepositAmount] = useState("");
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("celengance_token")
        : null;
    if (!token || token === "demo-token") return;

    dashboardApi
      .summary()
      .then((res) => {
        const bal = Number(res.data?.data?.balance);
        if (bal > 0) setCurrentBalance(bal);
      })
      .catch(() => {});

    goalsApi
      .list()
      .then((res) => {
        const list = res.data?.data;
        if (!Array.isArray(list) || list.length === 0) return;

        setGoals((prev) => {
          const merged = [...prev];
          list.forEach((apiGoal) => {
            const slug = slugifyGoalTitle(apiGoal.name);
            const idx = merged.findIndex(
              (g) =>
                g.slug === slug ||
                g.title.toLowerCase() === apiGoal.name.toLowerCase()
            );
            const current = Number(apiGoal.current_amount) || 0;
            const target = Number(apiGoal.target_amount) || 1;
            const pct = Math.min(100, Math.round((current / target) * 100));

            if (idx >= 0) {
              merged[idx] = {
                ...merged[idx],
                currentAmount: current,
                targetAmount: target,
                progressPercentage: pct,
                backendId: apiGoal.id,
              };
            } else {
              merged.push({
                id: String(apiGoal.id),
                slug: slug || `goal-${apiGoal.id}`,
                title: apiGoal.name,
                category: "Other",
                currentAmount: current,
                targetAmount: target,
                progressPercentage: pct,
                imageUrl: DEFAULT_GOAL_IMAGE,
                lastUpdatedDate: "Sep, 20",
                lastUpdatedTime: "12:00pm",
                savingTips: INITIAL_GOALS[3].savingTips,
                balanceHistory: INITIAL_GOALS[3].balanceHistory,
                contributions: [],
                backendId: apiGoal.id,
              });
            }
          });
          return merged;
        });
      })
      .catch(() => {});
  }, []);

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

  const handleDepositSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const numericAmount = Number(depositAmount.replace(/[^0-9]/g, ""));
    if (!numericAmount || numericAmount <= 0) return;

    const targetGoal = goals.find((g) => g.slug === depositGoalId);
    if (!targetGoal) return;

    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("celengance_token")
        : null;
    if (token && token !== "demo-token" && targetGoal.backendId) {
      try {
        await goalsApi.deposit(targetGoal.backendId, numericAmount);
      } catch {
        // Continue with optimistic UI update
      }
    }

    setGoals((prev) =>
      prev.map((g) => {
        if (g.slug !== depositGoalId) return g;
        const nextCurrent = g.currentAmount + numericAmount;
        const nextPct = Math.min(
          100,
          Math.round((nextCurrent / g.targetAmount) * 100)
        );
        return {
          ...g,
          currentAmount: nextCurrent,
          progressPercentage: nextPct,
        };
      })
    );
    setCurrentBalance((prev) => prev + numericAmount);
    setDepositAmount("");
    setIsDepositOpen(false);
    showToast(
      `Saved ${formatGoalRupiah(numericAmount)} toward ${targetGoal.title}!`
    );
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
                <p className="text-xs font-bold text-[#10241a]">Goal Alerts</p>
                <div className="mt-2.5 space-y-2 text-xs">
                  <div className="rounded-xl bg-emerald-50/70 p-2.5 text-[#1b4332]">
                    <strong>Erok:</strong> Already 74% funded — keep going!
                  </div>
                  <div className="rounded-xl bg-rose-50/80 p-2.5 text-[#5b3843]">
                    <strong className="text-rose-500">Dust La Stella:</strong>{" "}
                    New Rp100.000 deposit logged.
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

      {/* MAIN WHITE CONTAINER CARD */}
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
              className="inline-flex items-center justify-center rounded-xl border border-rose-100 bg-rose-50 px-5 py-2.5 text-xs font-semibold text-rose-700 shadow-2xs transition-colors hover:bg-rose-100 sm:min-w-[160px]"
            >
              + New Transaction
            </button>
          </div>
        </div>

        {/* 3x2 Goals Grid */}
        <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredGoals.length === 0 ? (
            <div className="col-span-full py-12 text-center text-sm text-[#6f7f76]">
              No goals match &ldquo;{searchQuery}&rdquo;.
            </div>
          ) : (
            filteredGoals.map((goal) => {
              const { src: imageSrc, isDefaultLogo } = resolveGoalImage(
                goal.imageUrl
              );

              return (
                <Link
                  key={goal.id}
                  href={`/goals/${goal.slug}`}
                  className="group flex items-center gap-4 rounded-[22px] border border-slate-100 bg-white p-4 shadow-[0_10px_28px_rgba(20,51,38,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#cce4d2] hover:shadow-[0_16px_36px_rgba(20,51,38,0.09)]"
                >
                  {/* Left Product Thumbnail / Default Celengance Logo */}
                  {isDefaultLogo ? (
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border border-rose-100/80 bg-rose-50/70 p-4">
                      <Image
                        src={imageSrc}
                        alt={goal.title}
                        width={56}
                        height={56}
                        className="h-14 w-14 object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                  ) : (
                    <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-slate-100/80 bg-[#fbfcfb] p-1.5">
                      <Image
                        src={imageSrc}
                        alt={goal.title}
                        fill
                        sizes="96px"
                        className="object-contain p-1 transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                  )}

                {/* Right Goal Details & Progress */}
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

                    {/* Three-dot Menu Icon */}
                    <span
                      aria-hidden="true"
                      className="flex h-6 w-5 shrink-0 items-center justify-center text-[#55665d]"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="h-4 w-4"
                      >
                        <circle cx="12" cy="5" r="1.8" />
                        <circle cx="12" cy="12" r="1.8" />
                        <circle cx="12" cy="19" r="1.8" />
                      </svg>
                    </span>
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
              );
            })
          )}
        </div>
      </section>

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
                  className="rounded-xl bg-[#1b4332] px-6 py-2.5 text-xs font-semibold text-white shadow-[0_8px_18px_rgba(27,67,50,0.22)] hover:bg-[#143326]"
                >
                  Add Deposit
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
