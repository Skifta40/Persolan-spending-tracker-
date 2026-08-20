import React, { useState } from 'react';
import {
  TrendingDown,
  TrendingUp,
  PiggyBank,
  Target,
  Edit2,
  Check,
  X,
  AlertTriangle,
  Sparkles,
  Calendar,
  Flame,
} from 'lucide-react';
import { Category, CurrencyConfig, Transaction } from '../types';
import { formatCurrency } from '../utils/formatters';

interface MetricCardsProps {
  transactions: Transaction[];
  categories: Category[];
  currency: CurrencyConfig;
  monthlyBudget: number;
  onUpdateMonthlyBudget: (newBudget: number) => void;
  periodLabel: string;
  onOpenAddModal: (type: 'expense' | 'income') => void;
}

export const MetricCards: React.FC<MetricCardsProps> = ({
  transactions,
  categories,
  currency,
  monthlyBudget,
  onUpdateMonthlyBudget,
  periodLabel,
  onOpenAddModal,
}) => {
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [tempBudget, setTempBudget] = useState(monthlyBudget.toString());

  // Calculations
  const expenses = transactions.filter((t) => t.type === 'expense');
  const incomes = transactions.filter((t) => t.type === 'income');

  const totalExpense = expenses.reduce((acc, t) => acc + t.amount, 0);
  const totalIncome = incomes.reduce((acc, t) => acc + t.amount, 0);
  const netSavings = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? (netSavings / totalIncome) * 100 : 0;

  // Distinct active days for average spending
  const activeDaysCount = new Set(expenses.map((t) => t.date)).size || 1;
  const dailyAverageExpense = totalExpense / activeDaysCount;

  // Budget progress
  const budgetPercentage = monthlyBudget > 0 ? (totalExpense / monthlyBudget) * 100 : 0;
  const remainingBudget = monthlyBudget - totalExpense;

  const handleSaveBudget = () => {
    const val = parseFloat(tempBudget);
    if (!isNaN(val) && val >= 0) {
      onUpdateMonthlyBudget(val);
      setIsEditingBudget(false);
    }
  };

  // Top spending category
  const categorySpendingMap: Record<string, number> = {};
  expenses.forEach((t) => {
    categorySpendingMap[t.categoryId] = (categorySpendingMap[t.categoryId] || 0) + t.amount;
  });
  let topCategoryId = '';
  let topCategoryAmount = 0;
  Object.entries(categorySpendingMap).forEach(([catId, amount]) => {
    if (amount > topCategoryAmount) {
      topCategoryAmount = amount;
      topCategoryId = catId;
    }
  });
  const topCategory = categories.find((c) => c.id === topCategoryId);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 lg:gap-5">
      {/* Total Spent Card */}
      <div className="relative bg-[#111111] rounded-2xl border border-[#222222] p-3.5 sm:p-5 shadow-xs transition-all hover:border-[#333333] flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-1">
            <div className="flex items-center gap-2">
              <div className="p-1.5 sm:p-2 rounded-xl bg-rose-950/40 border border-rose-900/50 text-rose-400 flex-shrink-0">
                <TrendingDown className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
              <span className="text-[11px] sm:text-xs uppercase tracking-wider sm:tracking-[0.15em] text-gray-400 font-semibold truncate">
                Total Spent
              </span>
            </div>
            <span className="hidden sm:inline-block text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#1a1a1a] border border-[#262626] text-gray-300 flex-shrink-0">
              {periodLabel}
            </span>
          </div>

          <div className="mt-2.5 sm:mt-4">
            <div className="text-xl sm:text-2xl lg:text-3xl font-light text-white tracking-tight truncate">
              {formatCurrency(totalExpense, currency)}
            </div>
            {/* Desktop detailed info */}
            <div className="hidden sm:flex mt-2 items-center justify-between text-xs text-gray-400">
              <span>
                {expenses.length} transaction{expenses.length === 1 ? '' : 's'}
              </span>
              <span className="font-medium text-gray-300">
                ~{formatCurrency(dailyAverageExpense, currency)}/day
              </span>
            </div>
          </div>
        </div>

        {/* Desktop Top category footer */}
        {topCategory && (
          <div className="hidden sm:flex mt-3 pt-3 border-t border-[#1c1c1c] items-center justify-between text-xs">
            <span className="text-gray-500">Top expense:</span>
            <span className="font-medium text-gray-300 truncate max-w-[140px]">
              {topCategory.name} ({formatCurrency(topCategoryAmount, currency)})
            </span>
          </div>
        )}
      </div>

      {/* Total Income Card */}
      <div className="relative bg-[#111111] rounded-2xl border border-[#222222] p-3.5 sm:p-5 shadow-xs transition-all hover:border-[#333333] flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-1">
            <div className="flex items-center gap-2">
              <div className="p-1.5 sm:p-2 rounded-xl bg-emerald-950/40 border border-emerald-900/50 text-emerald-400 flex-shrink-0">
                <TrendingUp className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
              <span className="text-[11px] sm:text-xs uppercase tracking-wider sm:tracking-[0.15em] text-gray-400 font-semibold truncate">
                Total Income
              </span>
            </div>
            <span className="hidden sm:inline-block text-[11px] font-medium px-2 py-0.5 rounded-md bg-emerald-950/60 text-emerald-400 border border-emerald-800/50 flex-shrink-0">
              Cash In
            </span>
          </div>

          <div className="mt-2.5 sm:mt-4">
            <div className="text-xl sm:text-2xl lg:text-3xl font-light text-emerald-400 tracking-tight truncate">
              {formatCurrency(totalIncome, currency)}
            </div>
            {/* Desktop detailed info */}
            <div className="hidden sm:flex mt-2 items-center justify-between text-xs text-gray-400">
              <span>
                {incomes.length} inflow{incomes.length === 1 ? '' : 's'}
              </span>
              <button
                onClick={() => onOpenAddModal('income')}
                className="text-emerald-400 hover:text-emerald-300 font-medium underline underline-offset-2 cursor-pointer"
              >
                + Log income
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Status footer */}
        <div className="hidden sm:flex mt-3 pt-3 border-t border-[#1c1c1c] items-center justify-between text-xs">
          <span className="text-gray-500">Net Flow:</span>
          <span
            className={`font-medium ${
              netSavings >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {netSavings >= 0 ? 'Surplus' : 'Deficit'}
          </span>
        </div>
      </div>

      {/* Net Balance & Savings Rate */}
      <div className="relative bg-[#111111] rounded-2xl border border-[#222222] p-3.5 sm:p-5 shadow-xs transition-all hover:border-[#333333] flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-1">
            <div className="flex items-center gap-2">
              <div className="p-1.5 sm:p-2 rounded-xl bg-indigo-950/40 border border-indigo-900/50 text-indigo-400 flex-shrink-0">
                <PiggyBank className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
              <span className="text-[11px] sm:text-xs uppercase tracking-wider sm:tracking-[0.15em] text-gray-400 font-semibold truncate">
                Net Savings
              </span>
            </div>
            <span
              className={`hidden sm:inline-block text-[11px] font-medium px-2 py-0.5 rounded-md flex-shrink-0 ${
                savingsRate >= 20
                  ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/50'
                  : savingsRate >= 0
                  ? 'bg-indigo-950/60 text-indigo-300 border border-indigo-800/50'
                  : 'bg-rose-950/60 text-rose-300 border border-rose-800/50'
              }`}
            >
              {savingsRate.toFixed(1)}% Rate
            </span>
          </div>

          <div className="mt-2.5 sm:mt-4">
            <div
              className={`text-xl sm:text-2xl lg:text-3xl font-light tracking-tight truncate ${
                netSavings >= 0 ? 'text-white' : 'text-rose-400'
              }`}
            >
              {formatCurrency(netSavings, currency)}
            </div>
            {/* Desktop detailed info */}
            <div className="hidden sm:flex mt-2 text-xs text-gray-400 items-center justify-between">
              <span>Retained funds</span>
              <span className="font-medium text-gray-300">
                {netSavings >= 0 ? 'Positive balance' : 'Overspending flow'}
              </span>
            </div>
          </div>
        </div>

        {/* Desktop progress bar */}
        <div className="hidden sm:block mt-3 pt-3 border-t border-[#1c1c1c]">
          <div className="w-full bg-[#1c1c1c] h-1.5 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 rounded-full ${
                savingsRate >= 30
                  ? 'bg-emerald-500'
                  : savingsRate >= 10
                  ? 'bg-indigo-400'
                  : savingsRate > 0
                  ? 'bg-amber-400'
                  : 'bg-rose-500'
              }`}
              style={{ width: `${Math.min(Math.max(savingsRate, 0), 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Monthly Budget Burn Target */}
      <div className="relative bg-[#111111] rounded-2xl border border-[#222222] p-3.5 sm:p-5 shadow-xs transition-all hover:border-[#333333] flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-1">
            <div className="flex items-center gap-2">
              <div className="p-1.5 sm:p-2 rounded-xl bg-amber-950/40 border border-amber-900/50 text-amber-400 flex-shrink-0">
                <Target className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
              <span className="text-[11px] sm:text-xs uppercase tracking-wider sm:tracking-[0.15em] text-gray-400 font-semibold truncate">
                Budget Target
              </span>
            </div>
            {!isEditingBudget ? (
              <button
                onClick={() => {
                  setTempBudget(monthlyBudget.toString());
                  setIsEditingBudget(true);
                }}
                title="Edit monthly budget goal"
                className="p-1 rounded-md text-gray-500 hover:text-gray-200 hover:bg-[#1a1a1a] transition-colors cursor-pointer flex-shrink-0"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
            ) : (
              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  onClick={handleSaveBudget}
                  className="p-1 rounded-md text-emerald-400 hover:bg-emerald-950/50 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setIsEditingBudget(false)}
                  className="p-1 rounded-md text-rose-400 hover:bg-rose-950/50 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="mt-2.5 sm:mt-4">
            {!isEditingBudget ? (
              <div className="flex items-baseline justify-between gap-1">
                <div className="text-xl sm:text-2xl lg:text-3xl font-light text-white tracking-tight truncate">
                  {budgetPercentage.toFixed(0)}%
                </div>
                <div className="text-[11px] sm:text-xs font-medium text-gray-400 truncate">
                  of {formatCurrency(monthlyBudget, currency)}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 my-1">
                <span className="text-xs font-bold text-gray-400">{currency.symbol}</span>
                <input
                  type="number"
                  value={tempBudget}
                  onChange={(e) => setTempBudget(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveBudget();
                    if (e.key === 'Escape') setIsEditingBudget(false);
                  }}
                  autoFocus
                  className="w-full text-sm font-bold text-white bg-[#1a1a1a] border border-[#333333] rounded-lg px-2 py-0.5 focus:border-emerald-500 focus:outline-hidden"
                />
              </div>
            )}

            {/* Desktop detailed info */}
            <div className="hidden sm:flex mt-2 items-center justify-between text-xs">
              <span
                className={`font-medium ${
                  remainingBudget >= 0 ? 'text-emerald-400' : 'text-rose-400 font-semibold'
                }`}
              >
                {remainingBudget >= 0
                  ? `${formatCurrency(remainingBudget, currency)} left`
                  : `${formatCurrency(Math.abs(remainingBudget), currency)} over`}
              </span>
              <span className="text-gray-500">
                {totalExpense > monthlyBudget ? (
                  <span className="inline-flex items-center gap-0.5 text-rose-400">
                    <AlertTriangle className="w-3 h-3" /> Exceeded
                  </span>
                ) : (
                  'On track'
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Desktop Budget Progress Bar */}
        <div className="hidden sm:block mt-3 pt-3 border-t border-[#1c1c1c]">
          <div className="w-full bg-[#1c1c1c] h-1.5 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 rounded-full ${
                budgetPercentage >= 100
                  ? 'bg-rose-500'
                  : budgetPercentage >= 80
                  ? 'bg-amber-400'
                  : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.min(budgetPercentage, 100)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
