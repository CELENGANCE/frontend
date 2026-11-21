"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { auth, getApiErrorMessage } from "@/services/api";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);

    try {
      const response = await auth.login(
        String(form.get("email")),
        String(form.get("password")),
      );
      if (response.data.data.role !== "admin") {
        setError("Akun ini bukan administrator. Gunakan akun admin untuk masuk.");
        return;
      }
      localStorage.setItem("celengance_token", response.data.token);
      localStorage.setItem("celengance_user", JSON.stringify(response.data.data));
      router.push("/dashboard");
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, "Tidak dapat terhubung ke backend."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="admin-login-page">
      <section className="admin-login-intro">
        <div className="brand"><span className="brand-mark">✦</span><span>CELENGANCE</span></div>
        <p className="eyebrow">ADMINISTRATION</p>
        <h1>Kelola platform dengan lebih jelas.</h1>
        <p className="muted">Masuk ke ruang kerja administrator Celengance.</p>
      </section>
      <form className="admin-login-card" onSubmit={submit}>
        <div>
          <p className="eyebrow">ADMINISTRATOR</p>
          <h2>Masuk ke panel admin</h2>
          <p className="muted">Akses terbatas untuk akun administrator.</p>
        </div>
        <label>Email<input name="email" type="email" required autoComplete="username" placeholder="admin@email.com" /></label>
        <label>Password<input name="password" type="password" required autoComplete="current-password" placeholder="Masukkan password" /></label>
        {error && <p className="negative" role="alert">{error}</p>}
        <button className="primary-button wide" disabled={loading}>{loading ? "Memverifikasi..." : "Masuk sebagai admin"}</button>
      </form>
    </main>
  );
}
