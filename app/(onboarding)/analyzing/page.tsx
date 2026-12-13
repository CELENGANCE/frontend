"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import OnboardingNavbar from "@/components/onboarding/OnboardingNavbar";

const ANALYSIS_STEPS = [
  { id: 1, label: "Understanding your goals", threshold: 30 },
  { id: 2, label: "Analyzing spending habits", threshold: 65 },
  { id: 3, label: "Creating financial strategy", threshold: 95 },
];

export default function AnalyzingPage() {
  const router = useRouter();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return Math.min(100, prev + 2);
      });
    }, 68);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (progress < 100) return;
    const redirectTimer = setTimeout(() => {
      router.push("/financial-profile");
    }, 450);

    return () => clearTimeout(redirectTimer);
  }, [progress, router]);

  return (
    <div className="celengance-landing-canvas flex min-h-screen flex-col">
      <OnboardingNavbar />

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6">
        <div className="flex w-full max-w-xl flex-col items-center text-center">
          {/* Pulsing Sage Green Sparkle Emblem */}
          <div className="relative flex h-36 w-36 items-center justify-center">
            <span
              aria-hidden="true"
              className="absolute inset-0 animate-ping rounded-full bg-[#8cb393]/25 [animation-duration:2.6s]"
            />
            <span
              aria-hidden="true"
              className="absolute inset-2 rounded-full border-[6px] border-[#7ca083]/50 bg-[#e9f4eb]/75 shadow-[0_0_32px_rgba(124,160,131,0.45)] backdrop-blur-sm"
            />
            <span
              aria-hidden="true"
              className="relative flex h-24 w-24 items-center justify-center rounded-full shadow-[inset_0_0_20px_rgba(255,255,255,0.55)]"
              style={{
                background:
                  "radial-gradient(circle, rgba(72,115,82,0.88) 0%, rgba(126,166,133,0.7) 52%, rgba(216,243,220,0.3) 86%)",
              }}
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-11 w-11 text-white drop-shadow-xs"
                aria-hidden="true"
              >
                <path d="M12 2.5C12.55 8.15 15.85 11.45 21.5 12C15.85 12.55 12.55 15.85 12 21.5C11.45 15.85 8.15 12.55 2.5 12C8.15 11.45 11.45 8.15 12 2.5Z" />
              </svg>
            </span>
          </div>

          {/* Heading & Subtitle */}
          <h1 className="mt-7 text-[34px] font-extrabold leading-[1.12] tracking-[-0.03em] text-[#4a6253] sm:text-[44px]">
            Analyzing your
            <span className="block">financial profile</span>
          </h1>
          <p className="mt-3.5 max-w-md text-[14.5px] leading-relaxed text-[#65756c] sm:text-[15.5px]">
            Our AI is analyzing your goals, habits, and financial data to create
            your personalized plan
          </p>

          {/* Checklist Status Card */}
          <div className="mt-8 w-full max-w-[390px] rounded-[26px] border border-slate-100/90 bg-white/95 p-6 text-left shadow-[0_18px_46px_rgba(20,51,38,0.06)] sm:p-7">
            <ul className="space-y-4">
              {ANALYSIS_STEPS.map((step, index) => {
                const isDone = progress >= step.threshold;
                const previousThreshold =
                  index === 0 ? 0 : ANALYSIS_STEPS[index - 1].threshold;
                const isActive =
                  !isDone && progress >= previousThreshold;

                return (
                  <li key={step.id} className="flex items-center gap-3.5">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                        isDone
                          ? "bg-[#4d7c59] text-white shadow-[0_4px_12px_rgba(77,124,89,0.28)]"
                          : isActive
                            ? "animate-pulse bg-[#9ab89f] ring-4 ring-[#d8f3dc]"
                            : "bg-[#dce4de]"
                      }`}
                    >
                      {isDone && (
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        >
                          <path d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </span>

                    <span
                      className={`text-[14.5px] transition-colors duration-300 ${
                        isDone
                          ? "font-semibold text-[#1b4332]"
                          : isActive
                            ? "font-semibold text-[#475c50]"
                            : "font-medium text-[#7b8a82]"
                      }`}
                    >
                      {step.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Horizontal Progress Bar */}
          <div className="mt-7 w-full max-w-[390px]">
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#dce2de]">
              <div
                className="h-full rounded-full bg-[#4d7c59] transition-all duration-150 ease-out"
                style={{ width: `${progress}%` }}
                role="progressbar"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="AI analysis progress"
              />
            </div>
            <p className="mt-2 text-left text-[12.5px] font-semibold text-[#4d7c59]">
              {progress}% completed
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
