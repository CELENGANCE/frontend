"use client";

import React, { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import OnboardingNavbar from "@/components/onboarding/OnboardingNavbar";
import { getApiErrorMessage, goalsApi } from "@/services/api";

const goalCategories = ["House", "Vehicle", "Emergency", "Travel", "Investment", "Custom"] as const;

function getDefaultTargetDate() {
  const date = new Date();
  date.setFullYear(date.getFullYear() + 1);
  return date.toISOString().slice(0, 10);
}

export default function AddNewGoalPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<(typeof goalCategories)[number]>("House");
  const [targetAmount, setTargetAmount] = useState("");
  const [targetDate, setTargetDate] = useState(getDefaultTargetDate);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const trimmedTitle = title.trim();
    const numericTarget = Number(targetAmount);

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

    try {
      await goalsApi.create({
        name: `${category}: ${trimmedTitle}`,
        target_amount: numericTarget,
        deadline: targetDate,
      });
      router.push("/goals/added");
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, "Goal gagal disimpan."));
      setSubmitting(false);
    }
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
            <div className="grid grid-cols-1 items-center gap-10">
              {/* Left Column: Clean White Form Card */}
              <div className="mx-auto w-full max-w-xl">
                <div className="rounded-[28px] border border-slate-100 bg-white/95 p-8 shadow-[0_22px_58px_rgba(20,51,38,0.06)] md:p-10">
                  <div className="space-y-5">
                    <div>
                      <label
                        htmlFor="goal-category"
                        className="mb-2 block text-xs font-semibold text-slate-700"
                      >
                        Goal category
                      </label>
                      <select
                        id="goal-category"
                        value={category}
                        onChange={(e) =>
                          setCategory(e.target.value as (typeof goalCategories)[number])
                        }
                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-[#10241a] focus:border-[#1b4332] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
                      >
                        {goalCategories.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </div>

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
                        min={new Date().toISOString().slice(0, 10)}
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
