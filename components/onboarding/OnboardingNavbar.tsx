"use client";

import React, { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";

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

export default function OnboardingNavbar() {
  const userName = useSyncExternalStore(
    subscribeToStoredUser,
    getStoredFirstName,
    () => "Amril",
  );
  const initial = userName.charAt(0).toUpperCase() || "A";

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
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#c9d3cc] text-[13.5px] font-extrabold text-[#112a1d]"
            aria-hidden="true"
          >
            {initial}
          </span>
          <span className="hidden text-[13.5px] font-semibold text-[#1a2e22] sm:inline">
            {userName}
          </span>
        </div>
      </nav>
    </header>
  );
}
