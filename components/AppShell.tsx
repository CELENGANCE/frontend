"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode } from "react";

const items = [
  ["/dashboard", "⌂", "Ringkasan"],
  ["/transactions", "↔", "Transaksi"],
  ["/goals", "◎", "Goals"],
  ["/settings", "⚙", "Settings & Profile"],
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
        <div className="brand">
          <Image src="/images/Vector@2x.webp" alt="Celengance Logo" width={32} height={32} className="h-8 w-8 object-contain" />
          <span>CELENGANCE</span>
        </div>
        <div className="profile-mini"><div className="avatar">C</div><div><strong>Celengance user</strong><span>Personal account</span></div></div>
        <nav className="nav-list" aria-label="Navigasi utama">
          {items.map(([href, icon, label]) => <Link className={pathname === href ? "nav-item active" : "nav-item"} href={href} key={href}><span>{icon}</span>{label}</Link>)}
        </nav>
        <div className="assistant-prompt"><span aria-hidden="true">✦</span><strong>AI Assistant</strong><p>Dapatkan insight untuk mengelola keuanganmu.</p><Link href="/dashboard#ai-recommendation">Lihat insight →</Link></div>
        <div className="sidebar-bottom"><div className="connection connected"><span className="status-dot" />Backend terhubung</div><button className="nav-item" onClick={logout}><span>↪</span>Keluar</button></div>
      </aside>
      <section className="content-area">
        <header className="topbar">
          <div className="mobile-brand">
            <Image src="/images/Vector@2x.webp" alt="Celengance Logo" width={28} height={28} className="h-7 w-7 object-contain" />
            <span>CELENGANCE</span>
          </div>
          <div className="topbar-actions"><div className="avatar small">C</div></div>
        </header>
        <div className="content-inner">{children}</div>
      </section>
    </main>
  );
}
