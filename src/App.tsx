import React, { useState, useEffect, useMemo } from 'react';
import {
  Category,
  CurrencyConfig,
  DEFAULT_CURRENCIES,
  DateRangePreset,
  FilterOptions,
  RecurringSubscription,
  Transaction,
  TransactionType,
} from './types';
import {
  loadStoredCategories,
  loadStoredCurrency,
  loadStoredRecurring,
  loadStoredTotalBudget,
  loadStoredTransactions,
  loadStoredAppInstalled,
  saveStoredCategories,
  saveStoredCurrency,
  saveStoredRecurring,
  saveStoredTotalBudget,
  saveStoredTransactions,
  saveStoredAppInstalled,
  generateSampleData,
} from './utils/storage';
import { Header } from './components/Header';
import { MetricCards } from './components/MetricCards';
import { AnalyticsCharts } from './components/AnalyticsCharts';
import { BudgetOverview } from './components/BudgetOverview';
import { TransactionList } from './components/TransactionList';
import { RecurringExpenses } from './components/RecurringExpenses';
import { QuickAddModal } from './components/QuickAddModal';
import { CategoryManagerModal } from './components/CategoryManagerModal';
import { ExportImportModal } from './components/ExportImportModal';
import { InstallMobileModal } from './components/InstallMobileModal';
import {
  Plus,
  ArrowDownRight,
  ArrowUpRight,
  TrendingDown,
  Calendar,
  Wallet,
  Sparkles,
  Sliders,
  Repeat,
  FileSpreadsheet,
  Smartphone,
  LayoutDashboard,
  Receipt,
} from 'lucide-react';
import { formatCurrency } from './utils/formatters';

export default function App() {
  // Primary State
  const [transactions, setTransactions] = useState<Transaction[]>(() => loadStoredTransactions());
  const [categories, setCategories] = useState<Category[]>(() => loadStoredCategories());
  const [recurring, setRecurring] = useState<RecurringSubscription[]>(() => loadStoredRecurring());
  const [currency, setCurrency] = useState<CurrencyConfig>(() => loadStoredCurrency());
  const [monthlyBudget, setMonthlyBudget] = useState<number>(() => loadStoredTotalBudget());

  // Active View Tab
  const [activeTab, setActiveTab] = useState<'dashboard' | 'transactions' | 'recurring' | 'budgets'>(
    'dashboard'
  );

  // Filter State
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    searchQuery: '',
    type: 'all',
    categoryId: 'all',
    paymentMethod: 'all',
    dateRangePreset: 'this_month',
    sortBy: 'date_desc',
  });

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addModalType, setAddModalType] = useState<TransactionType>('expense');
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      if (
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as any).standalone === true
      ) {
        return true;
      }
      return loadStoredAppInstalled();
    }
    return false;
  });

  // Check if running as installed standalone PWA
  useEffect(() => {
    if (
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true
    ) {
      setIsInstalled(true);
      saveStoredAppInstalled(true);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      saveStoredAppInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleTriggerInstall = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
        saveStoredAppInstalled(true);
        setDeferredPrompt(null);
        setIsInstallModalOpen(false);
      }
    }
  };

  const handleMarkInstalled = () => {
    setIsInstalled(true);
    saveStoredAppInstalled(true);
  };

  // Sync to localStorage
  useEffect(() => {
    saveStoredTransactions(transactions);
  }, [transactions]);

  useEffect(() => {
    saveStoredCategories(categories);
  }, [categories]);

  useEffect(() => {
    saveStoredRecurring(recurring);
  }, [recurring]);

  useEffect(() => {
    saveStoredCurrency(currency);
  }, [currency]);

  useEffect(() => {
    saveStoredTotalBudget(monthlyBudget);
  }, [monthlyBudget]);

  // Transaction CRUD handlers
  const handleSaveTransaction = (
    txData: Omit<Transaction, 'id' | 'createdAt'> & { id?: string }
  ) => {
    if (txData.id) {
      // Update existing
      setTransactions((prev) =>
        prev.map((t) => (t.id === txData.id ? { ...t, ...txData, id: t.id, createdAt: t.createdAt } : t))
      );
    } else {
      // Add new
      const newTx: Transaction = {
        ...txData,
        id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
        createdAt: Date.now(),
      };
      setTransactions((prev) => [newTx, ...prev]);
    }
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
  };

  const handleDuplicateTransaction = (tx: Transaction) => {
    const duplicated: Transaction = {
      ...tx,
      id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      date: new Date().toISOString().split('T')[0], // set to today
      description: `${tx.description} (Copy)`,
      createdAt: Date.now(),
    };
    setTransactions((prev) => [duplicated, ...prev]);
  };

  const handleOpenAddModal = (type: TransactionType = 'expense') => {
    setEditingTransaction(null);
    setAddModalType(type);
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (tx: Transaction) => {
    setEditingTransaction(tx);
    setAddModalType(tx.type);
    setIsAddModalOpen(true);
  };

  // Recurring Subscriptions Handlers
  const handleAddRecurring = (subData: Omit<RecurringSubscription, 'id'>) => {
    const newSub: RecurringSubscription = {
      ...subData,
      id: `rec_${Date.now()}`,
    };
    setRecurring((prev) => [...prev, newSub]);
  };

  const handleUpdateRecurring = (updated: RecurringSubscription) => {
    setRecurring((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
  };

  const handleDeleteRecurring = (id: string) => {
    setRecurring((prev) => prev.filter((s) => s.id !== id));
  };

  const handleQuickLogPayment = (sub: RecurringSubscription) => {
    const todayStr = new Date().toISOString().split('T')[0];
    handleSaveTransaction({
      amount: sub.amount,
      type: 'expense',
      categoryId: sub.categoryId,
      description: `${sub.title} (Auto-Bill)`,
      date: todayStr,
      paymentMethod: sub.paymentMethod,
      tags: ['Subscription', 'Recurring'],
      isRecurring: true,
    });
  };

  // Filter Updates
  const handleFilterChange = (partial: Partial<FilterOptions>) => {
    setFilterOptions((prev) => ({ ...prev, ...partial }));
  };

  const handleResetFilters = () => {
    setFilterOptions({
      searchQuery: '',
      type: 'all',
      categoryId: 'all',
      paymentMethod: 'all',
      dateRangePreset: 'this_month',
      sortBy: 'date_desc',
    });
  };

  // Filter by Category from Chart or Overview
  const handleSelectCategoryFilter = (categoryId: string) => {
    setFilterOptions((prev) => ({
      ...prev,
      categoryId,
    }));
    setActiveTab('transactions');
  };

  // Filter transactions for metrics based on current preset (or current month)
  const currentPeriodTransactions = useMemo(() => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    if (filterOptions.dateRangePreset === 'this_month') {
      const start = new Date(currentYear, currentMonth, 1).toISOString().split('T')[0];
      const end = new Date(currentYear, currentMonth + 1, 0).toISOString().split('T')[0];
      return transactions.filter((t) => t.date >= start && t.date <= end);
    } else if (filterOptions.dateRangePreset === 'last_month') {
      const start = new Date(currentYear, currentMonth - 1, 1).toISOString().split('T')[0];
      const end = new Date(currentYear, currentMonth, 0).toISOString().split('T')[0];
      return transactions.filter((t) => t.date >= start && t.date <= end);
    } else if (filterOptions.dateRangePreset === 'last_30_days') {
      const past30 = new Date(now);
      past30.setDate(past30.getDate() - 30);
      const start = past30.toISOString().split('T')[0];
      return transactions.filter((t) => t.date >= start);
    } else if (filterOptions.dateRangePreset === 'this_year') {
      const start = `${currentYear}-01-01`;
      const end = `${currentYear}-12-31`;
      return transactions.filter((t) => t.date >= start && t.date <= end);
    } else if (filterOptions.dateRangePreset === 'custom') {
      let res = transactions;
      if (filterOptions.customStartDate) res = res.filter((t) => t.date >= filterOptions.customStartDate!);
      if (filterOptions.customEndDate) res = res.filter((t) => t.date <= filterOptions.customEndDate!);
      return res;
    }
    return transactions;
  }, [transactions, filterOptions.dateRangePreset, filterOptions.customStartDate, filterOptions.customEndDate]);

  const periodLabelMap: Record<DateRangePreset, string> = {
    this_month: 'This Month',
    last_month: 'Last Month',
    last_30_days: 'Last 30 Days',
    this_year: 'This Year',
    all_time: 'All Time',
    custom: 'Custom Range',
  };

  // Data management
  const handleResetToSample = () => {
    const sample = generateSampleData();
    setTransactions(sample.transactions);
    setCategories(sample.categories);
    setRecurring(sample.recurring);
    setMonthlyBudget(2800);
    handleResetFilters();
  };

  const handleClearAll = () => {
    setTransactions([]);
    setRecurring([]);
  };

  const handleImportData = (data: {
    transactions?: Transaction[];
    categories?: Category[];
    recurring?: RecurringSubscription[];
    monthlyBudget?: number;
  }) => {
    if (data.transactions) setTransactions(data.transactions);
    if (data.categories) setCategories(data.categories);
    if (data.recurring) setRecurring(data.recurring);
    if (data.monthlyBudget) setMonthlyBudget(data.monthlyBudget);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-100 flex flex-col font-sans">
      {/* Top Fixed Navigation Bar */}
      <Header
        currency={currency}
        onCurrencyChange={setCurrency}
        dateRangePreset={filterOptions.dateRangePreset}
        onDateRangePresetChange={(p) => handleFilterChange({ dateRangePreset: p })}
        onOpenAddModal={handleOpenAddModal}
        onOpenBudgetModal={() => setIsCategoryModalOpen(true)}
        onOpenRecurringModal={() => setActiveTab('recurring')}
        onOpenExportModal={() => setIsExportModalOpen(true)}
        onOpenInstallModal={() => setIsInstallModalOpen(true)}
        onResetData={handleResetToSample}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main App Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 sm:pb-8 space-y-6">
        {/* Metric Summary Cards (Always Visible at Top for Instant Clarity) */}
        <MetricCards
          transactions={currentPeriodTransactions}
          categories={categories}
          currency={currency}
          monthlyBudget={monthlyBudget}
          onUpdateMonthlyBudget={setMonthlyBudget}
          periodLabel={periodLabelMap[filterOptions.dateRangePreset]}
          onOpenAddModal={handleOpenAddModal}
        />

        {/* View Switcher Content */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            {/* Visual Charts & Spending Breakdown */}
            <AnalyticsCharts
              transactions={currentPeriodTransactions}
              categories={categories}
              currency={currency}
              onSelectCategory={handleSelectCategoryFilter}
            />

            {/* Split Section: Category Budgets Preview & Recent Transactions */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Category Budgets Gauge */}
              <div className="lg:col-span-5">
                <BudgetOverview
                  categories={categories}
                  transactions={currentPeriodTransactions}
                  currency={currency}
                  onOpenCategoryManager={() => setIsCategoryModalOpen(true)}
                  onFilterByCategory={handleSelectCategoryFilter}
                />
              </div>

              {/* Recent Transactions Preview */}
              <div className="lg:col-span-7">
                <div className="bg-[#111111] rounded-2xl border border-[#222222] shadow-sm p-4 sm:p-6 space-y-4 hover:border-[#333333] transition-colors">
                  <div className="flex items-center justify-between border-b border-[#1c1c1c] pb-3">
                    <div>
                      <h2 className="text-base sm:text-lg font-semibold text-gray-100">
                        Recent Activity
                      </h2>
                      <p className="text-xs uppercase tracking-[0.15em] text-gray-500">
                        Latest logged transactions
                      </p>
                    </div>
                    <button
                      id="view-all-transactions-btn"
                      onClick={() => setActiveTab('transactions')}
                      className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 underline underline-offset-4"
                    >
                      View All & Search →
                    </button>
                  </div>

                  {/* Top 6 Recent */}
                  <div className="space-y-2">
                    {transactions.slice(0, 6).map((tx) => {
                      const cat = categories.find((c) => c.id === tx.categoryId);
                      return (
                        <div
                          key={tx.id}
                          className="flex items-center justify-between p-2.5 rounded-xl hover:bg-[#161616] border border-[#1f1f1f] bg-[#141414] transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                              style={{
                                backgroundColor: `${cat?.color || '#10b981'}25`,
                                color: cat?.color || '#10b981',
                                border: `1px solid ${cat?.color || '#10b981'}40`,
                              }}
                            >
                              <span className="text-xs font-bold">
                                {tx.type === 'income' ? '+' : '•'}
                              </span>
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-gray-200 truncate">
                                {tx.description}
                              </p>
                              <p className="text-[11px] text-gray-500 font-mono">
                                {cat?.name} • {tx.date}
                              </p>
                            </div>
                          </div>

                          <div className="text-right flex-shrink-0">
                            <span
                              className={`text-xs font-semibold font-mono ${
                                tx.type === 'income' ? 'text-emerald-400' : 'text-gray-100'
                              }`}
                            >
                              {tx.type === 'income' ? '+' : '-'}
                              {formatCurrency(tx.amount, currency)}
                            </span>
                          </div>
                        </div>
                      );
                    })}

                    {transactions.length === 0 && (
                      <div className="py-8 text-center text-gray-500 text-xs">
                        No transactions logged yet. Click "+ Add Expense" to start!
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'transactions' && (
          <div className="animate-in fade-in duration-150">
            <TransactionList
              transactions={transactions}
              categories={categories}
              currency={currency}
              onEdit={handleOpenEditModal}
              onDelete={handleDeleteTransaction}
              onDuplicate={handleDuplicateTransaction}
              onOpenAddModal={handleOpenAddModal}
              filterOptions={filterOptions}
              onFilterChange={handleFilterChange}
              onResetFilters={handleResetFilters}
            />
          </div>
        )}

        {activeTab === 'budgets' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <BudgetOverview
              categories={categories}
              transactions={currentPeriodTransactions}
              currency={currency}
              onOpenCategoryManager={() => setIsCategoryModalOpen(true)}
              onFilterByCategory={handleSelectCategoryFilter}
            />
          </div>
        )}

        {activeTab === 'recurring' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <RecurringExpenses
              recurringList={recurring}
              categories={categories}
              currency={currency}
              onAddRecurring={handleAddRecurring}
              onUpdateRecurring={handleUpdateRecurring}
              onDeleteRecurring={handleDeleteRecurring}
              onQuickLogPayment={handleQuickLogPayment}
            />
          </div>
        )}
      </main>

      {/* Native Mobile Bottom Navigation Bar */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0c0c0c]/95 backdrop-blur-xl border-t border-[#1e1e1e] px-2 py-1.5 flex items-center justify-around shadow-2xl safe-bottom">
        <button
          id="mobile-nav-overview-btn"
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
            activeTab === 'dashboard' ? 'text-emerald-400' : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-[10px] font-medium mt-0.5">Overview</span>
        </button>

        <button
          id="mobile-nav-ledger-btn"
          onClick={() => setActiveTab('transactions')}
          className={`flex flex-col items-center py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
            activeTab === 'transactions' ? 'text-emerald-400' : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          <Receipt className="w-5 h-5" />
          <span className="text-[10px] font-medium mt-0.5">Ledger</span>
        </button>

        {/* Centered Floating Quick Add Action */}
        <button
          id="mobile-nav-add-btn"
          onClick={() => handleOpenAddModal('expense')}
          aria-label="Add transaction"
          className="w-12 h-12 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black flex items-center justify-center -mt-5 shadow-lg shadow-emerald-950 border-2 border-[#0c0c0c] active:scale-95 transition-transform cursor-pointer"
        >
          <Plus className="w-6 h-6 stroke-[3]" />
        </button>

        <button
          id="mobile-nav-budgets-btn"
          onClick={() => setActiveTab('budgets')}
          className={`flex flex-col items-center py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
            activeTab === 'budgets' ? 'text-emerald-400' : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          <Sliders className="w-5 h-5" />
          <span className="text-[10px] font-medium mt-0.5">Budgets</span>
        </button>

        {/* Dynamic 5th Button: Get App (before install) -> Subscriptions (after install) */}
        {isInstalled ? (
          <button
            id="mobile-nav-subscriptions-btn"
            onClick={() => setActiveTab('recurring')}
            className={`flex flex-col items-center py-1 px-2.5 rounded-xl transition-all cursor-pointer ${
              activeTab === 'recurring' ? 'text-emerald-400 font-semibold' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <Repeat className="w-5 h-5" />
            <span className="text-[10px] font-medium mt-0.5">Subscriptions</span>
          </button>
        ) : (
          <button
            id="mobile-nav-getapp-btn"
            onClick={() => setIsInstallModalOpen(true)}
            className="flex flex-col items-center py-1 px-2.5 rounded-xl text-gray-500 hover:text-emerald-400 transition-all cursor-pointer"
          >
            <Smartphone className="w-5 h-5" />
            <span className="text-[10px] font-medium mt-0.5">Get App</span>
          </button>
        )}
      </nav>

      {/* Modals */}
      <QuickAddModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSave={handleSaveTransaction}
        categories={categories}
        currency={currency}
        initialType={addModalType}
        editingTransaction={editingTransaction}
      />

      <CategoryManagerModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        categories={categories}
        currency={currency}
        onUpdateCategories={setCategories}
      />

      <ExportImportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        transactions={transactions}
        categories={categories}
        recurring={recurring}
        currency={currency}
        monthlyBudget={monthlyBudget}
        onImportData={handleImportData}
        onResetToSample={handleResetToSample}
        onClearAll={handleClearAll}
      />

      <InstallMobileModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
        deferredPrompt={deferredPrompt}
        onTriggerInstall={handleTriggerInstall}
        isInstalled={isInstalled}
        onMarkInstalled={handleMarkInstalled}
      />
    </div>
  );
}
