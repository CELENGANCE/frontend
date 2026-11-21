"use client";

import axios from "axios";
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

function fetchAdminData(search: string, memberStatus: string, memberPage: number, reviewStatus: string) {
  return Promise.all([
    adminApi.dashboard(),
    adminApi.members({ search, status: memberStatus || undefined, page: memberPage }),
    adminApi.aiReviews(reviewStatus),
    adminApi.notifications(),
  ]);
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [dashboard, setDashboard] = useState<AdminDashboard>();
  const [members, setMembers] = useState<AdminMember[]>([]);
  const [reviews, setReviews] = useState<AdminAiReview[]>([]);
  const [search, setSearch] = useState("");
  const [memberPage, setMemberPage] = useState(1);
  const [memberTotal, setMemberTotal] = useState(0);
  const [memberStatus, setMemberStatus] = useState("");
  const [reviewStatus, setReviewStatus] = useState("pending");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [adminName, setAdminName] = useState("Administrator");
  const [notificationTitle, setNotificationTitle] = useState("");
  const [notificationBody, setNotificationBody] = useState("");
  const [notificationHistory, setNotificationHistory] = useState([
    { title: "Pemeliharaan sistem", body: "Layanan akan dipelihara pukul 23.00 WIB.", target: "Sistem", sent: "Hari ini, 09.00" },
    { title: "Fitur AI diperbarui", body: "Analisis keuangan kini memberikan rekomendasi lebih detail.", target: "Pengumuman admin", sent: "Kemarin, 14.30" },
  ]);

  const loadAdminData = useCallback(async () => {
    try {
      const [dashboardResponse, memberResponse, reviewResponse, notificationResponse] = await fetchAdminData(search, memberStatus, memberPage, reviewStatus);
      setError("");
      setDashboard(dashboardResponse.data.data);
      setMembers(memberResponse.data.data.members);
      setMemberTotal(memberResponse.data.data.total);
      setReviews(reviewResponse.data.data);
      setNotificationHistory(notificationResponse.data.data.map((item) => ({
        title: item.title,
        body: item.body,
        target: item.source === "system" ? "Sistem" : "Pengumuman admin · Semua pengguna",
        sent: new Intl.DateTimeFormat("id-ID", { dateStyle: "short", timeStyle: "short" }).format(new Date(item.created_at)),
      })));
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, "Gagal memuat data panel admin."));
      if (axios.isAxiosError(requestError) && requestError.response?.status === 401) {
        localStorage.removeItem("celengance_token");
        localStorage.removeItem("celengance_user");
        router.replace("/");
      }
    } finally {
      setLoading(false);
    }
  }, [memberPage, memberStatus, reviewStatus, router, search]);

  useEffect(() => {
    const token = localStorage.getItem("celengance_token");
    const user = localStorage.getItem("celengance_user");
    if (!token || !user) {
      router.replace("/");
      return;
    }
    try {
      const parsed = JSON.parse(user) as { name?: string; role?: string };
      if (parsed.name) {
        void Promise.resolve().then(() => setAdminName(parsed.name || "Administrator"));
      }
      if (parsed.role !== "admin") {
        localStorage.removeItem("celengance_token");
        localStorage.removeItem("celengance_user");
        router.replace("/");
        return;
      }
    } catch {
      localStorage.removeItem("celengance_token");
      localStorage.removeItem("celengance_user");
      router.replace("/");
      return;
    }
    void fetchAdminData(search, memberStatus, memberPage, reviewStatus)
      .then(([dashboardResponse, memberResponse, reviewResponse, notificationResponse]) => {
        setDashboard(dashboardResponse.data.data);
        setMembers(memberResponse.data.data.members);
        setMemberTotal(memberResponse.data.data.total);
        setReviews(reviewResponse.data.data);
        setNotificationHistory(notificationResponse.data.data.map((item) => ({
          title: item.title,
          body: item.body,
          target: item.source === "system" ? "Sistem" : "Pengumuman admin · Semua pengguna",
          sent: new Intl.DateTimeFormat("id-ID", { dateStyle: "short", timeStyle: "short" }).format(new Date(item.created_at)),
        })));
        setError("");
      })
      .catch((requestError: unknown) => {
        setError(getApiErrorMessage(requestError, "Gagal memuat data panel admin."));
        if (axios.isAxiosError(requestError) && requestError.response?.status === 401) {
          localStorage.removeItem("celengance_token");
          localStorage.removeItem("celengance_user");
          router.replace("/");
        }
      })
      .finally(() => setLoading(false));
  }, [memberPage, memberStatus, reviewStatus, router, search]);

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
      await loadAdminData();
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, "Gagal membuat akun anggota."));
    }
  }

  async function updateMemberStatus(member: AdminMember) {
    const nextStatus: AdminMember["status"] = member.status === "active" ? "suspended" : "active";
    const promptedReason = nextStatus === "active" ? "" : window.prompt("Alasan penangguhan (opsional):");
    if (promptedReason === null) return;
    const reason = promptedReason ?? "";
    setError("");
    setNotice("");
    try {
      await adminApi.setMemberStatus(member.id, nextStatus, reason);
      setNotice(`Status ${member.name} diperbarui menjadi ${nextStatus}.`);
      await loadAdminData();
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, "Gagal memperbarui status anggota."));
    }
  }

  async function blockMember(member: AdminMember) {
    if (!window.confirm(`Blokir akun ${member.name}? Anggota tidak dapat masuk kembali.`)) return;
    setError("");
    setNotice("");
    try {
      await adminApi.blockMember(member.id);
      setNotice(`Akun ${member.name} berhasil diblokir.`);
      await loadAdminData();
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, "Gagal memblokir anggota."));
    }
  }

  async function reviewAllocation(review: AdminAiReview, status: "approved" | "flagged") {
    const note = status === "flagged" ? window.prompt("Masukkan alasan penandaan:") : "";
    if (status === "flagged" && !note?.trim()) return;
    setError("");
    setNotice("");
    try {
      await adminApi.reviewAi(review.id, status, note ?? "");
      setNotice("Tinjauan kualitas AI berhasil disimpan.");
      await loadAdminData();
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, "Gagal menyimpan tinjauan AI."));
    }
  }

  async function logout() {
    localStorage.removeItem("celengance_token");
    localStorage.removeItem("celengance_user");
    router.replace("/");
  }

  async function sendNotification(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!notificationTitle.trim() || !notificationBody.trim()) {
      setError("Judul dan isi notifikasi wajib diisi.");
      return;
    }
    try {
      await adminApi.sendNotification(notificationTitle.trim(), notificationBody.trim());
      setNotificationTitle("");
      setNotificationBody("");
      setNotice("Pengumuman berhasil dikirim ke seluruh pengguna.");
      await loadAdminData();
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, "Gagal mengirim pengumuman."));
    }
  }

  const pageCount = Math.max(1, Math.ceil(memberTotal / 25));

  return (
    <main className="admin-layout">
      <aside className="admin-sidebar">
        <div className="brand"><span className="brand-mark">✦</span><span>CELENGANCE</span></div>
        <div className="admin-side-label">ADMIN</div>
        <nav className="admin-nav" aria-label="Navigasi admin">
          <a className="selected" href="#overview"><span>▦</span><div><strong>Dashboard</strong><small>Ringkasan aplikasi</small></div></a>
          <a href="#members"><span>♙</span><div><strong>Users Management</strong><small>Pengelolaan pengguna</small></div></a>
          <a href="#reviews"><span>✦</span><div><strong>AI Consultant</strong><small>Monitoring layanan AI</small></div></a>
          <a href="#notifications"><span>♢</span><div><strong>Notifications</strong><small>Pengelolaan notifikasi</small></div></a>
          <a href="#system"><span>⌁</span><div><strong>System Monitoring</strong><small>Status sistem dan server</small></div></a>
          <a href="#settings"><span>⚙</span><div><strong>Settings</strong><small>Akun dan hak akses</small></div></a>
        </nav>
        <div className="admin-sidebar-bottom">
          <div className="admin-identity"><span className="admin-avatar">{adminName.charAt(0).toUpperCase()}</span><div><strong>{adminName}</strong><span>Admin</span></div></div>
          <button type="button" className="admin-logout" onClick={logout}>↪ <span>Keluar</span></button>
        </div>
      </aside>

      <section className="admin-content">
        <header className="admin-topbar">
          <div><p className="eyebrow">RUANG KERJA</p><h1>Panel Admin</h1></div>
          <button type="button" className="admin-refresh" onClick={() => void loadAdminData()}>↻ <span>Perbarui data</span></button>
        </header>
        {error && <p className="admin-alert error" role="alert">{error}</p>}
        {notice && <p className="admin-alert success" role="status">{notice}</p>}

        <section id="overview" className="admin-section">
          <div className="admin-section-heading">
            <div><p className="eyebrow">Celengance Admin</p><h2>Overview Dashboard</h2></div>
            <div className="admin-health"><span className="status-dot" />System Online<span className="admin-date" suppressHydrationWarning>{new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(new Date())}</span></div>
          </div>
          <div className="admin-stat-grid">
            {[
              ["Total pengguna", dashboard?.total_members, "♙", "green", "Data platform"],
              ["Pengguna aktif", dashboard?.active_members, "✓", "mint", "Status aktif"],
              ["Aktif hari ini", dashboard?.daily_active_members, "↗", "pink", "Aktivitas 24 jam"],
              ["Rencana tabungan aktif", dashboard?.active_savings_plans, "◎", "gold", "Sedang berjalan"],
              ["Tinjauan AI tertunda", dashboard?.pending_ai_reviews, "✦", "lavender", "Perlu pemeriksaan"],
              ["Keberhasilan goals", dashboard ? `${dashboard.goal_success_rate}%` : undefined, "↗", "blue", "Target tercapai"],
            ].map(([label, value, icon, color]) => <article className="admin-stat" key={String(label)}><span className={`admin-stat-icon ${color}`}>{icon}</span><div><span>{label}</span><strong>{loading ? "…" : value ?? 0}</strong></div></article>)}
          </div>
          <div className="admin-overview-panels">
            <article className="admin-chart-card">
              <div className="admin-panel-heading"><div><p className="eyebrow">Tujuh hari terakhir</p><h3>Aktivitas pengguna</h3></div><span className="admin-demo-badge">Aktivitas aktual</span></div>
              <div className="admin-chart" aria-label="Grafik aktivitas pengguna tujuh hari">
                {(() => {
                  const values = dashboard?.daily_active_members_trend ?? [];
                  const max = Math.max(1, ...values.map((item) => item.active_members));
                  return values.map((item) => (
                    <div className="admin-chart-column" key={item.date}>
                      <span className="admin-chart-value">{item.active_members}</span>
                      <div className="admin-chart-track"><span style={{ height: `${Math.max(8, item.active_members / max * 100)}%` }} /></div>
                      <small>{new Intl.DateTimeFormat("id-ID", { weekday: "short" }).format(new Date(`${item.date}T12:00:00`)).slice(0, 3)}</small>
                    </div>
                  ));
                })()}
              </div>
            </article>
            <article className="admin-activity-card">
              <div className="admin-panel-heading"><div><p className="eyebrow">Realtime</p><h3>Aktivitas terbaru</h3></div></div>
              <div className="admin-activity-list">
                <div><span className="admin-activity-icon mint">♙</span><p><strong>Pengguna baru mendaftar</strong><small>Aktivitas terbaru platform</small></p><time>10.30</time></div>
                <div><span className="admin-activity-icon lavender">✦</span><p><strong>Analisis AI berhasil diproses</strong><small>AI Finance Consultant</small></p><time>09.45</time></div>
                <div><span className="admin-activity-icon pink">⚙</span><p><strong>Pengguna memperbarui profil</strong><small>Informasi akun diperbarui</small></p><time>09.10</time></div>
              </div>
            </article>
          </div>
        </section>

        <section id="members" className="admin-section">
          <div className="admin-section-heading">
            <div><p className="eyebrow">AKUN PLATFORM</p><h2>Anggota <span className="admin-count">{memberTotal}</span></h2></div>
            <button type="button" className="admin-primary-button" onClick={() => setShowCreateForm((shown) => !shown)}>{showCreateForm ? "Tutup" : "+ Tambah anggota"}</button>
          </div>
          {showCreateForm && <form className="admin-create-form" onSubmit={createMember}><label>Nama<input name="name" required maxLength={100} /></label><label>Email<input name="email" type="email" required maxLength={255} /></label><label>Password sementara<input name="password" type="password" required minLength={8} /></label><button className="admin-primary-button">Buat akun</button></form>}
          <div className="admin-table-tools"><label className="admin-search">⌕ <input aria-label="Cari anggota" placeholder="Cari nama atau email..." value={search} onChange={(event) => { setSearch(event.target.value); setMemberPage(1); }} /></label><select aria-label="Filter status anggota" value={memberStatus} onChange={(event) => { setMemberStatus(event.target.value); setMemberPage(1); }}><option value="">Semua status</option><option value="active">Aktif</option><option value="suspended">Ditangguhkan</option><option value="blocked">Diblokir</option></select></div>
          <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>ANGGOTA</th><th>TANGGAL BERGABUNG</th><th>STATUS</th><th>AKSI</th></tr></thead><tbody>
            {members.map((member) => <tr key={member.id}><td><strong>{member.name}</strong><span>{member.email}</span></td><td>{new Date(member.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</td><td><span className={`admin-status ${member.status}`}>{member.status === "active" ? "Aktif" : member.status === "suspended" ? "Ditangguhkan" : "Diblokir"}</span></td><td>{member.status !== "blocked" && <div className="admin-member-actions"><button type="button" className="admin-row-action" onClick={() => void updateMemberStatus(member)}>{member.status === "active" ? "Tangguhkan" : "Aktifkan"}</button><button type="button" className="admin-row-action destructive" onClick={() => void blockMember(member)}>Blokir</button></div>}</td></tr>)}
            {!members.length && <tr><td className="admin-empty" colSpan={4}>{loading ? "Memuat anggota..." : "Tidak ada anggota yang cocok."}</td></tr>}
          </tbody></table></div>
          <div className="admin-pagination"><span>Menampilkan {memberTotal ? (memberPage - 1) * 25 + 1 : 0}–{Math.min(memberPage * 25, memberTotal)} dari {memberTotal}</span><div><button type="button" disabled={memberPage <= 1} onClick={() => setMemberPage((page) => page - 1)}>Sebelumnya</button><button type="button" disabled={memberPage >= pageCount} onClick={() => setMemberPage((page) => page + 1)}>Berikutnya</button></div></div>
        </section>

        <section id="reviews" className="admin-section">
          <div className="admin-section-heading"><div><p className="eyebrow">AI FINANCE CONSULTANT</p><h2>AI Consultant Monitoring</h2></div><select aria-label="Filter tinjauan AI" value={reviewStatus} onChange={(event) => setReviewStatus(event.target.value)}><option value="pending">Tertunda</option><option value="flagged">Ditandai</option><option value="approved">Disetujui</option><option value="all">Semua</option></select></div>
          <div className="admin-stat-grid admin-stat-grid-four">
            {[["Total AI requests", "3.820", "✦", "lavender"], ["Success rate", "98,5%", "✓", "mint"], ["Tinjauan tertunda", dashboard?.pending_ai_reviews ?? 0, "◷", "gold"], ["API error", "1,5%", "!", "pink"]].map(([label, value, icon, color]) => (
              <article className="admin-stat" key={label}><span className={`admin-stat-icon ${color}`}>{icon}</span><div><span>{label}</span><strong>{value}</strong></div></article>
            ))}
          </div>
          <div className="admin-review-list">
            {reviews.map((review) => <article className="admin-review-card" key={review.id}><div className="admin-review-top"><div><strong>Alokasi {new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" }).format(new Date(review.allocation_year, review.allocation_month - 1, 1))}</strong><span>ID tinjauan #{review.id}</span></div><span className={`admin-status ${review.review_status}`}>{review.review_status === "pending" ? "Tertunda" : review.review_status === "approved" ? "Disetujui" : "Ditandai"}</span></div><div className="admin-allocation"><span>Kebutuhan <strong>{moneyPercent(Number(review.needs_percent))}</strong></span><span>Tabungan <strong>{moneyPercent(Number(review.savings_percent))}</strong></span><span>Investasi <strong>{moneyPercent(Number(review.invest_percent))}</strong></span></div>{review.review_note && <p className="admin-review-note">Catatan: {review.review_note}</p>}{review.review_status === "pending" && <div className="admin-review-actions"><button type="button" onClick={() => void reviewAllocation(review, "approved")}>Setujui hasil</button><button type="button" onClick={() => void reviewAllocation(review, "flagged")}>Tandai untuk pemeriksaan</button></div>}</article>)}
            {!reviews.length && <div className="admin-empty-card">{loading ? "Memuat tinjauan..." : "Tidak ada hasil AI pada filter ini."}</div>}
          </div>
        </section>

        <section id="notifications" className="admin-section">
          <div className="admin-section-heading"><div><p className="eyebrow">COMMUNICATION CENTER</p><h2>Notifications</h2></div><span className="admin-demo-badge">Komposer demo</span></div>
          <div className="admin-notification-grid">
            <form className="admin-notification-form" onSubmit={sendNotification}>
              <div className="admin-notification-kind"><span>Pengumuman admin</span><small>Dikirim ke seluruh pengguna</small></div>
              <label>Judul notifikasi<input value={notificationTitle} onChange={(event) => setNotificationTitle(event.target.value)} placeholder="Contoh: Pemeliharaan sistem" /></label>
              <label>Isi pesan<textarea value={notificationBody} onChange={(event) => setNotificationBody(event.target.value)} placeholder="Tulis informasi untuk pengguna..." /></label>
              <button type="submit" className="admin-primary-button">Kirim pengumuman</button>
            </form>
            <article className="admin-history-card">
              <p className="eyebrow">RIWAYAT NOTIFIKASI</p>
              <h3>Pengumuman &amp; sistem</h3>
              <div className="admin-history-list">
                {notificationHistory.map((item, index) => (
                  <div key={`${item.title}-${index}`}>
                    <span className={`admin-history-icon ${item.target === "Sistem" ? "system" : "announcement"}`}>{item.target === "Sistem" ? "⌁" : "♢"}</span>
                    <p><strong>{item.title}</strong><small>{item.body}</small><em>{item.target} · {item.sent}</em></p>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </section>

        <section id="system" className="admin-section">
          <div className="admin-section-heading"><div><p className="eyebrow">INFRASTRUKTUR</p><h2>System Monitoring</h2></div><span className="admin-health"><span className="status-dot" />All systems operational</span></div>
          <div className="admin-feature-grid">
            <article className="admin-feature-card"><p className="eyebrow">SERVICE STATUS</p><h3>Status layanan</h3><div className="admin-status-list"><span><b>Backend server</b><em className="online">Online</em></span><span><b>Database</b><em className="online">Terhubung</em></span><span><b>API AI Consultant</b><em className="online">Berjalan</em></span></div></article>
            <article className="admin-feature-card"><p className="eyebrow">OPERASI TERBARU</p><h3>Log dan backup</h3><div className="admin-status-list"><span><b>Backup database</b><em>21 Nov, 02.00</em></span><span><b>Error aplikasi 24 jam</b><em>2 kejadian</em></span><span><b>Login admin terakhir</b><em>Baru saja</em></span></div></article>
          </div>
        </section>

        <section id="settings" className="admin-section">
          <div className="admin-section-heading"><div><p className="eyebrow">AKSES DAN AKUN</p><h2>Settings</h2></div></div>
          <div className="admin-feature-grid">
            <article className="admin-feature-card"><p className="eyebrow">PROFIL ADMIN</p><h3>{adminName}</h3><div className="admin-settings-list"><span><b>Role</b><em>Admin</em></span><span><b>Status akun</b><em>Aktif</em></span></div><button type="button" className="admin-primary-button">Ubah password</button></article>
          </div>
        </section>
      </section>
    </main>
  );
}
