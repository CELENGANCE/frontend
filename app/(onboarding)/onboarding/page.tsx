"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import OnboardingNavbar from "@/components/onboarding/OnboardingNavbar";
import { dashboardApi, getApiErrorMessage } from "@/services/api";

export default function OnboardingPage() {
  const router = useRouter();
  const [income, setIncome] = useState("");
  const [dailyExpense, setDailyExpense] = useState("");
  const [biggestExpense, setBiggestExpense] = useState("");
  const [consumptionHabit, setConsumptionHabit] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem("celengance_token")) {
      router.replace("/sign-in");
      return;
    }

    dashboardApi
      .financialProfile()
      .then(({ data }) => {
        const profile = data.data;
        if (!profile) return;
        setIncome(String(profile.income));
        setDailyExpense(String(profile.daily_expense));
        setBiggestExpense(profile.biggest_expense);
        setConsumptionHabit(profile.consumption_habit);
      })
      .catch((requestError: unknown) => {
        setError(getApiErrorMessage(requestError, "Profil keuangan gagal dimuat."));
      });
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await dashboardApi.saveOnboarding({
        income: Number(income),
        daily_expense: Number(dailyExpense),
        biggest_expense: biggestExpense.trim(),
        consumption_habit: consumptionHabit.trim(),
      });

      const user = JSON.parse(localStorage.getItem("celengance_user") || "{}");
      localStorage.setItem(
        "celengance_user",
        JSON.stringify({ ...user, onboarding_completed: true }),
      );
      window.dispatchEvent(new Event("celengance-user-updated"));

      router.push("/financial-profile");
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, "Profil keuangan gagal disimpan."));
      setLoading(false);
    }
  }

  return (
    <div className="celengance-landing-canvas flex min-h-screen flex-col">
      <OnboardingNavbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-2xl space-y-6 rounded-[28px] border border-slate-100 bg-white p-7 shadow-[0_22px_58px_rgba(20,51,38,0.06)] sm:p-10"
        >
          <div>
            <p className="text-sm font-semibold text-[#2d6a4f]">Financial onboarding</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0d2b1d]">
              Tell us about your finances
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              This information is saved to your Celengance account.
            </p>
          </div>

          <label className="block text-sm font-semibold text-slate-700">
            Monthly income (Rp)
            <input
              type="number"
              min="0"
              required
              value={income}
              onChange={(event) => setIncome(event.target.value)}
              className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 font-normal focus:border-[#1b4332] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
            />
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            Average daily expense (Rp)
            <input
              type="number"
              min="0"
              required
              value={dailyExpense}
              onChange={(event) => setDailyExpense(event.target.value)}
              className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 font-normal focus:border-[#1b4332] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
            />
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            Biggest expense category
            <input
              maxLength={150}
              required
              value={biggestExpense}
              onChange={(event) => setBiggestExpense(event.target.value)}
              placeholder="For example: housing, food, or transport"
              className="mt-2 h-12 w-full rounded-xl border border-slate-200 px-4 font-normal focus:border-[#1b4332] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
            />
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            Describe your spending habit
            <textarea
              maxLength={255}
              required
              value={consumptionHabit}
              onChange={(event) => setConsumptionHabit(event.target.value)}
              placeholder="What would you like to improve about your spending?"
              className="mt-2 min-h-28 w-full rounded-xl border border-slate-200 px-4 py-3 font-normal focus:border-[#1b4332] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
            />
          </label>

          {error && (
            <p className="text-sm text-rose-700" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#1b4332] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#143326] disabled:opacity-60"
          >
            {loading ? "Saving..." : "Save financial profile"}
          </button>
        </form>
      </main>
    </div>
  );
}
