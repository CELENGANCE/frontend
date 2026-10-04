"use client";

import { useMemo, useState } from "react";
import AppShell from "@/components/AppShell";

type TransactionType = "Income" | "Expense";

type Transaction = {
  id: number;
  date: string;
  description: string;
  subtitle: string;
  category: string;
  type: TransactionType;
  amount: number;
};

const initialTransactions: Transaction[] = [
  {
    id: 1,
    date: "2026-09-20",
    description: "Starbucks",
    subtitle: "Iced Latte",
    category: "Food & Dining",
    type: "Expense",
    amount: 75000,
  },
  {
    id: 2,
    date: "2026-09-20",
    description: "Gojek",
    subtitle: "GoRide",
    category: "Transportation",
    type: "Expense",
    amount: 32000,
  },
  {
    id: 3,
    date: "2026-09-19",
    description: "Salary",
    subtitle: "September Salary",
    category: "Income",
    type: "Income",
    amount: 12500000,
  },
  {
    id: 4,
    date: "2026-09-18",
    description: "Disney+",
    subtitle: "Subscription",
    category: "Entertainment",
    type: "Expense",
    amount: 54000,
  },
  {
    id: 5,
    date: "2026-09-18",
    description: "Tokopedia",
    subtitle: "Wireless Mouse",
    category: "Shopping",
    type: "Expense",
    amount: 250000,
  },
  {
    id: 6,
    date: "2026-09-17",
    description: "Shell",
    subtitle: "Fuel",
    category: "Transportation",
    type: "Expense",
    amount: 300000,
  },
  {
    id: 7,
    date: "2026-09-16",
    description: "McDonald's",
    subtitle: "Big Mac",
    category: "Food & Dining",
    type: "Expense",
    amount: 85000,
  },
];

const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

const formatShortRupiah = (value: number) =>
  `Rp ${new Intl.NumberFormat("id-ID").format(value)}`;

function formatDate(date: string) {
  const parsed = new Date(`${date}T00:00:00`);

  return {
    day: parsed.getDate().toString().padStart(2, "0"),
    month: parsed
      .toLocaleDateString("en-US", {
        month: "short",
      })
      .toUpperCase(),
  };
}

function categoryClass(category: string) {
  switch (category) {
    case "Food & Dining":
      return "category-food";

    case "Transportation":
      return "category-transport";

    case "Entertainment":
      return "category-entertainment";

    case "Shopping":
      return "category-shopping";

    case "Income":
      return "category-income";

    default:
      return "category-other";
  }
}

export default function TransactionsPage() {
  const [transactions, setTransactions] =
    useState<Transaction[]>(initialTransactions);

  const [search, setSearch] = useState("");
  const [month, setMonth] = useState("Sep 2026");
  const [category, setCategory] =
    useState("All Categories");

  const [showModal, setShowModal] = useState(false);

  const [newDescription, setNewDescription] =
    useState("");

  const [newSubtitle, setNewSubtitle] =
    useState("");

  const [newCategory, setNewCategory] =
    useState("Food & Dining");

  const [newType, setNewType] =
    useState<TransactionType>("Expense");

  const [newAmount, setNewAmount] =
    useState("");

  const monthlyIncome = useMemo(
    () =>
      transactions
        .filter((item) => item.type === "Income")
        .reduce((sum, item) => sum + item.amount, 0),
    [transactions]
  );

  const monthlyExpenses = useMemo(
    () =>
      transactions
        .filter((item) => item.type === "Expense")
        .reduce((sum, item) => sum + item.amount, 0),
    [transactions]
  );

  const balance = monthlyIncome - monthlyExpenses;

  const filteredTransactions = useMemo(() => {
    const query = search.toLowerCase().trim();

    return transactions.filter((item) => {
      const matchesSearch =
        !query ||
        item.description.toLowerCase().includes(query) ||
        item.subtitle.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);

      const matchesCategory =
        category === "All Categories" ||
        item.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [transactions, search, category]);

  function handleAddTransaction() {
    const amount = Number(newAmount);

    if (
      !newDescription.trim() ||
      !amount ||
      amount <= 0
    ) {
      return;
    }

    const transaction: Transaction = {
      id: Date.now(),
      date: new Date().toISOString().slice(0, 10),
      description: newDescription.trim(),
      subtitle:
        newSubtitle.trim() || "New transaction",
      category: newCategory,
      type: newType,
      amount,
    };

    setTransactions((current) => [
      transaction,
      ...current,
    ]);

    setNewDescription("");
    setNewSubtitle("");
    setNewCategory("Food & Dining");
    setNewType("Expense");
    setNewAmount("");
    setShowModal(false);
  }

  return (
    <AppShell>
      <div className="transactions-page">

        {/* =========================
            HEADER
        ========================= */}

        <div className="transactions-top">

          <div>
            <p className="transaction-date">
              Sunday, 20 September 2026
            </p>

            <h1>
              Transactions
            </h1>

            <p className="transaction-subtitle">
              Track and manage your financial activities
            </p>
          </div>

        </div>

        {/* =========================
            MAIN LAYOUT
        ========================= */}

        <div className="transactions-layout">

          {/* =========================
              LEFT SIDEBAR
          ========================= */}

          <aside className="transaction-sidebar">

            {/* BALANCE */}

            <div className="transaction-balance-card">

              <div className="balance-card-icon">
                $
              </div>

              <div>
                <span>
                  Current Balance
                </span>

                <strong>
                  {formatShortRupiah(balance)}
                </strong>
              </div>

              <span className="balance-mini-icon">
                ↗
              </span>

            </div>

            {/* INCOME */}

            <div className="transaction-stat-card income-card">

              <div className="stat-accent income-accent" />

              <div>
                <span>
                  Monthly Income
                </span>

                <strong>
                  {formatShortRupiah(monthlyIncome)}
                </strong>

                <small>
                  ↑ 8% from last month
                </small>
              </div>

            </div>

            {/* EXPENSE */}

            <div className="transaction-stat-card expense-card">

              <div className="stat-accent expense-accent" />

              <div>
                <span>
                  Monthly Expenses
                </span>

                <strong>
                  {formatShortRupiah(monthlyExpenses)}
                </strong>

                <small>
                  ↑ 8% from last month
                </small>
              </div>

            </div>

            {/* AI ASSISTANT */}

            <div className="ai-assistant-card">

              <div className="ai-title">
                <span className="ai-title-icon">
                  ✦
                </span>

                AI Assistant
              </div>

              <div className="ai-glow">
                <div className="ai-glow-core" />
              </div>

              <p className="ai-greeting">
                Hi, Amril!
              </p>

              <p className="ai-description">
                I can help you understand your
                transactions, find spending patterns,
                or give personalized suggestions.
              </p>

              <div className="ai-suggestions">

                <button
                  type="button"
                  onClick={() => {
                    setSearch("Food");
                  }}
                >
                  Why did my food spending increase?
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCategory("All Categories");
                    setSearch("");
                  }}
                >
                  Show my expenses this month
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCategory("Shopping");
                  }}
                >
                  Give me a saving tip
                </button>

              </div>

              <div className="ai-input">

                <span>
                  Attach
                </span>

                <input
                  placeholder="Ask AI..."
                />

                <button
                  type="button"
                  aria-label="Send"
                >
                  →
                </button>

              </div>

            </div>

          </aside>

          {/* =========================
              RIGHT CONTENT
          ========================= */}

          <main className="transactions-content">

            {/* FILTER BAR */}

            <div className="transaction-filter-bar">

              <div className="transaction-search">

                <span>
                  ⌕
                </span>

                <input
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  placeholder="Search transactions, e.g. Starbucks, Gojek..."
                />

              </div>

              <select
                value={month}
                onChange={(event) =>
                  setMonth(event.target.value)
                }
                className="transaction-filter"
              >
                <option>
                  Sep 2026
                </option>

                <option>
                  Aug 2026
                </option>

                <option>
                  Jul 2026
                </option>

                <option>
                  Jun 2026
                </option>
              </select>

              <select
                value={category}
                onChange={(event) =>
                  setCategory(event.target.value)
                }
                className="transaction-filter category-filter"
              >
                <option>
                  All Categories
                </option>

                <option>
                  Food & Dining
                </option>

                <option>
                  Transportation
                </option>

                <option>
                  Entertainment
                </option>

                <option>
                  Shopping
                </option>

                <option>
                  Income
                </option>

                <option>
                  Other
                </option>
              </select>

              <button
                type="button"
                className="add-transaction-button"
                onClick={() =>
                  setShowModal(true)
                }
              >
                + Add Transaction
              </button>

            </div>

            {/* TRANSACTION TABLE */}

            <section className="recent-transactions">

              <div className="recent-transactions-header">

                <div>
                  <h2>
                    Recent Transactions
                  </h2>
                </div>

                <span>
                  {filteredTransactions.length} transactions
                </span>

              </div>

              <div className="transaction-table">

                {/* TABLE HEADER */}

                <div className="transaction-table-head">

                  <span>
                    Date
                  </span>

                  <span>
                    Description
                  </span>

                  <span>
                    Category
                  </span>

                  <span>
                    Type
                  </span>

                  <span>
                    Amount
                  </span>

                </div>

                {/* TABLE BODY */}

                <div className="transaction-table-body">

                  {filteredTransactions.length === 0 ? (
                    <div className="transaction-empty">
                      <div>
                        No transactions found.
                      </div>

                      <small>
                        Try changing your search or filters.
                      </small>
                    </div>
                  ) : (
                    filteredTransactions.map(
                      (item) => {
                        const date =
                          formatDate(item.date);

                        return (
                          <div
                            className="transaction-row"
                            key={item.id}
                          >

                            {/* DATE */}

                            <div className="transaction-date-box">

                              <strong>
                                {date.day}
                              </strong>

                              <span>
                                {date.month}
                              </span>

                            </div>

                            {/* DESCRIPTION */}

                            <div className="transaction-description">

                              <div
                                className={`transaction-avatar ${categoryClass(
                                  item.category
                                )}`}
                              />

                              <div>

                                <strong>
                                  {item.description}
                                </strong>

                                <span>
                                  {item.subtitle}
                                </span>

                              </div>

                            </div>

                            {/* CATEGORY */}

                            <div>
                              <span
                                className={`transaction-category ${categoryClass(
                                  item.category
                                )}`}
                              >
                                {item.category}
                              </span>
                            </div>

                            {/* TYPE */}

                            <div
                              className={`transaction-type ${
                                item.type === "Income"
                                  ? "type-income"
                                  : "type-expense"
                              }`}
                            >
                              {item.type === "Income"
                                ? "↑"
                                : "↓"}{" "}
                              {item.type}
                            </div>

                            {/* AMOUNT */}

                            <div
                              className={`transaction-amount ${
                                item.type === "Income"
                                  ? "amount-income"
                                  : "amount-expense"
                              }`}
                            >
                              {item.type === "Income"
                                ? ""
                                : "-"}
                              {formatShortRupiah(
                                item.amount
                              )}
                            </div>

                          </div>
                        );
                      }
                    )
                  )}

                </div>

              </div>

            </section>

          </main>

        </div>
      </div>

      {/* =========================
          ADD TRANSACTION MODAL
      ========================= */}

      {showModal && (
        <div
          className="modal-backdrop"
          onClick={() =>
            setShowModal(false)
          }
        >
          <div
            className="transaction-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <div className="modal-header">

              <div>
                <span className="section-kicker">
                  Transaction
                </span>

                <h2>
                  Add Transaction
                </h2>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={() =>
                  setShowModal(false)
                }
              >
                ×
              </button>

            </div>

            {/* TYPE */}

            <div className="transaction-type-toggle">

              <button
                type="button"
                className={
                  newType === "Expense"
                    ? "active"
                    : ""
                }
                onClick={() =>
                  setNewType("Expense")
                }
              >
                Expense
              </button>

              <button
                type="button"
                className={
                  newType === "Income"
                    ? "active income-toggle"
                    : ""
                }
                onClick={() =>
                  setNewType("Income")
                }
              >
                Income
              </button>

            </div>

            <label>
              Description

              <input
                value={newDescription}
                onChange={(event) =>
                  setNewDescription(
                    event.target.value
                  )
                }
                placeholder="e.g. Starbucks"
              />
            </label>

            <label>
              Details

              <input
                value={newSubtitle}
                onChange={(event) =>
                  setNewSubtitle(
                    event.target.value
                  )
                }
                placeholder="e.g. Iced Latte"
              />
            </label>

            <label>
              Category

              <select
                value={newCategory}
                onChange={(event) =>
                  setNewCategory(
                    event.target.value
                  )
                }
              >
                <option>
                  Food & Dining
                </option>

                <option>
                  Transportation
                </option>

                <option>
                  Entertainment
                </option>

                <option>
                  Shopping
                </option>

                <option>
                  Income
                </option>

                <option>
                  Other
                </option>
              </select>
            </label>

            <label>
              Amount

              <input
                type="number"
                value={newAmount}
                onChange={(event) =>
                  setNewAmount(
                    event.target.value
                  )
                }
                placeholder="75000"
              />
            </label>

            <button
              type="button"
              className="primary-button modal-submit"
              onClick={handleAddTransaction}
            >
              Add Transaction
            </button>

          </div>
        </div>
      )}
    </AppShell>
  );
}