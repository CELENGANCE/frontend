"use client";

import axios from "axios";
import Image from "next/image";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AdminAiReview,
  AdminDashboard,
  AdminMember,
  adminApi,
  getApiErrorMessage,
} from "@/services/api";

const moneyPercent = (value: number) => `${Number(value).toFixed(1)}%`;

/* Token gaya, disamakan dengan halaman dashboard pengguna */
const card = "rounded-[24px] border border-slate-100 bg-white p-5 shadow-[0_10px_28px_rgba(20,51,38,0.04)]";
const heading = "text-[18px] font-extrabold text-[#10241a]";
const field = "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] text-[#11241a] placeholder:text-[#8f9b94] focus:border-[#749c75] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]";
const select = "rounded-xl border border-slate-100 bg-white px-3 py-2 text-[12.5px] font-semibold text-[#475950] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]";
const primaryButton = "rounded-xl bg-[#1b4332] px-4 py-2.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#2d6a4f]";
const softButton = "rounded-xl bg-[#d8f3dc]/85 px-3.5 py-1.5 text-[12px] font-bold text-[#1b4332] transition-colors hover:bg-[#c5ebd0] disabled:cursor-not-allowed disabled:opacity-40";
const dangerButton = "rounded-xl bg-rose-50 px-3.5 py-1.5 text-[12px] font-bold text-rose-500 transition-colors hover:bg-rose-100";
const pill = "rounded-full px-2.5 py-0.5 text-[11px] font-bold";

const statusStyle: Record<string, string> = {
  active: "bg-[#d8f3dc] text-[#1f6e3d]",
  approved: "bg-[#d8f3dc] text-[#1f6e3d]",
  suspended: "bg-amber-100 text-amber-700",
  pending: "bg-amber-100 text-amber-700",
  blocked: "bg-rose-100 text-rose-600",
  flagged: "bg-rose-100 text-rose-600",
};

const NAV_ITEMS = [
  ["#overview", "Dashboard"],
  ["#members", "Pengguna"],
  ["#reviews", "AI Consultant"],
  ["#notifications", "Notifikasi"],
  ["#system", "Sistem"],
  ["#settings", "Pengaturan"],
];

function Metric({ label, value, accent }: { label: string; value: string | number; accent: string }) {
  return (
    <div className="flex items-stretch gap-3.5 rounded-[22px] border border-slate-100 bg-white px-5 py-4 shadow-[0_10px_26px_rgba(20,51,38,0.04)]">
      <span className={`w-1 shrink-0 rounded-full ${accent}`} aria-hidden="true" />
      <div className="min-w-0">
        <p className="text-[12px] font-semibold text-[#6d7d74]">{label}</p>
        <p className="mt-0.5 truncate text-[22px] font-extrabold tracking-tight text-[#0f2419]">{value}</p>
      </div>
    </div>
  );
}

type PendingAdminAction =
  | { kind: "suspend"; member: AdminMember }
  | { kind: "block"; member: AdminMember }
  | { kind: "flag-review"; review: AdminAiReview };

export default function AdminDashboardPage() {
  const router = useRouter();
  const [dashboard, setDashboard] = useState<AdminDashboard>();
  const [members, setMembers] = useState<AdminMember[]>([]);
  const [reviews, setReviews] = useState<AdminAiReview[]>([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [memberPage, setMemberPage] = useState(1);
  const [memberTotal, setMemberTotal] = useState(0);
  const [memberStatus, setMemberStatus] = useState("");
  const [reviewStatus, setReviewStatus] = useState("pending");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [membersLoading, setMembersLoading] = useState(true);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [adminName, setAdminName] = useState("Administrator");
  const [notificationTitle, setNotificationTitle] = useState("");
  const [notificationBody, setNotificationBody] = useState("");
  const [notificationHistory, setNotificationHistory] = useState<Array<{
    title: string;
    body: string;
    target: string;
    sent: string;
  }>>([]);
  const [pendingAction, setPendingAction] = useState<PendingAdminAction | null>(null);
  const [actionReason, setActionReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const clearSession = useCallback(() => {
    localStorage.removeItem("celengance_token");
    localStorage.removeItem("celengance_user");
    router.replace("/");
  }, [router]);

  const reportLoadError = useCallback((requestError: unknown, fallback: string) => {
    setError(getApiErrorMessage(requestError, fallback));
    if (axios.isAxiosError(requestError) && requestError.response?.status === 401) clearSession();
  }, [clearSession]);

  const loadDashboard = useCallback(async () => {
    setDashboardLoading(true);
    try {
      const response = await adminApi.dashboard();
      setDashboard(response.data.data);
    } catch (requestError: unknown) {
      reportLoadError(requestError, "Gagal memuat ringkasan panel admin.");
    } finally {
      setDashboardLoading(false);
    }
  }, [reportLoadError]);

  const loadMembers = useCallback(async () => {
    setMembersLoading(true);
    try {
      const response = await adminApi.members({
        search: debouncedSearch || undefined,
        status: memberStatus || undefined,
        page: memberPage,
      });
      setMembers(response.data.data.members);
      setMemberTotal(response.data.data.total);
    } catch (requestError: unknown) {
      reportLoadError(requestError, "Gagal memuat daftar anggota.");
    } finally {
      setMembersLoading(false);
    }
  }, [debouncedSearch, memberPage, memberStatus, reportLoadError]);

  const loadReviews = useCallback(async () => {
    setReviewsLoading(true);
    try {
      const response = await adminApi.aiReviews(reviewStatus);
      setReviews(response.data.data);
    } catch (requestError: unknown) {
      reportLoadError(requestError, "Gagal memuat tinjauan AI.");
    } finally {
      setReviewsLoading(false);
    }
  }, [reportLoadError, reviewStatus]);

  const loadNotifications = useCallback(async () => {
    try {
      const response = await adminApi.notifications();
      setNotificationHistory(response.data.data.map((item) => ({
        title: item.title,
        body: item.body,
        target: item.source === "system" ? "Sistem" : "Pengumuman admin, semua pengguna",
        sent: new Intl.DateTimeFormat("id-ID", { dateStyle: "short", timeStyle: "short" }).format(new Date(item.created_at)),
      })));
    } catch (requestError: unknown) {
      reportLoadError(requestError, "Gagal memuat riwayat notifikasi.");
    }
  }, [reportLoadError]);

  const loadAdminData = useCallback(async () => {
    await Promise.all([loadDashboard(), loadMembers(), loadReviews(), loadNotifications()]);
  }, [loadDashboard, loadMembers, loadNotifications, loadReviews]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      const token = localStorage.getItem("celengance_token");
      const user = localStorage.getItem("celengance_user");
      if (!token || !user) {
        router.replace("/");
        return;
      }
      try {
        const parsed = JSON.parse(user) as { name?: string; role?: string };
        if (parsed.role !== "admin") {
          clearSession();
          return;
        }
        setAdminName(parsed.name || "Administrator");
        setAuthorized(true);
      } catch {
        clearSession();
      }
    });
    return () => { active = false; };
  }, [clearSession, router]);

  useEffect(() => {
    if (!authorized) return;
    const timer = window.setTimeout(() => {
      void loadDashboard();
      void loadNotifications();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [authorized, loadDashboard, loadNotifications]);

  useEffect(() => {
    if (!authorized) return;
    const timer = window.setTimeout(() => void loadMembers(), 0);
    return () => window.clearTimeout(timer);
  }, [authorized, loadMembers]);

  useEffect(() => {
    if (!authorized) return;
    const timer = window.setTimeout(() => void loadReviews(), 0);
    return () => window.clearTimeout(timer);
  }, [authorized, loadReviews]);

  async function createMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError("");
    setNotice("");
    try {
      await adminApi.createMember({
        name: String(form.get("name")),
        email: String(form.get("email")),
        password: String(form.get("password")),
      });
      setNotice("Akun anggota berhasil dibuat.");
      setShowCreateForm(false);
      setMemberPage(1);
      await Promise.all([loadMembers(), loadDashboard()]);
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, "Gagal membuat akun anggota."));
    }
  }

  async function updateMemberStatus(member: AdminMember) {
    if (member.status === "active") {
      setError("");
      setActionReason("");
      setPendingAction({ kind: "suspend", member });
      return;
    }
    setError("");
    setNotice("");
    try {
      await adminApi.setMemberStatus(member.id, "active");
      setNotice(`Status ${member.name} diperbarui menjadi active.`);
      await Promise.all([loadMembers(), loadDashboard()]);
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, "Gagal memperbarui status anggota."));
    }
  }

  function blockMember(member: AdminMember) {
    setError("");
    setActionReason("");
    setPendingAction({ kind: "block", member });
  }

  async function reviewAllocation(review: AdminAiReview) {
    setError("");
    setNotice("");
    try {
      await adminApi.reviewAi(review.id, "approved");
      setNotice("Tinjauan kualitas AI berhasil disetujui.");
      await Promise.all([loadReviews(), loadDashboard()]);
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, "Gagal menyimpan tinjauan AI."));
    }
  }

  function flagReview(review: AdminAiReview) {
    setError("");
    setActionReason("");
    setPendingAction({ kind: "flag-review", review });
  }

  async function confirmPendingAction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!pendingAction) return;
    if (pendingAction.kind === "flag-review" && !actionReason.trim()) {
      setError("Alasan penandaan wajib diisi.");
      return;
    }

    setActionLoading(true);
    setError("");
    setNotice("");
    try {
      if (pendingAction.kind === "suspend") {
        await adminApi.setMemberStatus(pendingAction.member.id, "suspended", actionReason.trim());
        setNotice(`Akun ${pendingAction.member.name} ditangguhkan.`);
        await Promise.all([loadMembers(), loadDashboard()]);
      } else if (pendingAction.kind === "block") {
        await adminApi.blockMember(pendingAction.member.id);
        setNotice(`Akun ${pendingAction.member.name} berhasil diblokir.`);
        await Promise.all([loadMembers(), loadDashboard()]);
      } else {
        await adminApi.reviewAi(pendingAction.review.id, "flagged", actionReason.trim());
        setNotice("Tinjauan AI ditandai untuk pemeriksaan.");
        await Promise.all([loadReviews(), loadDashboard()]);
      }
      setPendingAction(null);
      setActionReason("");
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, "Gagal menjalankan aksi admin."));
    } finally {
      setActionLoading(false);
    }
  }
  async function sendNotification(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!notificationTitle.trim() || !notificationBody.trim()) {
      setError("Judul dan isi notifikasi wajib diisi.");
      return;
    }
    setError("");
    setNotice("");
    try {
      await adminApi.sendNotification(notificationTitle.trim(), notificationBody.trim());
      setNotificationTitle("");
      setNotificationBody("");
      setNotice("Pengumuman berhasil dikirim ke seluruh pengguna.");
      await loadNotifications();
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, "Gagal mengirim pengumuman."));
    }
  }

  const pageCount = Math.max(1, Math.ceil(memberTotal / 25));
  const trend = dashboard?.daily_active_members_trend ?? [];
  const trendMax = Math.max(1, ...trend.map((item) => item.active_members));
  const stat = (value: number | string | undefined) => (dashboardLoading ? "…" : value ?? 0);
  const actionTitle = pendingAction?.kind === "suspend"
    ? "Tangguhkan anggota"
    : pendingAction?.kind === "block"
      ? "Blokir anggota"
      : "Tandai tinjauan AI";
  const actionTarget = pendingAction?.kind === "flag-review"
    ? `Tinjauan #${pendingAction.review.id}`
    : pendingAction?.member.name;

  return (
    <div className="celengance-landing-canvas min-h-screen w-full text-[#10241a]">
      <main className="mx-auto max-w-[1220px] px-5 pb-12 pt-5 sm:px-8 lg:px-10">
        {/* Navbar: brand, menu, profil, keluar */}
        <header className="sticky top-3 z-20 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-[28px] border border-slate-100 bg-white/90 px-4 py-2.5 shadow-[0_8px_24px_rgba(20,51,38,0.06)] backdrop-blur">
          <span className="flex items-center gap-2.5 text-[17px] font-extrabold tracking-[-0.02em] text-[#11241a]">
            <Image
              src="/images/Vector@2x.webp"
              alt="Celengance"
              width={32}
              height={32}
              priority
              className="h-8 w-8 object-contain"
            />
            Celengance
          </span>
          <nav aria-label="Navigasi admin" className="order-last flex w-full gap-1 overflow-x-auto lg:order-none lg:w-auto">
            {NAV_ITEMS.map(([href, label]) => (
              <a key={href} href={href} className="shrink-0 rounded-full px-3.5 py-2 text-[12.5px] font-bold text-[#475950] transition-colors hover:bg-[#d8f3dc] hover:text-[#1b4332]">{label}</a>
            ))}
          </nav>
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#c9d3cc] text-[13.5px] font-extrabold">{adminName.charAt(0).toUpperCase()}</span>
            <span className="hidden text-[13px] font-semibold sm:inline">{adminName}</span>
            <button type="button" onClick={clearSession} className={dangerButton}>Keluar</button>
          </div>
        </header>

        {error && <p role="alert" className="mt-4 rounded-2xl border border-rose-100 bg-rose-50 px-4 py-3 text-[13px] font-semibold text-rose-600">{error}</p>}
        {notice && <p role="status" className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-[13px] font-semibold text-[#1f6e3d]">{notice}</p>}

        {/* Ringkasan */}
        <section id="overview" className="mt-6 scroll-mt-32 lg:scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p suppressHydrationWarning className="text-[12.5px] font-medium text-[#6f7f76]">
                {new Intl.DateTimeFormat("id-ID", { dateStyle: "full" }).format(new Date())}
              </p>
              <h1 className="mt-0.5 text-[30px] font-extrabold leading-tight tracking-[-0.03em] text-[#0e261a] sm:text-[36px]">Halo, {adminName}!</h1>
              <p className="mt-1 text-[13.5px] text-[#6d7d74]">Ringkasan Celengance hari ini</p>
            </div>
            <button type="button" onClick={() => void loadAdminData()} className={softButton}>Perbarui data</button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Metric label="Total pengguna" value={stat(dashboard?.total_members)} accent="bg-[#2d8a4e]" />
            <Metric label="Pengguna aktif" value={stat(dashboard?.active_members)} accent="bg-[#1b4332]" />
            <Metric label="Aktif 24 jam terakhir" value={stat(dashboard?.daily_active_members)} accent="bg-[#fb6f92]" />
            <Metric label="Rencana tabungan aktif" value={stat(dashboard?.active_savings_plans)} accent="bg-[#facc15]" />
            <Metric label="Tinjauan AI tertunda" value={stat(dashboard?.pending_ai_reviews)} accent="bg-[#c4b5fd]" />
            <Metric label="Keberhasilan goals" value={stat(dashboard ? `${dashboard.goal_success_rate}%` : undefined)} accent="bg-[#143326]" />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
            <article className={`${card} lg:col-span-7`}>
              <h2 className={heading}>Aktivitas pengguna, 7 hari</h2>
              <div className="mt-5 flex h-48 items-stretch gap-3" aria-label="Grafik aktivitas pengguna tujuh hari">
                {trend.map((item) => (
                  <div key={item.date} className="flex flex-1 flex-col items-center gap-2">
                    <span className="text-[11.5px] font-bold text-[#2d6a4f]">{item.active_members}</span>
                    <div className="flex w-full max-w-[34px] flex-1 items-end rounded-full bg-[#f2f8f3]">
                      <span className="w-full rounded-full bg-[#2d6a4f]" style={{ height: `${Math.max(8, (item.active_members / trendMax) * 100)}%` }} />
                    </div>
                    <small className="text-[11px] font-medium text-[#7b8a82]">{new Intl.DateTimeFormat("id-ID", { weekday: "short" }).format(new Date(`${item.date}T12:00:00`))}</small>
                  </div>
                ))}
                {!trend.length && <p className="m-auto text-[13px] text-[#75857d]">{dashboardLoading ? "Memuat grafik..." : "Belum ada data aktivitas."}</p>}
              </div>
            </article>

            {/* Data contoh: belum tersambung ke API */}
            <article className={`${card} lg:col-span-5`}>
              <h2 className={heading}>Aktivitas terbaru</h2>
              <ul className="mt-5 space-y-4">
                {[
                  ["Pengguna baru mendaftar", "Aktivitas terbaru platform", "10.30", "#bbf7c4"],
                  ["Analisis AI berhasil diproses", "AI Finance Consultant", "09.45", "#ddd6fe"],
                  ["Pengguna memperbarui profil", "Informasi akun diperbarui", "09.10", "#f5c4e2"],
                ].map(([title, detail, time, color]) => (
                  <li key={title} className="flex items-center gap-3.5">
                    <span className="h-10 w-10 shrink-0 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-bold">{title}</p>
                      <p className="truncate text-[11.5px] font-medium text-[#7b8a82]">{detail}</p>
                    </div>
                    <time className="text-[11px] font-medium text-[#8a9890]">{time}</time>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </section>

        {/* Pengguna */}
        <section id="members" className={`${card} mt-5 scroll-mt-32 lg:scroll-mt-24`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className={heading}>Anggota <span className={`${pill} bg-[#d8f3dc] text-[#1f6e3d]`}>{memberTotal}</span></h2>
            <div className="flex flex-wrap gap-2">
              <select aria-label="Filter status anggota" value={memberStatus} onChange={(event) => { setMemberStatus(event.target.value); setMemberPage(1); }} className={select}>
                <option value="">Semua status</option>
                <option value="active">Aktif</option>
                <option value="suspended">Ditangguhkan</option>
                <option value="blocked">Diblokir</option>
              </select>
              <button type="button" onClick={() => setShowCreateForm((shown) => !shown)} className={primaryButton}>{showCreateForm ? "Tutup" : "+ Tambah anggota"}</button>
            </div>
          </div>

          <input
            type="search"
            value={search}
            onChange={(event) => { setSearch(event.target.value); setMemberPage(1); }}
            placeholder="Cari nama atau email anggota..."
            aria-label="Cari anggota"
            className={`${field} mt-4`}
          />

          {showCreateForm && (
            <form onSubmit={createMember} className="mt-4 grid items-end gap-3 rounded-2xl bg-emerald-50/70 p-4 md:grid-cols-[1fr_1fr_1fr_auto]">
              <label className="text-[12px] font-bold">Nama<input name="name" required maxLength={100} className={`${field} mt-1`} /></label>
              <label className="text-[12px] font-bold">Email<input name="email" type="email" required maxLength={255} className={`${field} mt-1`} /></label>
              <label className="text-[12px] font-bold">Password sementara<input name="password" type="password" required minLength={8} className={`${field} mt-1`} /></label>
              <button type="submit" className={primaryButton}>Buat akun</button>
            </form>
          )}

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[13px]">
              <thead className="border-b border-slate-100 text-[12px] text-[#7b8a82]">
                <tr><th className="py-3 font-semibold">Anggota</th><th className="font-semibold">Bergabung</th><th className="font-semibold">Status</th><th className="text-right font-semibold">Aksi</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {members.map((member) => (
                  <tr key={member.id}>
                    <td className="py-3"><strong className="block">{member.name}</strong><span className="text-[11.5px] text-[#7b8a82]">{member.email}</span></td>
                    <td>{new Date(member.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</td>
                    <td><span className={`${pill} ${statusStyle[member.status]}`}>{member.status === "active" ? "Aktif" : member.status === "suspended" ? "Ditangguhkan" : "Diblokir"}</span></td>
                    <td>
                      {member.status !== "blocked" && (
                        <div className="flex justify-end gap-2">
                          <button type="button" onClick={() => void updateMemberStatus(member)} className={softButton}>{member.status === "active" ? "Tangguhkan" : "Aktifkan"}</button>
                          <button type="button" onClick={() => void blockMember(member)} className={dangerButton}>Blokir</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {!members.length && <tr><td colSpan={4} className="py-10 text-center text-[#75857d]">{membersLoading ? "Memuat anggota..." : "Tidak ada anggota yang cocok."}</td></tr>}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#7b8a82]">
            <span>Menampilkan {memberTotal ? (memberPage - 1) * 25 + 1 : 0}–{Math.min(memberPage * 25, memberTotal)} dari {memberTotal}</span>
            <div className="flex gap-2">
              <button type="button" disabled={memberPage <= 1} onClick={() => setMemberPage((page) => page - 1)} className={softButton}>Sebelumnya</button>
              <button type="button" disabled={memberPage >= pageCount} onClick={() => setMemberPage((page) => page + 1)} className={softButton}>Berikutnya</button>
            </div>
          </div>
        </section>

        {/* AI Consultant */}
        <section id="reviews" className="mt-5 scroll-mt-32 lg:scroll-mt-24 rounded-[24px] border border-rose-100 bg-rose-50/60 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className={heading}><span className="text-[#fb6f92]" aria-hidden="true">✦</span> Monitoring AI Consultant</h2>
            <select aria-label="Filter tinjauan AI" value={reviewStatus} onChange={(event) => setReviewStatus(event.target.value)} className={select}>
              <option value="pending">Tertunda</option>
              <option value="flagged">Ditandai</option>
              <option value="approved">Disetujui</option>
              <option value="all">Semua</option>
            </select>
          </div>

          {/* Total request, success rate, dan API error masih data contoh */}
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Metric label="Total request AI" value="3.820" accent="bg-[#c4b5fd]" />
            <Metric label="Success rate" value="98,5%" accent="bg-[#2d8a4e]" />
            <Metric label="Tinjauan tertunda" value={stat(dashboard?.pending_ai_reviews)} accent="bg-[#facc15]" />
            <Metric label="API error" value="1,5%" accent="bg-[#fb6f92]" />
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            {reviews.map((review) => (
              <article key={review.id} className={card}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <strong className="block text-[14px]">Alokasi {new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" }).format(new Date(review.allocation_year, review.allocation_month - 1, 1))}</strong>
                    <span className="text-[11.5px] text-[#7b8a82]">ID tinjauan #{review.id}</span>
                  </div>
                  <span className={`${pill} ${statusStyle[review.review_status]}`}>{review.review_status === "pending" ? "Tertunda" : review.review_status === "approved" ? "Disetujui" : "Ditandai"}</span>
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
                  {([["Kebutuhan", review.needs_percent], ["Tabungan", review.savings_percent], ["Investasi", review.invest_percent]] as const).map(([label, value]) => (
                    <div key={label} className="rounded-xl bg-[#f2f8f3] py-2">
                      <dt className="text-[11px] text-[#7b8a82]">{label}</dt>
                      <dd className="text-[15px] font-extrabold">{moneyPercent(Number(value))}</dd>
                    </div>
                  ))}
                </dl>
                {Number(review.raw_percentages_valid) !== 1 && (
                  <p className="mt-3 rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                    ⚠ {review.raw_needs_percent == null && review.raw_savings_percent == null && review.raw_invest_percent == null
                      ? "Validasi output mentah AI gagal atau data mentah tidak tersedia."
                      : `Output mentah AI tidak valid (${review.raw_needs_percent ?? 0}% / ${review.raw_savings_percent ?? 0}% / ${review.raw_invest_percent ?? 0}%).`}
                  </p>
                )}
                {review.review_note && <p className="mt-3 rounded-lg bg-rose-50/70 px-2.5 py-1.5 text-[12px] font-medium text-rose-700">Catatan: {review.review_note}</p>}
                {review.review_status === "pending" && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" onClick={() => void reviewAllocation(review)} className={softButton}>Setujui hasil</button>
                    <button type="button" onClick={() => flagReview(review)} className={dangerButton}>Tandai untuk diperiksa</button>
                  </div>
                )}
              </article>
            ))}
            {!reviews.length && <p className={`${card} text-center text-[13px] text-[#75857d] lg:col-span-2`}>{reviewsLoading ? "Memuat tinjauan..." : "Tidak ada hasil AI pada filter ini."}</p>}
          </div>
        </section>

        {/* Notifikasi */}
        <section id="notifications" className="mt-5 grid scroll-mt-32 lg:scroll-mt-24 grid-cols-1 gap-5 lg:grid-cols-12">
          <form onSubmit={sendNotification} className={`${card} space-y-3 lg:col-span-5`}>
            <h2 className={heading}>Kirim pengumuman</h2>
            <p className="text-[12px] text-[#7b8a82]">Dikirim ke seluruh pengguna</p>
            <label className="block text-[12px] font-bold">Judul<input value={notificationTitle} onChange={(event) => setNotificationTitle(event.target.value)} placeholder="Contoh: Pemeliharaan sistem" className={`${field} mt-1`} /></label>
            <label className="block text-[12px] font-bold">Isi pesan<textarea rows={4} value={notificationBody} onChange={(event) => setNotificationBody(event.target.value)} placeholder="Tulis informasi untuk pengguna..." className={`${field} mt-1`} /></label>
            <button type="submit" className={primaryButton}>Kirim pengumuman</button>
          </form>
          <article className={`${card} lg:col-span-7`}>
            <h2 className={heading}>Riwayat notifikasi</h2>
            <ul className="mt-4 max-h-80 space-y-4 overflow-y-auto">
              {notificationHistory.map((item, index) => (
                <li key={`${item.title}-${index}`} className="flex gap-3.5">
                  <span className={`h-10 w-10 shrink-0 rounded-full ${item.target === "Sistem" ? "bg-[#ddd6fe]" : "bg-[#f5c4e2]"}`} aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-[14px] font-bold">{item.title}</p>
                    <p className="text-[12px] text-[#56675e]">{item.body}</p>
                    <p className="text-[11px] text-[#8a9890]">{item.target}, {item.sent}</p>
                  </div>
                </li>
              ))}
              {!notificationHistory.length && <li className="text-[13px] text-[#75857d]">Belum ada notifikasi.</li>}
            </ul>
          </article>
        </section>

        {/* Sistem (data contoh) dan pengaturan */}
        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {[
            { id: "system", title: "Status layanan", rows: [["Backend server", "Online"], ["Database", "Terhubung"], ["API AI Consultant", "Berjalan"]] },
            { id: "logs", title: "Log dan backup", rows: [["Backup database", "21 Nov, 02.00"], ["Error aplikasi 24 jam", "2 kejadian"], ["Login admin terakhir", "Baru saja"]] },
            { id: "settings", title: "Pengaturan akun", rows: [["Nama", adminName], ["Role", "Admin"], ["Status akun", "Aktif"]] },
          ].map((panel) => (
            <section key={panel.id} id={panel.id} className={`${card} scroll-mt-32 lg:scroll-mt-24`}>
              <h2 className={heading}>{panel.title}</h2>
              <dl className="mt-4 space-y-3 text-[12.5px]">
                {panel.rows.map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-3">
                    <dt className="text-[#6d7d74]">{label}</dt>
                    <dd className="font-bold">{value}</dd>
                  </div>
                ))}
              </dl>
              {panel.id === "settings" && <button type="button" className={`${primaryButton} mt-4`}>Ubah password</button>}
            </section>
          ))}
        </div>

        {pendingAction && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#10241a]/45 p-4 backdrop-blur-sm">
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="admin-action-title"
              className="w-full max-w-md rounded-[24px] border border-white/80 bg-white p-6 shadow-[0_24px_70px_rgba(16,36,26,0.2)]"
            >
              <form onSubmit={confirmPendingAction}>
                <h2 id="admin-action-title" className={heading}>{actionTitle}</h2>
                <p className="mt-2 text-[13px] leading-relaxed text-[#56675e]">
                  {pendingAction.kind === "suspend"
                    ? `Akun ${actionTarget} tidak dapat masuk sampai diaktifkan kembali.`
                    : pendingAction.kind === "block"
                      ? `Akun ${actionTarget} akan diblokir.`
                      : `${actionTarget} akan ditandai untuk pemeriksaan.`}
                </p>

                {(pendingAction.kind === "suspend" || pendingAction.kind === "flag-review") && (
                  <label className="mt-4 block text-[12px] font-bold text-[#34483b]">
                    Alasan {pendingAction.kind === "suspend" ? "penangguhan (opsional)" : "penandaan"}
                    <textarea
                      autoFocus
                      value={actionReason}
                      onChange={(event) => setActionReason(event.target.value)}
                      maxLength={pendingAction.kind === "suspend" ? 255 : 1000}
                      required={pendingAction.kind === "flag-review"}
                      rows={3}
                      className={`${field} mt-1 resize-y`}
                      placeholder={pendingAction.kind === "suspend" ? "Tambahkan alasan jika diperlukan" : "Jelaskan alasan hasil ini perlu diperiksa"}
                    />
                  </label>
                )}

                {error && <p role="alert" className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-[12px] font-semibold text-rose-700">{error}</p>}

                <div className="mt-5 flex justify-end gap-2">
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => {
                      setPendingAction(null);
                      setActionReason("");
                      setError("");
                    }}
                    className={softButton}
                  >
                    Batal
                  </button>
                  <button type="submit" disabled={actionLoading} className={dangerButton}>
                    {actionLoading ? "Memproses..." : pendingAction.kind === "flag-review" ? "Tandai" : pendingAction.kind === "block" ? "Blokir akun" : "Tangguhkan"}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
