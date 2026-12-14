"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import {
  AdminAiReview,
  AdminAnalytics,
  AdminMember,
  adminApi,
  getApiErrorMessage,
} from "@/services/api";

type AdminTab = "overview" | "members" | "ai";
type MemberPage = {
  members: AdminMember[];
  total: number;
  page: number;
  page_size: number;
};

const emptyAnalytics: AdminAnalytics = {
  total_members: 0,
  active_members: 0,
  suspended_members: 0,
  blocked_members: 0,
  daily_active_members: 0,
  active_savings_plans: 0,
  members_with_goals: 0,
  members_with_completed_goal: 0,
  goal_success_rate: 0,
  pending_ai_reviews: 0,
  flagged_ai_reviews: 0,
  daily_active_members_trend: [],
};

function displayDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(date);
}

function statusLabel(status: AdminMember["status"]) {
  if (status === "active") return "Aktif";
  if (status === "suspended") return "Suspend";
  return "Diblokir";
}

export default function AdminPage() {
  const [tab, setTab] = useState<AdminTab>("overview");
  const [analytics, setAnalytics] = useState(emptyAnalytics);
  const [memberPage, setMemberPage] = useState<MemberPage>({
    members: [],
    total: 0,
    page: 1,
    page_size: 25,
  });
  const [reviews, setReviews] = useState<AdminAiReview[]>([]);
  const [reviewFilter, setReviewFilter] = useState("pending");
  const [memberStatusFilter, setMemberStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [accessGranted, setAccessGranted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editingMember, setEditingMember] = useState<AdminMember | null>(null);
  const [creatingMember, setCreatingMember] = useState(false);

  const loadDashboard = useCallback(async () => {
    const response = await adminApi.dashboard();
    setAnalytics(response.data.data);
  }, []);

  const loadMembers = useCallback(async () => {
    const response = await adminApi.members({
      search: search.trim() || undefined,
      status: memberStatusFilter || undefined,
      page,
    });
    setMemberPage(response.data.data);
  }, [memberStatusFilter, page, search]);

  const loadReviews = useCallback(async (status = reviewFilter) => {
    const response = await adminApi.aiReviews(status);
    setReviews(response.data.data);
  }, [reviewFilter]);

  useEffect(() => {
    let active = true;
    Promise.all([
      adminApi.dashboard(),
      adminApi.members({ page: 1 }),
      adminApi.aiReviews("pending"),
    ])
      .then(([dashboardResponse, memberResponse, reviewResponse]) => {
        if (!active) return;
        setAnalytics(dashboardResponse.data.data);
        setMemberPage(memberResponse.data.data);
        setReviews(reviewResponse.data.data);
        setAccessGranted(true);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            getApiErrorMessage(
              requestError,
              "Panel admin tidak dapat dimuat. Pastikan akun ini memiliki role admin.",
            ),
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const trendMaximum = useMemo(
    () =>
      Math.max(
        1,
        ...analytics.daily_active_members_trend.map((item) => item.active_members),
      ),
    [analytics.daily_active_members_trend],
  );

  async function saveMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const data = {
      name: String(form.get("name") || "").trim(),
      email: String(form.get("email") || "").trim(),
    };
    setBusy(true);
    setError("");
    try {
      if (editingMember) {
        await adminApi.updateMember(editingMember.id, data);
        setNotice("Data member berhasil diperbarui.");
      } else {
        await adminApi.createMember({
          ...data,
          password: String(form.get("password") || ""),
        });
        setNotice("Akun member berhasil dibuat.");
      }
      setEditingMember(null);
      setCreatingMember(false);
      await Promise.all([loadMembers(), loadDashboard()]);
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, "Perubahan member gagal disimpan."));
    } finally {
      setBusy(false);
    }
  }

  async function changeMemberStatus(
    member: AdminMember,
    status: AdminMember["status"],
  ) {
    if (
      status !== "active" &&
      !window.confirm(
        `${statusLabel(status)} akun ${member.name}? Tindakan ini bisa dibatalkan.`,
      )
    ) {
      return;
    }
    const reason = status === "active"
      ? ""
      : window.prompt(`Alasan ${statusLabel(status).toLowerCase()} (opsional):`) ?? null;
    if (reason === null) return;
    setBusy(true);
    setError("");
    try {
      if (status === "blocked") {
        await adminApi.blockMember(member.id, reason);
      } else {
        await adminApi.setMemberStatus(member.id, { status, reason });
      }
      setNotice(
        status === "active"
          ? "Akun member berhasil diaktifkan kembali."
          : status === "suspended"
            ? "Akun member berhasil di-suspend."
            : "Akun member berhasil diblokir.",
      );
      await Promise.all([loadMembers(), loadDashboard()]);
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, "Status akun gagal diperbarui."));
    } finally {
      setBusy(false);
    }
  }

  async function saveReview(
    review: AdminAiReview,
    status: "approved" | "flagged",
  ) {
    const note = status === "flagged"
      ? window.prompt("Tuliskan alasan hasil AI ini ditandai:")
      : "";
    if (note === null) return;
    if (status === "flagged" && !note.trim()) {
      setError("Alasan wajib diisi untuk menandai hasil AI.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await adminApi.reviewAiAllocation(review.id, { status, note });
      setNotice(
        status === "approved"
          ? "Review AI disetujui."
          : "Hasil AI ditandai untuk tindak lanjut.",
      );
      await Promise.all([loadReviews(), loadDashboard()]);
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, "Review AI gagal disimpan."));
    } finally {
      setBusy(false);
    }
  }

  async function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    try {
      const response = await adminApi.members({
        search: search.trim() || undefined,
        status: memberStatusFilter || undefined,
        page: 1,
      });
      setMemberPage(response.data.data);
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, "Pencarian member gagal."));
    }
  }

  return (
    <AppShell>
      <div className="admin-page">
        <div className="admin-heading">
          <div>
            <p className="eyebrow">MANAJEMEN PLATFORM</p>
            <h1>Admin console</h1>
            <p className="muted">
              Ringkasan platform, manajemen akun member, dan review kualitas AI.
            </p>
          </div>
          <span className="admin-secure-label"><span /> Akses terbatas admin</span>
        </div>

        {error && accessGranted && <div className="admin-message negative" role="alert">{error}</div>}
        {notice && <div className="admin-message positive" role="status">{notice}</div>}

        <nav className="admin-tabs" aria-label="Bagian admin">
          {([
            ["overview", "Ringkasan"],
            ["members", "Member"],
            ["ai", "Quality control AI"],
          ] as const).map(([value, label]) => (
            <button
              className={tab === value ? "admin-tab active" : "admin-tab"}
              key={value}
              onClick={() => setTab(value)}
              type="button"
            >
              {label}
              {value === "ai" && analytics.pending_ai_reviews > 0 && (
                <span className="admin-tab-count">{analytics.pending_ai_reviews}</span>
              )}
            </button>
          ))}
        </nav>

        {loading ? (
          <div className="panel"><p className="muted">Memuat data admin...</p></div>
        ) : !accessGranted ? (
          <div className="panel admin-access-denied">
            <h2>Akses admin diperlukan</h2>
            <p className="muted">
              Masuk menggunakan akun yang memiliki role admin untuk membuka panel ini.
            </p>
            <Link className="primary-button" href="/admin-login">Masuk sebagai admin</Link>
          </div>
        ) : tab === "overview" ? (
          <section className="admin-section">
            <div className="admin-stat-grid">
              <article className="admin-stat-card">
                <span>Total member</span>
                <strong>{analytics.total_members.toLocaleString("id-ID")}</strong>
                <small>{analytics.active_members.toLocaleString("id-ID")} akun aktif</small>
              </article>
              <article className="admin-stat-card">
                <span>Aktif hari ini</span>
                <strong>{analytics.daily_active_members.toLocaleString("id-ID")}</strong>
                <small>Member yang memakai aplikasi hari ini</small>
              </article>
              <article className="admin-stat-card">
                <span>Rencana savings aktif</span>
                <strong>{analytics.active_savings_plans.toLocaleString("id-ID")}</strong>
                <small>Target belum tercapai dan belum lewat tenggat</small>
              </article>
              <article className="admin-stat-card">
                <span>Keberhasilan target</span>
                <strong>{analytics.goal_success_rate}%</strong>
                <small>
                  {analytics.members_with_completed_goal} dari{" "}
                  {analytics.members_with_goals} member dengan goal
                </small>
              </article>
            </div>

            <div className="admin-overview-grid">
              <section className="panel admin-panel">
                <div className="admin-panel-heading">
                  <div>
                    <p className="eyebrow">PENGGUNAAN</p>
                    <h2>Member aktif · 7 hari</h2>
                  </div>
                  <span className="admin-panel-total">
                    {analytics.daily_active_members} hari ini
                  </span>
                </div>
                <div className="admin-chart" aria-label="Grafik member aktif per hari">
                  {analytics.daily_active_members_trend.map((item) => (
                    <div className="admin-chart-column" key={item.date}>
                      <strong>{item.active_members}</strong>
                      <div className="admin-chart-track">
                        <span
                          style={{
                            height: `${Math.max(4, item.active_members / trendMaximum * 100)}%`,
                          }}
                        />
                      </div>
                      <small>
                        {new Intl.DateTimeFormat("id-ID", { weekday: "short" }).format(
                          new Date(`${item.date}T12:00:00`),
                        )}
                      </small>
                    </div>
                  ))}
                </div>
                <p className="admin-footnote">
                  Aktif berarti ada setidaknya satu permintaan terautentikasi dari
                  akun member pada hari tersebut.
                </p>
              </section>

              <section className="panel admin-panel">
                <p className="eyebrow">STATUS AKUN</p>
                <h2>Keamanan member</h2>
                <div className="admin-status-row">
                  <span><i className="status-dot active" /> Aktif</span>
                  <strong>{analytics.active_members}</strong>
                </div>
                <div className="admin-status-row">
                  <span><i className="status-dot suspended" /> Suspend</span>
                  <strong>{analytics.suspended_members}</strong>
                </div>
                <div className="admin-status-row">
                  <span><i className="status-dot blocked" /> Diblokir</span>
                  <strong>{analytics.blocked_members}</strong>
                </div>
                <button className="admin-link-button" onClick={() => setTab("members")} type="button">
                  Kelola member <span aria-hidden="true">→</span>
                </button>
              </section>
            </div>

            <div className="admin-privacy-note">
              <strong>Privasi analitik</strong>
              <span>
                Ringkasan hanya menampilkan data agregat. Tidak ada transaksi,
                saldo, atau nominal goal per member.
              </span>
            </div>
          </section>
        ) : tab === "members" ? (
          <section className="panel admin-panel">
            <div className="admin-panel-heading admin-members-heading">
              <div>
                <p className="eyebrow">MANAJEMEN AKUN</p>
                <h2>Member</h2>
                <p className="muted">Suspend dan block menolak akses; akun dapat diaktifkan lagi.</p>
              </div>
              <button
                className="primary-button"
                onClick={() => setCreatingMember(true)}
                type="button"
              >
                + Tambah member
              </button>
            </div>

            <form className="admin-member-filters" onSubmit={submitSearch}>
              <input
                aria-label="Cari nama atau email member"
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari nama atau email"
                value={search}
              />
              <select
                aria-label="Filter status akun"
                onChange={async (event) => {
                  const status = event.target.value;
                  setMemberStatusFilter(status);
                  setPage(1);
                  try {
                    const response = await adminApi.members({
                      search: search.trim() || undefined,
                      status: status || undefined,
                      page: 1,
                    });
                    setMemberPage(response.data.data);
                  } catch (requestError: unknown) {
                    setError(getApiErrorMessage(requestError, "Filter member gagal dimuat."));
                  }
                }}
                value={memberStatusFilter}
              >
                <option value="">Semua status</option>
                <option value="active">Aktif</option>
                <option value="suspended">Suspend</option>
                <option value="blocked">Diblokir</option>
              </select>
              <button className="secondary-button" type="submit">Cari</button>
            </form>

            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Bergabung</th>
                    <th>Status</th>
                    <th><span className="sr-only">Aksi</span></th>
                  </tr>
                </thead>
                <tbody>
                  {memberPage.members.map((member) => (
                    <tr key={member.id}>
                      <td>
                        <strong>{member.name}</strong>
                        <span>{member.email}</span>
                        {member.status_reason && <small>Alasan: {member.status_reason}</small>}
                      </td>
                      <td>{displayDate(member.created_at)}</td>
                      <td><span className={`admin-badge ${member.status}`}>{statusLabel(member.status)}</span></td>
                      <td>
                        <div className="admin-row-actions">
                          <button
                            className="admin-small-button"
                            disabled={busy}
                            onClick={() => setEditingMember(member)}
                            type="button"
                          >
                            Edit
                          </button>
                          {member.status === "active" ? (
                            <>
                              <button
                                className="admin-small-button warning"
                                disabled={busy}
                                onClick={() => changeMemberStatus(member, "suspended")}
                                type="button"
                              >
                                Suspend
                              </button>
                              <button
                                className="admin-small-button danger"
                                disabled={busy}
                                onClick={() => changeMemberStatus(member, "blocked")}
                                type="button"
                              >
                                Block
                              </button>
                            </>
                          ) : (
                            <button
                              className="admin-small-button"
                              disabled={busy}
                              onClick={() => changeMemberStatus(member, "active")}
                              type="button"
                            >
                              Aktifkan
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {memberPage.members.length === 0 && (
                    <tr><td className="admin-empty-cell" colSpan={4}>Tidak ada member yang cocok.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="admin-pagination">
              <span>{memberPage.total.toLocaleString("id-ID")} member</span>
              <div>
                <button
                  className="admin-small-button"
                  disabled={page <= 1 || busy}
                  onClick={async () => {
                    const nextPage = page - 1;
                    setPage(nextPage);
                    try {
                      const response = await adminApi.members({
                        search: search.trim() || undefined,
                        status: memberStatusFilter || undefined,
                        page: nextPage,
                      });
                      setMemberPage(response.data.data);
                    } catch (requestError: unknown) {
                      setError(getApiErrorMessage(requestError, "Halaman member gagal dimuat."));
                    }
                  }}
                  type="button"
                >
                  Sebelumnya
                </button>
                <span>Halaman {memberPage.page}</span>
                <button
                  className="admin-small-button"
                  disabled={page * memberPage.page_size >= memberPage.total || busy}
                  onClick={async () => {
                    const nextPage = page + 1;
                    setPage(nextPage);
                    try {
                      const response = await adminApi.members({
                        search: search.trim() || undefined,
                        status: memberStatusFilter || undefined,
                        page: nextPage,
                      });
                      setMemberPage(response.data.data);
                    } catch (requestError: unknown) {
                      setError(getApiErrorMessage(requestError, "Halaman member gagal dimuat."));
                    }
                  }}
                  type="button"
                >
                  Berikutnya
                </button>
              </div>
            </div>
            <p className="admin-footnote">
              Block adalah penonaktifan yang reversible, bukan penghapusan permanen;
              data member tetap dipertahankan.
            </p>
          </section>
        ) : (
          <section className="panel admin-panel">
            <div className="admin-panel-heading admin-members-heading">
              <div>
                <p className="eyebrow">REVIEW PASCA-GENERASI</p>
                <h2>Quality control alokasi AI</h2>
              </div>
              <select
                aria-label="Filter status review"
                className="admin-filter-select"
                onChange={async (event) => {
                  const status = event.target.value;
                  setReviewFilter(status);
                  try {
                    await loadReviews(status);
                  } catch (requestError: unknown) {
                    setError(getApiErrorMessage(requestError, "Antrean review AI gagal dimuat."));
                  }
                }}
                value={reviewFilter}
              >
                <option value="pending">Menunggu review</option>
                <option value="flagged">Ditandai</option>
                <option value="approved">Disetujui</option>
                <option value="all">Semua</option>
              </select>
            </div>

            <div className="admin-ai-explainer">
              <strong>Apa yang diverifikasi?</strong>
              <p>
                AI mengusulkan pembagian persentase kebutuhan, tabungan, dan
                investasi. Aplikasi menormalisasi persentase itu agar totalnya 100%
                sebelum disimpan. Admin menilai hasil tersimpan setelah dibuat untuk
                menemukan pembagian yang tidak valid atau perlu ditinjau. Review ini
                tidak mengubah rekomendasi yang sudah dilihat member dan bukan
                jaminan bahwa AI selalu benar.
              </p>
              <span>
                Privasi: antrean hanya memuat persentase dan bulan alokasi—tanpa
                nama, email, transaksi, prompt, atau nominal keuangan.
              </span>
            </div>

            <div className="admin-review-list">
              {reviews.map((review) => {
                const valid = Boolean(review.raw_percentages_valid);
                return (
                  <article className="admin-review-card" key={review.id}>
                    <div className="admin-review-top">
                      <div>
                        <strong>
                          Alokasi {new Intl.DateTimeFormat("id-ID", {
                            month: "long",
                            year: "numeric",
                          }).format(new Date(review.allocation_year, review.allocation_month - 1, 1))}
                        </strong>
                        <span>Review #{review.id}</span>
                      </div>
                      <span className={`admin-badge ${review.review_status}`}>
                        {review.review_status === "pending"
                          ? "Menunggu"
                          : review.review_status === "approved"
                            ? "Disetujui"
                            : "Ditandai"}
                      </span>
                    </div>
                    <div className="admin-percentages">
                      <span>Output AI · Kebutuhan <strong>{review.raw_needs_percent ?? "—"}%</strong></span>
                      <span>Tabungan <strong>{review.raw_savings_percent ?? "—"}%</strong></span>
                      <span>Investasi <strong>{review.raw_invest_percent ?? "—"}%</strong></span>
                      <span className={valid ? "valid-check" : "invalid-check"}>
                        {valid ? "Output valid" : "Output tidak valid/perlu diperiksa"}
                      </span>
                      <span className="normalized-allocation">
                        Disimpan setelah normalisasi: {review.needs_percent}% /{" "}
                        {review.savings_percent}% / {review.invest_percent}%
                      </span>
                    </div>
                    {review.review_note && (
                      <p className="admin-review-note">Catatan: {review.review_note}</p>
                    )}
                    {review.review_status !== "approved" && (
                      <div className="admin-review-actions">
                        <button
                          className="admin-small-button"
                          disabled={busy}
                          onClick={() => saveReview(review, "approved")}
                          type="button"
                        >
                          Setujui review
                        </button>
                        <button
                          className="admin-small-button danger"
                          disabled={busy}
                          onClick={() => saveReview(review, "flagged")}
                          type="button"
                        >
                          Tandai untuk tindak lanjut
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
              {reviews.length === 0 && (
                <div className="admin-empty-state">Tidak ada hasil pada antrean ini.</div>
              )}
            </div>
          </section>
        )}

        {(creatingMember || editingMember) && (
          <div
            className="admin-modal-backdrop"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setCreatingMember(false);
                setEditingMember(null);
              }
            }}
          >
            <form className="admin-modal" onSubmit={saveMember}>
              <div className="admin-modal-heading">
                <div>
                  <p className="eyebrow">AKUN MEMBER</p>
                  <h2>{editingMember ? "Edit member" : "Tambah member"}</h2>
                </div>
                <button
                  aria-label="Tutup"
                  className="admin-modal-close"
                  onClick={() => {
                    setCreatingMember(false);
                    setEditingMember(null);
                  }}
                  type="button"
                >
                  ×
                </button>
              </div>
              <label>
                Nama
                <input defaultValue={editingMember?.name} maxLength={100} name="name" required />
              </label>
              <label>
                Email
                <input defaultValue={editingMember?.email} name="email" required type="email" />
              </label>
              {!editingMember && (
                <label>
                  Password sementara
                  <input minLength={8} name="password" required type="password" />
                </label>
              )}
              {!editingMember && (
                <p className="admin-footnote">
                  Akun baru dibuat sebagai member biasa dan harus menyelesaikan onboarding.
                </p>
              )}
              <div className="admin-modal-actions">
                <button
                  className="secondary-button"
                  onClick={() => {
                    setCreatingMember(false);
                    setEditingMember(null);
                  }}
                  type="button"
                >
                  Batal
                </button>
                <button className="primary-button" disabled={busy} type="submit">
                  {busy ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AppShell>
  );
}
