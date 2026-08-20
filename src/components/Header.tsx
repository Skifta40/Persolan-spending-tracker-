import React from 'react';
import {
  Wallet,
  Plus,
  ArrowDownRight,
  ArrowUpRight,
  Sliders,
  Calendar,
  Download,
  Repeat,
  Sparkles,
  Smartphone,
} from 'lucide-react';
import { CurrencyConfig, DEFAULT_CURRENCIES, DateRangePreset } from '../types';

interface HeaderProps {
  currency: CurrencyConfig;
  onCurrencyChange: (c: CurrencyConfig) => void;
  dateRangePreset: DateRangePreset;
  onDateRangePresetChange: (p: DateRangePreset) => void;
  onOpenAddModal: (type: 'expense' | 'income') => void;
  onOpenBudgetModal: () => void;
  onOpenRecurringModal: () => void;
  onOpenExportModal: () => void;
  onOpenInstallModal: () => void;
  onResetData: () => void;
  activeTab: 'dashboard' | 'transactions' | 'recurring' | 'budgets';
  setActiveTab: (tab: 'dashboard' | 'transactions' | 'recurring' | 'budgets') => void;
}

export const Header: React.FC<HeaderProps> = ({
  currency,
  onCurrencyChange,
  dateRangePreset,
  onDateRangePresetChange,
  onOpenAddModal,
  onOpenBudgetModal,
  onOpenRecurringModal,
  onOpenExportModal,
  onOpenInstallModal,
  activeTab,
  setActiveTab,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#0a0a0a]/95 backdrop-blur-md border-b border-[#222222] shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#141414] border border-[#262626] text-emerald-400 flex items-center justify-center shadow-inner flex-shrink-0">
              <Wallet className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-medium tracking-tight text-gray-100 truncate">
                  Personal Ledger
                </h1>
                <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-950/60 text-emerald-400 border border-emerald-800/50">
                  Live Flow
                </span>
              </div>
              <p className="text-xs text-gray-500 hidden sm:block truncate">
                Spending velocity, budget strategies & cash flow
              </p>
            </div>
          </div>

          {/* Navigation Tabs (Desktop & Tablet) */}
          <div className="hidden md:flex items-center bg-[#111111] p-1 rounded-xl border border-[#222222]">
            <button
              id="tab-dashboard-btn"
              onClick={() => setActiveTab('dashboard')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-[#1e1e1e] text-white shadow-xs font-semibold border border-[#2e2e2e]'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              Dashboard
            </button>
            <button
              id="tab-transactions-btn"
              onClick={() => setActiveTab('transactions')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'transactions'
                  ? 'bg-[#1e1e1e] text-white shadow-xs font-semibold border border-[#2e2e2e]'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              All Transactions
            </button>
            <button
              id="tab-budgets-btn"
              onClick={() => setActiveTab('budgets')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'budgets'
                  ? 'bg-[#1e1e1e] text-white shadow-xs font-semibold border border-[#2e2e2e]'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              Budgets & Limits
            </button>
            <button
              id="tab-recurring-btn"
              onClick={() => setActiveTab('recurring')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === 'recurring'
                  ? 'bg-[#1e1e1e] text-white shadow-xs font-semibold border border-[#2e2e2e]'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              Subscriptions
            </button>
          </div>

          {/* Top Actions & Quick Entry */}
          <div className="flex items-center gap-2">
            {/* Install on Mobile (iOS & Android) Button - Desktop/Tablet */}
            <button
              id="header-install-mobile-btn"
              onClick={onOpenInstallModal}
              title="Get this app on iPhone & Android"
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-emerald-300 bg-emerald-950/50 hover:bg-emerald-900/60 border border-emerald-700/60 transition-all shadow-xs group cursor-pointer"
            >
              <Smartphone className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
              <span>Get Mobile App</span>
            </button>

            {/* Currency Selector */}
            <div className="relative">
              <select
                id="currency-select"
                aria-label="Select currency"
                value={currency.code}
                onChange={(e) => {
                  const selected = DEFAULT_CURRENCIES.find((c) => c.code === e.target.value);
                  if (selected) onCurrencyChange(selected);
                }}
                className="text-xs font-medium bg-[#141414] hover:bg-[#1a1a1a] text-gray-200 border border-[#262626] rounded-lg px-2.5 py-2 cursor-pointer transition-colors focus:border-emerald-500 focus:outline-hidden"
              >
                {DEFAULT_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code} className="bg-[#141414] text-gray-200">
                    {c.code} ({c.symbol})
                  </option>
                ))}
              </select>
            </div>

            {/* Export / Data Tool */}
            <button
              id="export-import-btn"
              onClick={onOpenExportModal}
              title="Export, Import, Backup & Data options"
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium text-gray-300 bg-[#141414] hover:bg-[#1a1a1a] border border-[#262626] transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-gray-400" />
              <span>Data</span>
            </button>

            {/* Quick Add Income Button */}
            <button
              id="add-income-btn"
              onClick={() => onOpenAddModal('income')}
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-emerald-400 bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-800/60 transition-colors shadow-xs"
            >
              <ArrowDownRight className="w-3.5 h-3.5" />
              <span>Income</span>
            </button>

            {/* Primary Add Expense Button */}
            <button
              id="add-expense-btn"
              onClick={() => onOpenAddModal('expense')}
              className="hidden sm:flex items-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-black bg-emerald-500 hover:bg-emerald-400 active:scale-98 transition-all shadow-md shadow-emerald-950/40 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>Add Expense</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

