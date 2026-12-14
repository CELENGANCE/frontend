"use client";

import React, { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import OnboardingNavbar from "@/components/onboarding/OnboardingNavbar";
import { goalsApi } from "@/services/api";
import {
  INITIAL_GOALS,
  saveCustomGoal,
  slugifyGoalTitle,
} from "@/data/goalsData";
import { GoalItem } from "@/types/goal";

type GoalCategoryOption =
  | "House"
  | "Vehicle"
  | "Emergency"
  | "Travel"
  | "Investment"
  | "Custom";

const CATEGORY_CARDS: {
  id: GoalCategoryOption;
  label: string;
  mappedCategory: GoalItem["category"];
  imageUrl: string;
  isCustom?: boolean;
}[] = [
  {
    id: "House",
    label: "House",
    mappedCategory: "House",
    imageUrl: "/images/goals/dust-la-stella.svg",
  },
  {
    id: "Vehicle",
    label: "Vehicle",
    mappedCategory: "Vehicle",
    imageUrl: "/images/goals/erok.svg",
  },
  {
    id: "Emergency",
    label: "Emergency",
    mappedCategory: "Emergency",
    imageUrl: "/images/goals/animal-farm.svg",
  },
  {
    id: "Travel",
    label: "Travel",
    mappedCategory: "Travel",
    imageUrl: "/images/goals/hacipupu.svg",
  },
  {
    id: "Investment",
    label: "Investment",
    mappedCategory: "Investment",
    imageUrl: "/images/goals/jersey-emyu.svg",
  },
  {
    id: "Custom",
    label: "Custom",
    mappedCategory: "Other",
    imageUrl: "/images/goals/kuku-funky.svg",
    isCustom: true,
  },
];

export default function AddNewGoalPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<GoalCategoryOption>("House");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const trimmedTitle = title.trim();
    const numericTarget = Number(targetAmount.replace(/[^0-9]/g, ""));

    if (!trimmedTitle) {
      setError("Please enter a Goal Title.");
      return;
    }
    if (!numericTarget || numericTarget <= 0) {
      setError("Please enter a valid Target amount.");
      return;
    }
    if (!targetDate) {
      setError("Please select a Target Date.");
      return;
    }

    setSubmitting(true);

    // Attempt backend persistence if user is authenticated
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("celengance_token")
        : null;
    if (token && token !== "demo-token") {
      try {
        await goalsApi.create({
          name: trimmedTitle,
          target_amount: numericTarget,
          deadline: targetDate,
        });
      } catch {
        // Persist locally even if backend API is currently offline
      }
    }

    const chosenMeta =
      CATEGORY_CARDS.find((c) => c.id === selectedCategory) ??
      CATEGORY_CARDS[0];
    const slug = `${slugifyGoalTitle(trimmedTitle) || "new-goal"}-${Date.now()
      .toString()
      .slice(-4)}`;

    const dailySave = Math.max(10000, Math.round(numericTarget / 180));
    const newGoal: GoalItem = {
      id: slug,
      slug,
      title: trimmedTitle,
      category: chosenMeta.mappedCategory,
      currentAmount: 0,
      targetAmount: numericTarget,
      progressPercentage: 0,
      imageUrl: chosenMeta.imageUrl,
      lastUpdatedDate: "Sep, 20",
      lastUpdatedTime: "Just now",
      savingTips: [
        `Mission: Save Rp${dailySave.toLocaleString("id-ID")} per day to reach ${trimmedTitle} on time.`,
        "Cut unnecessary subscription, save more.",
        "Skip eating out twice a week.",
        "Take advantage of promotions and discounts.",
      ],
      balanceHistory: INITIAL_GOALS[3].balanceHistory.map((pt) => ({
        month: pt.month,
        balance: 0,
      })),
      contributions: [],
    };

    saveCustomGoal(newGoal);
    setSubmitting(false);
    router.push("/goals/added");
  }

  return (
    <div className="celengance-landing-canvas flex min-h-screen flex-col">
      {/* Persistent Floating Oval Navbar */}
      <OnboardingNavbar />

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        {/* ADD NEW GOAL 2-COLUMN FORM VIEW */}
        <form
            onSubmit={handleSubmit}
            className="mx-auto w-full max-w-[1040px]"
          >
            <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left Column: Clean White Form Card */}
              <div className="lg:col-span-5">
                <div className="rounded-[28px] border border-slate-100 bg-white/95 p-8 shadow-[0_22px_58px_rgba(20,51,38,0.06)] md:p-10">
                  <div className="space-y-5">
                    <div>
                      <label
                        htmlFor="goal-title"
                        className="mb-2 block text-xs font-semibold text-slate-700"
                      >
                        Goal Title
                      </label>
                      <input
                        id="goal-title"
                        name="title"
                        type="text"
                        required
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Dream House, New Laptop"
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#10241a] placeholder:text-slate-400 transition-all focus:border-[#1b4332] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="goal-target"
                        className="mb-2 block text-xs font-semibold text-slate-700"
                      >
                        Target
                      </label>
                      <input
                        id="goal-target"
                        name="target"
                        type="number"
                        min={1000}
                        required
                        value={targetAmount}
                        onChange={(e) => setTargetAmount(e.target.value)}
                        placeholder="e.g. 5000000"
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#10241a] placeholder:text-slate-400 transition-all focus:border-[#1b4332] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="goal-date"
                        className="mb-2 block text-xs font-semibold text-slate-700"
                      >
                        Target Date
                      </label>
                      <input
                        id="goal-date"
                        name="targetDate"
                        type="date"
                        required
                        value={targetDate}
                        onChange={(e) => setTargetDate(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#10241a] transition-all focus:border-[#1b4332] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
                      />
                    </div>

                    {error && (
                      <p
                        role="alert"
                        className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700"
                      >
                        {error}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: 3x2 Category Cards Grid */}
              <div className="lg:col-span-7">
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5">
                  {CATEGORY_CARDS.map((card) => {
                    const isSelected = selectedCategory === card.id;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => setSelectedCategory(card.id)}
                        aria-pressed={isSelected}
                        className={`flex min-h-[138px] cursor-pointer flex-col items-center justify-center rounded-2xl border p-5 transition-all duration-200 ${
                          isSelected
                            ? "border-[#1b4332] bg-emerald-50/55 shadow-[0_12px_28px_rgba(27,67,50,0.1)] ring-1 ring-[#1b4332]"
                            : "border-[#b9c9be]/80 bg-white/45 hover:border-[#749c75] hover:bg-emerald-50/30"
                        }`}
                      >
                        <span
                          className={`flex h-12 w-12 items-center justify-center rounded-full transition-colors ${
                            isSelected
                              ? "bg-[#1b4332] text-white"
                              : "bg-[#c5cec7]/85 text-[#2f5b3a]"
                          }`}
                        >
                          {card.isCustom ? (
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.2"
                              strokeLinecap="round"
                              className="h-6 w-6"
                              aria-hidden="true"
                            >
                              <path d="M12 5v14M5 12h14" />
                            </svg>
                          ) : isSelected ? (
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="h-5 w-5"
                              aria-hidden="true"
                            >
                              <path d="M5 13l4 4L19 7" />
                            </svg>
                          ) : null}
                        </span>

                        <span
                          className={`mt-3 text-[13px] font-semibold transition-colors ${
                            isSelected ? "text-[#1b4332]" : "text-[#3d6f49]"
                          }`}
                        >
                          {card.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Bottom Action Bar: Done Button (Bottom Right) */}
            <div className="mt-10 flex items-center justify-between gap-4">
              <Link
                href="/goals"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white/90 px-5 py-3 text-sm font-medium text-slate-600 transition-colors hover:bg-white hover:text-[#1b4332]"
              >
                <span aria-hidden="true">←</span>
                <span>Back</span>
              </Link>

              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl bg-[#1b4332] px-9 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#143326] disabled:cursor-not-allowed disabled:opacity-65"
              >
                {submitting ? "Saving..." : "Done"}
              </button>
            </div>
          </form>
      </main>
    </div>
  );
}
