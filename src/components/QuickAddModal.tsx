import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Check,
  Calendar,
  CreditCard,
  Tag,
  FileText,
  Repeat,
  DollarSign,
  ArrowDownRight,
  ArrowUpRight,
  Clock,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Category, CurrencyConfig, PaymentMethod, Transaction, TransactionType } from '../types';
import { CategoryIcon } from './CategoryIcon';

interface QuickAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (txData: Omit<Transaction, 'id' | 'createdAt'> & { id?: string }) => void;
  categories: Category[];
  currency: CurrencyConfig;
  initialType?: TransactionType;
  editingTransaction?: Transaction | null;
}

const COMMON_EXPENSE_SUGGESTIONS = [
  'Grocery Run',
  'Coffee & Pastry',
  'Lunch with Team',
  'Dinner Out',
  'Gas / Fuel',
  'Ride Share / Uber',
  'Pharmacy / Meds',
  'Movie / Show',
  'Amazon / Shopping',
];

const COMMON_INCOME_SUGGESTIONS = [
  'Monthly Salary',
  'Freelance Work',
  'Consulting Fee',
  'Stock Dividend',
  'Gift / Cash',
  'Item Resale',
  'Tax Refund',
];

export const QuickAddModal: React.FC<QuickAddModalProps> = ({
  isOpen,
  onClose,
  onSave,
  categories,
  currency,
  initialType = 'expense',
  editingTransaction,
}) => {
  const [type, setType] = useState<TransactionType>(initialType);
  const [amount, setAmount] = useState<string>('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [date, setDate] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [tagInput, setTagInput] = useState<string>('');
  const [tags, setTags] = useState<string[]>([]);
  const [isRecurring, setIsRecurring] = useState<boolean>(false);
  const [note, setNote] = useState<string>('');
  const [error, setError] = useState<string>('');

  // Reset or populate fields when modal opens
  useEffect(() => {
    if (isOpen) {
      setError('');
      if (editingTransaction) {
        setType(editingTransaction.type);
        setAmount(editingTransaction.amount.toString());
        setCategoryId(editingTransaction.categoryId);
        setDescription(editingTransaction.description || '');
        setDate(editingTransaction.date);
        setPaymentMethod(editingTransaction.paymentMethod);
        setTags(editingTransaction.tags || []);
        setIsRecurring(!!editingTransaction.isRecurring);
        setNote(editingTransaction.note || '');
      } else {
        setType(initialType);
        setAmount('');
        const todayStr = new Date().toISOString().split('T')[0];
        setDate(todayStr);
        setPaymentMethod('card');
        setTags([]);
        setIsRecurring(false);
        setNote('');
        setDescription('');

        // default category for the type
        const filteredCats = categories.filter((c) => c.type === initialType);
        if (filteredCats.length > 0) {
          setCategoryId(filteredCats[0].id);
        }
      }
    }
  }, [isOpen, editingTransaction, initialType, categories]);

  // When type changes (expense <-> income), update selected category
  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    const validCats = categories.filter((c) => c.type === newType);
    if (!validCats.some((c) => c.id === categoryId)) {
      if (validCats.length > 0) setCategoryId(validCats[0].id);
    }
  };

  const handleAddTag = () => {
    const trimmed = tagInput.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleQuickAddAmount = (addVal: number) => {
    const current = parseFloat(amount) || 0;
    setAmount((current + addVal).toFixed(current % 1 === 0 && addVal % 1 === 0 ? 0 : 2));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);

    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Please enter a valid positive amount.');
      return;
    }
    if (!categoryId) {
      setError('Please select a category.');
      return;
    }
    if (!date) {
      setError('Please select a date.');
      return;
    }

    const defaultDesc =
      description.trim() ||
      categories.find((c) => c.id === categoryId)?.name ||
      (type === 'expense' ? 'Expense' : 'Income');

    onSave({
      id: editingTransaction ? editingTransaction.id : undefined,
      type,
      amount: Math.round(numAmount * 100) / 100,
      categoryId,
      description: defaultDesc,
      date,
      paymentMethod,
      tags,
      isRecurring,
      note: note.trim(),
    });

    if (type === 'income') {
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
        });
      } catch (err) {
        // ignore
      }
    }

    onClose();
  };

  const availableCategories = categories.filter((c) => c.type === type);
  const suggestions = type === 'expense' ? COMMON_EXPENSE_SUGGESTIONS : COMMON_INCOME_SUGGESTIONS;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div
        className="bg-[#111111] rounded-t-3xl sm:rounded-3xl border-t sm:border border-[#222222] shadow-2xl w-full max-w-lg overflow-hidden max-h-[90vh] sm:max-h-[88vh] flex flex-col my-0 sm:my-8 animate-in fade-in slide-in-from-bottom-4 sm:zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
      >
        {/* Mobile Pull Indicator */}
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center">
          <div className="w-10 h-1 bg-[#2e2e2e] rounded-full" />
        </div>

        {/* Header */}
        <div className="px-5 sm:px-6 py-3.5 sm:py-5 border-b border-[#1c1c1c] flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center ${
                type === 'expense'
                  ? 'bg-rose-950/50 border border-rose-900/60 text-rose-400'
                  : 'bg-emerald-950/50 border border-emerald-900/60 text-emerald-400'
              }`}
            >
              {type === 'expense' ? (
                <ArrowDownRight className="w-4 h-4 sm:w-5 sm:h-5" />
              ) : (
                <ArrowUpRight className="w-4 h-4 sm:w-5 sm:h-5" />
              )}
            </div>
            <div>
              <h2 className="text-sm sm:text-lg font-semibold text-gray-100">
                {editingTransaction
                  ? `Edit ${type === 'expense' ? 'Expense' : 'Income'}`
                  : `New ${type === 'expense' ? 'Expense' : 'Income'}`}
              </h2>
              <p className="text-[11px] sm:text-xs text-gray-400">
                {type === 'expense' ? 'Log your purchase or bill' : 'Record an earnings or deposit'}
              </p>
            </div>
          </div>
          <button
            id="close-add-modal-btn"
            onClick={onClose}
            className="p-1.5 sm:p-2 text-gray-400 hover:text-gray-100 hover:bg-[#1a1a1a] rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body - Scrollable Area */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-5">
          {error && (
            <div className="p-3 bg-rose-950/60 border border-rose-900 text-rose-300 text-xs font-semibold rounded-xl">
              {error}
            </div>
          )}

          {/* Expense / Income Toggle */}
          <div className="grid grid-cols-2 p-1 bg-[#141414] rounded-xl border border-[#222222]">
            <button
              type="button"
              id="type-expense-btn"
              onClick={() => handleTypeChange('expense')}
              className={`py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                type === 'expense'
                  ? 'bg-rose-500 text-white shadow-xs'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <ArrowDownRight className="w-4 h-4" />
              <span>Expense</span>
            </button>
            <button
              type="button"
              id="type-income-btn"
              onClick={() => handleTypeChange('income')}
              className={`py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                type === 'income'
                  ? 'bg-emerald-500 text-black shadow-xs font-bold'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>Income</span>
            </button>
          </div>

          {/* Amount Input with Currency Symbol */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-gray-400 mb-1.5">
              Amount
            </label>
            <div className="relative rounded-2xl border border-[#282828] focus-within:border-emerald-500 focus-within:ring-1 focus-within:ring-emerald-500/30 transition-all overflow-hidden bg-[#141414]">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <span className="text-xl font-bold text-gray-500">{currency.symbol}</span>
              </div>
              <input
                type="number"
                step="any"
                id="transaction-amount-input"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                autoFocus
                className="w-full pl-12 pr-4 py-3 text-2xl font-light text-white focus:outline-hidden placeholder:text-gray-600 bg-transparent"
              />
            </div>

            {/* Quick Amount Buttons */}
            <div className="flex items-center gap-1.5 mt-2 overflow-x-auto pb-1 no-scrollbar">
              {[5, 10, 25, 50, 100].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleQuickAddAmount(val)}
                  className="px-2.5 py-1 text-xs font-medium text-gray-300 bg-[#161616] hover:bg-[#202020] rounded-lg border border-[#242424] transition-colors flex-shrink-0"
                >
                  +{currency.symbol}
                  {val}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setAmount('')}
                className="px-2.5 py-1 text-xs font-medium text-gray-500 hover:text-gray-300 bg-[#141414] rounded-lg transition-colors flex-shrink-0"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Category Picker Grid */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-gray-400 mb-2">
              Category
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-44 overflow-y-auto p-1.5 border border-[#222222] bg-[#141414] rounded-xl custom-scrollbar">
              {availableCategories.map((cat) => {
                const isSelected = cat.id === categoryId;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryId(cat.id)}
                    className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all text-center ${
                      isSelected
                        ? 'border-emerald-500/80 bg-[#1e1e1e] ring-1 ring-emerald-500/40 text-white font-semibold'
                        : 'border-[#222222] bg-[#161616] hover:bg-[#1a1a1a] text-gray-300'
                    }`}
                  >
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center mb-1 transition-colors"
                      style={{
                        backgroundColor: `${cat.color}25`,
                        color: cat.color,
                        border: `1px solid ${cat.color}40`,
                      }}
                    >
                      <CategoryIcon name={cat.iconName} size={15} />
                    </div>
                    <span className="text-[11px] leading-tight truncate w-full">{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Description & Quick Suggestions */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-gray-400 mb-1.5">
              Description / Merchant
            </label>
            <input
              type="text"
              id="transaction-desc-input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Trader Joe's, Coffee, Uber ride..."
              className="w-full px-3.5 py-2.5 text-xs sm:text-sm font-medium text-gray-100 bg-[#141414] border border-[#282828] rounded-xl focus:border-emerald-500 focus:outline-hidden placeholder:text-gray-600"
            />
            {/* Quick suggestions pills */}
            <div className="flex items-center gap-1.5 mt-2 overflow-x-auto pb-1 no-scrollbar">
              {suggestions.slice(0, 5).map((sugg) => (
                <button
                  key={sugg}
                  type="button"
                  onClick={() => setDescription(sugg)}
                  className="px-2 py-0.5 text-[11px] font-medium text-gray-400 bg-[#161616] hover:bg-[#202020] rounded-md border border-[#242424] transition-colors flex-shrink-0"
                >
                  {sugg}
                </button>
              ))}
            </div>
          </div>

          {/* Date & Payment Method Two Columns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Date */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-gray-400 mb-1.5">
                Date
              </label>
              <div className="relative">
                <input
                  type="date"
                  id="transaction-date-input"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs sm:text-sm font-medium text-gray-100 bg-[#141414] border border-[#282828] rounded-xl focus:border-emerald-500 focus:outline-hidden"
                />
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-gray-400 mb-1.5">
                Payment Method
              </label>
              <select
                id="transaction-payment-select"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full px-3.5 py-2 text-xs sm:text-sm font-medium text-gray-100 bg-[#141414] border border-[#282828] rounded-xl focus:border-emerald-500 focus:outline-hidden"
              >
                <option value="card" className="bg-[#141414]">💳 Card (Debit / Credit)</option>
                <option value="cash" className="bg-[#141414]">💵 Cash</option>
                <option value="transfer" className="bg-[#141414]">🏦 Bank Transfer</option>
                <option value="digital_wallet" className="bg-[#141414]">📱 Apple/Google Pay</option>
                <option value="other" className="bg-[#141414]">🏷️ Other</option>
              </select>
            </div>
          </div>

          {/* Tags & Recurring Option */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-[0.15em] text-gray-400 mb-1.5">
              Tags (Optional)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder="Type tag & press +"
                className="flex-1 px-3 py-2 text-xs font-medium text-gray-100 bg-[#141414] border border-[#282828] rounded-xl focus:border-emerald-500 focus:outline-hidden placeholder:text-gray-600"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-3 py-2 text-xs font-medium text-gray-300 bg-[#181818] hover:bg-[#222222] border border-[#2a2a2a] rounded-xl transition-colors"
              >
                + Tag
              </button>
            </div>

            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#1a1a1a] text-gray-300 border border-[#2a2a2a]"
                  >
                    #{t}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(t)}
                      className="text-gray-500 hover:text-rose-400"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Recurring Toggle */}
          <div className="flex items-center justify-between p-3 bg-[#141414] rounded-xl border border-[#222222]">
            <div className="flex items-center gap-2">
              <Repeat className="w-4 h-4 text-emerald-400" />
              <div>
                <p className="text-xs font-semibold text-gray-200">Recurring Transaction</p>
                <p className="text-[11px] text-gray-500">Repeats every month (e.g. rent, subscription)</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isRecurring}
                onChange={(e) => setIsRecurring(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-10 h-5 bg-[#262626] peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500"></div>
            </label>
          </div>

          {/* Submit / Action Buttons */}
          <div className="flex items-center gap-3 pt-3 pb-6 sm:pb-1 border-t border-[#1c1c1c] sticky bottom-0 bg-[#111111]/95 backdrop-blur-md">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 px-4 text-xs sm:text-sm font-medium text-gray-400 hover:text-gray-200 hover:bg-[#1a1a1a] rounded-xl transition-colors border border-[#262626] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="submit-transaction-btn"
              className="flex-1 py-2.5 px-4 text-xs sm:text-sm font-semibold text-black bg-emerald-500 hover:bg-emerald-400 active:scale-98 rounded-xl shadow-md shadow-emerald-950/50 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>{editingTransaction ? 'Save Changes' : 'Confirm Entry'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
