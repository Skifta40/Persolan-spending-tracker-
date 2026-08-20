import React, { useState } from 'react';
import {
  Repeat,
  Plus,
  Trash2,
  CheckCircle2,
  Calendar,
  CreditCard,
  Bell,
  Clock,
  Sparkles,
  ArrowRight,
  X,
  Check,
} from 'lucide-react';
import { Category, CurrencyConfig, PaymentMethod, RecurringSubscription } from '../types';
import { formatCurrency } from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';

interface RecurringExpensesProps {
  recurringList: RecurringSubscription[];
  categories: Category[];
  currency: CurrencyConfig;
  onAddRecurring: (sub: Omit<RecurringSubscription, 'id'>) => void;
  onUpdateRecurring: (sub: RecurringSubscription) => void;
  onDeleteRecurring: (id: string) => void;
  onQuickLogPayment: (sub: RecurringSubscription) => void;
}

export const RecurringExpenses: React.FC<RecurringExpensesProps> = ({
  recurringList,
  categories,
  currency,
  onAddRecurring,
  onUpdateRecurring,
  onDeleteRecurring,
  onQuickLogPayment,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || 'housing');
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [dueDay, setDueDay] = useState('1');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');

  const categoryMap = new Map<string, Category>(categories.map((c) => [c.id, c]));

  // Monthly total commitment
  const totalMonthlyCommitment = recurringList
    .filter((s) => s.isActive)
    .reduce((sum, s) => {
      if (s.billingCycle === 'monthly') return sum + s.amount;
      if (s.billingCycle === 'yearly') return sum + s.amount / 12;
      return sum + s.amount * 4.33;
    }, 0);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    const parsedDay = parseInt(dueDay, 10);
    if (!title.trim() || isNaN(parsedAmount) || parsedAmount <= 0) return;

    onAddRecurring({
      title: title.trim(),
      amount: parsedAmount,
      categoryId,
      billingCycle,
      dueDay: Math.min(Math.max(parsedDay || 1, 1), 31),
      paymentMethod,
      isActive: true,
      reminderDaysBefore: 2,
    });

    setTitle('');
    setAmount('');
    setIsAdding(false);
  };

  const todayDate = new Date().getDate();

  return (
    <div className="bg-[#111111] rounded-2xl border border-[#222222] shadow-sm p-4 sm:p-6 space-y-6 hover:border-[#333333] transition-colors">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1c1c1c] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Repeat className="w-4 h-4 text-emerald-400" />
            <h2 className="text-base sm:text-lg font-semibold text-gray-100">
              Recurring Bills & Subscriptions
            </h2>
          </div>
          <p className="text-xs uppercase tracking-[0.15em] text-gray-500 mt-0.5">
            Fixed monthly commitments, utilities, and digital subscriptions
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-[0.15em]">
              Monthly Fixed Total
            </p>
            <p className="text-base font-light text-white tracking-tight">
              {formatCurrency(totalMonthlyCommitment, currency)}
            </p>
          </div>
          <button
            id="add-subscription-btn"
            onClick={() => setIsAdding(!isAdding)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-black bg-emerald-500 hover:bg-emerald-400 transition-all shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>New Subscription</span>
          </button>
        </div>
      </div>

      {/* Add Subscription Form (Collapsible) */}
      {isAdding && (
        <form
          onSubmit={handleCreate}
          className="p-4 bg-[#141414] rounded-2xl border border-[#262626] space-y-4 animate-in fade-in"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-gray-300 uppercase tracking-[0.15em]">
              Add New Recurring Subscription
            </h3>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="text-gray-500 hover:text-gray-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-gray-400 mb-1">Name</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Netflix, Rent, Gym"
                required
                className="w-full px-3 py-2 text-xs font-medium bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl text-gray-100 placeholder:text-gray-600 focus:border-emerald-500 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-gray-400 mb-1">
                Amount ({currency.symbol})
              </label>
              <input
                type="number"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                required
                className="w-full px-3 py-2 text-xs font-medium bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl text-gray-100 placeholder:text-gray-600 focus:border-emerald-500 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-gray-400 mb-1">Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3 py-2 text-xs font-medium bg-[#1a1a1a] border border-[#2a2a2a] text-gray-100 rounded-xl focus:border-emerald-500 focus:outline-hidden"
              >
                {categories
                  .filter((c) => c.type === 'expense')
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-gray-400 mb-1">
                Billing Day (1-31)
              </label>
              <input
                type="number"
                min="1"
                max="31"
                value={dueDay}
                onChange={(e) => setDueDay(e.target.value)}
                className="w-full px-3 py-2 text-xs font-medium bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl text-gray-100 focus:border-emerald-500 focus:outline-hidden"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-3 py-1.5 text-xs font-medium text-gray-400 hover:bg-[#202020] rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 text-xs font-semibold text-black bg-emerald-500 hover:bg-emerald-400 rounded-xl shadow-xs"
            >
              Save Subscription
            </button>
          </div>
        </form>
      )}

      {/* Subscriptions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {recurringList.map((sub) => {
          const cat = categoryMap.get(sub.categoryId);
          const daysUntil = (sub.dueDay - todayDate + 31) % 31;
          const isDueSoon = daysUntil <= 3 && sub.isActive;

          return (
            <div
              key={sub.id}
              className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                !sub.isActive
                  ? 'bg-[#0f0f0f] border-[#1a1a1a] opacity-50'
                  : isDueSoon
                  ? 'bg-amber-950/20 border-amber-800/40 shadow-xs'
                  : 'bg-[#141414] border-[#222222] hover:border-[#333333] shadow-xs'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{
                        backgroundColor: cat?.bgColor ? `${cat.color}25` : '#1c1c1c',
                        color: cat?.color || '#9ca3af',
                        border: `1px solid ${cat?.color || '#333333'}40`,
                      }}
                    >
                      <CategoryIcon name={cat?.iconName} size={17} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xs sm:text-sm font-semibold text-gray-100 truncate">
                        {sub.title}
                      </h3>
                      <p className="text-[11px] text-gray-500">{cat?.name || 'General'}</p>
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <span className="text-sm font-semibold font-mono text-white">
                      {formatCurrency(sub.amount, currency)}
                    </span>
                    <p className="text-[10px] text-gray-500 font-medium">/{sub.billingCycle}</p>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs pt-2 border-t border-[#1c1c1c]">
                  <div className="flex items-center gap-1.5 text-gray-400 text-[11px]">
                    <Calendar className="w-3.5 h-3.5 text-gray-500" />
                    <span>Due on day {sub.dueDay}</span>
                  </div>

                  {isDueSoon && (
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-amber-950/60 text-amber-300 border border-amber-800/60 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> Due in {daysUntil === 0 ? 'today' : `${daysUntil}d`}
                    </span>
                  )}
                </div>
              </div>

              {/* Action bar */}
              <div className="mt-3.5 pt-3 border-t border-[#1c1c1c] flex items-center justify-between">
                <button
                  onClick={() =>
                    onUpdateRecurring({ ...sub, isActive: !sub.isActive })
                  }
                  className={`text-xs font-medium px-2 py-0.5 rounded-md border ${
                    sub.isActive
                      ? 'text-emerald-400 bg-emerald-950/40 border-emerald-800/50 hover:bg-emerald-900/50'
                      : 'text-gray-500 bg-[#1a1a1a] border-[#2a2a2a] hover:bg-[#222222]'
                  }`}
                >
                  {sub.isActive ? 'Active' : 'Paused'}
                </button>

                <div className="flex items-center gap-2">
                  {sub.isActive && (
                    <button
                      onClick={() => onQuickLogPayment(sub)}
                      title="Log this payment into today's ledger"
                      className="text-xs font-medium text-emerald-400 hover:text-emerald-300 bg-[#181818] hover:bg-[#202020] border border-[#2a2a2a] px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1"
                    >
                      <Check className="w-3 h-3" />
                      <span>Log Paid</span>
                    </button>
                  )}
                  <button
                    onClick={() => onDeleteRecurring(sub.id)}
                    title="Delete subscription"
                    className="p-1 rounded-lg text-gray-500 hover:text-rose-400 hover:bg-rose-950/40 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
