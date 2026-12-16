"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AdminAiReview,
  adminApi,
  getApiErrorMessage,
} from "@/services/api";

type ReviewStatus = "pending" | "flagged" | "approved" | "all";

function allocationLabel(review: AdminAiReview) {
  return new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
  }).format(new Date(review.allocation_year, review.allocation_month - 1, 1));
}

function reviewStatusLabel(status: AdminAiReview["review_status"]) {
  if (status === "pending") return "Menunggu";
  if (status === "approved") return "Disetujui";
  return "Ditandai";
}

export default function AdminAiReviewSection() {
  const [reviews, setReviews] = useState<AdminAiReview[]>([]);
  const [statusFilter, setStatusFilter] = useState<ReviewStatus>("pending");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [accessGranted, setAccessGranted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    adminApi
      .aiReviews("all")
      .then((response) => {
        if (!active) return;
        setReviews(response.data.data);
        setAccessGranted(true);
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        setAccessGranted(false);
        setError(
          getApiErrorMessage(
            requestError,
            "Antrean review AI tidak dapat dimuat. Pastikan akun ini memiliki role admin.",
          ),
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredReviews = useMemo(() => {
    const query = search.trim().toLowerCase();
    return reviews.filter((review) => {
      if (statusFilter !== "all" && review.review_status !== statusFilter) {
        return false;
      }
      if (!query) return true;
      const searchableText = [
        review.id,
        review.allocation_year,
        review.allocation_month,
        allocationLabel(review),
      ]
        .join(" ")
        .toLowerCase();
      return searchableText.includes(query);
    });
  }, [reviews, search, statusFilter]);

  const reviewCounts = useMemo(
    () => ({
      total: reviews.length,
      pending: reviews.filter((review) => review.review_status === "pending").length,
      approved: reviews.filter((review) => review.review_status === "approved").length,
      flagged: reviews.filter((review) => review.review_status === "flagged").length,
    }),
    [reviews],
  );

  async function saveReview(
    review: AdminAiReview,
    status: "approved" | "flagged",
  ) {
    const note =
      status === "flagged"
        ? window.prompt("Tuliskan alasan hasil AI ini ditandai:")
        : "";
    if (note === null) return;
    if (status === "flagged" && !note.trim()) {
      setError("Alasan wajib diisi untuk menandai hasil AI.");
      return;
    }

    setBusy(true);
    setError("");
    setNotice("");
    try {
      await adminApi.reviewAiAllocation(review.id, { status, note });
      const response = await adminApi.aiReviews("all");
      setReviews(response.data.data);
      setNotice(
        status === "approved"
          ? "Review AI berhasil disetujui."
          : "Hasil AI ditandai untuk tindak lanjut.",
      );
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, "Review AI gagal disimpan."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="ai-consultant-review" className="mt-8 scroll-mt-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex-1">
            <h2 className="text-[20px] font-extrabold tracking-tight text-[#0e261a]">
              Review Hasil AI
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Pantau dan tinjau status kualitas pembagian alokasi yang dihasilkan AI.
            </p>

            <div className="relative mt-3 max-w-md">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a9790]"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari ID review atau bulan alokasi..."
                aria-label="Cari ID review atau bulan alokasi"
                className="h-10 w-full rounded-full border border-slate-200/80 bg-white pl-10 pr-4 text-[13px] text-[#10241a] shadow-2xs placeholder:text-[#8f9b94] focus:border-[#1b4332] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
              />
            </div>
          </div>

          <select
            aria-label="Filter status review"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as ReviewStatus)}
            className="h-9 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#1d2f25] shadow-2xs focus:border-[#1b4332] focus:outline-none"
          >
            <option value="pending">Menunggu review</option>
            <option value="flagged">Ditandai</option>
            <option value="approved">Disetujui</option>
            <option value="all">Semua status</option>
          </select>
      </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total hasil AI", value: reviewCounts.total },
            { label: "Menunggu review", value: reviewCounts.pending },
            { label: "Disetujui", value: reviewCounts.approved },
            { label: "Ditandai", value: reviewCounts.flagged },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-100 bg-white px-5 py-4 shadow-sm"
            >
              <p className="text-xs font-semibold text-[#7b8a82]">{item.label}</p>
              <p className="mt-1 text-2xl font-extrabold text-[#1b4332]">
                {item.value.toLocaleString("id-ID")}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-[28px] border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-left">
              <thead>
                <tr className="rounded-2xl bg-[#eceeed]/75 text-[12px] font-semibold text-[#77857d]">
                  <th className="rounded-l-2xl px-5 py-3">Alokasi</th>
                  <th className="px-5 py-3">Output AI</th>
                  <th className="px-5 py-3">Hasil tersimpan</th>
                  <th className="px-5 py-3 text-center">Status</th>
                  <th className="rounded-r-2xl px-5 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100/80">
                {loading ? (
                  <tr>
                    <td
                      className="px-5 py-10 text-center text-sm text-[#76867e]"
                      colSpan={5}
                    >
                      Memuat antrean review...
                    </td>
                  </tr>
                ) : !accessGranted ? (
                  <tr>
                    <td className="px-5 py-10 text-center" colSpan={5}>
                      <p className="text-sm font-semibold text-rose-700">
                        {error}
                      </p>
                      <Link
                        href="/admin-login"
                        className="mt-3 inline-flex rounded-xl bg-[#1b4332] px-4 py-2 text-xs font-semibold text-white hover:bg-[#143326]"
                      >
                        Masuk sebagai admin
                      </Link>
                    </td>
                  </tr>
                ) : filteredReviews.length === 0 ? (
                  <tr>
                    <td
                      className="px-5 py-10 text-center text-sm text-[#76867e]"
                      colSpan={5}
                    >
                      {error || "Tidak ada hasil review yang cocok."}
                    </td>
                  </tr>
                ) : (
                  filteredReviews.map((review) => {
                    const valid =
                      review.raw_percentages_valid === true ||
                      review.raw_percentages_valid === 1;

                    return (
                      <tr
                        key={review.id}
                        className="transition-colors hover:bg-[#fafcfa]"
                      >
                        <td className="px-5 py-3.5">
                          <p className="text-[13.5px] font-bold text-[#10241a]">
                            {allocationLabel(review)}
                          </p>
                          <p className="mt-1 text-[11.5px] text-[#7c8b83]">
                            Review #{review.id}
                          </p>
                        </td>
                        <td className="px-5 py-3.5 text-[12px] text-[#6f7f76]">
                          <p>
                            Kebutuhan{" "}
                            <strong className="text-[#10241a]">
                              {review.raw_needs_percent ?? "—"}%
                            </strong>
                          </p>
                          <p className="mt-1">
                            Tabungan{" "}
                            <strong className="text-[#10241a]">
                              {review.raw_savings_percent ?? "—"}%
                            </strong>
                            {" · "}Investasi{" "}
                            <strong className="text-[#10241a]">
                              {review.raw_invest_percent ?? "—"}%
                            </strong>
                          </p>
                          <span
                            className={`mt-2 inline-flex rounded-full px-3 py-1 text-[10px] font-bold ${
                              valid
                                ? "bg-[#d8f3dc] text-[#1f6e3d]"
                                : "bg-rose-100 text-rose-700"
                            }`}
                          >
                            {valid ? "Output valid" : "Perlu diperiksa"}
                          </span>
                          <p className="mt-2 max-w-[280px] whitespace-normal leading-relaxed text-[#526259]">
                            <strong className="text-[#10241a]">
                              Alasan metode alokasi:
                            </strong>{" "}
                            {review.allocation_reasoning ||
                              "Belum tersedia untuk hasil AI lama."}
                          </p>
                        </td>
                        <td className="px-5 py-3.5 text-[12px] text-[#6f7f76]">
                          Kebutuhan {review.needs_percent}% · Tabungan{" "}
                          {review.savings_percent}% · Investasi{" "}
                          {review.invest_percent}%
                          {review.review_note && (
                            <p className="mt-1 text-[11px] text-rose-700">
                              Catatan: {review.review_note}
                            </p>
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-center">
                          <span
                            className={`inline-flex rounded-full px-3.5 py-1 text-[11px] font-bold ${
                              review.review_status === "approved"
                                ? "bg-[#d8f3dc] text-[#1f6e3d]"
                                : review.review_status === "flagged"
                                  ? "bg-rose-100 text-rose-700"
                                  : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {reviewStatusLabel(review.review_status)}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          {review.review_status === "approved" ? (
                            <p className="text-right text-xs text-[#76867e]">
                              Selesai
                            </p>
                          ) : (
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => saveReview(review, "approved")}
                                className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-600 transition-colors hover:border-[#1b4332] hover:bg-[#f3f8f3] hover:text-[#1b4332] disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                Setujui
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => saveReview(review, "flagged")}
                                className="rounded-lg border border-rose-200 bg-white px-3 py-1 text-[11px] font-semibold text-rose-600 transition-colors hover:bg-rose-50 hover:text-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                Tandai
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          {error && accessGranted && (
            <p role="alert" className="mt-4 text-sm font-semibold text-rose-700">
              {error}
            </p>
          )}
          {notice && (
            <p role="status" className="mt-4 text-sm font-semibold text-[#1f6e3d]">
              {notice}
            </p>
          )}
        </div>

        <aside className="mt-4 rounded-2xl border border-[#f0e2d9] bg-[#fffaf7] px-5 py-4 text-xs leading-relaxed text-[#756d68]">
          <strong className="text-[#805c50]">Catatan privasi</strong>
          <p className="mt-1">
            Antrean menampilkan persentase, bulan alokasi, dan alasan metode secara
            umum, tanpa nama, email, transaksi, prompt, atau nominal keuangan member.
          </p>
        </aside>
    </section>
  );
}
