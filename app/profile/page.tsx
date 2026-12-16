"use client";

import { FormEvent, useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { AdminProfile, getApiErrorMessage, profileApi } from "@/services/api";
import { useRouter } from "next/navigation";

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(date);
}

function updateStoredProfile(data: { name: string; email: string }) {
  let storedUser: unknown = {};
  try {
    storedUser = JSON.parse(localStorage.getItem("celengance_user") || "{}");
  } catch {
    storedUser = {};
  }
  const existingUser =
    typeof storedUser === "object" &&
    storedUser !== null &&
    !Array.isArray(storedUser)
      ? storedUser
      : {};
  localStorage.setItem(
    "celengance_user",
    JSON.stringify({ ...existingUser, ...data, role: "admin" }),
  );
  window.dispatchEvent(new Event("celengance-user-updated"));
}

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    let isAdmin = false;
    try {
      const user = JSON.parse(localStorage.getItem("celengance_user") || "{}");
      isAdmin = user.role === "admin";
    } catch {
      isAdmin = false;
    }

    if (!isAdmin || !localStorage.getItem("celengance_token")) {
      router.replace("/");
      return () => {
        active = false;
      };
    }

    profileApi
      .get()
      .then((response) => {
        if (!active) return;
        const data = response.data.data;
        setProfile(data);
        setName(data.name);
        setEmail(data.email);
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(getApiErrorMessage(requestError, "Profil admin gagal dimuat."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = { name: name.trim(), email: email.trim().toLowerCase() };
    setSaving(true);
    setError("");
    setNotice("");

    try {
      await profileApi.update(data);
      updateStoredProfile(data);
      setName(data.name);
      setEmail(data.email);
      setProfile((current) => current && { ...current, ...data });
      setNotice("Profil admin berhasil diperbarui.");
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, "Perubahan profil gagal disimpan."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell>
      <div className="page-heading">
        <div>
          <p className="eyebrow">PENGATURAN ADMIN</p>
          <h1>Profil</h1>
          <p className="muted">Kelola nama dan email akun administrator.</p>
        </div>
      </div>

      {loading ? (
        <section className="panel admin-panel">Memuat profil admin...</section>
      ) : error && !profile ? (
        <section className="panel admin-panel">
          <p className="admin-message negative" role="alert">{error}</p>
        </section>
      ) : profile ? (
        <form className="panel admin-panel profile-panel" onSubmit={saveProfile}>
          <div className="avatar profile-large" aria-hidden="true">
            {name.slice(0, 1).toUpperCase()}
          </div>
          <h3>Informasi akun</h3>
          <p className="muted">Perubahan akan langsung disimpan ke akun Anda.</p>

          <label>
            Nama
            <input
              autoComplete="name"
              maxLength={100}
              onChange={(event) => setName(event.target.value)}
              required
              value={name}
            />
          </label>
          <label>
            Email
            <input
              autoComplete="email"
              maxLength={255}
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>

          <div className="profile-row">
            <span>Peran</span>
            <strong>Administrator</strong>
          </div>
          <div className="profile-row">
            <span>Terdaftar sejak</span>
            <strong>{formatDate(profile.created_at)}</strong>
          </div>

          {error && <p className="admin-message negative" role="alert">{error}</p>}
          {notice && <p className="admin-message positive" role="status">{notice}</p>}
          <button className="primary-button" disabled={saving}>
            {saving ? "Menyimpan..." : "Simpan perubahan"}
          </button>
        </form>
      ) : null}
    </AppShell>
  );
}
