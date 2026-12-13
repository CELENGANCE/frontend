"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";

const navLinks = [
  { label: "About", href: "#about" },
  { label: "How it Works", href: "#how-it-works" },
  { label: "Features", href: "#features" },
  { label: "AI Insight", href: "#ai-insight" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-4 z-50 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <nav
          aria-label="Primary Navigation"
          className="flex items-center justify-between rounded-full border border-slate-100/90 bg-white/90 px-5 py-3 shadow-[0_10px_32px_rgba(20,51,38,0.06)] backdrop-blur-md sm:px-7"
        >
          {/* Left: Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 text-[#11241a] transition-opacity hover:opacity-90"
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

          {/* Center: Anchor Links */}
          <div className="hidden items-center gap-8 md:flex">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-[14px] font-medium text-[#4d5d54] transition-colors hover:text-[#1b4332]"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Right: CTA Button & Mobile Menu Toggle */}
          <div className="flex items-center gap-3">
            <Link
              href="/sign-up"
              className="hidden rounded-full bg-[#1b4332] px-6 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_6px_18px_rgba(27,67,50,0.2)] transition-all hover:bg-[#143326] active:scale-[0.98] sm:inline-flex"
            >
              Get Started
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200/80 bg-white text-[#1b4332] transition-colors hover:bg-[#f2f8f4] md:hidden"
            >
              {mobileOpen ? (
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              ) : (
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>
          </div>
        </nav>

        {/* Mobile Dropdown Navigation */}
        {mobileOpen && (
          <div className="mt-3 rounded-[28px] border border-slate-100 bg-white/95 p-5 shadow-[0_18px_48px_rgba(20,51,38,0.1)] backdrop-blur-md md:hidden">
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-2xl px-4 py-3 text-[15px] font-medium text-[#2c3c34] transition-colors hover:bg-[#f0f7f2] hover:text-[#1b4332]"
                >
                  {link.label}
                </a>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
              <Link
                href="/sign-in"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-2.5 text-[14px] font-semibold text-[#1b4332] transition-colors hover:bg-[#f6faf7]"
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center rounded-full bg-[#1b4332] px-4 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#143326]"
              >
                Get Started
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
