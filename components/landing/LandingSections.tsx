import React from "react";
import Link from "next/link";

const steps = [
  {
    step: "Step 01",
    title: "Define Your Financial Goal",
    description:
      "Pilih kategori impian (kendaraan, rumah, dana darurat, atau custom), tentukan target nominal, dan batas waktunya.",
    accent: "sage",
    preview: (
      <div className="mt-6 flex flex-wrap gap-2">
        {["House", "Vehicle", "Emergency", "Travel"].map((tag, idx) => (
          <span
            key={tag}
            className={`rounded-full px-3 py-1 text-[11.5px] font-semibold ${
              idx === 0
                ? "bg-[#1b4332] text-white"
                : "bg-[#f0f7f4] text-[#2d6a4f]"
            }`}
          >
            {tag}
          </span>
        ))}
      </div>
    ),
    icon: (
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="8" />
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2" />
      </svg>
    ),
  },
  {
    step: "Step 02",
    title: "Let AI Analyze Your Profile",
    description:
      "Sistem mengevaluasi rasio pemasukan, pengeluaran, serta Financial Health Score kamu secara otomatis.",
    accent: "blush",
    preview: (
      <div className="mt-6 flex items-center justify-between rounded-2xl border border-[#ffe0e8] bg-[#fff5f8] px-4 py-2.5">
        <span className="text-[12px] font-medium text-[#6f5a60]">
          Health Score
        </span>
        <span className="inline-flex items-center gap-1.5 text-[12.5px] font-extrabold text-[#1b4332]">
          82/100
          <span className="rounded-full bg-[#d8f3dc] px-2 py-0.5 text-[10px] font-semibold text-[#2d6a4f]">
            Excellent
          </span>
        </span>
      </div>
    ),
    icon: (
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 3l1.8 4.8L18.5 9.5l-4.7 1.7L12 16l-1.8-4.8L5.5 9.5l4.7-1.7L12 3Z" />
        <path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" />
      </svg>
    ),
  },
  {
    step: "Step 03",
    title: "Track Progress & Get Smart Tips",
    description:
      "Pantau perkembangan tabungan secara real-time lengkap dengan misi menabung harian dari AI Assistant.",
    accent: "sage",
    preview: (
      <div className="mt-6 flex items-center justify-between rounded-2xl border border-[#d8f3dc] bg-[#f1faf3] px-4 py-2.5">
        <span className="text-[12px] font-semibold text-[#1b4332]">
          ✦ Daily Mission
        </span>
        <span className="text-[12px] font-bold text-[#2d6a4f]">
          Save Rp20K / day
        </span>
      </div>
    ),
    icon: (
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 17l6-6 4 4 7-8" />
        <path d="M15 7h5v5" />
      </svg>
    ),
  },
];

const goalPreviewItems = [
  {
    title: "House Down Payment",
    progress: 60,
    amount: "Rp 120M / Rp 200M",
    eta: "Est. 14 months",
  },
  {
    title: "Vehicle Upgrade",
    progress: 74,
    amount: "Rp 24.4M / Rp 33M",
    eta: "Est. 5 months",
  },
  {
    title: "Emergency Reserve",
    progress: 45,
    amount: "Rp 13.5M / Rp 30M",
    eta: "Est. 8 months",
  },
];

const expenseCategories = [
  { name: "Food & Dining", pct: "34%", color: "#fb6f92" },
  { name: "Shopping", pct: "26%", color: "#f7a072" },
  { name: "Transportation", pct: "22%", color: "#52b788" },
  { name: "Entertainment", pct: "18%", color: "#9d8df1" },
];

export default function LandingSections() {
  return (
    <>
      {/* SECTION 2: ABOUT CELENGANCE */}
      <section
        id="about"
        className="scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Narrative */}
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#749c75]/50 bg-[#f1faf3] px-4 py-1.5 text-[12.5px] font-semibold text-[#2d6a4f]">
                About Celengance
              </span>
              <h2 className="mt-5 text-[32px] font-extrabold leading-[1.16] tracking-[-0.03em] text-[#0f261b] sm:text-[40px]">
                Smart Financial Clarity Designed for Everyday Dreams
              </h2>
              <p className="mt-5 text-[15.5px] leading-relaxed text-[#5c6b63]">
                Celengance menggabungkan pencatatan keuangan yang praktis,
                pelacakan target tabungan visual, dan asisten AI personal dalam
                satu ruang yang tenang. Dibuat khusus agar anak muda dan
                profesional bisa mengatur arus kas, memantau kebiasaan belanja,
                serta mewujudkan target finansial tanpa stres dan tanpa ribet.
              </p>

              <div className="mt-7 flex flex-wrap gap-2.5">
                {[
                  "Clean Cashflow Tracking",
                  "Visual Goal Milestones",
                  "Stress-Free AI Copilot",
                ].map((pill) => (
                  <span
                    key={pill}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-4 py-2 text-[12.5px] font-semibold text-[#253b2f] shadow-[0_4px_14px_rgba(20,51,38,0.04)]"
                  >
                    <span className="text-[#2d6a4f]" aria-hidden="true">
                      ✓
                    </span>
                    {pill}
                  </span>
                ))}
              </div>
            </div>

            {/* Right: 2 Value Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-6">
              {/* Value Card 1 — Sage Green */}
              <div className="flex flex-col justify-between rounded-[28px] border border-[#d8f3dc] bg-[#f0f7f4] p-7 shadow-[0_14px_38px_rgba(27,67,50,0.05)] transition-transform duration-200 hover:-translate-y-1">
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#d8f3dc] text-[#1b4332]">
                    <svg
                      className="h-6 w-6"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M4 19h16" />
                      <rect x="6" y="11" width="3" height="8" rx="1" />
                      <rect x="11" y="7" width="3" height="12" rx="1" />
                      <rect x="16" y="4" width="3" height="15" rx="1" />
                    </svg>
                  </div>
                  <h3 className="mt-5 text-[19px] font-extrabold leading-snug text-[#10251b]">
                    Data-Driven Habit Building
                  </h3>
                  <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#55675d]">
                    Ubah catatan transaksi harian menjadi pola menabung yang
                    konsisten lewat evaluasi rasio pemasukan dan pengeluaran
                    yang transparan.
                  </p>
                </div>

                <div className="mt-6 rounded-2xl bg-white/85 p-3.5 border border-white">
                  <div className="flex items-center justify-between text-[11.5px] font-semibold">
                    <span className="text-[#5c6d64]">Monthly Consistency</span>
                    <span className="text-[#1b4332]">88%</span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#e3ede6]">
                    <div className="h-full w-[88%] rounded-full bg-[#2d6a4f]" />
                  </div>
                </div>
              </div>

              {/* Value Card 2 — Soft Blush Pink */}
              <div className="flex flex-col justify-between rounded-[28px] border border-[#ffd8e2] bg-[#fff3f6] p-7 shadow-[0_14px_38px_rgba(251,111,146,0.07)] transition-transform duration-200 hover:-translate-y-1">
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ffe5ec] text-[#fb6f92]">
                    <svg
                      className="h-6 w-6"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z" />
                      <path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" />
                    </svg>
                  </div>
                  <h3 className="mt-5 text-[19px] font-extrabold leading-snug text-[#10251b]">
                    Personalized AI Guidance
                  </h3>
                  <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#6b5a60]">
                    Dapatkan saran penghematan, deteksi lonjakan belanja, dan
                    strategi alokasi tabungan yang disesuaikan dengan tujuanmu.
                  </p>
                </div>

                <div className="mt-6 rounded-2xl border border-[#ffdce6] bg-white/85 p-3.5">
                  <p className="text-[11px] font-semibold text-[#fb6f92]">
                    ✦ Smart Tip
                  </p>
                  <p className="mt-1 text-[12px] font-semibold text-[#1e2c24]">
                    Auto-save 15% right after payday to reach goals 2x faster.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: HOW IT WORKS */}
      <section
        id="how-it-works"
        className="scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full border border-[#749c75]/50 bg-[#f1faf3] px-4 py-1.5 text-[12.5px] font-semibold text-[#2d6a4f]">
              How It Works
            </span>
            <h2 className="mt-4 text-[32px] font-extrabold leading-tight tracking-[-0.03em] text-[#0f261b] sm:text-[40px]">
              Three Simple Steps to Financial Freedom
            </h2>
            <p className="mt-3.5 text-[15.5px] leading-relaxed text-[#5e6d65]">
              Mulai perjalanan finansialmu dalam hitungan menit — dari menyusun
              target impian hingga memantau tabungan bersama AI Assistant.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {steps.map((item) => (
              <div
                key={item.step}
                className="flex flex-col justify-between rounded-[28px] border border-slate-100 bg-white/95 p-8 shadow-[0_14px_40px_rgba(20,51,38,0.05)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_20px_48px_rgba(20,51,38,0.08)]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex rounded-full px-3.5 py-1 text-[12px] font-bold tracking-wide ${
                        item.accent === "blush"
                          ? "bg-[#ffe5ec] text-[#d6456b]"
                          : "bg-[#d8f3dc] text-[#1b4332]"
                      }`}
                    >
                      {item.step}
                    </span>
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl ${
                        item.accent === "blush"
                          ? "bg-[#fff0f4] text-[#fb6f92]"
                          : "bg-[#f0f7f4] text-[#1b4332]"
                      }`}
                    >
                      {item.icon}
                    </div>
                  </div>

                  <h3 className="mt-6 text-[20px] font-extrabold leading-snug text-[#10251b]">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-[14px] leading-relaxed text-[#5f6e66]">
                    {item.description}
                  </p>
                </div>

                {item.preview}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: SERVICES & CORE FEATURES (BENTO GRID) */}
      <section
        id="features"
        className="scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full border border-[#749c75]/50 bg-[#f1faf3] px-4 py-1.5 text-[12.5px] font-semibold text-[#2d6a4f]">
              Services & Core Features
            </span>
            <h2 className="mt-4 text-[32px] font-extrabold leading-tight tracking-[-0.03em] text-[#0f261b] sm:text-[40px]">
              Everything You Need to Turn Dreams into Balance
            </h2>
            <p className="mt-3.5 text-[15.5px] leading-relaxed text-[#5e6d65]">
              Dirancang menyatu dari pelacakan target, kategorisasi pengeluaran
              otomatis, hingga rekomendasi cerdas berbasis AI.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Bento Card 1: Smart Goal Tracking (Sage Tint) */}
            <div className="rounded-[30px] border border-[#d8f3dc] bg-[#f0f7f4] p-8 shadow-[0_14px_40px_rgba(20,51,38,0.05)] lg:col-span-7">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex rounded-full bg-[#d8f3dc] px-3.5 py-1 text-[11.5px] font-bold text-[#1b4332]">
                    Goal Management
                  </span>
                  <h3 className="mt-3.5 text-[23px] font-extrabold tracking-tight text-[#10251b]">
                    Smart Goal Tracking
                  </h3>
                  <p className="mt-2 max-w-md text-[14px] leading-relaxed text-[#55675d]">
                    Visualisasi progres target tabungan lengkap dengan estimasi
                    waktu tercapai dan riwayat setoran terstruktur.
                  </p>
                </div>
                <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-[#1b4332] shadow-xs sm:flex">
                  <svg
                    className="h-6 w-6"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="8" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="12" cy="12" r="1" fill="currentColor" />
                  </svg>
                </div>
              </div>

              <div className="mt-6 space-y-3.5">
                {goalPreviewItems.map((goal) => (
                  <div
                    key={goal.title}
                    className="rounded-2xl border border-white/90 bg-white/90 p-4 shadow-[0_4px_14px_rgba(20,51,38,0.03)]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[13.5px] font-bold text-[#11251b]">
                        {goal.title}
                      </span>
                      <div className="flex items-center gap-2.5 text-[11.5px]">
                        <span className="text-[#728279]">{goal.eta}</span>
                        <span className="rounded-full bg-[#e8f5e9] px-2.5 py-0.5 font-bold text-[#2d6a4f]">
                          {goal.progress}%
                        </span>
                      </div>
                    </div>
                    <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#e5ece7]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#1b4332] to-[#52b788]"
                        style={{ width: `${goal.progress}%` }}
                      />
                    </div>
                    <p className="mt-1.5 text-[11.5px] font-medium text-[#708077]">
                      {goal.amount}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Bento Card 2: 24/7 AI Financial Assistant (Soft Blush Pink, #ai-insight) */}
            <div
              id="ai-insight"
              className="flex scroll-mt-28 flex-col justify-between rounded-[30px] border border-[#ffd8e2] bg-[#fff0f3] p-8 shadow-[0_14px_40px_rgba(251,111,146,0.08)] lg:col-span-5"
            >
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ffe5ec] px-3.5 py-1 text-[11.5px] font-bold text-[#d6456b]">
                  ✦ AI Insight
                </span>
                <h3 className="mt-3.5 text-[23px] font-extrabold tracking-tight text-[#10251b]">
                  24/7 AI Financial Assistant
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#6b5a60]">
                  Konsultasi finansial interaktif untuk menganalisis pola
                  belanja dan menjawab pertanyaan keuangan sehari-hari.
                </p>
              </div>

              {/* Mini Conversational Preview */}
              <div className="mt-6 space-y-3 rounded-3xl border border-[#ffe0e8] bg-white/85 p-4.5 backdrop-blur-xs">
                <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#ffe5ec] px-4 py-2.5 text-[12.5px] font-medium text-[#5a2134]">
                  Why did my food spending increase this week?
                </div>
                <div className="mr-auto max-w-[92%] rounded-2xl rounded-tl-sm bg-[#f5f9f6] px-4 py-3 text-[12.5px] leading-relaxed text-[#1e3127]">
                  <span className="mb-1 block text-[11px] font-bold text-[#fb6f92]">
                    ✦ Celengance AI
                  </span>
                  Dining out rose 18% from last month. Cutting 2 cafe visits a
                  week saves{" "}
                  <strong className="text-[#1b4332]">Rp500K/month</strong>{" "}
                  toward your goal!
                </div>
              </div>

              <div className="mt-5">
                <Link
                  href="/sign-in"
                  className="inline-flex items-center gap-2 rounded-full bg-[#fb6f92] px-5 py-2.5 text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(251,111,146,0.28)] transition-colors hover:bg-[#eb5a7f]"
                >
                  Try AI Assistant <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>

            {/* Bento Card 3: Automated Expense Breakdown (Clean White + Donut SVG) */}
            <div className="rounded-[30px] border border-slate-100 bg-white p-8 shadow-[0_14px_40px_rgba(20,51,38,0.05)] lg:col-span-5">
              <span className="inline-flex rounded-full bg-[#f0f7f4] px-3.5 py-1 text-[11.5px] font-bold text-[#2d6a4f]">
                Smart Categorization
              </span>
              <h3 className="mt-3.5 text-[22px] font-extrabold tracking-tight text-[#10251b]">
                Automated Expense Breakdown
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-[#5f6e66]">
                Kategorisasi pemasukan dan pengeluaran otomatis (Food &amp;
                Dining, Transportation, Shopping, dll) dalam grafik donut yang
                mudah dibaca.
              </p>

              {/* Donut Chart + Legend */}
              <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
                <div className="relative h-36 w-36 shrink-0">
                  <svg
                    viewBox="0 0 120 120"
                    className="h-full w-full -rotate-90"
                    aria-label="Expense breakdown donut chart"
                  >
                    <circle
                      cx="60"
                      cy="60"
                      r="44"
                      fill="none"
                      stroke="#f1f5f2"
                      strokeWidth="15"
                    />
                    {/* Food & Dining 34% */}
                    <circle
                      cx="60"
                      cy="60"
                      r="44"
                      fill="none"
                      stroke="#fb6f92"
                      strokeWidth="15"
                      strokeDasharray="94 276.46"
                      strokeDashoffset="0"
                    />
                    {/* Shopping 26% */}
                    <circle
                      cx="60"
                      cy="60"
                      r="44"
                      fill="none"
                      stroke="#f7a072"
                      strokeWidth="15"
                      strokeDasharray="71.9 276.46"
                      strokeDashoffset="-94"
                    />
                    {/* Transportation 22% */}
                    <circle
                      cx="60"
                      cy="60"
                      r="44"
                      fill="none"
                      stroke="#52b788"
                      strokeWidth="15"
                      strokeDasharray="60.8 276.46"
                      strokeDashoffset="-165.9"
                    />
                    {/* Entertainment 18% */}
                    <circle
                      cx="60"
                      cy="60"
                      r="44"
                      fill="none"
                      stroke="#9d8df1"
                      strokeWidth="15"
                      strokeDasharray="49.8 276.46"
                      strokeDashoffset="-226.7"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[10.5px] font-medium text-[#75847c]">
                      Total
                    </span>
                    <span className="text-[14px] font-extrabold text-[#11241a]">
                      Rp 8.3M
                    </span>
                  </div>
                </div>

                <ul className="w-full space-y-2.5">
                  {expenseCategories.map((cat) => (
                    <li
                      key={cat.name}
                      className="flex items-center justify-between text-[12.5px]"
                    >
                      <span className="flex items-center gap-2 text-[#42534a]">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        {cat.name}
                      </span>
                      <span className="font-bold text-[#10251b]">{cat.pct}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Bento Card 4: Financial Health Scoring (Clean White + Sage Glow) */}
            <div className="relative overflow-hidden rounded-[30px] border border-slate-100 bg-white p-8 shadow-[0_14px_40px_rgba(20,51,38,0.05)] lg:col-span-7">
              <div
                className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#d8f3dc]/45 blur-3xl"
                aria-hidden="true"
              />
              <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                <div className="max-w-md">
                  <span className="inline-flex rounded-full bg-[#e8f5e9] px-3.5 py-1 text-[11.5px] font-bold text-[#1b4332]">
                    Health Analytics
                  </span>
                  <h3 className="mt-3.5 text-[22px] font-extrabold tracking-tight text-[#10251b]">
                    Financial Health Scoring
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-[#5f6e66]">
                    Evaluasi kesehatan finansial berkala lengkap dengan
                    rekomendasi penghematan dan alokasi tabungan yang
                    dipersonalisasi.
                  </p>
                </div>

                {/* Circular Score Badge */}
                <div className="flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-full border-[6px] border-[#d8f3dc] bg-[#f4fbf6] shadow-inner">
                  <span className="text-[30px] font-extrabold leading-none text-[#1b4332]">
                    82
                  </span>
                  <span className="mt-1 text-[10.5px] font-bold text-[#2d6a4f]">
                    Excellent
                  </span>
                </div>
              </div>

              {/* Health Breakdown Bars */}
              <div className="relative z-10 mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  { label: "Savings Ratio", value: "33.6%", pct: 84 },
                  { label: "Budget Discipline", value: "91%", pct: 91 },
                  { label: "Investment Pace", value: "+15%", pct: 76 },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-2xl border border-slate-100 bg-[#f9fbfa] p-4"
                  >
                    <p className="text-[11.5px] font-medium text-[#6f7e76]">
                      {metric.label}
                    </p>
                    <p className="mt-1 text-[18px] font-extrabold text-[#11251b]">
                      {metric.value}
                    </p>
                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#e6ede8]">
                      <div
                        className="h-full rounded-full bg-[#2d6a4f]"
                        style={{ width: `${metric.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5A: PRE-FOOTER CTA BANNER */}
      <section className="px-4 pb-20 pt-8 sm:px-6 lg:px-8 lg:pb-24">
        <div className="mx-auto max-w-6xl">
          <div className="relative overflow-hidden rounded-[32px] border border-white/95 bg-gradient-to-br from-[#eaf7ed] via-[#fcfdfc] to-[#ffedf2] px-7 py-14 text-center shadow-[0_22px_60px_rgba(20,51,38,0.06)] sm:px-14 sm:py-16">
            <div
              className="pointer-events-none absolute -left-20 -top-20 h-60 w-60 rounded-full bg-[#d8f3dc]/55 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-20 -right-20 h-60 w-60 rounded-full bg-[#ffe5ec]/70 blur-3xl"
              aria-hidden="true"
            />

            <div className="relative z-10 mx-auto max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#749c75]/45 bg-white/80 px-4 py-1.5 text-[12.5px] font-semibold text-[#1b4332]">
                ✦ Start Smarter Today
              </span>
              <h2 className="mt-5 text-[30px] font-extrabold leading-tight tracking-[-0.03em] text-[#0f261b] sm:text-[42px]">
                Ready to turn your dreams into balance?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-[#5c6b63]">
                Susun target tabungan pertamamu, pantau transaksi harian dengan
                tenang, dan biarkan AI Celengance membantu setiap langkahmu.
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link
                  href="/sign-in"
                  className="inline-flex items-center gap-2 rounded-full bg-[#1b4332] px-8 py-4 text-[14.5px] font-semibold text-white shadow-[0_14px_30px_rgba(27,67,50,0.24)] transition-all hover:bg-[#143326] active:scale-[0.98]"
                >
                  Create Free Account
                  <span aria-hidden="true">→</span>
                </Link>
                <Link
                  href="/sign-in"
                  className="inline-flex items-center justify-center rounded-full border border-slate-200/90 bg-white/90 px-7 py-4 text-[14.5px] font-semibold text-[#1b4332] transition-all hover:bg-white"
                >
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
