"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { dashboardApi, getApiErrorMessage, Summary } from "@/services/api";
import { ErrorState, formatCurrency } from "@/components/ui";

export default function DashboardPage() {
  const [data, setData] = useState<Summary>();
  const [error, setError] = useState("");
  useEffect(() => { dashboardApi.summary().then((response) => setData(response.data.data)).catch((e: unknown) => setError(getApiErrorMessage(e, "Gagal memuat ringkasan."))); }, []);
  return (
    <AppShell>
      <div className="page-heading">
        <div>
          <p className="eyebrow">RINGKASAN KEUANGAN</p>
          <h1>Dashboard</h1>
          <p className="muted">Pantau kondisi finansialmu dari satu tempat.</p>
        </div>
      </div>
      {error ? <ErrorState message={error} /> : !data ? (
        <p className="muted">Memuat ringkasan...</p>
      ) : (
        <>
          <section className="hero-card">
            <div>
              <p className="card-label">TOTAL SALDO</p>
              <h2>{formatCurrency(data.balance)}</h2>
              <p className="trend">Saldo setelah pemasukan dan pengeluaran</p>
            </div>
          </section>
          <div className="stat-grid">
            <article className="stat-card">
              <span className="stat-icon income">↗</span>
              <div>
                <p className="card-label">PEMASUKAN</p><strong>{formatCurrency(data.income)}</strong>
              </div>
            </article>
            <article className="stat-card">
              <span className="stat-icon expense">↘</span>
              <div>
                <p className="card-label">PENGELUARAN</p>
                <strong>{formatCurrency(data.expense)}</strong>
              </div>
            </article>
            <article className="stat-card">
              <span className="stat-icon saving">✦</span>
              <div>
                <p className="card-label">GOALS AKTIF</p>
                <strong>{data.active_goals}</strong>
              </div>
            </article>
          </div>
        </>
      )}
    </AppShell>
  );
}
