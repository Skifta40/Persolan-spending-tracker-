export type TransactionType = 'expense' | 'income';

export type PaymentMethod = 'card' | 'cash' | 'transfer' | 'digital_wallet' | 'other';

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  iconName: string;
  color: string;
  bgColor: string;
  budgetLimit?: number; // Monthly budget limit in current currency
}

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  date: string; // YYYY-MM-DD
  description: string;
  paymentMethod: PaymentMethod;
  tags: string[];
  isRecurring?: boolean;
  recurringFrequency?: 'weekly' | 'monthly' | 'yearly';
  note?: string;
  createdAt: number;
}

export interface RecurringSubscription {
  id: string;
  title: string;
  amount: number;
  categoryId: string;
  billingCycle: 'monthly' | 'yearly' | 'weekly';
  dueDay: number; // Day of the month (1-31)
  paymentMethod: PaymentMethod;
  isActive: boolean;
  reminderDaysBefore?: number;
}

export interface CurrencyConfig {
  code: string;
  symbol: string;
  name: string;
  position: 'prefix' | 'suffix';
}

export type DateRangePreset = 'this_month' | 'last_month' | 'last_30_days' | 'this_year' | 'all_time' | 'custom';

export interface FilterOptions {
  searchQuery: string;
  type: 'all' | 'expense' | 'income';
  categoryId: string; // 'all' or category ID
  paymentMethod: string; // 'all' or payment method
  dateRangePreset: DateRangePreset;
  customStartDate?: string;
  customEndDate?: string;
  tag?: string;
  sortBy: 'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc';
}

export const DEFAULT_CURRENCIES: CurrencyConfig[] = [
  { code: 'EUR', symbol: '€', name: 'Euro', position: 'prefix' },
  { code: 'USD', symbol: '$', name: 'US Dollar', position: 'prefix' },
  { code: 'GBP', symbol: '£', name: 'British Pound', position: 'prefix' },
  { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar', position: 'prefix' },
  { code: 'AUD', symbol: 'AU$', name: 'Australian Dollar', position: 'prefix' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen', position: 'prefix' },
  { code: 'CHF', symbol: 'CHF ', name: 'Swiss Franc', position: 'prefix' },
  { code: 'INR', symbol: '₹', name: 'Indian Rupee', position: 'prefix' },
];

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: 'food_dining',
    name: 'Food & Dining',
    type: 'expense',
    iconName: 'UtensilsCrossed',
    color: '#f97316',
    bgColor: '#ffedd5',
    budgetLimit: 550,
  },
  {
    id: 'groceries',
    name: 'Groceries',
    type: 'expense',
    iconName: 'ShoppingCart',
    color: '#10b981',
    bgColor: '#d1fae5',
    budgetLimit: 400,
  },
  {
    id: 'housing',
    name: 'Housing & Rent',
    type: 'expense',
    iconName: 'Home',
    color: '#6366f1',
    bgColor: '#e0e7ff',
    budgetLimit: 1200,
  },
  {
    id: 'transport',
    name: 'Transportation',
    type: 'expense',
    iconName: 'Car',
    color: '#3b82f6',
    bgColor: '#dbeafe',
    budgetLimit: 250,
  },
  {
    id: 'entertainment',
    name: 'Entertainment & Leisure',
    type: 'expense',
    iconName: 'Film',
    color: '#ec4899',
    bgColor: '#fce7f3',
    budgetLimit: 200,
  },
  {
    id: 'shopping',
    name: 'Shopping & Gear',
    type: 'expense',
    iconName: 'ShoppingBag',
    color: '#8b5cf6',
    bgColor: '#ede9fe',
    budgetLimit: 300,
  },
  {
    id: 'utilities',
    name: 'Utilities & Bills',
    type: 'expense',
    iconName: 'Zap',
    color: '#eab308',
    bgColor: '#fef9c3',
    budgetLimit: 180,
  },
  {
    id: 'health',
    name: 'Health & Fitness',
    type: 'expense',
    iconName: 'HeartPulse',
    color: '#ef4444',
    bgColor: '#fee2e2',
    budgetLimit: 150,
  },
  {
    id: 'personal_care',
    name: 'Personal Care',
    type: 'expense',
    iconName: 'Sparkles',
    color: '#14b8a6',
    bgColor: '#ccfbf1',
    budgetLimit: 100,
  },
  {
    id: 'travel',
    name: 'Travel & Holidays',
    type: 'expense',
    iconName: 'Plane',
    color: '#06b6d4',
    bgColor: '#cffafe',
    budgetLimit: 350,
  },
  {
    id: 'education',
    name: 'Education & Books',
    type: 'expense',
    iconName: 'GraduationCap',
    color: '#64748b',
    bgColor: '#f1f5f9',
    budgetLimit: 100,
  },
  {
    id: 'other_expense',
    name: 'General / Miscellaneous',
    type: 'expense',
    iconName: 'Layers',
    color: '#94a3b8',
    bgColor: '#f8fafc',
    budgetLimit: 150,
  },
  // Incomes
  {
    id: 'salary',
    name: 'Primary Salary',
    type: 'income',
    iconName: 'Briefcase',
    color: '#059669',
    bgColor: '#d1fae5',
  },
  {
    id: 'freelance',
    name: 'Freelance & Side Gigs',
    type: 'income',
    iconName: 'Laptop',
    color: '#0284c7',
    bgColor: '#e0f2fe',
  },
  {
    id: 'investments',
    name: 'Investments & Dividends',
    type: 'income',
    iconName: 'TrendingUp',
    color: '#7c3aed',
    bgColor: '#ede9fe',
  },
  {
    id: 'gifts_refunds',
    name: 'Gifts & Refunds',
    type: 'income',
    iconName: 'Gift',
    color: '#d97706',
    bgColor: '#fef3c7',
  },
  {
    id: 'other_income',
    name: 'Other Income',
    type: 'income',
    iconName: 'Coins',
    color: '#475569',
    bgColor: '#f1f5f9',
  },
];
