"use client";

import React, { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ApiNotification,
  getApiErrorMessage,
  notificationsApi,
} from "@/services/api";

function getStoredFirstName(): string {
  if (typeof window === "undefined") return "Amril";
  try {
    const raw = localStorage.getItem("celengance_user");
    if (!raw) return "Amril";
    const parsed = JSON.parse(raw) as { name?: string };
    const first = parsed.name?.trim().split(/\s+/)[0];
    return first || "Amril";
  } catch {
    return "Amril";
  }
}

function subscribeToStoredUser(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener("celengance-user-updated", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("celengance-user-updated", onChange);
  };
}

export default function OnboardingNavbar({
  profileOnly = false,
}: {
  profileOnly?: boolean;
}) {
  const router = useRouter();
  const userName = useSyncExternalStore(
    subscribeToStoredUser,
    getStoredFirstName,
    () => "Amril",
  );
  const initial = userName.charAt(0).toUpperCase() || "A";
  const [notifications, setNotifications] = useState<ApiNotification[] | null>(
    null,
  );
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationsError, setNotificationsError] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userProfileDetails = (
    <>
      <span
        className="flex h-9 w-9 items-center justify-center rounded-full bg-[#c9d3cc] text-[13.5px] font-extrabold text-[#112a1d]"
        aria-hidden="true"
      >
        {initial}
      </span>
      <span className="hidden text-[13.5px] font-semibold text-[#1a2e22] sm:inline">
        {userName}
      </span>
    </>
  );
  const userProfile = (
    <div className="flex items-center gap-2.5">{userProfileDetails}</div>
  );

  if (profileOnly) {
    async function toggleNotifications() {
      const shouldOpen = !showNotifications;
      setShowNotifications(shouldOpen);
      setShowUserMenu(false);
      if (!shouldOpen || notifications !== null || notificationsLoading) return;

      setNotificationsError("");
      setNotificationsLoading(true);
      try {
        const response = await notificationsApi.list();
        setNotifications(response.data.data);
      } catch (requestError: unknown) {
        setNotificationsError(
          getApiErrorMessage(requestError, "Notifikasi gagal dimuat."),
        );
      } finally {
        setNotificationsLoading(false);
      }
    }

    function signOut() {
      localStorage.removeItem("celengance_token");
      localStorage.removeItem("celengance_user");
      window.dispatchEvent(new Event("celengance-user-updated"));
      router.replace("/");
    }

    return (
      <div className="flex items-center justify-end">
        <div className="flex items-center gap-3">
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                aria-expanded={showNotifications}
                onClick={toggleNotifications}
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#1f3128] transition-colors hover:bg-white/80"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                {notifications && notifications.length > 0 && (
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#fb6f92]" />
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 z-30 mt-2 w-72 rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_18px_46px_rgba(20,51,38,0.12)]">
                  <p className="text-xs font-bold text-[#10241a]">
                    Notifications
                  </p>
                  {notificationsError ? (
                    <p role="alert" className="mt-2.5 text-xs text-rose-600">
                      {notificationsError}
                    </p>
                  ) : notificationsLoading || notifications === null ? (
                    <p className="mt-2.5 text-xs text-slate-500">
                      Loading notifications...
                    </p>
                  ) : notifications.length ? (
                    <ul className="mt-2.5 max-h-64 space-y-2 overflow-y-auto text-xs">
                      {notifications.slice(0, 5).map((notification) => (
                        <li
                          key={notification.id}
                          className="rounded-xl bg-emerald-50/70 p-2.5 text-[#1b4332]"
                        >
                          <strong>{notification.title}</strong>
                          <p className="mt-1">{notification.body}</p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2.5 text-xs text-slate-500">
                      You have no notifications.
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                aria-label={`Profile menu for ${userName}`}
                aria-expanded={showUserMenu}
                onClick={() => {
                  setShowUserMenu((current) => !current);
                  setShowNotifications(false);
                }}
                className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-white/80"
              >
                {userProfileDetails}
                <span
                  className="text-sm font-bold tracking-widest text-[#56675e]"
                  aria-hidden="true"
                >
                  •••
                </span>
              </button>

              {showUserMenu && (
                <div className="absolute right-0 z-30 mt-2 w-48 rounded-2xl border border-slate-100 bg-white p-2 shadow-[0_18px_46px_rgba(20,51,38,0.12)]">
                  <Link
                    href="/dashboard"
                    onClick={() => setShowUserMenu(false)}
                    className="block rounded-xl px-3.5 py-2 text-xs font-semibold text-[#1c3025] transition-colors hover:bg-[#f2f8f3]"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/settings"
                    onClick={() => setShowUserMenu(false)}
                    className="block rounded-xl px-3.5 py-2 text-xs font-semibold text-[#1c3025] transition-colors hover:bg-[#f2f8f3]"
                  >
                    Settings &amp; Profile
                  </Link>
                  <Link
                    href="/goals"
                    onClick={() => setShowUserMenu(false)}
                    className="block rounded-xl px-3.5 py-2 text-xs font-semibold text-[#1c3025] transition-colors hover:bg-[#f2f8f3]"
                  >
                    Goals Target
                  </Link>
                  <button
                    type="button"
                    onClick={signOut}
                    className="mt-1 w-full rounded-xl px-3.5 py-2 text-left text-xs font-semibold text-rose-500 transition-colors hover:bg-rose-50"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
        </div>
      </div>
    );
  }

  return (
    <header className="w-full px-4 pt-6 sm:px-6 lg:px-8">
      <nav
        aria-label="Onboarding Navigation"
        className="mx-auto flex max-w-6xl items-center justify-between rounded-full border border-slate-100/90 bg-white/90 px-5 py-3 shadow-[0_10px_30px_rgba(20,51,38,0.06)] backdrop-blur-md sm:px-7"
      >
        {/* Brand Logo */}
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-[#0f261b] transition-opacity hover:opacity-90"
        >
          <Image
            src="/images/Vector@2x.webp"
            alt="Celengance Logo"
            width={32}
            height={32}
            priority
            className="h-8 w-8 object-contain"
          />
          <span className="text-[17px] font-extrabold tracking-[-0.02em]">
            Celengance
          </span>
        </Link>

        {/* Center Links */}
        <div className="hidden items-center gap-8 md:flex">
          <Link
            href="/#how-it-works"
            className="text-[13.5px] font-medium text-[#526259] transition-colors hover:text-[#1b4332]"
          >
            How it Works
          </Link>
          <Link
            href="/#features"
            className="text-[13.5px] font-medium text-[#526259] transition-colors hover:text-[#1b4332]"
          >
            Features
          </Link>
          <Link
            href="/ai-insight"
            className="text-[13.5px] font-medium text-[#526259] transition-colors hover:text-[#1b4332]"
          >
            AI Insight
          </Link>
        </div>

        {/* User Avatar Pill */}
        {userProfile}
      </nav>
    </header>
  );
}
