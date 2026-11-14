"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode } from "react";

const items = [
  ["/dashboard", "⌂", "Dashboard"],
  ["/goals", "◎", "Financial Goals"],
  ["/transactions", "▯", "Transactions"],
  ["/dashboard#expense-breakdown", "▤", "Analytics"],
  ["/dashboard#ai-recommendation", "✦", "AI Insight"],
  ["/dashboard#financial-metrics", "▧", "Reports"],
  ["/profile", "⚙", "Settings"],
];

export default function AppShell({ children, searchValue, onSearch, userName = "Celengance user" }: { children: ReactNode; searchValue?: string; onSearch?: (value: string) => void; userName?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const initials = userName.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase();

  const logout = () => {
    localStorage.removeItem("celengance_token");
    localStorage.removeItem("celengance_user");
    router.push("/");
  };

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">✦</span><span>Celengance</span></div>
        <div className="profile-mini"><div className="avatar">{initials}</div><div><strong>{userName}</strong><span>Personal account</span></div></div>
        <nav className="nav-list" aria-label="Navigasi utama">
          {items.map(([href, icon, label]) => <Link className={pathname === href ? "nav-item active" : "nav-item"} href={href} key={href}><span>{icon}</span>{label}</Link>)}
        </nav>
        <div className="assistant-prompt"><span aria-hidden="true">✦</span><strong>AI Assistant</strong><p>Dapatkan insight untuk mengelola keuanganmu.</p><Link href="/dashboard#ai-recommendation">Lihat insight →</Link></div>
        <div className="sidebar-bottom"><div className="connection connected"><span className="status-dot" />Backend terhubung</div><button className="nav-item" onClick={logout}><span>↪</span>Keluar</button></div>
      </aside>
      <section className="content-area">
        <header className="topbar"><div className="mobile-brand"><span className="brand-mark">✦</span> Celengance</div>{onSearch ? <label className="shell-search"><span aria-hidden="true">⌕</span><input aria-label="Cari transaksi, goals, atau insight" placeholder="Cari transaksi, goals, atau insight..." value={searchValue ?? ""} onChange={(event) => onSearch(event.target.value)} /></label> : <span className="topbar-spacer" />}<div className="topbar-actions"><Link className="topbar-profile" href="/profile"><div className="avatar small">{initials}</div><span>{userName}</span></Link></div></header>
        <div className={`content-inner${pathname === "/dashboard" ? " dashboard-content" : ""}`}>{children}</div>
      </section>
    </main>
  );
}
