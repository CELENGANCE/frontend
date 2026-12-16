"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import OnboardingNavbar from "@/components/onboarding/OnboardingNavbar";
import {
  aiApi,
  FinancialAdviceData,
  FinancialHealth,
  FinancialPersonality,
  getApiErrorMessage,
} from "@/services/api";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  promptForRetry?: string;
  liked?: boolean;
}

type AiInsightText = {
  summary?: string;
  habit_analysis?: string;
  goal_analysis?: string;
  recommendations?: string[];
};

function parseAiInsights(
  value: FinancialAdviceData["ai_insights"],
): AiInsightText {
  if (!value) return {};
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value) as AiInsightText;
  } catch {
    return { summary: value };
  }
}

function formatRupiah(value: number): string {
  return `Rp ${Math.round(value).toLocaleString("id-ID")}`;
}

export default function AiInsightPage() {
  const [activeSection, setActiveSection] = useState<"chat" | "insight">("chat");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [chatError, setChatError] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [attachedFileName, setAttachedFileName] = useState<string | null>(null);
  const [attachedReceiptContext, setAttachedReceiptContext] = useState<string | null>(null);
  const [financialAdvice, setFinancialAdvice] = useState<FinancialAdviceData | null>(null);
  const [financialHealth, setFinancialHealth] = useState<FinancialHealth | null>(null);
  const [personality, setPersonality] = useState<FinancialPersonality | null>(null);
  const [insightsLoading, setInsightsLoading] = useState(false);
  const [insightsLoaded, setInsightsLoaded] = useState(false);
  const [insightsError, setInsightsError] = useState("");

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking]);

  async function requestAiReply(promptText: string): Promise<string> {
    const token = localStorage.getItem("celengance_token");
    if (!token) {
      throw new Error("Silakan masuk ke akun user untuk memakai chatbot.");
    }

    const response = await aiApi.chat(promptText);
    const reply = response.data.reply.trim();
    if (!reply) throw new Error("Chatbot tidak mengembalikan jawaban.");
    return reply;
  }

  async function loadInsights(force = false) {
    if (insightsLoading || (insightsLoaded && !force)) return;
    setInsightsLoading(true);
    setInsightsError("");
    const [adviceResult, healthResult, personalityResult] = await Promise.allSettled([
      aiApi.advice(),
      aiApi.financialHealth(),
      aiApi.personality(),
    ]);
    const errors: string[] = [];

    if (adviceResult.status === "fulfilled") {
      setFinancialAdvice(adviceResult.value.data.data);
      if (adviceResult.value.data.data.ai_error) {
        errors.push(adviceResult.value.data.data.ai_error);
      }
    } else {
      errors.push(getApiErrorMessage(adviceResult.reason, "Analisis finansial gagal dimuat."));
    }

    if (healthResult.status === "fulfilled") {
      setFinancialHealth(healthResult.value.data.data);
    } else {
      errors.push(getApiErrorMessage(healthResult.reason, "Financial health gagal dimuat."));
    }

    if (personalityResult.status === "fulfilled") {
      setPersonality(personalityResult.value.data.data);
    } else {
      errors.push(getApiErrorMessage(personalityResult.reason, "Analisis personality gagal dimuat."));
    }

    setInsightsError(errors.join(" "));
    setInsightsLoaded(true);
    setInsightsLoading(false);
  }

  function selectSection(section: "chat" | "insight") {
    setActiveSection(section);
    if (section === "insight") void loadInsights();
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isThinking) return;

    const prompt = attachedReceiptContext
      ? `${trimmed}\n\nUploaded receipt details:\n${attachedReceiptContext}`
      : trimmed;
    const fullUserMessage = attachedFileName
      ? `${trimmed} (📎 ${attachedFileName})`
      : trimmed;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: fullUserMessage,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setAttachedFileName(null);
    setAttachedReceiptContext(null);
    setIsThinking(true);
    setChatError("");

    try {
      const replyText = await requestAiReply(prompt);
      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        content: replyText,
        promptForRetry: prompt,
        liked: false,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (requestError: unknown) {
      setChatError(
        getApiErrorMessage(
          requestError,
          "Chatbot gagal terhubung. Silakan coba lagi.",
        ),
      );
    } finally {
      setIsThinking(false);
    }
  }

  async function handleCopy(messageId: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(messageId);
      setTimeout(() => {
        setCopiedId((current) => (current === messageId ? null : current));
      }, 1800);
    } catch {
      // Clipboard API unavailable
    }
  }

  function handleToggleLike(messageId: string) {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId ? { ...msg, liked: !msg.liked } : msg
      )
    );
  }

  async function handleRetry(message: ChatMessage) {
    if (!message.promptForRetry || isThinking) return;
    setIsThinking(true);
    setChatError("");

    try {
      const nextReply = await requestAiReply(message.promptForRetry);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === message.id
            ? { ...msg, content: nextReply, liked: false }
            : msg
        )
      );
    } catch (requestError: unknown) {
      setChatError(
        getApiErrorMessage(
          requestError,
          "Chatbot gagal terhubung. Silakan coba lagi.",
        ),
      );
    } finally {
      setIsThinking(false);
    }
  }

  async function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    setChatError("");
    if (!file.type.startsWith("image/")) {
      setChatError("Hanya gambar struk yang didukung.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setChatError("Ukuran gambar maksimal 8 MB.");
      return;
    }

    setIsThinking(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") resolve(reader.result);
          else reject(new Error("File struk tidak dapat dibaca."));
        };
        reader.onerror = () => reject(new Error("File struk tidak dapat dibaca."));
        reader.readAsDataURL(file);
      });
      const base64 = dataUrl.split(",")[1];
      if (!base64) throw new Error("Format gambar struk tidak valid.");

      const response = await aiApi.extractReceiptImage(
        base64,
        file.type || "image/jpeg",
      );
      const receipt = response.data.data;
      setAttachedFileName(file.name);
      setAttachedReceiptContext(
        `Merchant: ${receipt.name || "unknown"}; amount: Rp${Number(receipt.amount || 0).toLocaleString("id-ID")}; category: ${receipt.category}; type: ${receipt.suggested_type}; date: ${receipt.date || "unknown"}; extraction confidence: ${Math.round(Number(receipt.confidence || 0) * 100)}%.`,
      );
    } catch (requestError: unknown) {
      setChatError(
        getApiErrorMessage(requestError, "Struk gagal diproses oleh backend."),
      );
    } finally {
      setIsThinking(false);
    }
  }

  const hasMessages = messages.length > 0;
  const insightText = parseAiInsights(financialAdvice?.ai_insights);
  const financialSummary = financialAdvice?.financial_summary;
  const monthlyIncome = Number(financialSummary?.income || 0);
  const monthlyExpense = Number(financialSummary?.expense || 0);
  const spendingRatio = monthlyIncome > 0 ? monthlyExpense / monthlyIncome : null;
  const spendingStatus =
    spendingRatio === null
      ? "Data belum cukup"
      : spendingRatio > 1
        ? "Pengeluaran melebihi pemasukan"
        : spendingRatio >= 0.8
          ? "Pengeluaran perlu dikendalikan"
          : spendingRatio < 0.5
            ? "Pengeluaran terkendali"
            : "Pengeluaran masih dalam batas";

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{
        backgroundColor: "#fcfdfc",
        backgroundImage:
          "radial-gradient(66% 46% at 50% 56%, rgba(255, 224, 232, 0.62) 0%, rgba(255, 236, 241, 0.28) 54%, rgba(252, 253, 252, 0) 82%)",
      }}
    >
      <header className="mx-auto flex w-full max-w-[1260px] flex-wrap items-center justify-between gap-4 px-5 pt-5 sm:px-8 lg:px-10">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2.5 text-[#0d2b1d] transition-opacity hover:opacity-90"
        >
          <Image
            src="/images/Vector@2x.webp"
            alt="Celengance Logo"
            width={32}
            height={32}
            priority
            className="h-8 w-8 object-contain"
          />
          <span className="text-[19px] font-extrabold tracking-tight">
            Celengance
          </span>
        </Link>

        <div className="order-3 w-full sm:order-2 sm:flex-1 lg:max-w-[249px]">
          <div className="flex w-fit items-center justify-center rounded-full border border-[#fb6f92] p-px">
            <div
              role="group"
              aria-label="Pilih bagian AI"
              className="flex gap-1 rounded-full bg-slate-100/80 p-1"
            >
              <button
                type="button"
                aria-pressed={activeSection === "chat"}
                onClick={() => selectSection("chat")}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors sm:px-5 sm:text-sm ${
                  activeSection === "chat"
                    ? "bg-[#fb6f92] text-white shadow-sm"
                    : "text-slate-600 hover:bg-white"
                }`}
              >
                Chatbot
              </button>
              <button
                type="button"
                aria-pressed={activeSection === "insight"}
                onClick={() => selectSection("insight")}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors sm:px-5 sm:text-sm ${
                  activeSection === "insight"
                    ? "bg-[#fb6f92] text-white shadow-sm"
                    : "text-slate-600 hover:bg-white"
                }`}
              >
                AI Insight
              </button>
            </div>
          </div>
        </div>

        <div className="order-2 flex items-center gap-3 sm:order-3">
          <OnboardingNavbar profileOnly />
        </div>
      </header>

      {/* Main Content Area: Empty State vs Active Conversation */}
      {activeSection === "insight" ? (
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6">
          <section className="rounded-[28px] bg-white p-6 shadow-[0_12px_34px_rgba(251,111,146,0.08)] sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-[#173c2b]">
                  Analisis Finansial AI
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                  Analisis pemasukan, pengeluaran, tujuan, dan kebiasaan keuangan Anda.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loadInsights(true)}
                disabled={insightsLoading}
                className="rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-[#bd4b68] transition hover:bg-rose-50 disabled:opacity-50"
              >
                {insightsLoading ? "Memuat..." : "Analisis ulang"}
              </button>
            </div>

            {insightsError && (
              <p role="alert" className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
                {insightsError}
              </p>
            )}

            {insightsLoading && !insightsLoaded ? (
              <p className="mt-8 text-sm text-slate-500">Memuat analisis finansial...</p>
            ) : (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <article className="rounded-2xl bg-[#f5f8f6] p-5 md:col-span-2">
                  <h2 className="font-bold text-[#1b4332]">Financial Analysis</h2>
                  {financialSummary ? (
                    <>
                      <div className="mt-4 grid gap-3 sm:grid-cols-3">
                        {[
                          ["Pemasukan bulan ini", monthlyIncome],
                          ["Pengeluaran bulan ini", monthlyExpense],
                          ["Sisa arus kas", Number(financialSummary.balance || 0)],
                        ].map(([label, amount]) => (
                          <div key={label} className="rounded-xl bg-white p-4">
                            <p className="text-xs font-medium text-slate-500">{label}</p>
                            <p className="mt-1 text-lg font-bold text-[#173c2b]">
                              {formatRupiah(Number(amount))}
                            </p>
                          </div>
                        ))}
                      </div>
                      <p className="mt-4 text-sm leading-relaxed text-slate-700">
                        {insightText.summary || financialAdvice?.financial_analysis?.financial_status || "Ringkasan AI belum tersedia."}
                      </p>
                    </>
                  ) : (
                    <p className="mt-2 text-sm text-slate-500">Data analisis finansial belum tersedia.</p>
                  )}
                </article>

                <article className="rounded-2xl bg-[#fafcfa] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
                  <h2 className="font-bold text-[#1b4332]">Goal Analysis</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {insightText.goal_analysis || "Analisis tujuan keuangan belum tersedia."}
                  </p>
                </article>

                <article className="rounded-2xl bg-[#fafcfa] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
                  <h2 className="font-bold text-[#1b4332]">Analisis Perilaku Belanja</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {insightText.habit_analysis || "Data kebiasaan belanja belum cukup untuk dianalisis."}
                  </p>
                </article>

                <article className="rounded-2xl bg-[#fafcfa] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
                  <h2 className="font-bold text-[#1b4332]">Financial Health</h2>
                  {financialHealth ? (
                    <>
                      <p className="mt-2 text-lg font-bold text-[#173c2b]">
                        {financialHealth.category} · {financialHealth.score}/100
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">
                        {financialHealth.financial_status}
                      </p>
                    </>
                  ) : (
                    <p className="mt-2 text-sm text-slate-500">Data financial health belum tersedia.</p>
                  )}
                </article>

                <article className="rounded-2xl bg-[#fafcfa] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
                  <h2 className="font-bold text-[#1b4332]">Financial Personality</h2>
                  {personality ? (
                    <>
                      <p className="mt-2 font-semibold text-[#173c2b]">
                        {personality.personality || "Belum teridentifikasi"}
                        {personality.score !== undefined ? ` · Skor ${personality.score}` : ""}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">
                        {personality.insight || "Insight personality belum tersedia."}
                      </p>
                    </>
                  ) : (
                    <p className="mt-2 text-sm text-slate-500">Data personality belum tersedia.</p>
                  )}
                </article>

                <article className="rounded-2xl bg-rose-50 p-5">
                  <h2 className="font-bold text-[#a43855]">Kontrol Pengeluaran</h2>
                  <p className="mt-2 font-semibold text-[#8c2d49]">{spendingStatus}</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">
                    {spendingRatio === null
                      ? "Catat pemasukan agar perbandingan pengeluaran bisa dihitung."
                      : `Pengeluaran saat ini ${Math.round(spendingRatio * 100)}% dari pemasukan bulan ini.`}
                  </p>
                </article>

                <article className="rounded-2xl bg-[#fafcfa] p-5 shadow-[0_4px_20px_rgba(0,0,0,0.03)] md:col-span-2">
                  <h2 className="font-bold text-[#1b4332]">Rekomendasi</h2>
                  {insightText.recommendations?.length ? (
                    <ul className="mt-3 space-y-2">
                      {insightText.recommendations.map((recommendation, index) => (
                        <li key={`${index}-${recommendation}`} className="flex gap-2 text-sm leading-relaxed text-slate-600">
                          <span className="font-bold text-[#fb6f92]">✓</span>
                          <span>{recommendation}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm text-slate-500">Rekomendasi belum tersedia.</p>
                  )}
                  {financialAdvice?.advice?.map((item) => (
                    <div key={item.title} className="mt-3 rounded-xl bg-[#fff7f8] p-3">
                      <p className="text-sm font-semibold text-[#a43855]">{item.title}</p>
                      <p className="mt-1 text-sm text-slate-600">{item.message}</p>
                    </div>
                  ))}
                </article>
              </div>
            )}
          </section>
        </main>
      ) : (
      <main className="flex flex-1 flex-col">
        {!hasMessages ? (
          /* STATE 1: INITIAL EMPTY STATE */
          <section className="flex flex-1 flex-col items-center justify-center px-4 py-12 text-center sm:px-6">
            <h1 className="bg-gradient-to-b from-[#b57c84] via-[#926e74] to-[#6e6568] bg-clip-text text-center text-4xl font-bold leading-[1.16] tracking-tight text-transparent md:text-5xl">
              Do More. Stress Less.
              <span className="block">Let AI Handle It.</span>
            </h1>
            <p className="mx-auto mt-4 max-w-lg text-center text-sm leading-relaxed text-slate-500 md:text-base">
              I can help you understand your transactions, find spending
              patterns, or give personalized suggestions.
            </p>
          </section>
        ) : (
          /* STATE 2: ACTIVE CONVERSATION VIEW */
          <section className="mx-auto w-full max-w-4xl flex-1 space-y-8 overflow-y-auto px-4 py-10 sm:px-6">
            {messages.map((msg) =>
              msg.role === "user" ? (
                /* User Message Bubble (Right-Aligned Soft Blush Pink) */
                <div key={msg.id} className="flex justify-end">
                  <div className="ml-auto max-w-md rounded-[28px] bg-[#fadadd]/80 px-8 py-5 text-lg font-medium leading-relaxed text-[#9e4752] shadow-[0_6px_22px_rgba(250,218,221,0.3)]">
                    {msg.content}
                  </div>
                </div>
              ) : (
                /* AI Response (Left-Aligned, No Background Box) */
                <div key={msg.id} className="flex flex-col items-start">
                  <p className="max-w-2xl text-lg font-medium leading-relaxed text-slate-800">
                    {msg.content}
                  </p>

                  {/* Action Toolbar: Copy, Thumbs Up, Retry */}
                  <div className="mt-3 flex items-center gap-4 text-xs text-slate-400">
                    {/* Copy Button */}
                    <button
                      type="button"
                      onClick={() => handleCopy(msg.id, msg.content)}
                      aria-label="Copy AI response"
                      className="inline-flex items-center gap-1.5 transition-colors hover:text-slate-700"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#1b4332"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-4 w-4"
                            aria-hidden="true"
                          >
                            <path d="M5 13l4 4L19 7" />
                          </svg>
                          <span className="font-semibold text-[#1b4332]">
                            Copied!
                          </span>
                        </>
                      ) : (
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-4 w-4"
                          aria-hidden="true"
                        >
                          <rect
                            x="9"
                            y="9"
                            width="11"
                            height="11"
                            rx="2"
                          />
                          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                        </svg>
                      )}
                    </button>

                    {/* Thumbs Up / Like Button */}
                    <button
                      type="button"
                      onClick={() => handleToggleLike(msg.id)}
                      aria-label="Like AI response"
                      aria-pressed={Boolean(msg.liked)}
                      className={`inline-flex items-center transition-colors ${
                        msg.liked
                          ? "text-[#fb6f92]"
                          : "hover:text-slate-700"
                      }`}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill={msg.liked ? "currentColor" : "none"}
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4"
                        aria-hidden="true"
                      >
                        <path d="M7 10v12" />
                        <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
                      </svg>
                    </button>

                    {/* Retry Button */}
                    <button
                      type="button"
                      onClick={() => handleRetry(msg)}
                      disabled={isThinking}
                      className="inline-flex items-center gap-1.5 font-medium transition-colors hover:text-slate-700 disabled:opacity-50"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      >
                        <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                        <polyline points="21 3 21 9 15 9" />
                      </svg>
                      <span>Retry</span>
                    </button>
                  </div>
                </div>
              )
            )}

            {/* Thinking Indicator */}
            {isThinking && (
              <div className="flex items-center gap-2 text-sm font-medium text-slate-400">
                <span className="h-2 w-2 animate-bounce rounded-full bg-rose-300 [animation-delay:-0.2s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-rose-400 [animation-delay:-0.1s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-rose-300" />
              </div>
            )}

            <div ref={messagesEndRef} />
          </section>
        )}

        {/* FLOATING PILL INPUT BAR (Bottom of Viewport) */}
        <div className="mx-auto w-full max-w-4xl px-4 pb-8 pt-2">
          {chatError && (
            <p className="mb-3 text-sm text-rose-600" role="alert">
              {chatError}
            </p>
          )}
          {attachedFileName && (
            <div className="mb-2.5 flex items-center justify-between rounded-full border border-rose-100 bg-white/90 px-4 py-1.5 text-xs text-slate-600 shadow-2xs">
              <span className="truncate font-medium">
                📎 Attached: {attachedFileName}
              </span>
              <button
                type="button"
                onClick={() => {
                  setAttachedFileName(null);
                  setAttachedReceiptContext(null);
                }}
                className="ml-3 font-bold text-rose-400 hover:text-rose-600"
              >
                ✕
              </button>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-4 rounded-full border border-rose-200/90 bg-white px-6 py-3.5 shadow-[0_10px_30px_rgba(251,111,146,0.12)] transition-all focus-within:ring-2 focus-within:ring-rose-300"
          >
            {/* Hidden File Picker + Rose Paperclip Trigger */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelected}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Attach receipt or document"
              className="flex shrink-0 items-center justify-center text-rose-500 transition-colors hover:text-rose-600"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
              </svg>
            </button>

            {/* Borderless Chat Input */}
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                hasMessages
                  ? "Type your message..."
                  : "Ask me anything about your transactions, spending patterns, or personalized suggestions."
              }
              aria-label="Ask Celengance AI"
              className="flex-1 bg-transparent text-base text-slate-800 placeholder-slate-400 focus:outline-none"
            />

            {/* Circular Pink Send Button */}
            <button
              type="submit"
              disabled={isThinking || !input.trim()}
              aria-label="Send message"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#ff758f] text-white shadow-sm transition-transform hover:scale-105 hover:bg-[#fb6f92] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </button>
          </form>
        </div>
      </main>
      )}
    </div>
  );
}
