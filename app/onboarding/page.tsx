"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { dashboardApi, getApiErrorMessage, goalsApi } from "@/services/api";

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [goal, setGoal] = useState({ userName: "", name: "", target: "", duration: "" });

  async function saveGoal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoading(true); setError("");
    try {
      const deadline = new Date(); deadline.setMonth(deadline.getMonth() + Number(goal.duration));
      await goalsApi.create({ name: goal.name, target_amount: Number(goal.target), deadline: deadline.toISOString().slice(0, 10) });
      const profile = await dashboardApi.profile();
      await dashboardApi.updateProfile({ name: goal.userName, email: profile.data.data.email });
      setStep(2);
    } catch (requestError: unknown) { setError(getApiErrorMessage(requestError, "Goal gagal disimpan.")); }
    finally { setLoading(false); }
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoading(true); setError(""); const form = new FormData(event.currentTarget);
    try {
      await dashboardApi.saveOnboarding({ income: Number(form.get("income")), daily_expense: Number(form.get("daily_expense")), biggest_expense: String(form.get("biggest_expense")), consumption_habit: String(form.get("consumption_habit")) });
      router.push("/dashboard");
    } catch (requestError: unknown) { setError(getApiErrorMessage(requestError, "Profil keuangan gagal disimpan.")); }
    finally { setLoading(false); }
  }

  return <main className="onboarding-page"><section className="onboarding-card"><p className="eyebrow">LANGKAH {step} DARI 2</p><h1>{step === 1 ? "Buat target menabung" : "Profil keuangan"}</h1><p className="muted">Jawab beberapa pertanyaan agar dashboard sesuai dengan kondisi kamu.</p>{step === 1 ? <form onSubmit={saveGoal}><label>Nama kamu<input value={goal.userName} onChange={(event) => setGoal({ ...goal, userName: event.target.value })} required placeholder="Nama lengkap" /></label><label>Mau menabung untuk apa?<input value={goal.name} onChange={(event) => setGoal({ ...goal, name: event.target.value })} required placeholder="Contoh: Liburan ke Jepang" /></label><label>Harga target (Rp)<input type="number" min="1" value={goal.target} onChange={(event) => setGoal({ ...goal, target: event.target.value })} required /></label><label>Durasi menabung (bulan)<input type="number" min="1" value={goal.duration} onChange={(event) => setGoal({ ...goal, duration: event.target.value })} required /></label>{error && <p className="negative">{error}</p>}<button className="primary-button">{loading ? "Menyimpan..." : "Lanjut"}</button></form> : <form onSubmit={saveProfile}><label>Pendapatan per bulan<input name="income" type="number" min="0" required placeholder="Contoh: 8000000" /></label><label>Pengeluaran harian<input name="daily_expense" type="number" min="0" required placeholder="Contoh: 100000" /></label><label>Pengeluaran terbesar<input name="biggest_expense" required placeholder="Contoh: Makanan" /></label><label>Kebiasaan konsumsi<input name="consumption_habit" required placeholder="Contoh: Sering membeli kopi" /></label>{error && <p className="negative">{error}</p>}<button className="primary-button">{loading ? "Menyimpan..." : "Lanjut ke dashboard"}</button></form>}</section></main>;
}
