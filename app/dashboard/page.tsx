"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/AppShell";
import {
  dashboardApi,
  getApiErrorMessage,
  Summary,
} from "@/services/api";
import { ErrorState, formatCurrency } from "@/components/ui";

type DemoGoal = {
  name: string;
  current: number;
  target: number;
  percentage: number;
  deadline: string;
};

type DemoTransaction = {
  icon: string;
  name: string;
  category: string;
  amount: number;
  type: "income" | "expense";
};

const demoGoals: DemoGoal[] = [
  {
    name: "Emergency Fund",
    current: 1800000,
    target: 3000000,
    percentage: 60,
    deadline: "Dec 2026",
  },
  {
    name: "New Laptop",
    current: 2400000,
    target: 5000000,
    percentage: 48,
    deadline: "Mar 2027",
  },
];

const demoTransactions: DemoTransaction[] = [
  {
    icon: "↗",
    name: "Monthly Salary",
    category: "Income",
    amount: 12500000,
    type: "income",
  },
  {
    icon: "↘",
    name: "Food & Dining",
    category: "Food",
    amount: 850000,
    type: "expense",
  },
  {
    icon: "↘",
    name: "Transportation",
    category: "Transport",
    amount: 450000,
    type: "expense",
  },
  {
    icon: "↘",
    name: "Entertainment",
    category: "Entertainment",
    amount: 320000,
    type: "expense",
  },
];

export default function DashboardPage() {
  const [data, setData] = useState<Summary>();
  const [error, setError] = useState("");
  const [isDemo, setIsDemo] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("celengance_token");

    if (token === "demo-token") {
      setIsDemo(true);

      setData({
        balance: 4200000,
        income: 12500000,
        expense: 8300000,
        active_goals: 2,
      });

      return;
    }

    dashboardApi
      .summary()
      .then((response) => setData(response.data.data))
      .catch((e: unknown) =>
        setError(
          getApiErrorMessage(
            e,
            "Failed to load financial summary."
          )
        )
      );
  }, []);

  if (error) {
    return (
      <AppShell>
        <ErrorState message={error} />
      </AppShell>
    );
  }

  if (!data) {
    return (
      <AppShell>
        <p className="muted">Loading financial summary...</p>
      </AppShell>
    );
  }

  const savings = data.income - data.expense;
  const savingsRate =
    data.income > 0
      ? Math.round((savings / data.income) * 100)
      : 0;

  return (
    <AppShell>
      <div className="page-heading">
        <div>
          <p className="eyebrow">FINANCIAL OVERVIEW</p>

          <h1>Good morning, Celengance User.</h1>

          <p className="muted">
            Here is your financial overview for this month.
          </p>
        </div>

        <button className="primary-button">
          + Add Transaction
        </button>
      </div>

      {/* Balance */}
      <section className="hero-card">
        <div>
          <p className="card-label">TOTAL BALANCE</p>

          <h2>{formatCurrency(data.balance)}</h2>

          <p className="trend">
            +12.4% <span>from last month</span>
          </p>
        </div>

        <div className="sparkline" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
      </section>

      {/* Main statistics */}
      <div className="stat-grid">
        <article className="stat-card">
          <span className="stat-icon income">↗</span>

          <div>
            <p className="card-label">MONTHLY INCOME</p>

            <strong>{formatCurrency(data.income)}</strong>

            <small className="positive">
              +8.2% from last month
            </small>
          </div>
        </article>

        <article className="stat-card">
          <span className="stat-icon expense">↘</span>

          <div>
            <p className="card-label">MONTHLY EXPENSES</p>

            <strong>{formatCurrency(data.expense)}</strong>

            <small className="negative">
              +4.6% from last month
            </small>
          </div>
        </article>

        <article className="stat-card">
          <span className="stat-icon saving">✦</span>

          <div>
            <p className="card-label">MONTHLY SAVINGS</p>

            <strong>{formatCurrency(savings)}</strong>

            <small className="positive">
              {savingsRate}% savings rate
            </small>
          </div>
        </article>
      </div>

      {/* Financial health + goals */}
      <div className="section-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">FINANCIAL HEALTH</p>
              <h3>Your financial health</h3>
            </div>

            <strong className="positive">82 / 100</strong>
          </div>

          <div className="progress">
            <span style={{ width: "82%" }} />
          </div>

          <p className="muted">
            Your spending is currently under control.
            Keep building your savings to improve your score.
          </p>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">GOALS</p>
              <h3>Goal progress</h3>
            </div>

            <a href="/goals" className="text-button">
              View all
            </a>
          </div>

          {demoGoals.map((goal) => (
            <div className="goal-item" key={goal.name}>
              <div className="goal-title">
                <div className="goal-emoji">◎</div>

                <div>
                  <strong>{goal.name}</strong>

                  <span>{goal.deadline}</span>
                </div>

                <b>{goal.percentage}%</b>
              </div>

              <div className="progress">
                <span
                  style={{
                    width: `${goal.percentage}%`,
                  }}
                />
              </div>

              <small>
                {formatCurrency(goal.current)} of{" "}
                {formatCurrency(goal.target)}
              </small>
            </div>
          ))}
        </section>
      </div>

      {/* AI Recommendation */}
      <section className="insight">
        <span>✦</span>

        <div>
          <strong>AI Recommendation</strong>

          <p>
            Your current savings rate is healthy. Consider
            reducing entertainment spending by around 10%
            this month and redirecting the difference toward
            your Emergency Fund.
          </p>
        </div>
      </section>

      {/* Investment / savings overview */}
      <div className="stat-grid">
        <article className="stat-card">
          <span className="stat-icon saving">↗</span>

          <div>
            <p className="card-label">SAVINGS RATE</p>

            <strong>{savingsRate}%</strong>

            <small>Of monthly income</small>
          </div>
        </article>

        <article className="stat-card">
          <span className="stat-icon saving">◆</span>

          <div>
            <p className="card-label">INVESTMENTS</p>

            <strong>{formatCurrency(6100000)}</strong>

            <small className="positive">
              +6.8% this month
            </small>
          </div>
        </article>

        <article className="stat-card">
          <span className="stat-icon income">◎</span>

          <div>
            <p className="card-label">ACTIVE GOALS</p>

            <strong>{data.active_goals}</strong>

            <small>2 goals in progress</small>
          </div>
        </article>
      </div>

      {/* Recent transactions */}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <p className="eyebrow">ACTIVITY</p>

            <h3>Recent transactions</h3>
          </div>

          <a href="/transactions" className="text-button">
            View all
          </a>
        </div>

        <div className="transaction-list">
          {demoTransactions.map((transaction) => (
            <div
              className="transaction-row"
              key={`${transaction.name}-${transaction.amount}`}
            >
              <span
                className={
                  transaction.type === "expense"
                    ? "transaction-icon expense"
                    : "transaction-icon"
                }
              >
                {transaction.icon}
              </span>

              <div className="transaction-name">
                <strong>{transaction.name}</strong>

                <span>{transaction.category}</span>
              </div>

              <strong
                className={
                  transaction.type === "expense"
                    ? "negative"
                    : "positive"
                }
              >
                {transaction.type === "expense" ? "-" : "+"}
                {formatCurrency(transaction.amount)}
              </strong>
            </div>
          ))}
        </div>
      </section>

      {/* Demo notice */}
      {isDemo && (
        <p
          className="muted"
          style={{
            marginTop: "18px",
            textAlign: "center",
            fontSize: "10px",
          }}
        >
          Demo mode — dashboard data is sample data and is
          not connected to the backend.
        </p>
      )}
    </AppShell>
  );
}