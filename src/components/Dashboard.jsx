import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";

const CATEGORIES = [
  { name: "Food", emoji: "🍽️", color: "#f97316" },
  { name: "Transport", emoji: "🚗", color: "#3b82f6" },
  { name: "Entertainment", emoji: "🎬", color: "#a855f7" },
  { name: "Shopping", emoji: "🛍️", color: "#ec4899" },
  { name: "Bills", emoji: "📄", color: "#ef4444" },
  { name: "Health", emoji: "⚕️", color: "#10b981" },
  { name: "Education", emoji: "📚", color: "#f59e0b" },
  { name: "Other", emoji: "📌", color: "#6b7280" },
];

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
  }).format(Number(value) || 0);

const formatDisplayDate = (dateISO) =>
  new Intl.DateTimeFormat("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(dateISO));

const addRecurringDate = (baseDateISO, recurringType, index) => {
  const futureDate = new Date(baseDateISO);

  if (recurringType === "daily") {
    futureDate.setDate(futureDate.getDate() + index);
  } else if (recurringType === "weekly") {
    futureDate.setDate(futureDate.getDate() + index * 7);
  } else if (recurringType === "monthly") {
    futureDate.setMonth(futureDate.getMonth() + index);
  }

  return futureDate.toISOString();
};

const normalizeExpense = (expense) => ({
  id:
    expense.id ||
    `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
  expense: expense.expense,
  amount: Number(expense.amount) || 0,
  category: expense.category || "Other",
  recurring: expense.recurring || "none",
  dateISO:
    expense.dateISO ||
    (expense.date ? new Date(expense.date).toISOString() : new Date().toISOString()),
});

export default function Dashboard({ theme, toggleTheme }) {
  const { user, logout, saveCurrentUser } = useAuth();

  const [expense, setExpense] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [expenses, setExpenses] = useState(() =>
    (user.expenses || []).map(normalizeExpense)
  );
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    expense: "",
    amount: "",
    category: "Food",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [budgetForm, setBudgetForm] = useState({ category: "Food", limit: "" });
  const [recurring, setRecurring] = useState("none");
  const [budgets, setBudgets] = useState(() => {
    const saved = localStorage.getItem(`budgets_${user.email}`);
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    document.body.classList.toggle("light-body", theme === "light");
  }, [theme]);

  const persistExpenses = (updatedExpenses) => {
    setExpenses(updatedExpenses);
    saveCurrentUser({
      ...user,
      expenses: updatedExpenses,
    });
  };

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      logout();
    }
  };

  const addExpense = () => {
    if (!expense.trim()) {
      alert("Please enter an expense name.");
      return;
    }

    if (!amount || Number(amount) <= 0) {
      alert("Please enter a valid amount.");
      return;
    }

    const baseDateISO = new Date().toISOString();
    const makeId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

    const baseExpense = {
      id: makeId(),
      expense: expense.trim(),
      amount: Number(amount),
      category,
      recurring,
      dateISO: baseDateISO,
    };

    const newExpenses = [baseExpense];

    if (recurring !== "none") {
      for (let i = 1; i < 12; i += 1) {
        newExpenses.push({
          ...baseExpense,
          id: makeId(),
          dateISO: addRecurringDate(baseDateISO, recurring, i),
        });
      }
    }

    persistExpenses([...newExpenses, ...expenses]);
    setExpense("");
    setAmount("");
    setCategory("Food");
    setRecurring("none");
  };

  const getCategoryInfo = (catName) =>
    CATEGORIES.find((c) => c.name === catName) || CATEGORIES[7];

  const startEdit = (expenseItem) => {
    setEditingId(expenseItem.id);
    setEditForm({
      expense: expenseItem.expense,
      amount: String(expenseItem.amount),
      category: expenseItem.category,
    });
  };

  const saveEdit = () => {
    if (!editForm.expense.trim()) {
      alert("Please enter an expense name.");
      return;
    }

    if (!editForm.amount || Number(editForm.amount) <= 0) {
      alert("Please enter a valid amount.");
      return;
    }

    const updated = expenses.map((item) =>
      item.id === editingId
        ? {
            ...item,
            expense: editForm.expense.trim(),
            amount: Number(editForm.amount),
            category: editForm.category,
          }
        : item
    );

    persistExpenses(updated);
    setEditingId(null);
    setEditForm({ expense: "", amount: "", category: "Food" });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({ expense: "", amount: "", category: "Food" });
  };

  const deleteExpense = (id) => {
    const updated = expenses.filter((item) => item.id !== id);
    persistExpenses(updated);
  };

  const total = useMemo(
    () => expenses.reduce((sum, item) => sum + item.amount, 0),
    [expenses]
  );

  const monthlySummary = useMemo(() => {
    const summary = {};

    expenses.forEach((item) => {
      const date = new Date(item.dateISO);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      summary[monthKey] = (summary[monthKey] || 0) + item.amount;
    });

    return Object.entries(summary)
      .sort((a, b) => b[0].localeCompare(a[0]))
      .map(([monthKey, value]) => ({ monthKey, total: value }));
  }, [expenses]);

  const formatMonthKey = (monthKey) => {
    const [year, month] = monthKey.split("-");
    return new Intl.DateTimeFormat("en-PH", {
      month: "long",
      year: "numeric",
    }).format(new Date(Number(year), Number(month) - 1, 1));
  };

  const filteredExpenses = useMemo(() => {
    return expenses
      .filter((item) => {
        const matchesSearch = item.expense
          .toLowerCase()
          .includes(searchTerm.toLowerCase());
        const matchesCategory =
          filterCategory === "All" || item.category === filterCategory;
        return matchesSearch && matchesCategory;
      })
      .sort((a, b) => new Date(b.dateISO) - new Date(a.dateISO));
  }, [expenses, searchTerm, filterCategory]);

  const categoryBreakdown = useMemo(() => {
    return expenses.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + item.amount;
      return acc;
    }, {});
  }, [expenses]);

  const saveBudget = () => {
    if (!budgetForm.limit || Number(budgetForm.limit) <= 0) {
      alert("Please enter a valid budget amount.");
      return;
    }

    const updated = {
      ...budgets,
      [budgetForm.category]: Number(budgetForm.limit),
    };

    setBudgets(updated);
    localStorage.setItem(`budgets_${user.email}`, JSON.stringify(updated));
    setBudgetForm({ category: "Food", limit: "" });
  };

  const getCategorySpending = (cat) =>
    expenses
      .filter((item) => item.category === cat)
      .reduce((sum, item) => sum + item.amount, 0);

  const getBudgetWarning = (cat) => {
    if (!budgets[cat]) return null;

    const spending = getCategorySpending(cat);
    const budget = budgets[cat];

    if (spending > budget) {
      return { exceeded: true, amount: spending - budget };
    }

    if (spending > budget * 0.8) {
      return {
        warning: true,
        percent: Math.round((spending / budget) * 100),
      };
    }

    return null;
  };

  <button className="theme-toggle" onClick={toggleTheme}>
  {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
</button>

  return (
    <div className={`dashboard ${theme}`}>
      <div className="sidebar">
  <div className="sidebar-top">
    <h2>Trackify</h2>
  </div>

  <div className="sidebar-content">
    <div className="sidebar-section">
      <h4>Monthly Expenses</h4>
      {monthlySummary.length === 0 ? (
        <p className="sidebar-empty">No expenses yet</p>
      ) : (
        <div className="sidebar-summary">
          {monthlySummary.slice(0, 3).map(({ monthKey, total: monthTotal }) => (
            <div key={monthKey} className="sidebar-month">
              <span className="sidebar-month-name">{formatMonthKey(monthKey)}</span>
              <span className="sidebar-month-amount">
                {formatCurrency(monthTotal)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  </div>
</div>

      <div className="main">
        <div className="topbar">
  <h3>Dashboard</h3>

  <div className="topbar-right">
    <button className="theme-toggle" onClick={toggleTheme}>
      {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
    </button>

    <div className="user">
      <img src={user.profilePic} alt="profile" />
      <span>Hi, {user.firstName}</span>
    </div>

    <button className="logout-topbar" onClick={handleLogout}>
      Logout
    </button>
  </div>
</div>

        <div className="card">
          <h2>Total Expenses</h2>
          <h1>{formatCurrency(total)}</h1>
        </div>

        <div className="grid-two">
          <div className="card">
            <h3>Add Expense</h3>

            <input
              placeholder="Expense"
              value={expense}
              onChange={(e) => setExpense(e.target.value)}
            />

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="category-select"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.name} value={cat.name}>
                  {cat.emoji} {cat.name}
                </option>
              ))}
            </select>

            <input
              type="number"
              placeholder="Amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />

            <select
              value={recurring}
              onChange={(e) => setRecurring(e.target.value)}
              className="category-select"
            >
              <option value="none">No Recurring</option>
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>

            <button className="btn" onClick={addExpense}>
              Add
            </button>
          </div>

          <div className="card">
            <h3>Set Budget Limit</h3>

            <div className="budget-form">
              <select
                value={budgetForm.category}
                onChange={(e) =>
                  setBudgetForm((prev) => ({ ...prev, category: e.target.value }))
                }
                className="category-select"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.name} value={cat.name}>
                    {cat.emoji} {cat.name}
                  </option>
                ))}
              </select>

              <input
                type="number"
                placeholder="Budget Limit"
                value={budgetForm.limit}
                onChange={(e) =>
                  setBudgetForm((prev) => ({ ...prev, limit: e.target.value }))
                }
              />

              <button className="btn" onClick={saveBudget}>
                Set Budget
              </button>
            </div>

            <div className="budget-list">
              {Object.entries(budgets).length === 0 ? (
                <p className="empty-state small-empty">No budget limits yet.</p>
              ) : (
                Object.entries(budgets).map(([cat, limit]) => {
                  const spending = getCategorySpending(cat);
                  const warning = getBudgetWarning(cat);
                  const catInfo = getCategoryInfo(cat);

                  return (
                    <div key={cat} className="budget-item">
                      <div>
                        <span className="budget-cat">
                          {catInfo.emoji} {cat}
                        </span>
                        <span className="budget-status">
                          {formatCurrency(spending)} / {formatCurrency(limit)}
                        </span>
                      </div>

                      {warning && (
                        <span
                          className={`budget-warning ${
                            warning.exceeded ? "exceeded" : "warning"
                          }`}
                        >
                          {warning.exceeded
                            ? `⚠️ Over by ${formatCurrency(warning.amount)}`
                            : `${warning.percent}% used`}
                        </span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <div className="card">
          <h3>Category Breakdown</h3>
          <div className="breakdown-grid">
            {CATEGORIES.map((cat) => {
              const categoryAmount = categoryBreakdown[cat.name] || 0;
              const percent =
                total > 0 ? ((categoryAmount / total) * 100).toFixed(1) : 0;

              return (
                <div key={cat.name} className="breakdown-item">
                  <div className="breakdown-label">
                    <span>
                      {cat.emoji} {cat.name}
                    </span>
                  </div>

                  <div className="breakdown-bar">
                    <div
                      className="breakdown-fill"
                      style={{
                        width: `${percent}%`,
                        backgroundColor: cat.color,
                      }}
                    />
                  </div>

                  <div className="breakdown-info">
                    <span>{formatCurrency(categoryAmount)}</span>
                    <span>{percent}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <h3>Search &amp; Filter</h3>

          <input
            placeholder="Search expenses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="category-select"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat.name} value={cat.name}>
                {cat.emoji} {cat.name}
              </option>
            ))}
          </select>

          <button
            className="btn btn-secondary"
            onClick={() => {
              setSearchTerm("");
              setFilterCategory("All");
            }}
          >
            Clear Filters
          </button>
        </div>

        <div className="card">
          <h3>Expenses ({filteredExpenses.length})</h3>

          {filteredExpenses.length === 0 ? (
            <p className="empty-state">No expenses found. Add one to get started.</p>
          ) : (
            filteredExpenses.map((item) => {
              const catInfo = getCategoryInfo(item.category);

              return (
                <div key={item.id} className="row">
                  <div className="expense-info">
                    <div className="expense-header">
                      <span
                        className="category-badge"
                        style={{ backgroundColor: catInfo.color }}
                      >
                        {catInfo.emoji} {item.category}
                      </span>
                      <span className="expense-name">{item.expense}</span>
                    </div>

                    <span className="expense-date">
                      {formatDisplayDate(item.dateISO)}
                      {item.recurring !== "none" ? ` (${item.recurring})` : ""}
                    </span>
                  </div>

                  <div className="expense-actions">
                    <span className="expense-amount">
                      {formatCurrency(item.amount)}
                    </span>
                    <button className="btn-edit" onClick={() => startEdit(item)}>
                      Edit
                    </button>
                    <button
                      className="btn-delete"
                      onClick={() => deleteExpense(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {editingId !== null && (
          <div className="modal-overlay" onClick={cancelEdit}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h3>Edit Expense</h3>

              <input
                placeholder="Expense"
                value={editForm.expense}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, expense: e.target.value }))
                }
              />

              <select
                value={editForm.category}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, category: e.target.value }))
                }
                className="category-select"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.name} value={cat.name}>
                    {cat.emoji} {cat.name}
                  </option>
                ))}
              </select>

              <input
                type="number"
                placeholder="Amount"
                value={editForm.amount}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, amount: e.target.value }))
                }
              />

              <div className="modal-buttons">
                <button className="btn btn-save" onClick={saveEdit}>
                  Save
                </button>
                <button className="btn btn-cancel" onClick={cancelEdit}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}