import React from "react";
import Link from "next/link";

const heroStats = [
  {
    value: "10K+",
    label: "Goals Created",
    icon: (
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="8" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="12" cy="12" r="1" fill="currentColor" />
      </svg>
    ),
  },
  {
    value: "95%",
    label: "User Satisfaction",
    icon: (
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.5a4.3 4.3 0 0 1 7.5 2.8c0 5.6-7.5 10.2-7.5 10.2Z" />
      </svg>
    ),
  },
  {
    value: "24/7",
    label: "AI Assistance",
    icon: (
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z" />
      </svg>
    ),
  },
];

const healthMetrics = [
  { label: "Income", value: "Rp 12.5M" },
  { label: "Expense", value: "Rp 8.3M" },
  { label: "Savings", value: "Rp 4.2M" },
  { label: "Investments", value: "Rp 6.1M" },
];

export default function HeroSection() {
  return (
    <section className="px-4 pb-16 pt-8 sm:px-6 sm:pt-10 lg:px-8 lg:pb-24">
      <div className="mx-auto max-w-6xl">
        <div className="relative overflow-hidden rounded-[32px] border border-white/90 bg-white/85 px-6 py-10 shadow-[0_24px_65px_rgba(20,51,38,0.06)] backdrop-blur-md sm:px-10 sm:py-14 lg:px-14 lg:py-16">
          {/* Subtle decorative ambient blobs inside the hero card */}
          <div
            className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#d8f3dc]/35 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-[#ffe5ec]/45 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative z-10 grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-8">
            {/* Left Side: Copy, CTAs, and Stats */}
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#749c75]/55 bg-[#f1faf3] px-4 py-1.5 text-[13px] font-medium text-[#2d6a4f]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#2d6a4f]" aria-hidden="true" />
                AI-Powered Financial Assistant
              </div>

              <h1 className="mt-6 text-[38px] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#0f261b] sm:text-[48px] xl:text-[52px]">
                Your Intelligent{" "}
                <span className="block">
                  <span className="bg-gradient-to-r from-[#143326] via-[#2b4c3d] to-[#745c5d] bg-clip-text text-transparent">
                    Financial
                  </span>{" "}
                  Companion
                </span>
              </h1>

              <p className="mt-5 max-w-[445px] text-[15.5px] leading-relaxed text-[#5c6b63] sm:text-[16px]">
                Analyze your financial habits, create smarter strategies, and
                achieve your goals with AI-powered guidance.
              </p>

              {/* CTA Buttons */}
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/sign-in"
                  className="inline-flex items-center gap-2 rounded-full bg-[#1b4332] px-7 py-3.5 text-[14px] font-semibold text-white shadow-[0_12px_26px_rgba(27,67,50,0.24)] transition-all hover:bg-[#143326] active:scale-[0.98]"
                >
                  Start Planning
                  <span aria-hidden="true">→</span>
                </Link>
                <Link
                  href="/sign-in"
                  className="inline-flex items-center justify-center rounded-full border border-slate-200/90 bg-white px-7 py-3.5 text-[14px] font-semibold text-[#143326] shadow-[0_8px_20px_rgba(20,51,38,0.06)] transition-all hover:border-[#c8dfd0] hover:bg-[#f6faf7]"
                >
                  See How It Works
                </Link>
              </div>

              {/* 3 Stats Row */}
              <div className="mt-11 grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-4">
                {heroStats.map((stat) => (
                  <div key={stat.label} className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#e3efe5] text-[#1b4332]">
                      {stat.icon}
                    </div>
                    <div>
                      <p className="text-[22px] font-extrabold leading-none tracking-tight text-[#10241a]">
                        {stat.value}
                      </p>
                      <p className="mt-1 text-[12px] font-medium text-[#6c7b73]">
                        {stat.label}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Side: 3 Layered Floating UI Mockup Cards */}
            <div className="lg:col-span-6">
              <div className="relative mx-auto flex min-h-[420px] max-w-[500px] flex-col items-center justify-center sm:min-h-[450px] sm:flex-row lg:justify-end">
                {/* Main Card: Financial Health 82 */}
                <div className="relative z-10 w-full max-w-[330px] rounded-[28px] border border-slate-100 bg-white p-6 shadow-[0_22px_54px_rgba(20,51,38,0.08)] sm:mr-4">
                  <p className="text-[12.5px] font-medium text-[#6e7d75]">
                    Financial Health
                  </p>
                  <div className="mt-1.5 flex items-center gap-3">
                    <span className="text-[40px] font-extrabold leading-none tracking-[-0.04em] text-[#11261b]">
                      82
                    </span>
                    <span className="rounded-full bg-[#d8f3dc] px-3 py-1 text-[11.5px] font-semibold text-[#2d6a4f]">
                      Excellent
                    </span>
                  </div>

                  {/* Smooth Green Curve Area Graph */}
                  <div className="my-5 h-[96px] w-full overflow-hidden">
                    <svg
                      viewBox="0 0 280 96"
                      className="h-full w-full"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-label="Financial health growth curve"
                    >
                      <defs>
                        <linearGradient
                          id="celenganceHeroChartFill"
                          x1="140"
                          y1="8"
                          x2="140"
                          y2="96"
                          gradientUnits="userSpaceOnUse"
                        >
                          <stop offset="0%" stopColor="#74c69d" stopOpacity="0.34" />
                          <stop offset="100%" stopColor="#d8f3dc" stopOpacity="0.02" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M0 16 C 32 18, 48 26, 66 56 C 82 82, 98 70, 118 44 C 136 22, 158 34, 180 42 C 204 50, 224 14, 248 16 C 262 17, 272 28, 280 34 L 280 96 L 0 96 Z"
                        fill="url(#celenganceHeroChartFill)"
                      />
                      <path
                        d="M0 16 C 32 18, 48 26, 66 56 C 82 82, 98 70, 118 44 C 136 22, 158 34, 180 42 C 204 50, 224 14, 248 16 C 262 17, 272 28, 280 34"
                        stroke="#52b788"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>

                  {/* 4 Key Metrics Grid */}
                  <div className="grid grid-cols-2 gap-x-5 gap-y-4 pt-1">
                    {healthMetrics.map((item) => (
                      <div
                        key={item.label}
                        className="border-l-[3px] border-[#82ca96] pl-3"
                      >
                        <p className="text-[11.5px] font-medium text-[#75847c]">
                          {item.label}
                        </p>
                        <p className="mt-0.5 text-[14.5px] font-extrabold text-[#11241a]">
                          {item.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Floating Card 2 (Left-Center Overlap): Soft Pink AI Insight */}
                <div className="z-20 mt-4 w-full rounded-[24px] border border-[#ffd7e2] bg-[#fff5f8]/95 p-4.5 shadow-[0_16px_38px_rgba(251,111,146,0.14)] backdrop-blur-md sm:absolute sm:left-0 sm:top-[36%] sm:mt-0 sm:w-[205px]">
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#ffd0dc]"
                      aria-hidden="true"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#fb6f92]" />
                    </span>
                    <span className="text-[12px] font-semibold text-[#fb6f92]">
                      AI Insight
                    </span>
                  </div>
                  <p className="mt-2.5 text-[15px] font-extrabold leading-snug text-[#111c16]">
                    You can save Rp500K/month
                  </p>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-[#6b7871]">
                    by reducing dining out and subscription costs
                  </p>
                  <Link
                    href="/sign-in"
                    className="mt-3.5 inline-flex items-center gap-1 rounded-full bg-[#fb6f92] px-4 py-1.5 text-[11.5px] font-semibold text-white shadow-[0_6px_14px_rgba(251,111,146,0.28)] transition-colors hover:bg-[#f0567d]"
                  >
                    See Details <span aria-hidden="true">→</span>
                  </Link>
                </div>

                {/* Floating Card 3 (Bottom-Right Overlap): House Goal 60% */}
                <div className="z-20 mt-4 w-full rounded-[22px] border border-slate-100 bg-white/95 px-4.5 py-3.5 shadow-[0_14px_34px_rgba(20,51,38,0.1)] backdrop-blur-md sm:absolute sm:bottom-2 sm:right-0 sm:mt-0 sm:w-[215px]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-bold text-[#11241a]">
                      House Goal
                    </span>
                    <span className="text-[10.5px] font-semibold text-[#2d6a4f]">
                      60% completed
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#e6ede8]">
                    <div
                      className="h-full w-[60%] rounded-full bg-gradient-to-r from-[#1b4332] to-[#52b788]"
                      role="progressbar"
                      aria-valuenow={60}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label="House Goal progress"
                    />
                  </div>
                  <p className="mt-1.5 text-[10.5px] font-medium text-[#7b8981]">
                    Rp 120M / Rp 200M
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
