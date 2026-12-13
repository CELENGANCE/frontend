"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import OnboardingNavbar from "@/components/onboarding/OnboardingNavbar";
import { dashboardApi } from "@/services/api";

export interface FinancialMetric {
  id: string;
  label: string;
  amount: string;
  changeLabel: string;
  tone: "positive" | "expense";
  icon: React.ReactNode;
}

export interface FinancialProfileData {
  healthScore: number;
  healthStatus: string;
  summaryText: string;
  monthlyIncome: number;
  monthlySavings: number;
  monthlyExpenses: number;
  investments: number;
  aiInsightTitle: string;
  aiInsightDescription: string;
}

const DEFAULT_PROFILE: FinancialProfileData = {
  healthScore: 82,
  healthStatus: "Excellent",
  summaryText:
    "You're on the right track! Keep up the good financial habits.",
  monthlyIncome: 12500000,
  monthlySavings: 4200000,
  monthlyExpenses: 8300000,
  investments: 6100000,
  aiInsightTitle: "You have a stable financial foundation",
  aiInsightDescription:
    "Your income and spending are well balanced. To reach your goal of buying a house, we recommend increasing your monthly savings by 15% and exploring low-risk investments.",
};

function formatRupiah(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

export default function FinancialProfilePage() {
  const [profile, setProfile] = useState<FinancialProfileData>(DEFAULT_PROFILE);

  useEffect(() => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("celengance_token")
        : null;
    if (!token || token === "demo-token") return;

    dashboardApi
      .summary()
      .then((res) => {
        const data = res.data?.data;
        if (!data) return;
        const income = Number(data.income) || DEFAULT_PROFILE.monthlyIncome;
        const expense = Number(data.expense) || DEFAULT_PROFILE.monthlyExpenses;
        const savings =
          income > expense
            ? income - expense
            : Number(data.balance) || DEFAULT_PROFILE.monthlySavings;
        setProfile((prev) => ({
          ...prev,
          monthlyIncome: income,
          monthlyExpenses: expense,
          monthlySavings: savings,
        }));
      })
      .catch(() => {
        // Keep default fallback values if backend is unreachable
      });
  }, []);

  const metrics: FinancialMetric[] = [
    {
      id: "income",
      label: "Monthly Income",
      amount: formatRupiah(profile.monthlyIncome),
      changeLabel: "↑ 8% from last month",
      tone: "positive",
      icon: (
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 19V5" />
          <path d="m6 11 6-6 6 6" />
        </svg>
      ),
    },
    {
      id: "savings",
      label: "Monthly Savings",
      amount: formatRupiah(profile.monthlySavings),
      changeLabel: "↑ 20% from last month",
      tone: "positive",
      icon: (
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5z" />
          <path d="M2 9v1c0 1.1.9 2 2 2h1" />
        </svg>
      ),
    },
    {
      id: "expenses",
      label: "Monthly Expenses",
      amount: formatRupiah(profile.monthlyExpenses),
      changeLabel: "↑ 8% from last month",
      tone: "expense",
      icon: (
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 5v14" />
          <path d="m18 13-6 6-6-6" />
        </svg>
      ),
    },
    {
      id: "investments",
      label: "Investments",
      amount: formatRupiah(profile.investments),
      changeLabel: "↑ 15% from last month",
      tone: "positive",
      icon: (
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 17l6-6 4 4 7-8" />
          <path d="M15 7h5v5" />
        </svg>
      ),
    },
  ];

  // Radial gauge math (radius = 42, circumference ≈ 263.89)
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (profile.healthScore / 100) * circumference;

  return (
    <div className="celengance-landing-canvas min-h-screen pb-14">
      <OnboardingNavbar />

      <main className="px-4 pt-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1060px] rounded-[32px] border border-slate-100/90 bg-white/95 p-7 shadow-[0_22px_60px_rgba(20,51,38,0.06)] sm:p-10 md:p-14">
          {/* Step Indicator */}
          <div>
            <p className="text-[13.5px] font-semibold text-[#64746b]">
              Step 2 of 3
            </p>
            <div className="mt-2.5 grid max-w-[360px] grid-cols-3 gap-2">
              <span className="h-2 rounded-full bg-[#2d6a4f]" />
              <span className="h-2 rounded-full bg-[#2d6a4f]" />
              <span className="h-2 rounded-full bg-[#d8deda]" />
            </div>
          </div>

          {/* Heading & Subtitle */}
          <div className="mt-7">
            <h1 className="text-[32px] font-extrabold leading-tight tracking-[-0.03em] text-[#0d2418] sm:text-[42px]">
              Your Financial Profile
            </h1>
            <p className="mt-2.5 max-w-[540px] text-[15px] leading-relaxed text-[#63746b]">
              Here&apos;s what our AI discovered about your financial situation
              based on your goal and information
            </p>
          </div>

          {/* Main Financial Grid */}
          <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left: Financial Health Score Card */}
            <div className="flex items-center justify-between gap-5 rounded-[24px] border border-[#e3ece5] bg-[#f1f6f2] p-6 sm:p-7 lg:col-span-5">
              <div className="min-w-0">
                <p className="text-[15px] font-bold text-[#142a1e]">
                  Financial Health Score
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <span className="text-[46px] font-extrabold leading-none tracking-[-0.04em] text-[#0f261b]">
                    {profile.healthScore}
                  </span>
                  <span className="rounded-full bg-[#d8f3dc] px-3.5 py-1 text-[12px] font-bold text-[#1b4332]">
                    {profile.healthStatus}
                  </span>
                </div>
                <p className="mt-4 max-w-[200px] text-[12.5px] leading-relaxed text-[#6b7d73]">
                  {profile.summaryText}
                </p>
              </div>

              {/* Circular Visual Gauge */}
              <div className="relative flex h-28 w-28 shrink-0 items-center justify-center rounded-full bg-white shadow-[0_8px_24px_rgba(20,51,38,0.06)]">
                <svg
                  className="h-24 w-24 -rotate-90"
                  viewBox="0 0 100 100"
                  aria-label={`Financial health score ${profile.healthScore} out of 100`}
                >
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="#e7efe9"
                    strokeWidth="8"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="#2d6a4f"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[16px] font-extrabold text-[#1b4332]">
                    {profile.healthScore}%
                  </span>
                  <span className="text-[9.5px] font-semibold text-[#75867d]">
                    Healthy
                  </span>
                </div>
              </div>
            </div>

            {/* Right: 2x2 Compact Metrics Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {metrics.map((metric) => {
                const isExpense = metric.tone === "expense";
                return (
                  <div
                    key={metric.id}
                    className="flex items-center gap-4 rounded-[22px] border border-slate-100 bg-white p-5 shadow-[0_10px_28px_rgba(20,51,38,0.04)] transition-shadow hover:shadow-[0_14px_32px_rgba(20,51,38,0.07)]"
                  >
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
                        isExpense
                          ? "bg-[#ffe5ec]/80 text-[#fb6f92]"
                          : "bg-[#e5efe7] text-[#1b4332]"
                      }`}
                    >
                      {metric.icon}
                    </div>
                    <div className="min-w-0">
                      <p
                        className={`text-[12.5px] font-semibold ${
                          isExpense ? "text-[#fb6f92]" : "text-[#2d6a4f]"
                        }`}
                      >
                        {metric.label}
                      </p>
                      <p className="mt-0.5 truncate text-[18px] font-extrabold tracking-tight text-[#0f2419]">
                        {metric.amount}
                      </p>
                      <p
                        className={`mt-0.5 text-[11.5px] font-medium ${
                          isExpense ? "text-[#fb6f92]" : "text-[#2d8a4e]"
                        }`}
                      >
                        {metric.changeLabel}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom AI Insight Banner (Soft Blush Pink) */}
          <div className="mt-6 flex flex-col items-start justify-between gap-6 rounded-[24px] border border-rose-100/90 bg-rose-50/70 p-6 sm:flex-row sm:items-center sm:p-7">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#fb6f92] shadow-xs">
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                  >
                    <path d="M12 3C12.4 7.8 16.2 11.6 21 12C16.2 12.4 12.4 16.2 12 21C11.6 16.2 7.8 12.4 3 12C7.8 11.6 11.6 7.8 12 3Z" />
                  </svg>
                </span>
                <span className="text-[14px] font-bold text-[#fb6f92]">
                  AI Insight
                </span>
              </div>

              <h2 className="mt-3 text-[18px] font-extrabold text-[#111c16]">
                {profile.aiInsightTitle}
              </h2>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#716468]">
                {profile.aiInsightDescription}
              </p>
            </div>

            {/* Decorative Circle Graphic */}
            <div
              aria-hidden="true"
              className="hidden h-24 w-24 shrink-0 items-center justify-center rounded-full bg-white/95 shadow-[0_10px_28px_rgba(251,111,146,0.12)] sm:flex"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-[#fb6f92]">
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-7 w-7 opacity-85"
                >
                  <path d="M12 3C12.4 7.8 16.2 11.6 21 12C16.2 12.4 12.4 16.2 12 21C11.6 16.2 7.8 12.4 3 12C7.8 11.6 11.6 7.8 12 3Z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Footer Navigation Buttons */}
          <div className="mt-9 flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/onboarding"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3 text-[14px] font-semibold text-[#1f3026] transition-colors hover:bg-[#f6faf7]"
            >
              Back
            </Link>

            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-[#1b4332] px-7 py-3.5 text-[14px] font-semibold text-white shadow-[0_10px_24px_rgba(27,67,50,0.2)] transition-all hover:bg-[#143326] active:scale-[0.98]"
            >
              <span>Continue to Dashboard</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
