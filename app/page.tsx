"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { auth, getApiErrorMessage } from "@/services/api";

export default function LoginPage() {
  const router = useRouter(); const [registerMode, setRegisterMode] = useState(false); const [error, setError] = useState(""); const [loading, setLoading] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoading(true); setError(""); const form = new FormData(event.currentTarget);
    try { const response = registerMode ? await auth.register(String(form.get("name")), String(form.get("email")), String(form.get("password"))) : await auth.login(String(form.get("email")), String(form.get("password")));
      if (registerMode) { setRegisterMode(false); setError("Akun berhasil dibuat. Silakan masuk."); } else { localStorage.setItem("celengance_token", response.data.token); localStorage.setItem("celengance_user", JSON.stringify(response.data.data)); router.push(response.data.data.onboarding_completed ? "/dashboard" : "/onboarding"); }
    } catch (requestError: unknown) { setError(getApiErrorMessage(requestError, "Tidak dapat terhubung ke backend.")); } finally { setLoading(false); }
  }
  return <main className="auth-page"><div className="auth-intro"><div className="auth-brand"><span className="brand-mark">✦</span><span>Celengance</span></div></div><form className="auth-card" onSubmit={submit}><div className="auth-heading"><h2>{registerMode ? "Buat akun" : "Selamat datang kembali"}</h2><p className="muted">{registerMode ? "Masukkan detail untuk membuat akun" : "Silakan masukkan detail akunmu"}</p></div><div className="auth-tabs" role="tablist" aria-label="Pilih mode akun"><button type="button" role="tab" aria-selected={!registerMode} className={!registerMode ? "active" : ""} onClick={() => { setRegisterMode(false); setError(""); }}>Masuk</button><button type="button" role="tab" aria-selected={registerMode} className={registerMode ? "active" : ""} onClick={() => { setRegisterMode(true); setError(""); }}>Daftar</button></div>{registerMode && <label>Nama<input name="name" required placeholder="Nama lengkap" /></label>}<label>Email<input name="email" type="email" required placeholder="nama@email.com" /></label><label>Password<input name="password" type="password" required minLength={6} placeholder="Minimal 6 karakter" /></label>{error && <p className={error.includes("berhasil") ? "positive" : "negative"}>{error}</p>}<button className="primary-button wide" disabled={loading}>{loading ? "Memproses..." : registerMode ? "Buat Akun" : "Lanjutkan"}</button></form></main>;
}
