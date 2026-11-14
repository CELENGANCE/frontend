"use client";

import Link from "next/link";
import { CSSProperties, useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { aiApi, dashboardApi, FinancialAdvice, getApiErrorMessage, Goal, goalsApi, Profile, Summary, Transaction, transactionsApi } from "@/services/api";
import { ErrorState, formatCurrency } from "@/components/ui";

const chartColors = ["var(--pink-6)", "var(--green-5)", "var(--green-7)", "var(--green-3)", "var(--pink-3)"];

export default function DashboardPage() {
  const [summary, setSummary] = useState<Summary>();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [advice, setAdvice] = useState<FinancialAdvice>();
  const [profile, setProfile] = useState<Profile>();
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    dashboardApi.summary().then((response) => { if (active) setSummary(response.data.data); }).catch((requestError: unknown) => { if (active) setError(getApiErrorMessage(requestError, "Gagal memuat ringkasan.")); });
    transactionsApi.list().then((response) => { if (active) setTransactions(response.data.data); }).catch(() => undefined);
    goalsApi.list().then((response) => { if (active) setGoals(response.data.data); }).catch(() => undefined);
    aiApi.advice().then((response) => { if (active) setAdvice(response.data.data); }).catch(() => undefined);
    dashboardApi.profile().then((response) => { if (active) setProfile(response.data.data); }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  const searchText = search.trim().toLocaleLowerCase("id-ID");
  const expenseByCategory = new Map<string, number>();
  transactions.filter((item) => item.type === "expense").forEach((item) => {
    expenseByCategory.set(item.category_name, (expenseByCategory.get(item.category_name) ?? 0) + Number(item.amount));
  });
  const categoryRows = Array.from(expenseByCategory, ([category, total]) => ({ category, total })).sort((a, b) => b.total - a.total);
  const matchingCategories = categoryRows.filter((row) => row.category.toLocaleLowerCase("id-ID").includes(searchText));
  const chartRows = matchingCategories.slice(0, 5);
  const categoryTotal = chartRows.reduce((total, row) => total + row.total, 0);
  let gradientPosition = 0;
  const gradientSegments = chartRows.map((row, index) => {
    const start = gradientPosition;
    gradientPosition += categoryTotal ? row.total / categoryTotal * 100 : 0;
    return `${chartColors[index % chartColors.length]} ${start}% ${gradientPosition}%`;
  });
  const donutStyle = { background: categoryTotal ? `conic-gradient(${gradientSegments.join(", ")})` : "var(--green-1)" } as CSSProperties;
  const recentTransactions = [...transactions]
    .filter((item) => `${item.description ?? ""} ${item.category_name}`.toLocaleLowerCase("id-ID").includes(searchText))
    .sort((a, b) => new Date(b.transaction_date).getTime() - new Date(a.transaction_date).getTime())
    .slice(0, 5);
  const matchingGoals = goals.filter((goal) => goal.name.toLocaleLowerCase("id-ID").includes(searchText));
  const totalTarget = goals.reduce((total, goal) => total + Number(goal.target_amount), 0);
  const totalSaved = goals.reduce((total, goal) => total + Number(goal.current_amount), 0);
  const goalProgress = totalTarget ? Math.min(totalSaved / totalTarget * 100, 100) : 0;
  const firstAdvice = advice?.advice.find((item) => `${item.title} ${item.message}`.toLocaleLowerCase("id-ID").includes(searchText));
  const displayName = profile?.name?.trim().split(/\s+/)[0] || "kamu";
  const savingsRate = summary && summary.income > 0 ? Math.round(summary.balance / summary.income * 100) : undefined;
  const today = new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());

  return (
    <AppShell searchValue={search} onSearch={setSearch} userName={profile?.name}>
      <main className="dashboard-page">
        <header className="dashboard-heading">
          <p className="eyebrow">{today}</p>
          <h1>Selamat pagi, {displayName}!</h1>
          <p className="muted">Ringkasan kondisi keuanganmu hari ini.</p>
        </header>
        {error && <ErrorState message={error} />}
        <section className="dashboard-overview" aria-label="Ringkasan utama">
          <div className="dashboard-balance-stack">
            <article className="dashboard-balance dashboard-surface">
              <div><p className="card-label">TOTAL SALDO</p><strong>{summary ? formatCurrency(summary.balance) : "Memuat..."}</strong></div>
              <span className="dashboard-symbol" aria-hidden="true">▣</span>
            </article>
            <article className="dashboard-health dashboard-surface">
              <span className="health-heart" aria-hidden="true">♡</span>
              <div><strong>Rasio tabungan</strong><span>{savingsRate === undefined ? "Catat pemasukan untuk melihat rasio" : `${savingsRate}% dari total pemasukan`}</span></div>
              <b className={savingsRate !== undefined && savingsRate < 0 ? "negative" : "positive"}>{savingsRate === undefined ? "—" : `${savingsRate}%`}</b>
            </article>
          </div>
          <article className="dashboard-goals dashboard-surface">
            <div className="dashboard-panel-heading"><h2>Progres total goals</h2><Link href="/goals" aria-label="Lihat goals">↗</Link></div>
            <strong className="dashboard-goal-value">{formatCurrency(totalSaved)}</strong>
            <p className="muted">terkumpul dari {formatCurrency(totalTarget)}</p>
            <div className="dashboard-progress"><span style={{ width: `${goalProgress}%` }} /></div>
            <div className="dashboard-goal-meta"><span>{goals.length} goals aktif</span><b>{goalProgress.toFixed(0)}%</b></div>
          </article>
          <article className="dashboard-insight dashboard-surface" id="ai-recommendation">
            <p className="dashboard-insight-label"><span aria-hidden="true">✦</span> REKOMENDASI AI</p>
            <h2>{firstAdvice?.title ?? (advice ? "Belum ada rekomendasi baru" : "Insight sedang dimuat")}</h2>
            <p>{firstAdvice?.message ?? (advice ? "Catat transaksi secara rutin untuk mendapatkan insight finansial yang lebih relevan." : "")}</p>
            <Link href="/goals" className="dashboard-insight-link">Lihat goals <span aria-hidden="true">→</span></Link>
          </article>
        </section>

        <section className="dashboard-metrics" id="financial-metrics" aria-label="Metrik keuangan">
          <article className="dashboard-metric"><span className="metric-marker income"/><div><p className="card-label">PEMASUKAN</p><strong>{summary ? formatCurrency(summary.income) : "—"}</strong><small>Total tercatat</small></div></article>
          <article className="dashboard-metric"><span className="metric-marker expense"/><div><p className="card-label">PENGELUARAN</p><strong>{summary ? formatCurrency(summary.expense) : "—"}</strong><small>Total tercatat</small></div></article>
          <article className="dashboard-metric"><span className="metric-marker balance"/><div><p className="card-label">SISA SALDO</p><strong>{summary ? formatCurrency(summary.balance) : "—"}</strong><small>Pemasukan dikurangi pengeluaran</small></div></article>
          <article className="dashboard-metric"><span className="metric-marker goals"/><div><p className="card-label">GOALS AKTIF</p><strong>{summary?.active_goals ?? "—"}</strong><small>{goals.length ? `${goals.length} target terdaftar` : "Target finansialmu"}</small></div></article>
        </section>

        <section className="dashboard-details">
          <article className="dashboard-panel" id="expense-breakdown">
            <div className="dashboard-panel-heading"><div><h2>Breakdown pengeluaran</h2><p className="muted">Berdasarkan kategori transaksi</p></div><span className="dashboard-period">Semua waktu</span></div>
            {chartRows.length ? <div className="expense-breakdown">
              <div className="expense-donut" style={donutStyle}><div><strong>{formatCurrency(categoryTotal)}</strong><span>Total pengeluaran</span></div></div>
              <div className="expense-legend">{chartRows.map((row, index) => <div className="expense-legend-row" key={row.category}><span className="category-dot" style={{ background: chartColors[index % chartColors.length] }}/><span className="category-name">{row.category}</span><strong>{categoryTotal ? Math.round(row.total / categoryTotal * 100) : 0}%</strong><span>{formatCurrency(row.total)}</span></div>)}</div>
            </div> : <div className="dashboard-empty">{searchText ? "Tidak ada kategori yang cocok." : "Belum ada transaksi pengeluaran."}</div>}
          </article>
          <article className="dashboard-panel">
            <div className="dashboard-panel-heading"><div><h2>Transaksi terbaru</h2><p className="muted">Aktivitas keuangan terakhir</p></div><Link className="dashboard-view-all" href="/transactions">Lihat semua</Link></div>
            <div className="dashboard-transactions">{recentTransactions.length ? recentTransactions.map((item, index) => <div className="dashboard-transaction" key={item.id}><span className={`transaction-dot transaction-dot-${index % 5}`}/><div className="dashboard-transaction-name"><strong>{item.description || item.category_name || "Transaksi"}</strong><span>{item.category_name} · {new Date(item.transaction_date).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}</span></div><strong className={item.type === "income" ? "positive" : "dashboard-amount-expense"}>{item.type === "income" ? "+" : "−"}{formatCurrency(Number(item.amount))}</strong></div>) : <div className="dashboard-empty">{searchText ? "Tidak ada transaksi yang cocok." : "Belum ada transaksi."}</div>}</div>
          </article>
        </section>

        <section className="dashboard-cta">
          <span className="dashboard-cta-mark" aria-hidden="true">✦</span>
          <div><h2>{summary && summary.balance > 0 ? "Kamu sudah di jalur yang tepat!" : "Mulai bangun kebiasaan finansial"}</h2><p>{matchingGoals[0]?.name ? `Lanjutkan menabung untuk ${matchingGoals[0].name}.` : "Buat goal pertamamu dan pantau progres tabungan di satu tempat."}</p></div>
          <Link href="/goals" className="dashboard-cta-link">Lihat financial goals <span aria-hidden="true">→</span></Link>
        </section>
      </main>
    </AppShell>
  );
}
