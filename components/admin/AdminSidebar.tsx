"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AdminSectionId,
  useAdminSection,
} from "@/components/admin/AdminSectionContext";

interface AdminNavItem {
  id: AdminSectionId | "settings";
  label: string;
  href: string;
  isSettings?: boolean;
  icon: React.ReactNode;
}

const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "/admin#dashboard",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-[19px] w-[19px] stroke-current stroke-[1.8]"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    id: "user-management",
    label: "User Management",
    href: "/admin#user-management",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-[19px] w-[19px] stroke-current stroke-[1.8]"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    id: "ai-consultant",
    label: "AI Consultant",
    href: "/admin#ai-consultant",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-[19px] w-[19px] stroke-current stroke-[1.8]"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect width="16" height="18" x="4" y="3" rx="2.5" />
        <path d="M8 8h8" />
        <path d="M8 12h8" />
        <path d="M8 16h5" />
      </svg>
    ),
  },
  {
    id: "system-monitoring",
    label: "System Monitoring",
    href: "/admin#system-monitoring",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-[19px] w-[19px]"
      >
        <path d="M12 2.5C12.5 8 16 11.5 21.5 12C16 12.5 12.5 16 12 21.5C11.5 16 8 12.5 2.5 12C8 11.5 11.5 8 12 2.5Z" />
      </svg>
    ),
  },
  {
    id: "settings",
    label: "Settings",
    href: "/admin/settings",
    isSettings: true,
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-[19px] w-[19px] stroke-current stroke-[1.8]"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    ),
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { activeSection, setActiveSection } = useAdminSection();
  const isOnSettingsRoute = Boolean(pathname?.startsWith("/admin/settings"));

  const signOut = () => {
    localStorage.removeItem("celengance_token");
    localStorage.removeItem("celengance_user");
    router.replace("/");
  };

  const handleSectionClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: AdminSectionId
  ) => {
    if (isOnSettingsRoute) {
      setActiveSection(sectionId);
      return;
    }

    e.preventDefault();
    setActiveSection(sectionId);
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      if (typeof window !== "undefined") {
        window.history.replaceState(null, "", `#${sectionId}`);
      }
    }
  };

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 select-none flex-col justify-between overflow-y-auto border-r border-slate-100 bg-white px-5 py-7">
      <div className="flex flex-1 flex-col">
        {/* Brand Logo */}
        <div className="flex items-center px-2 pb-8">
          <Link
            href="/admin"
            onClick={() => setActiveSection("dashboard")}
            className="group inline-flex items-center gap-2.5"
          >
            <Image
              src="/images/Vector@2x.webp"
              alt="Celengance Logo"
              width={32}
              height={32}
              priority
              className="h-8 w-8 object-contain transition-transform duration-200 group-hover:scale-105"
            />
            <span className="text-[20px] font-extrabold tracking-tight text-[#0d2b1d]">
              Celengance
            </span>
          </Link>
        </div>

        {/* Vertical Admin Navigation with Active Scroll-Spy Indicator */}
        <nav className="space-y-1.5" aria-label="Admin Navigation">
          {ADMIN_NAV_ITEMS.map((item) => {
            const isActive = item.isSettings
              ? isOnSettingsRoute
              : !isOnSettingsRoute && activeSection === item.id;

            const itemClasses = `group flex items-center gap-3.5 rounded-xl px-4 py-3 text-[14px] transition-all duration-200 ${
              isActive
                ? "bg-[#e8f5e9] font-semibold text-[#1b4332]"
                : "font-medium text-slate-600 hover:bg-slate-50 hover:text-[#1b4332]"
            }`;

            if (item.isSettings) {
              return (
                <Link key={item.id} href={item.href} className={itemClasses}>
                  <span
                    className={
                      isActive
                        ? "text-[#1b4332]"
                        : "text-slate-500 group-hover:text-[#1b4332]"
                    }
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </Link>
              );
            }

            const sectionId = item.id as AdminSectionId;

            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={(e) => handleSectionClick(e, sectionId)}
                className={itemClasses}
              >
                <span
                  className={
                    isActive
                      ? "text-[#1b4332]"
                      : "text-slate-500 group-hover:text-[#1b4332]"
                  }
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom navigation actions */}
      <div className="mt-auto space-y-2 pt-6">
        <Link
          href="/dashboard"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-2.5 text-xs font-semibold text-slate-600 transition-colors hover:border-emerald-200 hover:bg-emerald-50/60 hover:text-[#1b4332]"
        >
          <span>User Dashboard</span>
          <span aria-hidden="true">→</span>
        </Link>
        <button
          type="button"
          onClick={signOut}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-[19px] w-[19px] stroke-current stroke-[1.8]"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M10 17l5-5-5-5" />
            <path d="M15 12H3" />
            <path d="M12 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5" />
          </svg>
          Keluar
        </button>
      </div>
    </aside>
  );
}
