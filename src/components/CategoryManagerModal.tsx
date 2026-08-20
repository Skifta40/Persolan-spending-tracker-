import React, { useState } from 'react';
import { X, Plus, Trash2, Check, Sliders, DollarSign, Palette } from 'lucide-react';
import { Category, CurrencyConfig } from '../types';
import { formatCurrency } from '../utils/formatters';
import { AVAILABLE_CATEGORY_ICONS, CategoryIcon } from './CategoryIcon';

interface CategoryManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  currency: CurrencyConfig;
  onUpdateCategories: (categories: Category[]) => void;
}

const PRESET_COLORS = [
  '#10b981', // emerald
  '#f97316', // orange
  '#6366f1', // indigo
  '#3b82f6', // blue
  '#ec4899', // pink
  '#8b5cf6', // purple
  '#eab308', // yellow
  '#ef4444', // red
  '#14b8a6', // teal
  '#06b6d4', // cyan
  '#94a3b8', // slate
  '#059669', // dark green
];

export const CategoryManagerModal: React.FC<CategoryManagerModalProps> = ({
  isOpen,
  onClose,
  categories,
  currency,
  onUpdateCategories,
}) => {
  const [localCats, setLocalCats] = useState<Category[]>(categories);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<'expense' | 'income'>('expense');
  const [newBudget, setNewBudget] = useState('200');
  const [newIcon, setNewIcon] = useState('Tag');
  const [newColor, setNewColor] = useState(PRESET_COLORS[0]);

  if (!isOpen) return null;

  const handleBudgetChange = (catId: string, limitVal: number) => {
    setLocalCats((prev) =>
      prev.map((c) => (c.id === catId ? { ...c, budgetLimit: limitVal } : c))
    );
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const newCat: Category = {
      id: `custom_${Date.now()}`,
      name: newName.trim(),
      type: newType,
      iconName: newIcon,
      color: newColor,
      bgColor: `${newColor}20`,
      budgetLimit: newType === 'expense' ? parseFloat(newBudget) || 0 : undefined,
    };

    const updated = [...localCats, newCat];
    setLocalCats(updated);
    onUpdateCategories(updated);
    setNewName('');
    setIsAddingNew(false);
  };

  const handleDeleteCategory = (catId: string) => {
    if (window.confirm('Delete this category? Transactions using it will be preserved.')) {
      const updated = localCats.filter((c) => c.id !== catId);
      setLocalCats(updated);
      onUpdateCategories(updated);
    }
  };

  const handleSaveAll = () => {
    onUpdateCategories(localCats);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div
        className="bg-[#111111] rounded-2xl sm:rounded-3xl border border-[#222222] shadow-2xl w-full max-w-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[90vh]"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#1c1c1c] flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#181818] border border-[#2a2a2a] text-emerald-400 flex items-center justify-center">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-gray-100">
                Manage Categories & Budget Limits
              </h2>
              <p className="text-xs text-gray-400">
                Set monthly spending caps per category or create customized categories
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-100 hover:bg-[#1a1a1a] rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1 custom-scrollbar">
          {/* Add Category Trigger */}
          {!isAddingNew ? (
            <button
              onClick={() => setIsAddingNew(true)}
              className="w-full py-2.5 px-4 rounded-xl border-2 border-dashed border-[#262626] hover:border-[#3a3a3a] hover:bg-[#141414] text-xs font-semibold text-gray-300 flex items-center justify-center gap-2 transition-all"
            >
              <Plus className="w-4 h-4 text-emerald-400" />
              <span>Create Custom Category</span>
            </button>
          ) : (
            /* Add Category Form */
            <form
              onSubmit={handleAddCategory}
              className="p-4 bg-[#141414] rounded-2xl border border-[#282828] space-y-3 animate-in fade-in"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-300 uppercase tracking-[0.15em]">
                  New Category Details
                </span>
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="text-gray-500 hover:text-gray-300"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-gray-400 mb-1">
                    Category Name
                  </label>
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Pet Care, Subscriptions..."
                    required
                    className="w-full px-3 py-2 text-xs font-medium bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl text-gray-100 placeholder:text-gray-600 focus:border-emerald-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-gray-400 mb-1">Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as 'expense' | 'income')}
                    className="w-full px-3 py-2 text-xs font-medium bg-[#1a1a1a] border border-[#2a2a2a] text-gray-100 rounded-xl focus:border-emerald-500 focus:outline-hidden"
                  >
                    <option value="expense" className="bg-[#141414]">Expense</option>
                    <option value="income" className="bg-[#141414]">Income</option>
                  </select>
                </div>
              </div>

              {newType === 'expense' && (
                <div>
                  <label className="block text-[11px] font-medium text-gray-400 mb-1">
                    Monthly Budget Cap ({currency.symbol})
                  </label>
                  <input
                    type="number"
                    value={newBudget}
                    onChange={(e) => setNewBudget(e.target.value)}
                    placeholder="200"
                    className="w-full px-3 py-2 text-xs font-medium bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl text-gray-100 placeholder:text-gray-600 focus:border-emerald-500 focus:outline-hidden"
                  />
                </div>
              )}

              {/* Color Picker */}
              <div>
                <label className="block text-[11px] font-medium text-gray-400 mb-1">Badge Color</label>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {PRESET_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewColor(c)}
                      className={`w-6 h-6 rounded-full border-2 transition-transform ${
                        newColor === c ? 'scale-110 border-white shadow-xs' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              {/* Icon Picker */}
              <div>
                <label className="block text-[11px] font-medium text-gray-400 mb-1">Icon</label>
                <div className="grid grid-cols-8 sm:grid-cols-10 gap-1.5 max-h-24 overflow-y-auto p-1 border border-[#282828] rounded-xl bg-[#1a1a1a] custom-scrollbar">
                  {AVAILABLE_CATEGORY_ICONS.map((iconKey) => (
                    <button
                      key={iconKey}
                      type="button"
                      onClick={() => setNewIcon(iconKey)}
                      className={`p-1.5 rounded-lg flex items-center justify-center transition-colors ${
                        newIcon === iconKey
                          ? 'bg-emerald-500 text-black'
                          : 'text-gray-400 hover:bg-[#262626] hover:text-white'
                      }`}
                    >
                      <CategoryIcon name={iconKey} size={14} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="px-3 py-1.5 text-xs font-medium text-gray-400 hover:bg-[#202020] rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold text-black bg-emerald-500 hover:bg-emerald-400 rounded-xl shadow-xs"
                >
                  Add Category
                </button>
              </div>
            </form>
          )}

          {/* List of Expense Categories with Monthly Limits */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-[0.15em]">
              Expense Categories & Monthly Spending Limits
            </h3>
            <div className="space-y-2">
              {localCats
                .filter((c) => c.type === 'expense')
                .map((cat) => (
                  <div
                    key={cat.id}
                    className="flex items-center justify-between p-3 rounded-xl border border-[#1f1f1f] bg-[#141414] hover:border-[#2a2a2a] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{
                          backgroundColor: `${cat.color}25`,
                          color: cat.color,
                          border: `1px solid ${cat.color}40`,
                        }}
                      >
                        <CategoryIcon name={cat.iconName} size={16} />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs sm:text-sm font-semibold text-gray-200 truncate">
                          {cat.name}
                        </h4>
                        <p className="text-[11px] text-gray-500">Monthly budget cap</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="relative flex items-center">
                        <span className="absolute left-2.5 text-xs font-bold text-gray-500 pointer-events-none">
                          {currency.symbol}
                        </span>
                        <input
                          type="number"
                          value={cat.budgetLimit || ''}
                          onChange={(e) =>
                            handleBudgetChange(cat.id, parseFloat(e.target.value) || 0)
                          }
                          placeholder="No limit"
                          className="w-24 pl-7 pr-2 py-1.5 text-xs font-semibold text-white bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg focus:border-emerald-500 focus:outline-hidden"
                        />
                      </div>

                      {cat.id.startsWith('custom_') && (
                        <button
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="p-1.5 text-gray-500 hover:text-rose-400 hover:bg-rose-950/40 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Income Categories */}
          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-[0.15em]">
              Income Streams & Sources
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {localCats
                .filter((c) => c.type === 'income')
                .map((cat) => (
                  <div
                    key={cat.id}
                    className="flex items-center justify-between p-2.5 rounded-xl border border-[#1f1f1f] bg-[#141414]"
                  >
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
                      <span className="text-xs font-medium text-gray-200 truncate">{cat.name}</span>
                    </div>

                    {cat.id.startsWith('custom_') && (
                      <button
                        onClick={() => handleDeleteCategory(cat.id)}
                        className="p-1 text-gray-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#1c1c1c] flex items-center justify-end gap-3 flex-shrink-0 bg-[#0e0e0e]">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-gray-400 hover:text-gray-200 hover:bg-[#1a1a1a] rounded-xl border border-[#262626]"
          >
            Cancel
          </button>
          <button
            onClick={handleSaveAll}
            className="px-5 py-2 text-xs font-semibold text-black bg-emerald-500 hover:bg-emerald-400 rounded-xl shadow-xs flex items-center gap-2"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>Save Category Settings</span>
          </button>
        </div>
      </div>
    </div>
  );
};
