import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  ArrowUpDown,
  Download,
  Trash2,
  Edit2,
  Copy,
  Calendar,
  CreditCard,
  Tag,
  ArrowDownRight,
  ArrowUpRight,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import {
  Category,
  CurrencyConfig,
  FilterOptions,
  PaymentMethod,
  Transaction,
  TransactionType,
} from '../types';
import { formatCurrency } from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';

interface TransactionListProps {
  transactions: Transaction[];
  categories: Category[];
  currency: CurrencyConfig;
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: string) => void;
  onDuplicate: (transaction: Transaction) => void;
  onOpenAddModal: (type: 'expense' | 'income') => void;
  filterOptions: FilterOptions;
  onFilterChange: (filters: Partial<FilterOptions>) => void;
  onResetFilters: () => void;
}

export const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  categories,
  currency,
  onEdit,
  onDelete,
  onDuplicate,
  onOpenAddModal,
  filterOptions,
  onFilterChange,
  onResetFilters,
}) => {
  const [isFilterExpanded, setIsFilterExpanded] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  const categoryMap = useMemo(() => {
    return new Map<string, Category>(categories.map((c) => [c.id, c]));
  }, [categories]);

  // Filter and sort transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      // Search term
      if (filterOptions.searchTerm) {
        const term = filterOptions.searchTerm.toLowerCase();
        const matchesDesc = tx.description.toLowerCase().includes(term);
        const matchesCat = (categoryMap.get(tx.categoryId)?.name || '')
          .toLowerCase()
          .includes(term);
        const matchesNote = tx.note?.toLowerCase().includes(term);
        const matchesTags = tx.tags?.some((t) => t.toLowerCase().includes(term));
        if (!matchesDesc && !matchesCat && !matchesNote && !matchesTags) return false;
      }

      // Type filter
      if (filterOptions.type !== 'all' && tx.type !== filterOptions.type) return false;

      // Category filter
      if (filterOptions.categoryId && tx.categoryId !== filterOptions.categoryId) return false;

      // Payment method
      if (filterOptions.paymentMethod !== 'all' && tx.paymentMethod !== filterOptions.paymentMethod)
        return false;

      // Date Range
      if (filterOptions.startDate && tx.date < filterOptions.startDate) return false;
      if (filterOptions.endDate && tx.date > filterOptions.endDate) return false;

      // Min/Max amount
      if (filterOptions.minAmount !== undefined && tx.amount < filterOptions.minAmount) return false;
      if (filterOptions.maxAmount !== undefined && tx.amount > filterOptions.maxAmount) return false;

      return true;
    });
  }, [transactions, filterOptions, categoryMap]);

  // Sorted list
  const sortedTransactions = useMemo(() => {
    return [...filteredTransactions].sort((a, b) => {
      let comparison = 0;
      if (filterOptions.sortBy === 'date') {
        comparison = a.date.localeCompare(b.date);
      } else if (filterOptions.sortBy === 'amount') {
        comparison = a.amount - b.amount;
      } else if (filterOptions.sortBy === 'category') {
        const catA = categoryMap.get(a.categoryId)?.name || '';
        const catB = categoryMap.get(b.categoryId)?.name || '';
        comparison = catA.localeCompare(catB);
      } else if (filterOptions.sortBy === 'description') {
        comparison = a.description.localeCompare(b.description);
      }

      return filterOptions.sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [filteredTransactions, filterOptions.sortBy, filterOptions.sortOrder, categoryMap]);

  // Pagination calculation
  const totalPages = Math.ceil(sortedTransactions.length / itemsPerPage) || 1;
  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return sortedTransactions.slice(start, start + itemsPerPage);
  }, [sortedTransactions, currentPage, itemsPerPage]);

  const totalFilteredExpense = useMemo(() => {
    return filteredTransactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
  }, [filteredTransactions]);

  const totalFilteredIncome = useMemo(() => {
    return filteredTransactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
  }, [filteredTransactions]);

  const handleSortToggle = (column: 'date' | 'amount' | 'category' | 'description') => {
    if (filterOptions.sortBy === column) {
      onFilterChange({
        sortOrder: filterOptions.sortOrder === 'asc' ? 'desc' : 'asc',
      });
    } else {
      onFilterChange({
        sortBy: column,
        sortOrder: 'desc',
      });
    }
  };

  const getPaymentMethodLabel = (pm: PaymentMethod) => {
    switch (pm) {
      case 'card':
        return 'Card';
      case 'cash':
        return 'Cash';
      case 'transfer':
        return 'Transfer';
      case 'digital_wallet':
        return 'Pay';
      default:
        return 'Other';
    }
  };

  return (
    <div className="bg-[#111111] rounded-2xl border border-[#222222] shadow-sm p-4 sm:p-6 space-y-4 hover:border-[#333333] transition-colors">
      {/* Top Header & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#1c1c1c] pb-4">
        <div>
          <h2 className="text-base sm:text-lg font-semibold text-gray-100">
            Ledger & Transaction History
          </h2>
          <p className="text-xs uppercase tracking-[0.15em] text-gray-500 mt-0.5">
            Showing {filteredTransactions.length} recorded items
          </p>
        </div>

        {/* Quick Search and Filter Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Search Box */}
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              id="search-transactions-input"
              type="text"
              placeholder="Search description, tag..."
              value={filterOptions.searchTerm}
              onChange={(e) => {
                onFilterChange({ searchTerm: e.target.value });
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-3 py-2 text-xs font-medium bg-[#141414] border border-[#262626] rounded-xl text-gray-200 placeholder:text-gray-600 focus:border-emerald-500 focus:outline-hidden"
            />
          </div>

          {/* Toggle Filter Panel */}
          <button
            id="toggle-filters-btn"
            onClick={() => setIsFilterExpanded(!isFilterExpanded)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${
              isFilterExpanded || filterOptions.categoryId || filterOptions.type !== 'all'
                ? 'bg-[#1e1e1e] text-white border-[#333333]'
                : 'bg-[#141414] text-gray-400 border-[#262626] hover:text-gray-200'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
          </button>

          {/* New Entry Button */}
          <button
            onClick={() => onOpenAddModal('expense')}
            className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-black bg-emerald-500 hover:bg-emerald-400 transition-all shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>New</span>
          </button>
        </div>
      </div>

      {/* Expandable Advanced Filter Strip */}
      {isFilterExpanded && (
        <div className="p-4 bg-[#141414] rounded-xl border border-[#222222] space-y-3 animate-in fade-in">
          <div className="flex items-center justify-between text-xs font-semibold text-gray-400 uppercase tracking-[0.15em]">
            <span>Filter Criteria</span>
            <button
              onClick={onResetFilters}
              className="text-[11px] text-emerald-400 hover:text-emerald-300 lowercase tracking-normal flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" /> Reset all
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {/* Flow Type */}
            <div>
              <label className="block text-[11px] font-medium text-gray-400 mb-1">Flow Type</label>
              <select
                value={filterOptions.type}
                onChange={(e) => {
                  onFilterChange({ type: e.target.value as TransactionType | 'all' });
                  setCurrentPage(1);
                }}
                className="w-full px-2.5 py-1.5 text-xs font-medium bg-[#1a1a1a] border border-[#2a2a2a] text-gray-200 rounded-lg focus:border-emerald-500 focus:outline-hidden"
              >
                <option value="all">All Flow Types</option>
                <option value="expense">Expenses Only</option>
                <option value="income">Income Only</option>
              </select>
            </div>

            {/* Category */}
            <div>
              <label className="block text-[11px] font-medium text-gray-400 mb-1">Category</label>
              <select
                value={filterOptions.categoryId || ''}
                onChange={(e) => {
                  onFilterChange({ categoryId: e.target.value || undefined });
                  setCurrentPage(1);
                }}
                className="w-full px-2.5 py-1.5 text-xs font-medium bg-[#1a1a1a] border border-[#2a2a2a] text-gray-200 rounded-lg focus:border-emerald-500 focus:outline-hidden"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.type})
                  </option>
                ))}
              </select>
            </div>

            {/* Payment Method */}
            <div>
              <label className="block text-[11px] font-medium text-gray-400 mb-1">Payment Method</label>
              <select
                value={filterOptions.paymentMethod}
                onChange={(e) => {
                  onFilterChange({ paymentMethod: e.target.value as PaymentMethod | 'all' });
                  setCurrentPage(1);
                }}
                className="w-full px-2.5 py-1.5 text-xs font-medium bg-[#1a1a1a] border border-[#2a2a2a] text-gray-200 rounded-lg focus:border-emerald-500 focus:outline-hidden"
              >
                <option value="all">All Payment Methods</option>
                <option value="card">Card (Debit/Credit)</option>
                <option value="cash">Cash</option>
                <option value="transfer">Bank Transfer</option>
                <option value="digital_wallet">Digital Wallet</option>
                <option value="other">Other</option>
              </select>
            </div>

            {/* Sort Order */}
            <div>
              <label className="block text-[11px] font-medium text-gray-400 mb-1">Sort Field</label>
              <select
                value={filterOptions.sortBy}
                onChange={(e) => {
                  onFilterChange({
                    sortBy: e.target.value as 'date' | 'amount' | 'category' | 'description',
                  });
                }}
                className="w-full px-2.5 py-1.5 text-xs font-medium bg-[#1a1a1a] border border-[#2a2a2a] text-gray-200 rounded-lg focus:border-emerald-500 focus:outline-hidden"
              >
                <option value="date">Date</option>
                <option value="amount">Amount</option>
                <option value="description">Description</option>
                <option value="category">Category</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Filter Stats Ribbon */}
      <div className="flex items-center justify-between text-xs px-3 py-2 rounded-xl bg-[#141414] border border-[#1f1f1f] text-gray-400">
        <div className="flex items-center gap-4 flex-wrap">
          <span>
            Expense Sum:{' '}
            <strong className="text-gray-100 font-semibold font-mono">
              {formatCurrency(totalFilteredExpense, currency)}
            </strong>
          </span>
          <span>
            Income Sum:{' '}
            <strong className="text-emerald-400 font-semibold font-mono">
              {formatCurrency(totalFilteredIncome, currency)}
            </strong>
          </span>
        </div>
        <span className="text-[11px] text-gray-500 hidden sm:inline">
          Page {currentPage} of {totalPages}
        </span>
      </div>

      {/* Transactions Table / List */}
      <div className="overflow-x-auto rounded-xl border border-[#222222]">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-[#141414] border-b border-[#222222] text-gray-500 text-[11px] uppercase tracking-[0.15em]">
              <th
                onClick={() => handleSortToggle('date')}
                className="py-3 px-4 font-semibold cursor-pointer hover:text-gray-200 transition-colors"
              >
                <div className="flex items-center gap-1">
                  <span>Date</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>

              <th
                onClick={() => handleSortToggle('description')}
                className="py-3 px-4 font-semibold cursor-pointer hover:text-gray-200 transition-colors"
              >
                <div className="flex items-center gap-1">
                  <span>Description / Merchant</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>

              <th
                onClick={() => handleSortToggle('category')}
                className="py-3 px-4 font-semibold cursor-pointer hover:text-gray-200 transition-colors hidden sm:table-cell"
              >
                <div className="flex items-center gap-1">
                  <span>Category</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>

              <th className="py-3 px-4 font-semibold hidden md:table-cell">Method</th>

              <th
                onClick={() => handleSortToggle('amount')}
                className="py-3 px-4 font-semibold cursor-pointer hover:text-gray-200 transition-colors text-right"
              >
                <div className="flex items-center justify-end gap-1">
                  <span>Amount</span>
                  <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>

              <th className="py-3 px-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#1c1c1c]">
            {paginatedTransactions.map((tx) => {
              const cat = categoryMap.get(tx.categoryId);
              return (
                <tr
                  key={tx.id}
                  className="hover:bg-[#161616] transition-colors group text-gray-300"
                >
                  {/* Date Column */}
                  <td className="py-3.5 px-4 font-mono text-[11px] text-gray-400 whitespace-nowrap">
                    {tx.date}
                  </td>

                  {/* Description & Tags Column */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{
                          backgroundColor: cat?.bgColor
                            ? `${cat.color}25`
                            : '#1a1a1a',
                          color: cat?.color || '#9ca3af',
                          border: `1px solid ${cat?.color || '#333333'}40`,
                        }}
                      >
                        <CategoryIcon name={cat?.iconName} size={15} />
                      </div>

                      <div className="min-w-0">
                        <p className="font-medium text-gray-100 truncate">{tx.description}</p>
                        <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                          {tx.tags?.map((tag) => (
                            <span
                              key={tag}
                              className="text-[10px] px-1.5 py-0.2 rounded-md bg-[#1a1a1a] text-gray-400 border border-[#2a2a2a]"
                            >
                              #{tag}
                            </span>
                          ))}
                          {tx.isRecurring && (
                            <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-indigo-950/60 text-indigo-300 border border-indigo-800/60">
                              Recurring
                            </span>
                          )}
                          {/* Category pill on mobile */}
                          <span className="sm:hidden text-[10px] text-gray-500 font-medium">
                            • {cat?.name}
                          </span>
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Category Column (Desktop) */}
                  <td className="py-3.5 px-4 hidden sm:table-cell">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-[#141414] border border-[#242424] text-gray-300">
                      <span
                        className="w-2 h-2 rounded-full flex-shrink-0"
                        style={{ backgroundColor: cat?.color || '#6b7280' }}
                      />
                      <span className="truncate max-w-[110px]">{cat?.name || 'General'}</span>
                    </span>
                  </td>

                  {/* Payment Method Column */}
                  <td className="py-3.5 px-4 hidden md:table-cell">
                    <span className="text-[11px] font-medium text-gray-400 bg-[#161616] px-2 py-0.5 rounded-md border border-[#242424]">
                      {getPaymentMethodLabel(tx.paymentMethod)}
                    </span>
                  </td>

                  {/* Amount Column */}
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <span
                      className={`font-semibold font-mono text-xs sm:text-sm ${
                        tx.type === 'income' ? 'text-emerald-400' : 'text-gray-100'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatCurrency(tx.amount, currency)}
                    </span>
                  </td>

                  {/* Action Buttons */}
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <div className="flex items-center justify-end gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => onDuplicate(tx)}
                        title="Duplicate entry"
                        className="p-1.5 text-gray-500 hover:text-gray-200 hover:bg-[#202020] rounded-lg transition-colors"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onEdit(tx)}
                        title="Edit entry"
                        className="p-1.5 text-gray-500 hover:text-gray-200 hover:bg-[#202020] rounded-lg transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDelete(tx.id)}
                        title="Delete entry"
                        className="p-1.5 text-gray-500 hover:text-rose-400 hover:bg-rose-950/40 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {paginatedTransactions.length === 0 && (
              <tr>
                <td colSpan={6} className="py-12 text-center text-gray-500 text-xs">
                  <div className="space-y-2">
                    <Search className="w-6 h-6 text-gray-700 mx-auto" />
                    <p>No transactions match the selected filters</p>
                    <button
                      onClick={onResetFilters}
                      className="text-emerald-400 hover:text-emerald-300 font-medium underline underline-offset-2"
                    >
                      Clear search filters
                    </button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#141414] hover:bg-[#1a1a1a] text-gray-300 border border-[#242424] disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Previous</span>
          </button>

          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }).map((_, idx) => {
              const page = idx + 1;
              if (
                page === 1 ||
                page === totalPages ||
                (page >= currentPage - 1 && page <= currentPage + 1)
              ) {
                return (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-7 h-7 rounded-lg text-xs font-medium transition-all ${
                      currentPage === page
                        ? 'bg-white text-black font-bold'
                        : 'bg-[#141414] text-gray-400 hover:text-gray-200 border border-[#242424]'
                    }`}
                  >
                    {page}
                  </button>
                );
              }
              if (page === currentPage - 2 || page === currentPage + 2) {
                return (
                  <span key={page} className="px-1 text-gray-600">
                    ...
                  </span>
                );
              }
              return null;
            })}
          </div>

          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#141414] hover:bg-[#1a1a1a] text-gray-300 border border-[#242424] disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
