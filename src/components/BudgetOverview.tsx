import React from 'react';
import { Target, AlertCircle, CheckCircle2, Sliders, ChevronRight } from 'lucide-react';
import { Category, CurrencyConfig, Transaction } from '../types';
import { formatCurrency } from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';

interface BudgetOverviewProps {
  categories: Category[];
  transactions: Transaction[];
  currency: CurrencyConfig;
  onOpenCategoryManager: () => void;
  onFilterByCategory?: (categoryId: string) => void;
}

export const BudgetOverview: React.FC<BudgetOverviewProps> = ({
  categories,
  transactions,
  currency,
  onOpenCategoryManager,
  onFilterByCategory,
}) => {
  const expenseCategories = categories.filter(
    (c) => c.type === 'expense' && (c.budgetLimit || 0) > 0
  );

  // Compute spent amount per category in current period
  const expenses = transactions.filter((t) => t.type === 'expense');
  const spentByCat: Record<string, number> = {};
  expenses.forEach((t) => {
    spentByCat[t.categoryId] = (spentByCat[t.categoryId] || 0) + t.amount;
  });

  return (
    <div className="bg-[#111111] rounded-2xl border border-[#222222] shadow-sm p-4 sm:p-6 space-y-4 hover:border-[#333333] transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#1c1c1c] pb-3">
        <div>
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-emerald-400" />
            <h2 className="text-base font-semibold text-gray-100">Category Budgets</h2>
          </div>
          <p className="text-xs uppercase tracking-[0.15em] text-gray-500 mt-0.5">
            Spending thresholds and envelope allocations
          </p>
        </div>

        <button
          id="manage-budgets-btn"
          onClick={onOpenCategoryManager}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-gray-300 bg-[#161616] hover:bg-[#202020] border border-[#262626] transition-colors"
        >
          <Sliders className="w-3.5 h-3.5 text-gray-400" />
          <span>Adjust Caps</span>
        </button>
      </div>

      {/* Categories Budget List */}
      <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1 custom-scrollbar">
        {expenseCategories.map((cat) => {
          const spent = spentByCat[cat.id] || 0;
          const limit = cat.budgetLimit || 1;
          const percentage = Math.min((spent / limit) * 100, 100);
          const isOver = spent > limit;
          const isWarning = percentage >= 80 && !isOver;

          return (
            <div
              key={cat.id}
              onClick={() => onFilterByCategory?.(cat.id)}
              className="p-3 rounded-xl border border-[#1f1f1f] bg-[#141414] hover:bg-[#181818] hover:border-[#2a2a2a] transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{
                      backgroundColor: `${cat.color}25`,
                      color: cat.color,
                      border: `1px solid ${cat.color}40`,
                    }}
                  >
                    <CategoryIcon name={cat.iconName} size={15} />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs sm:text-sm font-medium text-gray-200 truncate block">
                      {cat.name}
                    </span>
                    <span className="text-[11px] text-gray-500 font-mono">
                      {formatCurrency(spent, currency)} / {formatCurrency(limit, currency)}
                    </span>
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
                      isOver
                        ? 'bg-rose-950/60 text-rose-300 border border-rose-800/60'
                        : isWarning
                        ? 'bg-amber-950/60 text-amber-300 border border-amber-800/60'
                        : 'bg-[#1e1e1e] text-gray-300 border border-[#2e2e2e]'
                    }`}
                  >
                    {isOver ? 'Exceeded' : `${percentage.toFixed(0)}%`}
                  </span>
                </div>
              </div>

              {/* Progress Track */}
              <div className="w-full bg-[#202020] h-1.5 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 rounded-full ${
                    isOver ? 'bg-rose-500' : isWarning ? 'bg-amber-400' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              </div>

              <div className="mt-1.5 flex items-center justify-between text-[11px] text-gray-500">
                <span>
                  {isOver
                    ? `${formatCurrency(spent - limit, currency)} over cap`
                    : `${formatCurrency(limit - spent, currency)} available`}
                </span>
                <span className="group-hover:translate-x-0.5 transition-transform text-gray-400">
                  <ChevronRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          );
        })}

        {expenseCategories.length === 0 && (
          <div className="py-8 text-center text-gray-500 text-xs">
            <Target className="w-6 h-6 text-gray-700 mx-auto mb-1.5" />
            <p>No category spending caps configured</p>
            <button
              onClick={onOpenCategoryManager}
              className="mt-2 text-emerald-400 hover:text-emerald-300 font-medium underline underline-offset-2"
            >
              Set spending limits
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
