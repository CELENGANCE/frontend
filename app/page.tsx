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
      const user = response.data.data;

      if (user.role !== "admin") {
        setError("Portal ini hanya tersedia untuk akun administrator.");
        return;
      }

      localStorage.setItem("celengance_token", response.data.token);
      localStorage.setItem("celengance_user", JSON.stringify(user));
      router.replace("/admin");
    } catch (requestError: unknown) {
      setError(
        getApiErrorMessage(requestError, "Tidak dapat terhubung ke backend."),
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-intro">
        <span className="brand-mark">C</span>
        <p className="eyebrow">CELENGANCE · ADMIN</p>
        <h1>Portal administrator.</h1>
        <p className="muted">
          Masuk untuk mengelola akun member dan meninjau kualitas AI.
        </p>
      </div>

      <form className="auth-card" onSubmit={submit}>
        <p className="eyebrow">AKSES TERBATAS</p>
        <h2>Masuk sebagai admin</h2>
        <label>
          Email
          <input
            autoComplete="username"
            name="email"
            placeholder="admin@email.com"
            required
            type="email"
          />
        </label>
        <label>
          Password
          <input
            autoComplete="current-password"
            minLength={6}
            name="password"
            placeholder="Password"
            required
            type="password"
          />
        </label>
        {error && <p className="negative" role="alert">{error}</p>}
        <button className="primary-button wide" disabled={loading}>
          {loading ? "Memproses..." : "Masuk"}
        </button>
      </form>
    </main>
  );
}
