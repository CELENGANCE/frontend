"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ApiNotification,
  getApiErrorMessage,
  goalsApi,
  notificationsApi,
} from "@/services/api";
import { formatGoalRupiah } from "@/data/goalsData";
import { GoalItem } from "@/types/goal";

type SavingsFilter = "This Month" | "All Time";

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

export default function GoalProgressDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [userName] = useState<string>(() => getStoredUserName());
  const [searchQuery, setSearchQuery] = useState("");
  const [savingsFilter, setSavingsFilter] =
    useState<SavingsFilter>("This Month");
  const [showNotifPopover, setShowNotifPopover] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [goal, setGoal] = useState<GoalItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notifications, setNotifications] = useState<ApiNotification[] | null>(null);
  const [notificationError, setNotificationError] = useState("");
  const rawId = typeof params?.id === "string" ? params.id : "";
  const goalId = Number(rawId);

  React.useEffect(() => {
    if (!localStorage.getItem("celengance_token")) {
      router.replace("/sign-in");
      return;
    }
    if (!Number.isInteger(goalId) || goalId <= 0) return;

    let active = true;
    goalsApi
      .get(goalId)
      .then((response) => {
        if (!active) return;
        const apiGoal = response.data.data;
        const categoryName = apiGoal.name.split(":")[0]?.trim();
        const knownCategories = [
          "Vehicle",
          "Clothing",
          "Book",
          "House",
          "Emergency",
          "Travel",
          "Investment",
          "Custom",
        ] as const;
        const current = Number(apiGoal.current_amount) || 0;
        const target = Number(apiGoal.target_amount) || 0;
        setGoal({
          id: String(apiGoal.id),
          slug: String(apiGoal.id),
          title: apiGoal.name,
          category: knownCategories.includes(
            categoryName as (typeof knownCategories)[number],
          )
            ? (categoryName as GoalItem["category"])
            : "Other",
          currentAmount: current,
          targetAmount: target,
          deadline: apiGoal.deadline,
          progressPercentage: target > 0
            ? Math.min(100, Math.round((current / target) * 100))
            : 0,
          imageUrl: "/images/goals/dust-la-stella.svg",
          lastUpdatedDate: apiGoal.updated_at?.slice(0, 10) || "",
          lastUpdatedTime: "",
          savingTips: [],
          balanceHistory: [],
          contributions: [],
          backendId: apiGoal.id,
        });
      })
      .catch((requestError: unknown) => {
        if (active) setError(getApiErrorMessage(requestError, "Target tabungan gagal dimuat."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [goalId, router]);

  const filteredContributions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return (goal?.contributions ?? []).filter((item) => {
      const matchesSearch =
        !query ||
        item.label.toLowerCase().includes(query) ||
        item.type.toLowerCase().includes(query) ||
        item.date.includes(query);
      const matchesPeriod =
        savingsFilter === "All Time" ||
        item.date.startsWith(new Date().toISOString().slice(0, 7));
      return matchesSearch && matchesPeriod;
    });
  }, [goal, searchQuery, savingsFilter]);

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("celengance_token");
      localStorage.removeItem("celengance_user");
    }
    router.push("/");
  };

  const initial = userName.charAt(0).toUpperCase() || "A";

  if (!Number.isInteger(goalId) || goalId <= 0) {
    return (
      <main className="mx-auto max-w-[1260px] px-5 py-12 text-center">
        <p className="text-sm text-rose-700" role="alert">ID target tabungan tidak valid.</p>
        <Link href="/goals" className="mt-4 inline-block text-sm font-semibold text-[#1b4332]">Back to goals</Link>
      </main>
    );
  }
  if (loading) {
    return <main className="mx-auto max-w-[1260px] px-5 py-12 text-center text-sm text-slate-500">Loading savings goal...</main>;
  }
  if (!goal) {
    return (
      <main className="mx-auto max-w-[1260px] px-5 py-12 text-center">
        <p className="text-sm text-rose-700" role="alert">{error || "Savings goal not found."}</p>
        <Link href="/goals" className="mt-4 inline-block text-sm font-semibold text-[#1b4332]">Back to goals</Link>
      </main>
    );
  }

  const remainingAmount = Math.max(goal.targetAmount - goal.currentAmount, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const parsedDeadline = goal.deadline
    ? new Date(`${goal.deadline.slice(0, 10)}T00:00:00`)
    : null;
  const daysRemaining =
    parsedDeadline && !Number.isNaN(parsedDeadline.getTime())
      ? Math.ceil((parsedDeadline.getTime() - today.getTime()) / 86_400_000)
      : null;
  const dailySavingTarget =
    remainingAmount > 0 && daysRemaining !== null && daysRemaining > 0
      ? Math.ceil(remainingAmount / daysRemaining)
      : 0;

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
                    setNotificationError(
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
                <p className="text-xs font-bold text-[#10241a]">
                  Savings Updates
                </p>
                {notificationError ? (
                  <p className="mt-2.5 text-xs text-rose-700" role="alert">
                    {notificationError}
                  </p>
                ) : notifications === null ? (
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
                  href="/goals"
                  onClick={() => setShowUserMenu(false)}
                  className="block rounded-xl px-3.5 py-2 text-xs font-semibold text-[#1c3025] transition-colors hover:bg-[#f2f8f3]"
                >
                  All Goals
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
      <section className="mt-7 rounded-[32px] border border-slate-100 bg-white/95 p-6 shadow-[0_20px_56px_rgba(20,51,38,0.05)] sm:p-9">
        {/* Subtle Back Breadcrumb */}
        <div className="mb-5 flex items-center justify-between">
          <Link
            href="/goals"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5e7166] transition-colors hover:text-[#1b4332]"
          >
            <span aria-hidden="true">←</span>
            <span>Back to Goals Target</span>
          </Link>
          <span className="rounded-full bg-[#f0f7f2] px-3 py-1 text-[11px] font-semibold text-[#2d6a4f]">
            {goal.category}
          </span>
        </div>

        {/* TOP ROW: 2 COLUMNS */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT COLUMN: PRODUCT INFO + SAVINGS PROGRESS */}
          <div className="flex flex-col justify-between lg:col-span-6">
            {/* Product Summary Card */}
            <div className="flex flex-col items-center gap-6 rounded-[26px] border border-slate-100 bg-white p-6 shadow-[0_12px_34px_rgba(20,51,38,0.05)] sm:flex-row">
              <div className="relative h-44 w-44 shrink-0 overflow-hidden rounded-2xl bg-[#fbfcfb] p-2">
                <Image
                  src={goal.imageUrl}
                  alt={goal.title}
                  fill
                  sizes="176px"
                  className="object-contain p-1"
                  priority
                />
              </div>

              <div className="flex flex-1 flex-col items-center text-center sm:items-start sm:text-left">
                <h1 className="bg-gradient-to-r from-[#0e261a] via-[#3f4a43] to-[#c47283] bg-clip-text text-[28px] font-extrabold leading-tight tracking-[-0.02em] text-transparent sm:text-[32px]">
                  {goal.title}
                </h1>

                <p className="mt-2.5 text-[21px] font-extrabold tracking-tight text-[#0f2419]">
                  {formatGoalRupiah(goal.currentAmount)}{" "}
                  <span className="text-[14px] font-semibold text-[#b88690]">
                    /{formatGoalRupiah(goal.targetAmount)}
                  </span>
                </p>

                <div className="mt-5">
                  <span className="inline-flex items-center justify-center rounded-full border border-[#d68d9b] bg-white px-5 py-1.5 text-[14px] font-bold text-[#a45062]">
                    {goal.progressPercentage}%
                  </span>
                </div>
              </div>
            </div>

            {/* Savings Progress Sub-Card */}
            <div className="mt-5">
              <div className="rounded-[22px] border border-slate-100 bg-white px-6 py-5 shadow-[0_10px_28px_rgba(20,51,38,0.04)]">
                <div className="flex items-center justify-between">
                  <span className="text-[17px] font-bold text-[#415048]">
                    Savings Progress
                  </span>
                  <span className="text-[18px] font-bold text-[#415048]">
                    {goal.progressPercentage} %
                  </span>
                </div>

                <div className="mt-3.5 h-3 w-full overflow-hidden rounded-full bg-[#e6ebe8]">
                  <div
                    className="h-full rounded-full bg-[#1b4332] transition-all duration-500"
                    style={{ width: `${goal.progressPercentage}%` }}
                    role="progressbar"
                    aria-valuenow={goal.progressPercentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label="Savings progress"
                  />
                </div>
              </div>

              <p className="mt-3 px-1 text-[13px] font-medium text-[#6f7e76]">
                Last updated:{" "}
                <span className="font-semibold text-[#c97b8a]">
                  {goal.lastUpdatedDate || "—"}
                </span>
              </p>
            </div>
          </div>

          {/* RIGHT COLUMN: 2 STACKED COMPANION CARDS */}
          <div className="flex flex-col gap-5 lg:col-span-6">
            {/* Top Card: Saving Tips */}
            <div className="rounded-[24px] border border-rose-100/80 bg-rose-50/35 p-6 shadow-[0_10px_28px_rgba(20,51,38,0.04)]">
              <div className="flex items-center gap-2.5 text-[#5e3841]">
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#8e5c67] text-[#5e3841]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                  >
                    <path d="M12 5v14" />
                    <path d="m17 14-5 5-5-5" />
                  </svg>
                </span>
                <h2 className="text-[15px] font-bold">Saving Tips</h2>
              </div>

              <ul className="mt-3.5 space-y-3 text-[13px] leading-relaxed text-[#8a6a71]">
                <li className="flex items-start gap-2.5 font-bold text-[#61343e]">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
                  <span>
                    {remainingAmount <= 0
                      ? "Selamat, target tabunganmu sudah tercapai."
                      : daysRemaining === null
                        ? "Tambahkan tenggat agar target tabungan harian bisa dihitung."
                        : daysRemaining <= 0
                          ? "Tenggat sudah lewat. Perbarui rencana dan tanggal targetmu."
                          : `Sisihkan sekitar ${formatGoalRupiah(dailySavingTarget)} per hari untuk mencapai target tepat waktu.`}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
                  <span>Tinjau langganan dan pengeluaran berulang yang tidak diperlukan.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
                  <span>Catat transaksi secara rutin agar saldo goal tetap akurat.</span>
                </li>
              </ul>
            </div>

            {/* Target date and required saving pace */}
            <div className="rounded-[24px] border border-emerald-100/80 bg-emerald-50/60 p-5 shadow-[0_10px_28px_rgba(20,51,38,0.04)]">
              <h2 className="text-[14.5px] font-bold text-[#162d21]">
                Target timeline
              </h2>
              <p className="mt-2 text-xs text-[#64756b]">
                {goal.deadline
                  ? `Tenggat ${new Date(`${goal.deadline.slice(0, 10)}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}`
                  : "Belum ada tenggat"}
                {daysRemaining !== null &&
                  ` · ${daysRemaining > 0 ? `${daysRemaining} hari tersisa` : daysRemaining === 0 ? "jatuh tempo hari ini" : "tenggat terlewati"}`}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-white/80 p-3">
                  <p className="text-[10px] font-semibold text-slate-500">
                    Sisa target
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-[#1b4332]">
                    {formatGoalRupiah(remainingAmount)}
                  </p>
                </div>
                <div className="rounded-xl bg-white/80 p-3">
                  <p className="text-[10px] font-semibold text-slate-500">
                    Target tabungan harian
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-[#1b4332]">
                    {dailySavingTarget > 0
                      ? formatGoalRupiah(dailySavingTarget)
                      : "—"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM ROW: SAVINGS CONTRIBUTIONS TABLE */}
        <div className="mt-7 rounded-[24px] border border-slate-200/80 bg-white p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[16px] font-bold text-[#142a1e]">Savings</h2>

            <select
              aria-label="Filter savings history"
              value={savingsFilter}
              onChange={(e) =>
                setSavingsFilter(e.target.value as SavingsFilter)
              }
              className="rounded-lg border border-slate-300/80 bg-white px-3 py-1 text-[11.5px] font-semibold text-[#182e22] focus:border-[#1b4332] focus:outline-none"
            >
              <option value="This Month">This Month</option>
              <option value="All Time">All Time</option>
            </select>
          </div>

          <div className="mt-4 overflow-x-auto">
            <div className="min-w-[540px]">
              {/* Soft Sage Green Table Header */}
              <div className="grid grid-cols-[1.5fr_1.2fr_0.8fr] items-center rounded-xl bg-emerald-100/45 px-5 py-3 text-[13px] font-semibold text-[#475950]">
                <span>Transaction Type</span>
                <span>Date &amp; Time</span>
                <span className="text-right">Amount</span>
              </div>

              {/* Savings Rows */}
              <div className="divide-y divide-slate-200/80">
                {filteredContributions.length === 0 ? (
                  <p className="py-8 text-center text-[13px] text-[#75857d]">
                    No savings deposits recorded for this goal yet.
                  </p>
                ) : (
                  filteredContributions.map((entry) => (
                    <div
                      key={entry.id}
                      className="grid grid-cols-[1.5fr_1.2fr_0.8fr] items-center px-5 py-4 text-[13.5px]"
                    >
                      {/* Transaction Type + Leaf/Wallet Badge */}
                      <div className="flex items-center gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e3f2e7] text-[#1b4332]">
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          >
                            <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                            <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                          </svg>
                        </span>
                        <span className="font-bold text-[#10241a]">
                          {entry.type}{" "}
                          <span className="font-medium text-[#7c8a82]">
                            - {entry.label}
                          </span>
                        </span>
                      </div>

                      {/* Date & Time */}
                      <div className="font-semibold text-[#22352b]">
                        {entry.date}{" "}
                        <span className="font-medium text-[#7c8a82]">
                          - {entry.time}
                        </span>
                      </div>

                      {/* Amount */}
                      <div className="text-right font-extrabold text-[#10241a]">
                        {formatGoalRupiah(entry.amount)}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
