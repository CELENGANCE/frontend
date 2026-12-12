"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import OnboardingNavbar from "@/components/onboarding/OnboardingNavbar";

export default function GoalAddedPage() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.push("/goals");
    }, 2800);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="celengance-landing-canvas flex min-h-screen flex-col">
      {/* Persistent Floating Oval Navbar (No Floating Hamburger Menu) */}
      <OnboardingNavbar />

      {/* Vertically & Horizontally Centered Confirmation Content */}
      <main
        onClick={() => router.push("/goals")}
        className="flex flex-1 cursor-pointer flex-col items-center justify-center px-6 py-12"
      >
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          {/* Sage Green Medium Circle with Circle-Check Outline Icon */}
          <div className="mx-auto mb-8 flex h-24 w-24 items-center justify-center rounded-full bg-[#9ab89d]/80 shadow-[0_14px_34px_rgba(45,106,79,0.12)]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="#2d6a4f"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-12 w-12"
              aria-hidden="true"
            >
              <path d="M21.801 10A10 10 0 1 1 17 3.335" />
              <path d="m9 11 3 3L22 4" />
            </svg>
          </div>

          {/* Primary Confirmation Heading */}
          <h1 className="text-center text-2xl font-bold tracking-tight text-[#526356] md:text-4xl">
            A new goal has been successfully created
          </h1>

          {/* Motivational Subtitle */}
          <p className="mt-4 max-w-xl text-center text-sm font-medium text-slate-600 md:text-base">
            Small steps every day lead to big milestones. Keep the momentum
            going!
          </p>

          {/* Subtle Skip/Back Link */}
          <Link
            href="/goals"
            onClick={(e) => e.stopPropagation()}
            className="mt-8 text-xs font-semibold text-[#526356]/70 underline-offset-4 transition-colors hover:text-[#1b4332] hover:underline"
          >
            Go to Goals Target now →
          </Link>
        </div>
      </main>
    </div>
  );
}
