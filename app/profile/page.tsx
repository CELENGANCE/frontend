"use client";

import { FormEvent, useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { dashboardApi, getApiErrorMessage, Profile } from "@/services/api";
import { ErrorState } from "@/components/ui";

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile>(); const [error, setError] = useState(""); const [saved, setSaved] = useState(false);
  useEffect(() => { dashboardApi.profile().then((response) => setProfile(response.data.data)).catch((e: unknown) => setError(getApiErrorMessage(e, "Gagal memuat profil."))); }, []);
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const form = new FormData(event.currentTarget); try { await dashboardApi.updateProfile({ name: String(form.get("name")), email: String(form.get("email")) }); setSaved(true); } catch (e: unknown) { setError(getApiErrorMessage(e, "Gagal menyimpan profil.")); } }
  return <AppShell><div className="page-heading"><div><p className="eyebrow">AKUN PRIBADI</p><h1>Profil</h1><p className="muted">Kelola informasi akunmu.</p></div></div>{error && <ErrorState message={error} />}{profile && <form className="panel profile-panel" onSubmit={submit}><div className="profile-large avatar">{String(profile.name).slice(0, 2).toUpperCase()}</div><label>Nama<input name="name" defaultValue={profile.name} required /></label><label>Email<input name="email" type="email" defaultValue={profile.email} required /></label>{saved && <p className="positive">Profil berhasil diperbarui.</p>}<button className="primary-button">Simpan perubahan</button></form>}</AppShell>;
}
