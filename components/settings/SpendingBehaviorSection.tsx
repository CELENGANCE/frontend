"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  dashboardApi,
  FinancialProfile,
  getApiErrorMessage,
} from "@/services/api";

type SpendingBehaviorForm = {
  income: string;
  dailyExpense: string;
  biggestExpense: string;
  consumptionHabit: string;
};

const EMPTY_FORM: SpendingBehaviorForm = {
  income: "",
  dailyExpense: "",
  biggestExpense: "",
  consumptionHabit: "",
};

function toForm(profile: FinancialProfile | null): SpendingBehaviorForm {
  if (!profile) return EMPTY_FORM;
  return {
    income: String(profile.income),
    dailyExpense: String(profile.daily_expense),
    biggestExpense: profile.biggest_expense,
    consumptionHabit: profile.consumption_habit,
  };
}

function formatRupiah(value: number): string {
  return `Rp ${Math.round(value).toLocaleString("id-ID")}`;
}

export default function SpendingBehaviorSection() {
  const router = useRouter();
  const [profile, setProfile] = useState<FinancialProfile | null>(null);
  const [form, setForm] = useState<SpendingBehaviorForm>(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("celengance_token")) {
      router.replace("/sign-in");
      return;
    }

    dashboardApi
      .financialProfile()
      .then(({ data }) => {
        setProfile(data.data);
        setForm(toForm(data.data));
      })
      .catch((requestError: unknown) => {
        setError(
          getApiErrorMessage(requestError, "Profil keuangan gagal dimuat."),
        );
      })
      .finally(() => setLoading(false));
  }, [router]);

  function updateField(field: keyof SpendingBehaviorForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function cancelEdit() {
    setForm(toForm(profile));
    setError("");
    setNotice("");
    setEditing(false);
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const income = Number(form.income);
    const dailyExpense = Number(form.dailyExpense);
    if (
      !Number.isSafeInteger(income) ||
      income < 0 ||
      !Number.isSafeInteger(dailyExpense) ||
      dailyExpense < 0
    ) {
      setError("Pemasukan dan pengeluaran harian harus berupa angka bulat non-negatif.");
      return;
    }

    setSaving(true);
    try {
      await dashboardApi.saveOnboarding({
        income,
        daily_expense: dailyExpense,
        biggest_expense: form.biggestExpense.trim(),
        consumption_habit: form.consumptionHabit.trim(),
      });
      const savedProfile: FinancialProfile = {
        income,
        daily_expense: dailyExpense,
        biggest_expense: form.biggestExpense.trim(),
        consumption_habit: form.consumptionHabit.trim(),
      };
      setProfile(savedProfile);
      setForm(toForm(savedProfile));
      setEditing(false);
      setNotice("Spending behavior berhasil diperbarui.");
    } catch (requestError: unknown) {
      setError(
        getApiErrorMessage(requestError, "Spending behavior gagal disimpan."),
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="mt-8 space-y-6" aria-labelledby="spending-behavior-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2
            id="spending-behavior-heading"
            className="text-xl font-bold text-[#0d2b1d]"
          >
            Spending Behavior
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Kelola informasi kebiasaan keuangan yang digunakan untuk personalisasi insight.
          </p>
        </div>
        {!loading && !editing && (
          <button
            type="button"
            onClick={() => {
              setForm(toForm(profile));
              setError("");
              setNotice("");
              setEditing(true);
            }}
            className="rounded-xl border border-[#1b4332]/20 px-4 py-2 text-sm font-semibold text-[#1b4332] transition hover:bg-[#f3f8f3]"
          >
            {profile ? "Edit" : "Lengkapi profil"}
          </button>
        )}
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {notice}
        </p>
      )}

      {loading ? (
        <p className="rounded-2xl bg-[#f8faf8] p-6 text-sm text-slate-500">
          Memuat spending behavior...
        </p>
      ) : editing ? (
        <form
          onSubmit={saveProfile}
          className="grid gap-5 rounded-2xl border border-slate-100 bg-[#f8faf8] p-5 sm:grid-cols-2 sm:p-6"
        >
          <label className="text-sm font-semibold text-slate-700">
            Monthly Income (Rp)
            <input
              type="number"
              min="0"
              step="1"
              required
              value={form.income}
              onChange={(event) => updateField("income", event.target.value)}
              className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 font-normal focus:border-[#1b4332] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
            />
          </label>

          <label className="text-sm font-semibold text-slate-700">
            Daily Expenses (Rp)
            <input
              type="number"
              min="0"
              step="1"
              required
              value={form.dailyExpense}
              onChange={(event) =>
                updateField("dailyExpense", event.target.value)
              }
              className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 font-normal focus:border-[#1b4332] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
            />
          </label>

          <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
            Biggest Expense
            <input
              type="text"
              maxLength={150}
              required
              value={form.biggestExpense}
              onChange={(event) =>
                updateField("biggestExpense", event.target.value)
              }
              placeholder="Contoh: kebutuhan rumah, makanan, atau transportasi"
              className="mt-2 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 font-normal focus:border-[#1b4332] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
            />
          </label>

          <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
            Spending Habits
            <textarea
              maxLength={255}
              required
              rows={4}
              value={form.consumptionHabit}
              onChange={(event) =>
                updateField("consumptionHabit", event.target.value)
              }
              placeholder="Ceritakan kebiasaan belanja atau hal yang ingin diperbaiki."
              className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-normal focus:border-[#1b4332] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
            />
            <span className="mt-1 block text-right text-xs font-normal text-slate-400">
              {form.consumptionHabit.length}/255
            </span>
          </label>

          <div className="flex justify-end gap-3 sm:col-span-2">
            <button
              type="button"
              onClick={cancelEdit}
              disabled={saving}
              className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#1b4332] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#143326] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Menyimpan..." : "Simpan perubahan"}
            </button>
          </div>
        </form>
      ) : profile ? (
        <div className="divide-y divide-slate-100 rounded-2xl border border-slate-100 bg-white px-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 py-4">
            <span className="text-sm text-slate-500">Monthly Income</span>
            <strong className="text-sm text-[#173c2b]">
              {formatRupiah(profile.income)}
            </strong>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 py-4">
            <span className="text-sm text-slate-500">Daily Expenses</span>
            <strong className="text-sm text-[#173c2b]">
              {formatRupiah(profile.daily_expense)}
            </strong>
          </div>
          <div className="py-4">
            <p className="text-sm text-slate-500">Biggest Expense</p>
            <p className="mt-1 text-sm font-semibold text-[#173c2b]">
              {profile.biggest_expense}
            </p>
          </div>
          <div className="py-4">
            <p className="text-sm text-slate-500">Spending Habits</p>
            <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-[#173c2b]">
              {profile.consumption_habit}
            </p>
          </div>
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-slate-200 bg-[#f8faf8] p-6 text-sm text-slate-500">
          Profil keuangan belum diisi. Lengkapi informasi untuk mendapatkan insight yang lebih sesuai.
        </p>
      )}
    </section>
  );
}
