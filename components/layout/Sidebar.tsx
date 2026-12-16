"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export interface SidebarProps {
  className?: string;
  autoHide?: boolean;
  onClose?: () => void;
}

interface NavItem {
  id: string;
  label: string;
  href: string;
  matchPath: string;
  icon: React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "/dashboard",
    matchPath: "/dashboard",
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
    id: "goals",
    label: "Goals Target",
    href: "/goals",
    matchPath: "/goals",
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
    id: "transactions",
    label: "Transactions",
    href: "/transactions",
    matchPath: "/transactions",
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
    id: "ai-insight",
    label: "AI Insight",
    href: "/ai-insight",
    matchPath: "/ai-insight",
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
    id: "reports",
    label: "Reports",
    href: "/dashboard#reports",
    matchPath: "/reports",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-[19px] w-[19px] stroke-current stroke-[1.8]"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
      </svg>
    ),
  },
  {
    id: "settings",
    label: "Settings",
    href: "/settings",
    matchPath: "/settings",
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

export function Sidebar({
  className = "",
  autoHide = true,
  onClose,
}: SidebarProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openSidebar = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setIsOpen(true);
  };

  const scheduleClose = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
    }
    closeTimeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 150);
  };

  const handleNavClick = () => {
    if (autoHide) setIsOpen(false);
    onClose?.();
  };

  const sidebarContent = (
    <>
      {/* Top Section: Brand & Navigation */}
      <div className="flex flex-1 flex-col">
        <div className="flex items-center px-3 pb-7 pt-1">
          <Link
            href="/dashboard"
            onClick={handleNavClick}
            className="group inline-flex items-center gap-2.5"
          >
            <Image
              src="/images/Vector@2x.webp"
              alt="Celengance Logo"
              width={32}
              height={32}
              className="h-8 w-8 object-contain transition-transform duration-200 group-hover:scale-105"
            />
            <span className="text-[20px] font-extrabold tracking-tight text-[#0d2b1d]">
              Celengance
            </span>
          </Link>
        </div>

        <nav className="space-y-1.5" aria-label="Dashboard Navigation">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.matchPath === "/dashboard"
                ? pathname === "/dashboard"
                : pathname === item.matchPath ||
                  pathname?.startsWith(`${item.matchPath}/`);

            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={handleNavClick}
                className={`group flex items-center gap-3.5 rounded-2xl px-4 py-3 text-[14.5px] transition-all duration-200 ${
                  isActive
                    ? "bg-[#e8f5e9] font-semibold text-[#0d2b1d]"
                    : "font-medium text-[#1f3128] hover:bg-[#f2f8f3] hover:text-[#1b4332]"
                }`}
              >
                <span
                  className={`transition-colors ${
                    isActive
                      ? "text-[#1b4332]"
                      : "text-[#1f3128] group-hover:text-[#1b4332]"
                  }`}
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {pathname !== "/transactions" &&
        !pathname?.startsWith("/transactions/") && (
          <div className="mt-auto flex-shrink-0 pt-4 pb-1">
            <div className="rounded-2xl border border-rose-100 bg-rose-50/80 p-4 text-center shadow-2xs">
              <div
                aria-hidden="true"
                className="mx-auto mb-3 h-20 w-20 rounded-full"
                style={{
                  background:
                    "radial-gradient(circle, rgba(251,111,146,0.92) 0%, rgba(255,165,188,0.52) 44%, rgba(255,229,236,0) 74%)",
                }}
              />
              <h4 className="text-[15px] font-bold text-[#10241a]">
                AI Assistant
              </h4>
              <p className="mt-1 text-[11.5px] leading-snug text-slate-600">
                Need help reaching your financial goals?
              </p>
              <Link
                href="/ai-insight"
                onClick={handleNavClick}
                className="mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-rose-400 px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_14px_rgba(251,113,133,0.28)] transition-colors hover:bg-rose-500"
              >
                <span>Ask AI</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        )}
    </>
  );

  if (!autoHide) {
    return (
      <aside
        className={`sticky top-0 z-40 flex h-screen max-h-screen w-64 min-w-[256px] select-none flex-col justify-between overflow-y-auto border-r border-slate-100 bg-white px-4 py-6 ${className}`}
      >
        {sidebarContent}
      </aside>
    );
  }

  return (
    <>
      {/* Invisible 20px Left-Edge Hover Trigger Zone (No Floating Hamburger Button) */}
      <div
        aria-hidden="true"
        onMouseEnter={openSidebar}
        className="fixed bottom-0 left-0 top-0 z-40 w-[20px]"
      />

      {/* Subtle Dimmer Backdrop When Hover-Peek Drawer Is Open */}
      <div
        aria-hidden="true"
        onClick={() => setIsOpen(false)}
        className={`fixed inset-0 z-40 bg-[#0d2b1d]/8 backdrop-blur-[1px] transition-opacity duration-300 ${
          isOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />

      {/* Auto-Hide / Hover-Peek Sidebar Drawer */}
      <aside
        onMouseEnter={openSidebar}
        onMouseLeave={scheduleClose}
        className={`fixed bottom-0 left-0 top-0 z-50 flex h-screen max-h-screen w-[252px] select-none flex-col justify-between overflow-y-auto border-r border-slate-100 bg-white px-4 py-6 shadow-xl transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } ${className}`}
      >
        {sidebarContent}
      </aside>
    </>
  );
}

export default Sidebar;
