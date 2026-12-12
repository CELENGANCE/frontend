"use client";

import React, { FormEvent, useEffect, useRef, useState } from "react";
import OnboardingNavbar from "@/components/onboarding/OnboardingNavbar";
import { aiApi } from "@/services/api";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  promptForRetry?: string;
  liked?: boolean;
  retryCount?: number;
}

function generateSmartFallbackReply(prompt: string, retryCount = 0): string {
  const lower = prompt.toLowerCase();

  if (lower.includes("erok")) {
    const variations = [
      "Easy. Tinggal ke showroom erok ajee.",
      "Kalau mau realistis tanpa bikin dompet nangis: kamu sudah punya Rp24.000.000 dari target Rp33.000.000 (74%). Kurang Rp9.000.000 lagi — sisihkan Rp75.000/hari atau tambah alokasi bonus biar Erok kebeli aman!",
      "Step 1: Cek saldo tabungan Erok (sudah 74%!). Step 2: Tahan jajan kopi 2 bulan + jual barang tak terpakai, langsung gas ke showroom!",
    ];
    return variations[retryCount % variations.length];
  }

  if (lower.includes("food") || lower.includes("makan") || lower.includes("kopi")) {
    const variations = [
      "Pengeluaran Food & Dining bulan ini naik 12% menjadi Rp2.324.000 (28% dari total pengeluaran). Mengurangi 2x nongkrong per minggu bisa menghemat hingga Rp500.000/bulan.",
      "Pola belanja makananmu paling tinggi di akhir pekan. Coba tetapkan batas Rp60.000/hari untuk makan di luar agar tabungan bulananmu naik 15%.",
    ];
    return variations[retryCount % variations.length];
  }

  if (lower.includes("nabung") || lower.includes("saving") || lower.includes("tip") || lower.includes("hemat")) {
    const variations = [
      "Dengan pemasukan Rp12.500.000 dan tabungan Rp4.200.000/bulan (33,6%), kondisimu sudah sangat sehat! Aktifkan auto-transfer 15% di hari gajian untuk mempercepat target utamamu.",
      "Coba aturan 50/30/20 versi Celengance: pangkas langganan yang jarang dipakai dan alihkan Rp450.000/bulan ke target Dust La Stella atau Erok.",
    ];
    return variations[retryCount % variations.length];
  }

  if (lower.includes("expense") || lower.includes("pengeluaran") || lower.includes("bulan")) {
    const variations = [
      "Total pengeluaranmu bulan ini sebesar Rp8.300.000. Tiga kategori terbesar adalah Food & Dining (28%), Others (19%), dan Transportation (18%).",
      "Arus kasmu masih surplus Rp4.200.000 bulan ini dengan Financial Health Score 82 (Excellent). Pertahankan disiplin pengeluaran di bawah 70% pemasukan.",
    ];
    return variations[retryCount % variations.length];
  }

  const generalReplies = [
    "Berdasarkan profil finansialmu (Skor 82 — Excellent), kamu punya fondasi keuangan yang stabil. Fokuskan alokasi Rp4.200.000/bulan secara konsisten agar target utamamu tercapai tepat waktu.",
    "Menarik! Untuk mempercepat target keuanganmu, kamu bisa memisahkan rekening operasional dan tabungan goal, lalu evaluasi pengeluaran mingguan setiap hari Minggu.",
  ];
  return generalReplies[retryCount % generalReplies.length];
}

function extractReplyFromApiResponse(data: unknown): string | null {
  if (!data) return null;
  if (typeof data === "string" && data.trim().length > 0) return data.trim();
  if (typeof data === "object") {
    const record = data as Record<string, unknown>;
    const candidates = [
      record.reply,
      record.answer,
      record.summary,
      record.message,
      record.insight,
      record.advice,
    ];
    for (const candidate of candidates) {
      if (typeof candidate === "string" && candidate.trim().length > 0) {
        return candidate.trim();
      }
    }
  }
  return null;
}

export default function AiInsightPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [attachedFileName, setAttachedFileName] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking]);

  async function requestAiReply(
    promptText: string,
    retryCount = 0
  ): Promise<string> {
    const lower = promptText.toLowerCase();
    // Preserve the signature prompt reply directly for smooth UX when matching the demo query
    if (lower.includes("erok")) {
      await new Promise((resolve) => setTimeout(resolve, 420));
      return generateSmartFallbackReply(promptText, retryCount);
    }

    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("celengance_token")
        : null;

    if (token && token !== "demo-token") {
      try {
        const response = await aiApi.insights({
          question: promptText,
          context: "celengance_chat_assistant",
        });
        const extracted = extractReplyFromApiResponse(response.data?.data);
        if (extracted) return extracted;
      } catch {
        // Gracefully fall back to smart local response when backend/LLM is offline
      }
    }

    await new Promise((resolve) => setTimeout(resolve, 450));
    return generateSmartFallbackReply(promptText, retryCount);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isThinking) return;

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
    setIsThinking(true);

    const replyText = await requestAiReply(trimmed, 0);

    const aiMsg: ChatMessage = {
      id: `ai-${Date.now()}`,
      role: "assistant",
      content: replyText,
      promptForRetry: trimmed,
      liked: false,
      retryCount: 0,
    };

    setMessages((prev) => [...prev, aiMsg]);
    setIsThinking(false);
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
    const nextRetryCount = (message.retryCount ?? 0) + 1;
    setIsThinking(true);

    const nextReply = await requestAiReply(
      message.promptForRetry,
      nextRetryCount
    );

    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === message.id
          ? {
              ...msg,
              content: nextReply,
              retryCount: nextRetryCount,
              liked: false,
            }
          : msg
      )
    );
    setIsThinking(false);
  }

  function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setAttachedFileName(file.name);
    e.target.value = "";
  }

  const hasMessages = messages.length > 0;

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{
        backgroundColor: "#fcfdfc",
        backgroundImage:
          "radial-gradient(66% 46% at 50% 56%, rgba(255, 224, 232, 0.62) 0%, rgba(255, 236, 241, 0.28) 54%, rgba(252, 253, 252, 0) 82%)",
      }}
    >
      {/* Floating Oval Navbar (Integrates with Auto-Hide Sidebar from DashboardLayout) */}
      <OnboardingNavbar />

      {/* Main Content Area: Empty State vs Active Conversation */}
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
          {attachedFileName && (
            <div className="mb-2.5 flex items-center justify-between rounded-full border border-rose-100 bg-white/90 px-4 py-1.5 text-xs text-slate-600 shadow-2xs">
              <span className="truncate font-medium">
                📎 Attached: {attachedFileName}
              </span>
              <button
                type="button"
                onClick={() => setAttachedFileName(null)}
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
              accept=".txt,.csv,.pdf,image/*"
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
                  ? "???"
                  : "Bang gimana biar kebeli erok dalam 1 minggu"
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
    </div>
  );
}
