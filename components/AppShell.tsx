"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useSyncExternalStore } from "react";

function subscribeToUser(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("celengance-user-updated", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("celengance-user-updated", callback);
  };
}

function getStoredUser() {
  return localStorage.getItem("celengance_user");
}

function getServerUser() {
  return null;
}

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const savedUser = useSyncExternalStore(
    subscribeToUser,
    getStoredUser,
    getServerUser,
  );
  let userName = "Administrator";
  let isAdmin = false;
  try {
    const user = JSON.parse(savedUser || "{}");
    isAdmin = user.role === "admin";
    userName = isAdmin && typeof user.name === "string"
      ? user.name
      : userName;
  } catch {
    userName = "Administrator";
  }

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
        <div className="profile-mini"><div className="avatar">{userName.slice(0, 1).toUpperCase()}</div><div><strong>{userName}</strong><span>{isAdmin ? "Administrator" : "Akses terbatas"}</span></div></div>
        <nav className="nav-list" aria-label="Navigasi utama">
          {isAdmin && <Link className={pathname === "/admin" ? "nav-item active" : "nav-item"} href="/admin"><span>▦</span>Admin console</Link>}
          {isAdmin && <Link className={pathname === "/profile" ? "nav-item active" : "nav-item"} href="/profile"><span>◉</span>Profil</Link>}
        </nav>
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
