"use client";

import { FormEvent, useEffect, useState } from "react";
import api from "@/services/api";

type View = "overview" | "transactions" | "goals" | "profile";
type Transaction = { name: string; category: string; date: string; amount: number; type: "income" | "expense" };

const initialTransactions: Transaction[] = [
  { name: "Gaji bulanan", category: "Pendapatan", date: "12 Sep 2026", amount: 8500000, type: "income" },
  { name: "Belanja bulanan", category: "Kebutuhan", date: "11 Sep 2026", amount: 740000, type: "expense" },
  { name: "Langganan musik", category: "Hiburan", date: "09 Sep 2026", amount: 56000, type: "expense" },
  { name: "Freelance design", category: "Pendapatan", date: "07 Sep 2026", amount: 1250000, type: "income" },
];

const formatCurrency = (amount: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(amount);

export default function Home() {
  const [view, setView] = useState<View>("overview");
  const [transactions, setTransactions] = useState(initialTransactions);
  const [showForm, setShowForm] = useState(false);
  const [backendStatus, setBackendStatus] = useState<"checking" | "connected" | "offline">("checking");

  useEffect(() => {
    Promise.all([api.get("/"), api.get("/api/test-db")])
      .then(() => setBackendStatus("connected"))
      .catch(() => setBackendStatus("offline"));
  }, []);

  const totalIncome = transactions.filter((item) => item.type === "income").reduce((sum, item) => sum + item.amount, 0);
  const totalExpense = transactions.filter((item) => item.type === "expense").reduce((sum, item) => sum + item.amount, 0);
  const balance = totalIncome - totalExpense;

  const addTransaction = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setTransactions((current) => [{
      name: String(form.get("name")), category: String(form.get("category")), date: "Hari ini",
      amount: Number(form.get("amount")), type: form.get("type") as "income" | "expense",
    }, ...current]);
    setShowForm(false);
    event.currentTarget.reset();
  };

  const navItems: { id: View; label: string; icon: string }[] = [
    { id: "overview", label: "Ringkasan", icon: "⌂" }, { id: "transactions", label: "Transaksi", icon: "↔" },
    { id: "goals", label: "Goals", icon: "◎" }, { id: "profile", label: "Profil", icon: "○" },
  ];

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">C</span><span>CELENGANCE</span></div>
        <div className="profile-mini"><div className="avatar">AR</div><div><strong>Andi Ramadhan</strong><span>Personal account</span></div></div>
        <nav className="nav-list" aria-label="Navigasi utama">
          {navItems.map((item) => <button className={view === item.id ? "nav-item active" : "nav-item"} key={item.id} onClick={() => setView(item.id)}><span>{item.icon}</span>{item.label}</button>)}
        </nav>
        <div className="sidebar-bottom"><div className={`connection ${backendStatus}`}><span className="status-dot" />{backendStatus === "connected" ? "Backend terhubung" : backendStatus === "checking" ? "Menghubungkan..." : "Mode offline"}</div><button className="nav-item" onClick={() => setView("profile")}><span>⚙</span>Pengaturan</button></div>
      </aside>

      <section className="content-area">
        <header className="topbar"><div className="mobile-brand"><span className="brand-mark">C</span> CELENGANCE</div><div className="topbar-actions"><button className="icon-button" aria-label="Notifikasi">♢</button><div className="avatar small">AR</div></div></header>
        <div className="content-inner">
          <div className="page-heading"><div><p className="eyebrow">SATURDAY, 12 SEPTEMBER 2026</p><h1>{view === "overview" ? "Selamat pagi, Andi." : navItems.find((item) => item.id === view)?.label}</h1><p className="muted">Pantau kesehatan finansialmu dengan lebih tenang.</p></div><button className="primary-button" onClick={() => setShowForm(true)}><span>＋</span> Tambah transaksi</button></div>

          {view === "overview" && <>
            <section className="hero-card"><div><p className="card-label">TOTAL SALDO</p><h2>{formatCurrency(balance)}</h2><p className="trend">↗ 12,8% <span>dari bulan lalu</span></p></div><div className="sparkline" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></div></section>
            <div className="stat-grid"><article className="stat-card"><span className="stat-icon income">↗</span><div><p className="card-label">PEMASUKAN BULAN INI</p><strong>{formatCurrency(totalIncome)}</strong><small className="positive">+8,2% vs bulan lalu</small></div></article><article className="stat-card"><span className="stat-icon expense">↘</span><div><p className="card-label">PENGELUARAN BULAN INI</p><strong>{formatCurrency(totalExpense)}</strong><small>Di bawah budget 24%</small></div></article><article className="stat-card"><span className="stat-icon saving">✦</span><div><p className="card-label">TARGET TABUNGAN</p><strong>68%</strong><small className="positive">Rp 3,4 jt tersimpan</small></div></article></div>
            <div className="section-grid"><section className="panel"><div className="panel-heading"><div><p className="eyebrow">AKTIVITAS TERBARU</p><h3>Transaksi terakhir</h3></div><button className="text-button" onClick={() => setView("transactions")}>Lihat semua →</button></div><TransactionList items={transactions.slice(0, 4)} /></section><GoalsPanel onOpen={() => setView("goals")} /></div>
          </>}

          {view === "transactions" && <section className="panel full-panel"><div className="panel-heading"><div><p className="eyebrow">RIWAYAT KEUANGAN</p><h3>Semua transaksi</h3></div><button className="secondary-button">Filter bulan⌄</button></div><TransactionList items={transactions} /></section>}
          {view === "goals" && <section className="goal-page"><GoalsPanel onOpen={() => undefined} large /><div className="insight"><span>✦</span><div><strong>Insight bulan ini</strong><p>Kamu menghemat 18% lebih banyak dibanding bulan lalu. Pertahankan ritme ini untuk mencapai target liburanmu.</p></div></div></section>}
          {view === "profile" && <section className="panel profile-panel"><div className="profile-large avatar">AR</div><p className="eyebrow">AKUN PRIBADI</p><h3>Andi Ramadhan</h3><p className="muted">andi.ramadhan@email.com</p><hr /><div className="profile-row"><span>Preferensi mata uang</span><strong>IDR — Rupiah Indonesia</strong></div><div className="profile-row"><span>Status koneksi API</span><strong className={backendStatus === "connected" ? "positive" : "negative"}>{backendStatus === "connected" ? "Terhubung ke backend" : "Belum terhubung"}</strong></div></section>}
        </div>
      </section>

      {showForm && <div className="modal-backdrop" onClick={() => setShowForm(false)}><form className="modal" onSubmit={addTransaction} onClick={(event) => event.stopPropagation()}><div className="modal-heading"><div><p className="eyebrow">CATAT KEUANGAN</p><h3>Tambah transaksi</h3></div><button type="button" className="close-button" onClick={() => setShowForm(false)}>×</button></div><label>Nama transaksi<input name="name" placeholder="Contoh: Makan siang" required /></label><label>Kategori<select name="category" defaultValue="Kebutuhan"><option>Kebutuhan</option><option>Hiburan</option><option>Transportasi</option><option>Pendapatan</option></select></label><label>Jumlah<input name="amount" type="number" min="1" placeholder="0" required /></label><label>Jenis<select name="type" defaultValue="expense"><option value="expense">Pengeluaran</option><option value="income">Pemasukan</option></select></label><button className="primary-button wide" type="submit">Simpan transaksi</button></form></div>}
    </main>
  );
}

function TransactionList({ items }: { items: Transaction[] }) {
  return <div className="transaction-list">{items.map((item, index) => <div className="transaction-row" key={`${item.name}-${index}`}><span className={`transaction-icon ${item.type}`}>{item.type === "income" ? "↗" : "↘"}</span><div className="transaction-name"><strong>{item.name}</strong><span>{item.category} · {item.date}</span></div><strong className={item.type === "income" ? "positive" : "amount"}>{item.type === "income" ? "+" : "-"}{formatCurrency(item.amount)}</strong></div>)}</div>;
}

function GoalsPanel({ onOpen, large = false }: { onOpen: () => void; large?: boolean }) {
  return <section className={large ? "panel goals-panel large" : "panel goals-panel"}><div className="panel-heading"><div><p className="eyebrow">PROGRESS</p><h3>Goals aktif</h3></div><button className="text-button" onClick={onOpen}>Kelola →</button></div><div className="goal-item"><div className="goal-title"><span className="goal-emoji">✈</span><div><strong>Liburan ke Jepang</strong><span>Target Rp 25.000.000</span></div><b>68%</b></div><div className="progress"><span style={{ width: "68%" }} /></div><small>Rp 17.000.000 terkumpul</small></div><div className="goal-item"><div className="goal-title"><span className="goal-emoji">⌂</span><div><strong>Dana darurat</strong><span>Target Rp 15.000.000</span></div><b>42%</b></div><div className="progress"><span className="teal" style={{ width: "42%" }} /></div><small>Rp 6.300.000 terkumpul</small></div></section>;
}
