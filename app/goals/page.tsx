"use client";

import { FormEvent, useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import { getApiErrorMessage, Goal, goalsApi } from "@/services/api";
import { ErrorState, formatCurrency } from "@/components/ui";

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]); const [showForm, setShowForm] = useState(false); const [error, setError] = useState("");
  const load = () => goalsApi.list().then((response) => setGoals(response.data.data)).catch((e: unknown) => setError(getApiErrorMessage(e, "Gagal memuat goals.")));
  useEffect(() => { load(); }, []);
  async function create(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const form = new FormData(event.currentTarget); try { await goalsApi.create({ name: String(form.get("name")), target_amount: Number(form.get("target_amount")), deadline: String(form.get("deadline")) }); setShowForm(false); load(); } catch (e: unknown) { setError(getApiErrorMessage(e, "Gagal membuat goal.")); } }
  async function deposit(goal: Goal) { const amount = Number(window.prompt("Jumlah setoran", "0")); if (!amount) return; try { await goalsApi.deposit(goal.id, amount); load(); } catch (e: unknown) { setError(getApiErrorMessage(e, "Gagal menambah setoran.")); } }
  return <AppShell><div className="page-heading"><div><p className="eyebrow">TARGET FINANSIAL</p><h1>Goals</h1><p className="muted">Bangun tujuan dan lihat progres tabunganmu.</p></div><button className="primary-button" onClick={() => setShowForm(true)}>＋ Goal baru</button></div>{error && <ErrorState message={error} />}<section className="goal-page"><div className="section-grid">{goals.map((goal) => <article className="panel goal-item" key={goal.id}><div className="goal-title"><span className="goal-emoji">◎</span><div><strong>{goal.name}</strong><span>Target {formatCurrency(Number(goal.target_amount))}</span></div><b>{goal.percentage}%</b></div><div className="progress"><span style={{ width: `${goal.percentage}%` }} /></div><small>{formatCurrency(Number(goal.current_amount))} terkumpul · Sisa {formatCurrency(Number(goal.remaining_amount))}</small><button className="text-button" onClick={() => deposit(goal)}>＋ Tambah dana</button></article>)}</div>{goals.length === 0 && <div className="panel"><p className="muted">Belum ada goal.</p></div>}</section>{showForm && <div className="modal-backdrop" onClick={() => setShowForm(false)}><form className="modal" onSubmit={create} onClick={(event) => event.stopPropagation()}><div className="modal-heading"><h3>Goal baru</h3><button type="button" className="close-button" onClick={() => setShowForm(false)}>×</button></div><label>Nama goal<input name="name" required placeholder="Dana darurat" /></label><label>Target nominal<input name="target_amount" type="number" min="1" required /></label><label>Deadline<input name="deadline" type="date" required /></label><button className="primary-button wide">Simpan goal</button></form></div>}</AppShell>;
}
