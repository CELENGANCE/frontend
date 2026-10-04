"use client";

import { useMemo, useState } from "react";
import AppShell from "@/components/AppShell";

type Goal = {
  id: number;
  name: string;
  category: string;
  current: number;
  target: number;
  image: string;
  deadline: string;
};

const initialGoals: Goal[] = [
  {
    id: 1,
    name: "Erok",
    category: "Vehicle",
    current: 24000000,
    target: 33000000,
    image: "🏍️",
    deadline: "2027-06-30",
  },
  {
    id: 2,
    name: "Jersey Emyu",
    category: "Clothing",
    current: 0,
    target: 1200000,
    image: "👕",
    deadline: "2027-01-31",
  },
  {
    id: 3,
    name: "Animal Farm",
    category: "Book",
    current: 0,
    target: 45000,
    image: "📕",
    deadline: "2026-12-31",
  },
  {
    id: 4,
    name: "Dust La Stella",
    category: "Clothing",
    current: 138000,
    target: 999000,
    image: "👚",
    deadline: "2027-02-28",
  },
  {
    id: 5,
    name: "Kuku Funky",
    category: "Other",
    current: 0,
    target: 100000,
    image: "💅",
    deadline: "2026-12-15",
  },
  {
    id: 6,
    name: "Hacipupu",
    category: "Other",
    current: 0,
    target: 475000,
    image: "🧸",
    deadline: "2027-01-15",
  },
];

const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

const formatShortRupiah = (value: number) =>
  `Rp${new Intl.NumberFormat("id-ID").format(value)}`;

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>(initialGoals);
  const [selectedId, setSelectedId] = useState(4);

  const [showNewGoal, setShowNewGoal] = useState(false);
  const [showDeposit, setShowDeposit] = useState(false);

  const [depositAmount, setDepositAmount] = useState("");
  const [newGoalName, setNewGoalName] = useState("");
  const [newGoalCategory, setNewGoalCategory] = useState("Other");
  const [newGoalTarget, setNewGoalTarget] = useState("");

  const selectedGoal =
    goals.find((goal) => goal.id === selectedId) ?? goals[0];

  const totalSaved = useMemo(
    () => goals.reduce((sum, goal) => sum + goal.current, 0),
    [goals]
  );

  const balance = 24000000;

  const progress = selectedGoal
    ? Math.min(
        100,
        Math.round(
          (selectedGoal.current / selectedGoal.target) * 100
        )
      )
    : 0;

  const remaining = selectedGoal
    ? Math.max(selectedGoal.target - selectedGoal.current, 0)
    : 0;

  function handleDeposit() {
    const amount = Number(depositAmount);

    if (!amount || amount <= 0) return;

    setGoals((currentGoals) =>
      currentGoals.map((goal) =>
        goal.id === selectedGoal.id
          ? {
              ...goal,
              current: Math.min(
                goal.current + amount,
                goal.target
              ),
            }
          : goal
      )
    );

    setDepositAmount("");
    setShowDeposit(false);
  }

  function handleCreateGoal() {
    const target = Number(newGoalTarget);

    if (!newGoalName.trim() || !target || target <= 0) {
      return;
    }

    const newGoal: Goal = {
      id: Date.now(),
      name: newGoalName.trim(),
      category: newGoalCategory,
      current: 0,
      target,
      image: "🎯",
      deadline: "2027-12-31",
    };

    setGoals((currentGoals) => [
      ...currentGoals,
      newGoal,
    ]);

    setSelectedId(newGoal.id);

    setNewGoalName("");
    setNewGoalTarget("");
    setNewGoalCategory("Other");
    setShowNewGoal(false);
  }

  return (
    <AppShell>
      <div className="goals-page">

        {/* =========================
            PAGE HEADER
        ========================= */}
        <div className="goals-heading">
          <div>
            <p className="eyebrow">Goal Highlights</p>

            <h1>Hello, Amril</h1>

            <p className="goals-subtitle">
              Turn dreams into balance
            </p>
          </div>

          <div className="goals-balance">
            <span>Current Balance</span>

            <strong>
              {formatRupiah(balance)}
            </strong>
          </div>

          <button
            type="button"
            className="primary-button goals-new-button"
            onClick={() => setShowNewGoal(true)}
          >
            + New Goal
          </button>
        </div>

        {/* =========================
            MAIN CONTENT
        ========================= */}
        <div className="goals-layout">

          {/* =========================
              LEFT — GOAL HIGHLIGHTS
          ========================= */}
          <section className="goal-highlights">

            <div className="section-header">
              <div>
                <span className="section-kicker">
                  My Goals
                </span>

                <h2>Your goals</h2>
              </div>

              <span className="goal-count">
                {goals.length} goals
              </span>
            </div>

            <div className="goal-grid">

              {goals.map((goal) => {
                const goalProgress = Math.min(
                  100,
                  Math.round(
                    (goal.current / goal.target) * 100
                  )
                );

                return (
                  <button
                    type="button"
                    key={goal.id}
                    className={`goal-card ${
                      selectedGoal.id === goal.id
                        ? "selected"
                        : ""
                    }`}
                    onClick={() =>
                      setSelectedId(goal.id)
                    }
                  >

                    <div className="goal-image">
                      {goal.image}
                    </div>

                    <div className="goal-card-content">

                      <span className="goal-category">
                        {goal.category}
                      </span>

                      <strong className="goal-name">
                        {goal.name}
                      </strong>

                      <div className="goal-card-progress">

                        <div>
                          <span>
                            {goalProgress}%
                          </span>

                          <span>
                            {formatShortRupiah(
                              goal.current
                            )}
                          </span>
                        </div>

                        <div className="progress-track">
                          <div
                            className="progress-fill"
                            style={{
                              width: `${goalProgress}%`,
                            }}
                          />
                        </div>

                        <small>
                          {formatShortRupiah(
                            goal.target
                          )}
                        </small>

                      </div>
                    </div>

                    <span className="goal-menu">
                      ⋮
                    </span>

                  </button>
                );
              })}

            </div>
          </section>

          {/* =========================
              RIGHT — GOAL PROGRESS
          ========================= */}
          <section className="goal-progress-panel">

            <div className="section-header">

              <div>
                <span className="section-kicker">
                  Goal Progress
                </span>

                <h2>
                  {selectedGoal.name}
                </h2>
              </div>

              <button
                type="button"
                className="secondary-button"
                onClick={() =>
                  setShowDeposit(true)
                }
              >
                + Add Savings
              </button>

            </div>

            {/* GOAL DETAIL */}
            <div className="goal-detail-card">

              <div className="goal-detail-main">

                <div className="goal-detail-image">
                  {selectedGoal.image}
                </div>

                <div className="goal-detail-info">

                  <span>
                    {selectedGoal.category}
                  </span>

                  <h3>
                    {selectedGoal.name}
                  </h3>

                  <div className="goal-detail-amount">
                    {formatShortRupiah(
                      selectedGoal.current
                    )}

                    <small>
                      /
                      {formatShortRupiah(
                        selectedGoal.target
                      )}
                    </small>
                  </div>

                </div>

                <div className="goal-percent">
                  {progress}%
                </div>

              </div>

              {/* SAVINGS PROGRESS */}
              <div className="savings-progress">

                <div className="savings-progress-header">
                  <strong>
                    Savings Progress
                  </strong>

                  <span>
                    {progress}%
                  </span>
                </div>

                <div className="large-progress-track">
                  <div
                    className="large-progress-fill"
                    style={{
                      width: `${progress}%`,
                    }}
                  />
                </div>

                <div className="savings-meta">

                  <span>
                    {formatShortRupiah(
                      selectedGoal.current
                    )}{" "}
                    saved
                  </span>

                  <span>
                    {formatShortRupiah(
                      remaining
                    )}{" "}
                    remaining
                  </span>

                </div>

              </div>

            </div>

            {/* TIPS + BALANCE */}
            <div className="goal-info-grid">

              {/* SAVING TIPS */}
              <div className="saving-tips-card">

                <div className="card-title">
                  <span>◉</span>
                  Saving Tips
                </div>

                <ul>
                  <li>
                    Mission: Save{" "}
                    {formatShortRupiah(
                      Math.ceil(
                        selectedGoal.target / 30
                      )
                    )}{" "}
                    per day.
                  </li>

                  <li>
                    Cut unnecessary subscriptions
                    and save more.
                  </li>

                  <li>
                    Skip eating out twice a week.
                  </li>

                  <li>
                    Take advantage of promotions
                    and discounts.
                  </li>
                </ul>

              </div>

              {/* BALANCE CHART */}
              <div className="balance-card">

                <div className="chart-header">

                  <div>
                    <span>Balance</span>

                    <strong>
                      {formatRupiah(balance)}
                    </strong>
                  </div>

                  <select defaultValue="This Year">
                    <option>
                      This Year
                    </option>

                    <option>
                      This Month
                    </option>
                  </select>

                </div>

                <div className="fake-chart">
                  <div className="chart-line" />

                  <div className="chart-labels">
                    <span>Jan</span>
                    <span>Feb</span>
                    <span>Mar</span>
                    <span>Apr</span>
                    <span>May</span>
                    <span>Jun</span>
                  </div>
                </div>

              </div>

            </div>

            {/* SAVINGS HISTORY */}
            <div className="savings-history">

              <div className="history-header">

                <div>
                  <span>Savings</span>

                  <strong>
                    Recent savings activity
                  </strong>
                </div>

                <select defaultValue="This Month">
                  <option>
                    This Month
                  </option>

                  <option>
                    This Year
                  </option>
                </select>

              </div>

              <div className="history-table">

                <div className="history-row history-head">
                  <span>
                    Transaction Type
                  </span>

                  <span>
                    Date &amp; Time
                  </span>

                  <span>
                    Amount
                  </span>
                </div>

                <div className="history-row">

                  <span>
                    <b className="transaction-icon">
                      +
                    </b>

                    Income —{" "}
                    {selectedGoal.name}
                  </span>

                  <span>
                    2026-09-05 · 09:17am
                  </span>

                  <strong>
                    {selectedGoal.current > 0
                      ? formatShortRupiah(
                          Math.min(
                            selectedGoal.current,
                            380000
                          )
                        )
                      : "Rp0"}
                  </strong>

                </div>

                <div className="history-row">

                  <span>
                    <b className="transaction-icon">
                      +
                    </b>

                    Income —{" "}
                    {selectedGoal.name}
                  </span>

                  <span>
                    2026-09-20 · 12:57pm
                  </span>

                  <strong>
                    {selectedGoal.current > 0
                      ? formatShortRupiah(
                          Math.min(
                            selectedGoal.current,
                            100000
                          )
                        )
                      : "Rp0"}
                  </strong>

                </div>

              </div>

              <div className="last-update">
                Last Update:{" "}
                <strong>
                  Sep 20 at 12:57pm
                </strong>
              </div>

            </div>

          </section>
        </div>
      </div>

      {/* =========================
          CREATE GOAL MODAL
      ========================= */}
      {showNewGoal && (
        <div
          className="modal-backdrop"
          onClick={() =>
            setShowNewGoal(false)
          }
        >
          <div
            className="modal-card"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <div className="modal-header">

              <div>
                <span className="section-kicker">
                  Goal
                </span>

                <h2>
                  Create New Goal
                </h2>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={() =>
                  setShowNewGoal(false)
                }
              >
                ×
              </button>

            </div>

            <label>
              Goal Name

              <input
                value={newGoalName}
                onChange={(event) =>
                  setNewGoalName(
                    event.target.value
                  )
                }
                placeholder="e.g. New Laptop"
              />
            </label>

            <label>
              Category

              <select
                value={newGoalCategory}
                onChange={(event) =>
                  setNewGoalCategory(
                    event.target.value
                  )
                }
              >
                <option>
                  Vehicle
                </option>

                <option>
                  Clothing
                </option>

                <option>
                  Book
                </option>

                <option>
                  Electronics
                </option>

                <option>
                  Travel
                </option>

                <option>
                  Other
                </option>
              </select>
            </label>

            <label>
              Target Amount

              <input
                type="number"
                value={newGoalTarget}
                onChange={(event) =>
                  setNewGoalTarget(
                    event.target.value
                  )
                }
                placeholder="999000"
              />
            </label>

            <button
              type="button"
              className="primary-button modal-submit"
              onClick={handleCreateGoal}
            >
              Create Goal
            </button>

          </div>
        </div>
      )}

      {/* =========================
          ADD SAVINGS MODAL
      ========================= */}
      {showDeposit && (
        <div
          className="modal-backdrop"
          onClick={() =>
            setShowDeposit(false)
          }
        >
          <div
            className="modal-card"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <div className="modal-header">

              <div>
                <span className="section-kicker">
                  Savings
                </span>

                <h2>
                  Add Savings
                </h2>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={() =>
                  setShowDeposit(false)
                }
              >
                ×
              </button>

            </div>

            <p className="modal-description">
              Add money to your{" "}
              <strong>
                {selectedGoal.name}
              </strong>{" "}
              goal.
            </p>

            <label>
              Amount

              <input
                type="number"
                value={depositAmount}
                onChange={(event) =>
                  setDepositAmount(
                    event.target.value
                  )
                }
                placeholder="100000"
              />
            </label>

            <button
              type="button"
              className="primary-button modal-submit"
              onClick={handleDeposit}
            >
              Add Savings
            </button>

          </div>
        </div>
      )}
    </AppShell>
  );
}

