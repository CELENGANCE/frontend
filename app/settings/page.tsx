"use client";

import React, { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { Sidebar } from "@/components/layout/Sidebar";

const emptySubscribe = () => () => {};

type SettingsTab = "profile" | "financial" | "ai" | "security";
type RiskProfile = "Conservative" | "Moderate" | "Aggressive";

export default function SettingsPage() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Form State - Profile
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [firstName, setFirstName] = useState("Amril");
  const [lastName, setLastName] = useState("Kurniawan");
  const [email, setEmail] = useState("amril@example.com");
  const [phone, setPhone] = useState("+62 812-3456-7890");
  const [currency, setCurrency] = useState("IDR - Indonesian Rupiah (Rp)");
  const [timezone, setTimezone] = useState("Asia/Jakarta (GMT+7)");
  const [bio, setBio] = useState(
    "Membangun tabungan cerdas dan masa depan finansial terencana bersama Celengance."
  );

  // Form State - Financial
  const [savingsTarget, setSavingsTarget] = useState("4.200.000");
  const [incomeBaseline, setIncomeBaseline] = useState("12.500.000");
  const [riskProfile, setRiskProfile] = useState<RiskProfile>("Moderate");
  const [financialYearStart, setFinancialYearStart] = useState("January");
  const [autoReservePayday, setAutoReservePayday] = useState(true);

  // Form State - AI Copilot
  const [proactiveInsights, setProactiveInsights] = useState(true);
  const [weeklyTipsReminder, setWeeklyTipsReminder] = useState(true);
  const [autoCategorize, setAutoCategorize] = useState(true);
  const [aiPersonality, setAiPersonality] = useState("Balanced & Encouraging");

  // Form State - Security
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);

  // Handlers
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
        triggerToast("Foto profil berhasil diperbarui!");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    setAvatarPreview(null);
    triggerToast("Foto profil telah dihapus.");
  };

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 3500);
  };

  const handleReset = () => {
    setFirstName("Amril");
    setLastName("Kurniawan");
    setEmail("amril@example.com");
    setPhone("+62 812-3456-7890");
    setCurrency("IDR - Indonesian Rupiah (Rp)");
    setSavingsTarget("4.200.000");
    setRiskProfile("Moderate");
    setProactiveInsights(true);
    setWeeklyTipsReminder(true);
    setAutoCategorize(true);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    triggerToast("Formulir berhasil dikembalikan ke pengaturan awal.");
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      triggerToast("Pengaturan profil dan preferensi berhasil disimpan!");
    }, 450);
  };

  return (
    <div className="min-h-screen bg-[#f8faf9] flex">
      {/* Sidebar Navigation */}
      <Sidebar autoHide={false} className="hidden lg:flex shrink-0" />

      {/* Main Content Canvas with Ambient Gradients */}
      <div className="flex-1 min-w-0 flex flex-col relative overflow-x-hidden">
        {/* Ambient Top-Left Sage & Bottom-Right Blush Pink Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -left-32 w-[520px] h-[520px] rounded-full bg-[#d8f3dc]/65 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -right-24 w-[480px] h-[480px] rounded-full bg-[#ffe5ec]/70 blur-[120px]"
        />

        {/* Floating Top Navbar (Mobile / Tablet Quick Nav) */}
        <header className="w-full max-w-6xl mx-auto pt-6 px-4 sm:px-8 relative z-20">
          <nav className="w-full bg-white/90 backdrop-blur-md rounded-full px-6 py-3.5 shadow-sm border border-slate-100 flex items-center justify-between">
            <Link href="/dashboard" className="flex items-center gap-2.5">
              <Image
                src="/images/Vector@2x.webp"
                alt="Celengance Logo"
                width={32}
                height={32}
                className="h-8 w-8 object-contain"
              />
              <span className="text-lg font-bold tracking-tight text-[#0d2b1d]">Celengance</span>
            </Link>

            <div className="hidden md:flex items-center gap-7 text-xs font-semibold text-slate-600">
              <Link href="/dashboard" className="hover:text-[#1b4332] transition-colors">Dashboard</Link>
              <Link href="/goals" className="hover:text-[#1b4332] transition-colors">Goals Target</Link>
              <Link href="/transactions" className="hover:text-[#1b4332] transition-colors">Transactions</Link>
              <Link href="/settings" className="text-[#1b4332] font-bold">Settings</Link>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#1b4332] text-white flex items-center justify-center text-xs font-bold ring-2 ring-[#d8f3dc]">
                A
              </div>
              <span className="text-xs font-bold text-slate-800 hidden sm:inline">Amril</span>
            </div>
          </nav>
        </header>

        {/* Main Settings Card */}
        <main className="w-full max-w-6xl mx-auto p-4 sm:p-8 lg:p-10 relative z-10 flex-1">
          {/* Header & Subtitle */}
          <div className="mb-8">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 mb-1.5">
              <Link href="/dashboard" className="hover:text-slate-600 transition-colors">Dashboard</Link>
              <span>/</span>
              <span className="text-[#2d6a4f]">Settings & Preferences</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0d2b1d]">
              Settings & Preferences
            </h1>
            <p className="mt-1.5 text-sm font-medium text-slate-500 max-w-2xl leading-relaxed">
              Manage your personal profile, financial account preferences, and AI assistance settings.
            </p>
          </div>

          {/* Toast Notification Banner */}
          {showToast && (
            <div className="fixed top-6 right-6 z-50 animate-bounce transition-all">
              <div className="bg-[#1b4332] text-white px-5 py-3 rounded-2xl shadow-lg border border-[#2d6a4f] flex items-center gap-3 text-xs font-bold">
                <span className="w-5 h-5 rounded-full bg-[#d8f3dc] text-[#1b4332] flex items-center justify-center text-xs">
                  ✓
                </span>
                <span>{toastMessage}</span>
              </div>
            </div>
          )}

          {/* White Card Container */}
          <div className="bg-white rounded-[32px] p-6 sm:p-10 lg:p-12 shadow-sm border border-slate-100">
            {!isClient ? (
              <div className="space-y-6 animate-pulse py-4">
                <div className="flex gap-2 border-b border-slate-100 pb-6">
                  <div className="h-9 w-36 rounded-full bg-slate-100" />
                  <div className="h-9 w-40 rounded-full bg-slate-100" />
                  <div className="h-9 w-36 rounded-full bg-slate-100" />
                  <div className="h-9 w-36 rounded-full bg-slate-100" />
                </div>
                <div className="h-24 w-full rounded-2xl bg-slate-50" />
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="h-12 rounded-xl bg-slate-50" />
                  <div className="h-12 rounded-xl bg-slate-50" />
                  <div className="h-12 rounded-xl bg-slate-50" />
                  <div className="h-12 rounded-xl bg-slate-50" />
                </div>
              </div>
            ) : (
            <>
            {/* Horizontal Sub-Menu Pill Tabs */}
            <div className="flex items-center gap-2 pb-8 border-b border-slate-100 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => setActiveTab("profile")}
                className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all shrink-0 ${
                  activeTab === "profile"
                    ? "bg-[#1b4332] text-white shadow-xs"
                    : "bg-slate-100/80 text-slate-600 hover:bg-slate-200/70"
                }`}
              >
                Profile Information
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("financial")}
                className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all shrink-0 ${
                  activeTab === "financial"
                    ? "bg-[#1b4332] text-white shadow-xs"
                    : "bg-slate-100/80 text-slate-600 hover:bg-slate-200/70"
                }`}
              >
                Financial Preferences
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("ai")}
                className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all shrink-0 ${
                  activeTab === "ai"
                    ? "bg-[#fb6f92] text-white shadow-xs"
                    : "bg-rose-50 text-rose-700 hover:bg-rose-100/80"
                }`}
              >
                ✦ Notifications & AI
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("security")}
                className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all shrink-0 ${
                  activeTab === "security"
                    ? "bg-[#1b4332] text-white shadow-xs"
                    : "bg-slate-100/80 text-slate-600 hover:bg-slate-200/70"
                }`}
              >
                Security & Account
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-8 space-y-10">
              {/* ================= SECTION 1: PROFILE INFORMATION ================= */}
              {(activeTab === "profile" || activeTab === undefined) && (
                <div className="space-y-8 animate-fade-in">
                  <div>
                    <h2 className="text-lg font-bold text-[#0d2b1d]">Profile Information</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Informasi publik dan detail kontak akun Celengance Anda.
                    </p>
                  </div>

                  {/* Avatar Section */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 p-6 rounded-2xl bg-[#f8faf8] border border-slate-100">
                    <div className="relative group shrink-0">
                      {avatarPreview ? (
                        <img
                          src={avatarPreview}
                          alt="Avatar Amril"
                          className="w-24 h-24 rounded-full object-cover ring-4 ring-[#d8f3dc] shadow-sm"
                        />
                      ) : (
                        <div className="w-24 h-24 rounded-full bg-[#1b4332] text-white text-3xl font-extrabold flex items-center justify-center ring-4 ring-[#d8f3dc] shadow-sm">
                          A
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <label className="cursor-pointer inline-flex items-center justify-center px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors shadow-2xs">
                          <span>Change Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoUpload}
                            className="hidden"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={handleRemovePhoto}
                          className="px-3 py-2 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-colors"
                        >
                          Remove
                        </button>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Format yang didukung: JPG, PNG, atau WEBP. Ukuran maksimal 2MB.
                      </p>
                    </div>
                  </div>

                  {/* Form Biodata Grid 2 Kolom */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-2">
                        First Name
                      </label>
                      <input
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="First Name"
                        className="w-full h-12 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1b4332] focus:ring-2 focus:ring-[#d8f3dc] transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-2">
                        Last Name
                      </label>
                      <input
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Last Name"
                        className="w-full h-12 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1b4332] focus:ring-2 focus:ring-[#d8f3dc] transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-2">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="email@example.com"
                        className="w-full h-12 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1b4332] focus:ring-2 focus:ring-[#d8f3dc] transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-2">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+62 812-xxxx-xxxx"
                        className="w-full h-12 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1b4332] focus:ring-2 focus:ring-[#d8f3dc] transition-all"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-2">
                        Currency Display
                      </label>
                      <select
                        value={currency}
                        onChange={(e) => setCurrency(e.target.value)}
                        className="w-full h-12 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 focus:outline-none focus:border-[#1b4332] focus:ring-2 focus:ring-[#d8f3dc] transition-all cursor-pointer"
                      >
                        <option value="IDR - Indonesian Rupiah (Rp)">IDR - Indonesian Rupiah (Rp)</option>
                        <option value="USD - US Dollar ($)">USD - US Dollar ($)</option>
                        <option value="SGD - Singapore Dollar (S$)">SGD - Singapore Dollar (S$)</option>
                        <option value="EUR - Euro (€)">EUR - Euro (€)</option>
                        <option value="JPY - Japanese Yen (¥)">JPY - Japanese Yen (¥)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-2">
                        Timezone
                      </label>
                      <select
                        value={timezone}
                        onChange={(e) => setTimezone(e.target.value)}
                        className="w-full h-12 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 focus:outline-none focus:border-[#1b4332] focus:ring-2 focus:ring-[#d8f3dc] transition-all cursor-pointer"
                      >
                        <option value="Asia/Jakarta (GMT+7)">Asia/Jakarta (WIB • GMT+7)</option>
                        <option value="Asia/Makassar (GMT+8)">Asia/Makassar (WITA • GMT+8)</option>
                        <option value="Asia/Jayapura (GMT+9)">Asia/Jayapura (WIT • GMT+9)</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 mb-2">
                        Financial Motto / Bio
                      </label>
                      <textarea
                        rows={3}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="Tuliskan komitmen atau tujuan finansial Anda..."
                        className="w-full rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1b4332] focus:ring-2 focus:ring-[#d8f3dc] transition-all"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ================= SECTION 2: FINANCIAL PREFERENCES ================= */}
              {activeTab === "financial" && (
                <div className="space-y-8 animate-fade-in">
                  <div>
                    <h2 className="text-lg font-bold text-[#0d2b1d]">Financial & Target Preferences</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Konfigurasi target tabungan dasar, profil risiko investasi, dan kalender fiskal pribadi.
                    </p>
                  </div>

                  {/* Monthly Savings Target & Baseline */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-2">
                        Default Monthly Savings Target
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                          Rp
                        </span>
                        <input
                          type="text"
                          value={savingsTarget}
                          onChange={(e) => setSavingsTarget(e.target.value)}
                          placeholder="4.200.000"
                          className="w-full h-12 rounded-xl border border-slate-200 bg-white pl-12 pr-4 text-sm font-bold text-[#0d2b1d] focus:outline-none focus:border-[#1b4332] focus:ring-2 focus:ring-[#d8f3dc] transition-all"
                        />
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1.5">
                        Target ini digunakan oleh AI untuk menghitung laju tabungan bulananmu.
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-2">
                        Monthly Income Baseline
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                          Rp
                        </span>
                        <input
                          type="text"
                          value={incomeBaseline}
                          onChange={(e) => setIncomeBaseline(e.target.value)}
                          placeholder="12.500.000"
                          className="w-full h-12 rounded-xl border border-slate-200 bg-white pl-12 pr-4 text-sm font-bold text-[#0d2b1d] focus:outline-none focus:border-[#1b4332] focus:ring-2 focus:ring-[#d8f3dc] transition-all"
                        />
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1.5">
                        Perkiraan pendapatan tetap bulanan untuk kalkulasi rasio tabungan.
                      </p>
                    </div>
                  </div>

                  {/* Risk Profile Selector */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-3">
                      Risk Profile Selector (Profil Risiko)
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {(
                        [
                          {
                            id: "Conservative",
                            title: "Conservative",
                            desc: "Rendah risiko, fokus pada stabilitas modal (Deposito, Pasar Uang)",
                            badge: "Keamanan Tinggi",
                          },
                          {
                            id: "Moderate",
                            title: "Moderate",
                            desc: "Seimbang antara pertumbuhan dan keamanan modal (Obligasi, Campuran)",
                            badge: "Paling Populer",
                          },
                          {
                            id: "Aggressive",
                            title: "Aggressive",
                            desc: "Pertumbuhan maksimal jangka panjang dengan fluktuasi (Saham, Reksa Dana)",
                            badge: "Pertumbuhan Tinggi",
                          },
                        ] as const
                      ).map((item) => {
                        const isSelected = riskProfile === item.id;
                        return (
                          <div
                            key={item.id}
                            onClick={() => setRiskProfile(item.id)}
                            className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                              isSelected
                                ? "border-[#2d6a4f] bg-[#eaf4ec] ring-2 ring-[#2d6a4f]/20 shadow-xs"
                                : "border-slate-200/90 bg-white hover:bg-slate-50"
                            }`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span
                                className={`text-sm font-bold ${
                                  isSelected ? "text-[#0d2b1d]" : "text-slate-800"
                                }`}
                              >
                                {item.title}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  isSelected
                                    ? "bg-[#1b4332] text-white"
                                    : "bg-slate-100 text-slate-600"
                                }`}
                              >
                                {item.badge}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 leading-relaxed">
                              {item.desc}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Financial Year Start & Auto Reserve */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-2">
                        Financial Year Start
                      </label>
                      <select
                        value={financialYearStart}
                        onChange={(e) => setFinancialYearStart(e.target.value)}
                        className="w-full h-12 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 focus:outline-none focus:border-[#1b4332] focus:ring-2 focus:ring-[#d8f3dc] transition-all cursor-pointer"
                      >
                        <option value="January">January (Kalender Standar)</option>
                        <option value="April">April (Q2)</option>
                        <option value="July">July (Q3)</option>
                        <option value="October">October (Q4)</option>
                      </select>
                      <p className="text-[11px] text-slate-400 mt-1.5">
                        Bulan awal penghitungan evaluasi target tabungan tahunan.
                      </p>
                    </div>

                    <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-[#f8faf8] mt-6 sm:mt-0">
                      <div>
                        <p className="text-xs font-bold text-slate-800">Auto-Reserve Payday</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Otomatis ingatkan alokasi tabungan saat hari gajian tiba.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAutoReservePayday((prev) => !prev)}
                        className={`w-12 h-6 rounded-full transition-colors relative shrink-0 ${
                          autoReservePayday ? "bg-[#1b4332]" : "bg-slate-300"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                            autoReservePayday ? "translate-x-6" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ================= SECTION 3: AI ASSISTANT PREFERENCES ================= */}
              {activeTab === "ai" && (
                <div className="space-y-6 animate-fade-in">
                  <div>
                    <h2 className="text-lg font-bold text-[#0d2b1d]">AI Assistant & Insight Preferences</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Kustomisasi kecerdasan buatan Celengance untuk memantau pengeluaran dan memandu target tabungan.
                    </p>
                  </div>

                  {/* Soft Pink Special AI Box */}
                  <div className="bg-rose-50/70 border border-rose-100 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-[#fb6f92] shadow-2xs font-bold text-xs">
                        ✦
                      </span>
                      <div>
                        <h3 className="text-sm font-extrabold text-[#7a1c3a]">
                          Celengance AI Copilot
                        </h3>
                        <p className="text-xs text-slate-500">
                          Asisten cerdas berbasis insight pengeluaran dan strategi tabungan harian.
                        </p>
                      </div>
                    </div>

                    <div className="divide-y divide-rose-100/80">
                      {/* Toggle 1: Proactive Spending Insights */}
                      <div className="py-4 flex items-center justify-between gap-4">
                        <div>
                          <p className="text-xs font-bold text-slate-900">
                            Proactive Spending Insights
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Memberikan rekomendasi otomatis saat pengeluaran kategori (mis. Food atau Entertainment) melonjak tajam.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setProactiveInsights((prev) => !prev)}
                          className={`w-12 h-6 rounded-full transition-colors relative shrink-0 ${
                            proactiveInsights ? "bg-[#fb6f92]" : "bg-slate-300"
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                              proactiveInsights ? "translate-x-6" : "translate-x-0"
                            }`}
                          />
                        </button>
                      </div>

                      {/* Toggle 2: Weekly Saving Tips Reminder */}
                      <div className="py-4 flex items-center justify-between gap-4">
                        <div>
                          <p className="text-xs font-bold text-slate-900">
                            Weekly Saving Tips Reminder
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            Kirimkan notifikasi misi menabung mingguan untuk memastikan momentum target impian tetap terjaga.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setWeeklyTipsReminder((prev) => !prev)}
                          className={`w-12 h-6 rounded-full transition-colors relative shrink-0 ${
                            weeklyTipsReminder ? "bg-[#fb6f92]" : "bg-slate-300"
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                              weeklyTipsReminder ? "translate-x-6" : "translate-x-0"
                            }`}
                          />
                        </button>
                      </div>

                      {/* Toggle 3: Auto-categorize Transactions */}
                      <div className="py-4 flex items-center justify-between gap-4">
                        <div>
                          <p className="text-xs font-bold text-slate-900">
                            Auto-categorize Transactions
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            AI secara otomatis menebak dan mengelompokkan kategori merchant (Starbucks, Gojek, Tokopedia) tanpa input manual.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setAutoCategorize((prev) => !prev)}
                          className={`w-12 h-6 rounded-full transition-colors relative shrink-0 ${
                            autoCategorize ? "bg-[#fb6f92]" : "bg-slate-300"
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                              autoCategorize ? "translate-x-6" : "translate-x-0"
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* AI Personality Selector */}
                    <div className="pt-2">
                      <label className="block text-xs font-bold text-slate-700 mb-2">
                        AI Guidance Tone & Personality
                      </label>
                      <select
                        value={aiPersonality}
                        onChange={(e) => setAiPersonality(e.target.value)}
                        className="w-full h-11 rounded-xl border border-rose-200 bg-white px-4 text-xs font-medium text-slate-800 focus:outline-none focus:border-[#fb6f92] focus:ring-2 focus:ring-[#ffe5ec] transition-all cursor-pointer"
                      >
                        <option value="Balanced & Encouraging">Balanced & Encouraging (Seimbang & Memotivasi)</option>
                        <option value="Direct & Frugal">Direct & Frugal (Tegas & Disiplin Berhemat)</option>
                        <option value="Gentle & Inspiring">Gentle & Inspiring (Lembut & Inspiratif)</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* ================= SECTION 4: SECURITY & ACCOUNT ================= */}
              {activeTab === "security" && (
                <div className="space-y-8 animate-fade-in">
                  <div>
                    <h2 className="text-lg font-bold text-[#0d2b1d]">Security & Account Access</h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Kelola kata sandi, autentikasi ganda, dan keamanan akun Anda.
                    </p>
                  </div>

                  {/* Password Change Fields */}
                  <div className="space-y-4 p-6 rounded-2xl bg-[#f8faf8] border border-slate-100">
                    <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                      Ubah Password
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Current Password
                        </label>
                        <input
                          type={showPassword ? "text" : "password"}
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-xs text-slate-900 focus:outline-none focus:border-[#1b4332] focus:ring-2 focus:ring-[#d8f3dc]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          New Password
                        </label>
                        <input
                          type={showPassword ? "text" : "password"}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Minimal 8 karakter"
                          className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-xs text-slate-900 focus:outline-none focus:border-[#1b4332] focus:ring-2 focus:ring-[#d8f3dc]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Confirm New Password
                        </label>
                        <input
                          type={showPassword ? "text" : "password"}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Ulangi password baru"
                          className="w-full h-11 rounded-xl border border-slate-200 bg-white px-3.5 text-xs text-slate-900 focus:outline-none focus:border-[#1b4332] focus:ring-2 focus:ring-[#d8f3dc]"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
                      >
                        {showPassword ? "Hide Passwords" : "Show Passwords"}
                      </button>
                      <button
                        type="button"
                        onClick={() => triggerToast("Password baru berhasil diatur.")}
                        className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
                      >
                        Update Password
                      </button>
                    </div>
                  </div>

                  {/* Two-Factor Authentication */}
                  <div className="p-6 rounded-2xl border border-slate-200/80 bg-white flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-slate-900">Two-Factor Authentication (2FA)</p>
                        <span className="px-2 py-0.5 rounded-full bg-[#d8f3dc] text-[#1b4332] text-[10px] font-bold">
                          Recommended
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Amankan akun dengan kode verifikasi sekali pakai saat login dari perangkat baru.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setTwoFactorEnabled((prev) => !prev)}
                      className={`w-12 h-6 rounded-full transition-colors relative shrink-0 ${
                        twoFactorEnabled ? "bg-[#1b4332]" : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                          twoFactorEnabled ? "translate-x-6" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Connected Accounts */}
                  <div className="p-6 rounded-2xl border border-slate-200/80 bg-white space-y-4">
                    <p className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                      Akun Terhubung
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center font-bold text-xs text-rose-500 bg-rose-50">
                          G
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900">Google Account</p>
                          <p className="text-[11px] text-slate-400">amril@gmail.com</p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                        Connected
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* ================= ACTION BUTTONS FOOTER ================= */}
              <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={handleReset}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold transition-colors"
                >
                  Cancel / Reset Form
                </button>

                <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="w-full sm:w-auto bg-[#1b4332] hover:bg-[#143326] active:scale-[0.99] text-white px-8 py-3 rounded-xl font-semibold text-xs transition-all shadow-sm flex items-center justify-center gap-2 disabled:opacity-70"
                  >
                    {isSaving ? (
                      <>
                        <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <span>Save Changes</span>
                        <span aria-hidden="true">→</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
            </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
