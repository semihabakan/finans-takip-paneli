import { useState, useEffect } from "react";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PlusCircle,
  Trash2,
  Filter,
  Sun,
  Moon,
  Target,
  AlertTriangle,
  PieChart,
  RotateCcw,
} from "lucide-react";

const STORAGE_KEY = "finans_paneli_transactions_v1";
const THEME_KEY = "finans_paneli_theme_v1";
const BUDGET_KEY = "finans_paneli_monthly_budget_v1";

const DEFAULT_TRANSACTIONS = [
  { id: 1, title: "Maaş", amount: 35000, type: "income", category: "Maaş" },
  { id: 2, title: "Market Alışverişi", amount: 2450, type: "expense", category: "Market" },
];

const DEFAULT_BUDGET = 20000;
const CATEGORIES = ["Market", "Maaş", "Fatura", "Ulaşım", "Kira", "Diğer"];

const CATEGORY_COLORS = {
  Market: "bg-emerald-500",
  Maaş: "bg-blue-500",
  Fatura: "bg-amber-500",
  Ulaşım: "bg-cyan-500",
  Kira: "bg-purple-500",
  Diğer: "bg-rose-500",
};

export default function App() {
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // Depolama okunamazsa varsayılan veriye dön
    }
    return DEFAULT_TRANSACTIONS;
  });

  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) === "dark";
    } catch {
      return false;
    }
  });

  const [monthlyBudget, setMonthlyBudget] = useState(() => {
    try {
      const savedBudget = localStorage.getItem(BUDGET_KEY);
      if (savedBudget !== null) {
        const parsedBudget = parseFloat(savedBudget);
        if (!Number.isNaN(parsedBudget) && parsedBudget > 0) {
          return parsedBudget;
        }
      }
    } catch {
      // Depolama okunamazsa varsayılan bütçeye dön
    }
    return DEFAULT_BUDGET;
  });

  const [budgetInput, setBudgetInput] = useState(() => String(monthlyBudget));
  const [budgetSavedNote, setBudgetSavedNote] = useState(false);

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("expense");
  const [category, setCategory] = useState("Market");

  const [filterType, setFilterType] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    } catch {
      // Depolama dolu veya engelliyse sessizce geç
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, darkMode ? "dark" : "light");
    } catch {
      // Depolama erişilemiyorsa sessizce geç
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(BUDGET_KEY, String(monthlyBudget));
    } catch {
      // Depolama erişilemiyorsa sessizce geç
    }
  }, [monthlyBudget]);

  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((acc, item) => acc + item.amount, 0);

  const totalExpense = transactions
    .filter((item) => item.type === "expense")
    .reduce((acc, item) => acc + item.amount, 0);

  const balance = totalIncome - totalExpense;

  const categoryBreakdown = CATEGORIES.map((cat) => {
    const spent = transactions
      .filter((item) => item.type === "expense" && item.category === cat)
      .reduce((acc, item) => acc + item.amount, 0);

    const sharePercent = totalExpense > 0 ? Math.round((spent / totalExpense) * 100) : 0;

    return {
      category: cat,
      spent,
      sharePercent,
      colorClass: CATEGORY_COLORS[cat] || "bg-blue-500",
    };
  })
    .filter((item) => item.spent > 0)
    .sort((a, b) => b.spent - a.spent);

  const budgetUsagePercent =
    monthlyBudget > 0 ? Math.min(100, Math.round((totalExpense / monthlyBudget) * 100)) : 0;
  const isOverBudget = totalExpense > monthlyBudget;
  const remainingBudget = monthlyBudget - totalExpense;

  const filteredTransactions = transactions.filter((item) => {
    const matchesType = filterType === "all" || item.type === filterType;
    const matchesCategory = filterCategory === "all" || item.category === filterCategory;
    return matchesType && matchesCategory;
  });

  const handleUpdateBudget = (e) => {
    e.preventDefault();
    const numericBudget = parseFloat(budgetInput);
    if (Number.isNaN(numericBudget) || numericBudget <= 0) {
      return;
    }
    setMonthlyBudget(numericBudget);
    setBudgetSavedNote(true);
    setTimeout(() => setBudgetSavedNote(false), 2000);
  };

  const handleResetData = () => {
    const confirmed = window.confirm(
      "Tüm işlemler ve bütçe ayarı varsayılan değerlere sıfırlansın mı?"
    );
    if (!confirmed) return;

    setTransactions(DEFAULT_TRANSACTIONS);
    setMonthlyBudget(DEFAULT_BUDGET);
    setBudgetInput(String(DEFAULT_BUDGET));
    setFilterType("all");
    setFilterCategory("all");
  };

  const handleAddTransaction = (e) => {
    e.preventDefault();
    const numericAmount = parseFloat(amount);

    if (!title.trim() || Number.isNaN(numericAmount) || numericAmount <= 0) {
      return;
    }

    const newTransaction = {
      id: Date.now(),
      title: title.trim(),
      amount: numericAmount,
      type,
      category,
    };

    setTransactions((prev) => [newTransaction, ...prev]);
    setTitle("");
    setAmount("");
  };

  const handleDelete = (id) => {
    setTransactions((prev) => prev.filter((item) => item.id !== id));
  };

  const formatTL = (value) =>
    new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY",
      maximumFractionDigits: 0,
    }).format(value);

  return (
    <div
      className={`relative min-h-screen overflow-hidden p-4 md:p-8 transition-colors ${
        darkMode ? "bg-slate-950 text-slate-100" : "bg-slate-100 text-slate-800"
      }`}
    >
      {/* Yavaş süzülen arka plan ışıkları */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div
          className={`animate-slow-float absolute -top-24 -left-24 w-96 h-96 rounded-full blur-3xl opacity-50 ${
            darkMode ? "bg-indigo-500" : "bg-blue-400"
          }`}
        />
        <div
          className={`animate-slow-float-delayed absolute bottom-0 -right-24 w-[28rem] h-[28rem] rounded-full blur-3xl opacity-40 ${
            darkMode ? "bg-emerald-500" : "bg-emerald-300"
          }`}
        />
      </div>

      {/* Ana İçerik */}
      <div className="relative z-10 max-w-4xl mx-auto space-y-6">
        {/* Başlık ve Aksiyon Butonları */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1
              className={`text-2xl md:text-3xl font-bold ${
                darkMode ? "text-white" : "text-slate-900"
              }`}
            >
              Finans &amp; Harcama Takip Paneli
            </h1>
            <p className={`text-sm mt-1 ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
              Gelir ve giderlerini ekleyerek anlık bakiyeni ve bütçeni takip et.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetData}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition cursor-pointer ${
                darkMode
                  ? "bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-rose-400"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-rose-600"
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Sıfırla
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium border transition cursor-pointer ${
                darkMode
                  ? "bg-slate-900 border-slate-700 text-amber-300 hover:bg-slate-800"
                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              {darkMode ? "Açık Mod" : "Koyu Mod"}
            </button>
          </div>
        </div>

        {/* Özet Kartlar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div
            className={`rounded-2xl p-5 shadow-sm border flex items-center justify-between ${
              darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div>
              <p className={`text-sm ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
                Toplam Bakiye
              </p>
              <p className={`text-2xl font-bold mt-1 ${darkMode ? "text-white" : "text-slate-900"}`}>
                {formatTL(balance)}
              </p>
            </div>
            <div
              className={`p-3 rounded-xl ${
                darkMode ? "bg-blue-950 text-blue-400" : "bg-blue-50 text-blue-600"
              }`}
            >
              <Wallet className="w-6 h-6" />
            </div>
          </div>

          <div
            className={`rounded-2xl p-5 shadow-sm border flex items-center justify-between ${
              darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div>
              <p className={`text-sm ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
                Toplam Gelir
              </p>
              <p
                className={`text-2xl font-bold mt-1 ${
                  darkMode ? "text-emerald-400" : "text-emerald-600"
                }`}
              >
                {formatTL(totalIncome)}
              </p>
            </div>
            <div
              className={`p-3 rounded-xl ${
                darkMode ? "bg-emerald-950 text-emerald-400" : "bg-emerald-50 text-emerald-600"
              }`}
            >
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>

          <div
            className={`rounded-2xl p-5 shadow-sm border flex items-center justify-between ${
              darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
            }`}
          >
            <div>
              <p className={`text-sm ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
                Toplam Gider
              </p>
              <p
                className={`text-2xl font-bold mt-1 ${
                  darkMode ? "text-rose-400" : "text-rose-600"
                }`}
              >
                {formatTL(totalExpense)}
              </p>
            </div>
            <div
              className={`p-3 rounded-xl ${
                darkMode ? "bg-rose-950 text-rose-400" : "bg-rose-50 text-rose-600"
              }`}
            >
              <TrendingDown className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Aylık Bütçe Limiti ve Güncelleme */}
        <div
          className={`rounded-2xl p-5 shadow-sm border space-y-4 ${
            darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div
                className={`p-2.5 rounded-xl mt-0.5 ${
                  darkMode ? "bg-indigo-950 text-indigo-400" : "bg-indigo-50 text-indigo-600"
                }`}
              >
                <Target className="w-5 h-5" />
              </div>
              <div>
                <h2 className={`text-lg font-semibold ${darkMode ? "text-white" : "text-slate-900"}`}>
                  Aylık Bütçe Hedefi
                </h2>
                <p className={`text-xs mt-0.5 ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
                  Mevcut Limit: <strong className="font-semibold">{formatTL(monthlyBudget)}</strong> •{" "}
                  {isOverBudget
                    ? `Limit ${formatTL(Math.abs(remainingBudget))} aşıldı!`
                    : `Kalan: ${formatTL(remainingBudget)}`}
                </p>
              </div>
            </div>

            <form onSubmit={handleUpdateBudget} className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                step="any"
                value={budgetInput}
                onChange={(e) => setBudgetInput(e.target.value)}
                aria-label="Yeni aylık bütçe limiti"
                placeholder="Yeni limit (TL)"
                className={`w-36 sm:w-44 rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  darkMode
                    ? "bg-slate-800 border-slate-700 text-slate-100 placeholder-slate-500"
                    : "bg-white border-slate-300 text-slate-800 placeholder-slate-400"
                }`}
              />
              <button
                type="submit"
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium text-white transition cursor-pointer ${
                  darkMode
                    ? "bg-indigo-600 hover:bg-indigo-500"
                    : "bg-slate-900 hover:bg-slate-800"
                }`}
              >
                Bütçeyi Güncelle
              </button>
            </form>
          </div>

          {budgetSavedNote && (
            <p className="text-xs font-medium text-emerald-500">
              Aylık bütçe limiti güncellendi ve kaydedildi.
            </p>
          )}

          {/* İlerleme Çubuğu */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className={darkMode ? "text-slate-400" : "text-slate-500"}>
                Harcanan: {formatTL(totalExpense)}
              </span>
              <span
                className={`font-semibold ${
                  isOverBudget
                    ? "text-rose-500"
                    : budgetUsagePercent >= 80
                    ? "text-amber-500"
                    : darkMode
                    ? "text-slate-300"
                    : "text-slate-700"
                }`}
              >
                %{budgetUsagePercent}
              </span>
            </div>

            <div
              className={`w-full h-2.5 rounded-full overflow-hidden ${
                darkMode ? "bg-slate-800" : "bg-slate-200"
              }`}
            >
              <div
                className={`h-full transition-all duration-300 ${
                  isOverBudget
                    ? "bg-rose-500"
                    : budgetUsagePercent >= 80
                    ? "bg-amber-500"
                    : "bg-emerald-500"
                }`}
                style={{ width: `${budgetUsagePercent}%` }}
              />
            </div>
          </div>

          {isOverBudget && (
            <div
              className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-medium border ${
                darkMode
                  ? "bg-rose-950/60 border-rose-900 text-rose-300"
                  : "bg-rose-50 border-rose-200 text-rose-700"
              }`}
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                Aylık bütçe limitini {formatTL(Math.abs(remainingBudget))} kadar geçtin.
              </span>
            </div>
          )}
        </div>

        {/* Kategori Bazlı Harcama Dağılımı */}
        <div
          className={`rounded-2xl p-5 shadow-sm border space-y-4 ${
            darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div
                className={`p-2 rounded-xl ${
                  darkMode ? "bg-purple-950 text-purple-400" : "bg-purple-50 text-purple-600"
                }`}
              >
                <PieChart className="w-5 h-5" />
              </div>
              <div>
                <h2 className={`text-lg font-semibold ${darkMode ? "text-white" : "text-slate-900"}`}>
                  Kategori Bazlı Harcama Dağılımı
                </h2>
                <p className={`text-xs ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
                  Giderlerinin kategorilere göre payı (Toplam: {formatTL(totalExpense)})
                </p>
              </div>
            </div>
          </div>

          {categoryBreakdown.length === 0 ? (
            <p className={`text-sm py-2 ${darkMode ? "text-slate-500" : "text-slate-400"}`}>
              Henüz gider kaydı olmadığı için dağılım gösterilemiyor.
            </p>
          ) : (
            <div className="space-y-3.5">
              {categoryBreakdown.map((item) => (
                <div key={item.category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${item.colorClass}`} />
                      <span
                        className={`font-medium ${
                          darkMode ? "text-slate-200" : "text-slate-800"
                        }`}
                      >
                        {item.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={darkMode ? "text-slate-400" : "text-slate-500"}>
                        %{item.sharePercent}
                      </span>
                      <span
                        className={`font-semibold ${
                          darkMode ? "text-rose-400" : "text-rose-600"
                        }`}
                      >
                        {formatTL(item.spent)}
                      </span>
                    </div>
                  </div>

                  <div
                    className={`w-full h-2 rounded-full overflow-hidden ${
                      darkMode ? "bg-slate-800" : "bg-slate-100"
                    }`}
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${item.colorClass}`}
                      style={{ width: `${item.sharePercent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Gelir / Gider Ekleme Formu */}
        <form
          onSubmit={handleAddTransaction}
          className={`rounded-2xl p-5 shadow-sm border space-y-4 ${
            darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
          }`}
        >
          <h2 className={`text-lg font-semibold ${darkMode ? "text-white" : "text-slate-900"}`}>
            Yeni İşlem Ekle
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label
                className={`block text-xs font-medium mb-1 ${
                  darkMode ? "text-slate-300" : "text-slate-600"
                }`}
              >
                Tür
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className={`w-full rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  darkMode
                    ? "bg-slate-800 border-slate-700 text-slate-100"
                    : "bg-white border-slate-300 text-slate-800"
                }`}
              >
                <option value="expense">Gider (-)</option>
                <option value="income">Gelir (+)</option>
              </select>
            </div>

            <div>
              <label
                className={`block text-xs font-medium mb-1 ${
                  darkMode ? "text-slate-300" : "text-slate-600"
                }`}
              >
                Kategori
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={`w-full rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  darkMode
                    ? "bg-slate-800 border-slate-700 text-slate-100"
                    : "bg-white border-slate-300 text-slate-800"
                }`}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                className={`block text-xs font-medium mb-1 ${
                  darkMode ? "text-slate-300" : "text-slate-600"
                }`}
              >
                Açıklama
              </label>
              <input
                type="text"
                placeholder="Örn: Kahve veya Kira"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={`w-full rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  darkMode
                    ? "bg-slate-800 border-slate-700 text-slate-100 placeholder-slate-500"
                    : "bg-white border-slate-300 text-slate-800 placeholder-slate-400"
                }`}
              />
            </div>

            <div>
              <label
                className={`block text-xs font-medium mb-1 ${
                  darkMode ? "text-slate-300" : "text-slate-600"
                }`}
              >
                Tutar (TL)
              </label>
              <input
                type="number"
                placeholder="0"
                min="1"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={`w-full rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  darkMode
                    ? "bg-slate-800 border-slate-700 text-slate-100 placeholder-slate-500"
                    : "bg-white border-slate-300 text-slate-800 placeholder-slate-400"
                }`}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className={`inline-flex items-center gap-2 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition cursor-pointer ${
                darkMode
                  ? "bg-blue-600 hover:bg-blue-500"
                  : "bg-slate-900 hover:bg-slate-800"
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              İşlemi Ekle
            </button>
          </div>
        </form>

        {/* İşlem Listesi ve Filtreler */}
        <div
          className={`rounded-2xl p-5 shadow-sm border space-y-4 ${
            darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200"
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Filter className={`w-4 h-4 ${darkMode ? "text-slate-400" : "text-slate-500"}`} />
              <h2 className={`text-lg font-semibold ${darkMode ? "text-white" : "text-slate-900"}`}>
                Son İşlemler
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                className={`inline-flex rounded-xl p-1 text-xs font-medium ${
                  darkMode ? "bg-slate-800" : "bg-slate-100"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setFilterType("all")}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                    filterType === "all"
                      ? darkMode
                        ? "bg-slate-700 text-white shadow-xs"
                        : "bg-white text-slate-900 shadow-xs"
                      : darkMode
                      ? "text-slate-400 hover:text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Tümü
                </button>
                <button
                  type="button"
                  onClick={() => setFilterType("income")}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                    filterType === "income"
                      ? darkMode
                        ? "bg-slate-700 text-emerald-400 shadow-xs"
                        : "bg-white text-emerald-700 shadow-xs"
                      : darkMode
                      ? "text-slate-400 hover:text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Gelirler
                </button>
                <button
                  type="button"
                  onClick={() => setFilterType("expense")}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${
                    filterType === "expense"
                      ? darkMode
                        ? "bg-slate-700 text-rose-400 shadow-xs"
                        : "bg-white text-rose-700 shadow-xs"
                      : darkMode
                      ? "text-slate-400 hover:text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Giderler
                </button>
              </div>

              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                aria-label="Kategoriye göre filtrele"
                className={`rounded-xl border px-3 py-1.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  darkMode
                    ? "bg-slate-800 border-slate-700 text-slate-200"
                    : "bg-white border-slate-300 text-slate-700"
                }`}
              >
                <option value="all">Tüm Kategoriler</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="py-6 text-center space-y-2">
              <p className={`text-sm ${darkMode ? "text-slate-500" : "text-slate-400"}`}>
                Seçili filtrelere uygun işlem bulunamadı.
              </p>
              {(filterType !== "all" || filterCategory !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setFilterType("all");
                    setFilterCategory("all");
                  }}
                  className={`text-xs font-medium hover:underline cursor-pointer ${
                    darkMode ? "text-blue-400" : "text-blue-600"
                  }`}
                >
                  Filtreleri Sıfırla
                </button>
              )}
            </div>
          ) : (
            <ul className={`divide-y ${darkMode ? "divide-slate-800" : "divide-slate-100"}`}>
              {filteredTransactions.map((item) => (
                <li key={item.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p
                      className={`text-sm font-medium ${
                        darkMode ? "text-slate-100" : "text-slate-900"
                      }`}
                    >
                      {item.title}
                    </p>
                    <p className={`text-xs ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
                      {item.category}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-sm font-semibold ${
                        item.type === "income"
                          ? darkMode
                            ? "text-emerald-400"
                            : "text-emerald-600"
                          : darkMode
                          ? "text-rose-400"
                          : "text-rose-600"
                      }`}
                    >
                      {item.type === "income" ? "+" : "-"}
                      {formatTL(item.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      title="Sil"
                      className={`transition cursor-pointer ${
                        darkMode
                          ? "text-slate-500 hover:text-rose-400"
                          : "text-slate-400 hover:text-rose-600"
                      }`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}