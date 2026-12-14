import React from "react";
import Image from "next/image";
import Link from "next/link";

const exploreLinks = [
  { label: "About", href: "#about" },
  { label: "How it Works", href: "#how-it-works" },
  { label: "Features", href: "#features" },
  { label: "AI Insight", href: "#ai-insight" },
  { label: "Sign In", href: "/sign-in", isRoute: true },
];

export default function Footer() {
  return (
    <footer className="bg-[#143326] text-white">
      <div className="mx-auto max-w-6xl px-6 pb-10 pt-16 sm:px-8">
        {/* Top 3-Column Grid (matching reference layout structure) */}
        <div className="grid grid-cols-1 gap-12 pb-14 md:grid-cols-12 md:gap-8">
          {/* Left Column: Brand + Tagline + Socials */}
          <div className="md:col-span-5">
            <Link href="/" className="inline-flex items-center gap-3">
              <Image
                src="/images/Vector@2x.webp"
                alt="Celengance Logo"
                width={36}
                height={36}
                className="h-9 w-9 object-contain"
              />
              <span className="text-[22px] font-extrabold tracking-[-0.02em] text-white">
                Celengance
              </span>
            </Link>

            <p className="mt-5 max-w-sm text-[14px] leading-relaxed text-[#cfe3d6]/80">
              Your intelligent financial companion. Track smarter, save better,
              and achieve your goals with clarity.
            </p>

            {/* Social Media Links */}
            <div className="mt-6 flex items-center gap-5 text-[13.5px] font-medium text-[#e4f2e9]">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 transition-colors hover:text-[#d8f3dc]"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
                Instagram
              </a>

              <a
                href="https://tiktok.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 transition-colors hover:text-[#d8f3dc]"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                </svg>
                TikTok
              </a>
            </div>
          </div>

          {/* Center Column: Explore */}
          <div className="md:col-span-3">
            <h3 className="text-[15px] font-bold tracking-tight text-white">
              Explore
            </h3>
            <ul className="mt-5 space-y-3 text-[14px] text-[#cfe3d6]/85">
              {exploreLinks.map((item) => (
                <li key={item.label}>
                  {item.isRoute ? (
                    <Link
                      href={item.href}
                      className="transition-colors hover:text-white"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <a
                      href={item.href}
                      className="transition-colors hover:text-white"
                    >
                      {item.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
            <Link
              href="/admin-login"
              className="mt-6 inline-flex items-center justify-center rounded-full border border-white/30 px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-white/10"
            >
              Admin Login
            </Link>
          </div>

          {/* Right Column: Say hello! */}
          <div className="md:col-span-4">
            <h3 className="text-[15px] font-bold tracking-tight text-white">
              Say hello!
            </h3>
            <ul className="mt-5 space-y-3.5 text-[14px] text-[#cfe3d6]/85">
              <li className="flex items-center gap-2.5">
                <svg
                  className="h-4 w-4 shrink-0 text-[#95d5b2]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2.5" y="4.5" width="19" height="15" rx="3" />
                  <path d="m4.5 7 7.5 5.5L19.5 7" />
                </svg>
                <a
                  href="mailto:hello@celengance.id"
                  className="transition-colors hover:text-white"
                >
                  hello@celengance.id
                </a>
              </li>

              <li className="flex items-center gap-2.5">
                <svg
                  className="h-4 w-4 shrink-0 text-[#95d5b2]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1 1 13 0c0 5.4-6.5 11-6.5 11Z" />
                  <circle cx="12" cy="10" r="2.2" />
                </svg>
                <span>Malang, Indonesia</span>
              </li>
            </ul>

            <p className="mt-4 text-[13.5px] leading-relaxed text-[#cfe3d6]/75">
              Smart personal finance, wherever your goals take you.
            </p>

            <p className="mt-3.5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#ffd6e0]">
              <span aria-hidden="true">✦</span>
              AI-Powered Financial Clarity
            </p>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-7 text-[12.5px] text-[#bfd6c8]/75 sm:flex-row sm:items-center">
          <p>© 2026 Celengance. Built with clarity and purpose.</p>
          <p className="text-left sm:text-right">
            Proyek Praktisi • D3 Teknologi Informasi • Fakultas Vokasi •
            Universitas Brawijaya
          </p>
        </div>
      </div>
    </footer>
  );
}
