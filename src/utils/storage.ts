import { Category, CurrencyConfig, DEFAULT_CATEGORIES, DEFAULT_CURRENCIES, RecurringSubscription, Transaction } from '../types';

const STORAGE_KEYS = {
  TRANSACTIONS: 'spending_tracker_transactions_v2',
  CATEGORIES: 'spending_tracker_categories_v2',
  RECURRING: 'spending_tracker_recurring_v2',
  CURRENCY: 'spending_tracker_currency_v2',
  MONTHLY_BUDGET: 'spending_tracker_monthly_budget_v2',
  APP_INSTALLED: 'spending_tracker_app_installed_v1',
};

// Clean legacy v1 demo data if present
if (typeof window !== 'undefined') {
  try {
    localStorage.removeItem('spending_tracker_transactions_v1');
    localStorage.removeItem('spending_tracker_recurring_v1');
  } catch (e) {
    // ignore
  }
}

// Generate realistic initial sample transactions based on current date
export function generateSampleData(): {
  transactions: Transaction[];
  categories: Category[];
  recurring: RecurringSubscription[];
} {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth(); // 0-11

  // Helper to format date offset by days
  const getDateStr = (dayOffset: number) => {
    const d = new Date(year, month, today.getDate() - dayOffset);
    return d.toISOString().split('T')[0];
  };

  const sampleTransactions: Transaction[] = [
    {
      id: 'tx-1',
      amount: 3200.0,
      type: 'income',
      categoryId: 'salary',
      date: getDateStr(19),
      description: 'Monthly Engineering Salary',
      paymentMethod: 'transfer',
      tags: ['Direct Deposit', 'Work'],
      createdAt: Date.now() - 19 * 86400000,
    },
    {
      id: 'tx-2',
      amount: 450.0,
      type: 'income',
      categoryId: 'freelance',
      date: getDateStr(8),
      description: 'UI Design Consulting Project',
      paymentMethod: 'digital_wallet',
      tags: ['Freelance', 'Side Gig'],
      createdAt: Date.now() - 8 * 86400000,
    },
    {
      id: 'tx-3',
      amount: 1100.0,
      type: 'expense',
      categoryId: 'housing',
      date: getDateStr(18),
      description: 'Monthly Apartment Rent',
      paymentMethod: 'transfer',
      tags: ['Fixed', 'Housing'],
      isRecurring: true,
      createdAt: Date.now() - 18 * 86400000,
    },
    {
      id: 'tx-4',
      amount: 78.45,
      type: 'expense',
      categoryId: 'groceries',
      date: getDateStr(0), // Today
      description: 'Trader Joe’s Weekly Market Haul',
      paymentMethod: 'card',
      tags: ['Organic', 'Weekly'],
      createdAt: Date.now(),
    },
    {
      id: 'tx-5',
      amount: 14.8,
      type: 'expense',
      categoryId: 'food_dining',
      date: getDateStr(0), // Today
      description: 'Matcha Latte & Almond Croissant',
      paymentMethod: 'digital_wallet',
      tags: ['Coffee', 'Cafe'],
      createdAt: Date.now() - 10000,
    },
    {
      id: 'tx-6',
      amount: 34.5,
      type: 'expense',
      categoryId: 'food_dining',
      date: getDateStr(1), // Yesterday
      description: 'Sushi dinner with friends',
      paymentMethod: 'card',
      tags: ['Social', 'Dinner'],
      createdAt: Date.now() - 1 * 86400000,
    },
    {
      id: 'tx-7',
      amount: 45.0,
      type: 'expense',
      categoryId: 'transport',
      date: getDateStr(2),
      description: 'Metro Card Monthly Refill',
      paymentMethod: 'card',
      tags: ['Transit', 'Commute'],
      createdAt: Date.now() - 2 * 86400000,
    },
    {
      id: 'tx-8',
      amount: 89.99,
      type: 'expense',
      categoryId: 'shopping',
      date: getDateStr(3),
      description: 'Ergonomic Mechanical Keyboard',
      paymentMethod: 'card',
      tags: ['Desk Setup', 'Tech'],
      createdAt: Date.now() - 3 * 86400000,
    },
    {
      id: 'tx-9',
      amount: 15.99,
      type: 'expense',
      categoryId: 'entertainment',
      date: getDateStr(4),
      description: 'Netflix 4K Subscription',
      paymentMethod: 'card',
      tags: ['Streaming', 'Subscription'],
      isRecurring: true,
      createdAt: Date.now() - 4 * 86400000,
    },
    {
      id: 'tx-10',
      amount: 62.1,
      type: 'expense',
      categoryId: 'utilities',
      date: getDateStr(5),
      description: 'High-speed Fiber Internet Bill',
      paymentMethod: 'transfer',
      tags: ['Utilities', 'Internet'],
      isRecurring: true,
      createdAt: Date.now() - 5 * 86400000,
    },
    {
      id: 'tx-11',
      amount: 112.3,
      type: 'expense',
      categoryId: 'groceries',
      date: getDateStr(6),
      description: 'Whole Foods Market',
      paymentMethod: 'card',
      tags: ['Groceries', 'Cooking'],
      createdAt: Date.now() - 6 * 86400000,
    },
    {
      id: 'tx-12',
      amount: 55.0,
      type: 'expense',
      categoryId: 'health',
      date: getDateStr(9),
      description: 'Climbing Gym Monthly Pass',
      paymentMethod: 'card',
      tags: ['Fitness', 'Sport'],
      isRecurring: true,
      createdAt: Date.now() - 9 * 86400000,
    },
    {
      id: 'tx-13',
      amount: 28.5,
      type: 'expense',
      categoryId: 'food_dining',
      date: getDateStr(11),
      description: 'Artisan Woodfire Pizza & Cider',
      paymentMethod: 'card',
      tags: ['Dinner', 'Dining'],
      createdAt: Date.now() - 11 * 86400000,
    },
    {
      id: 'tx-14',
      amount: 42.0,
      type: 'expense',
      categoryId: 'personal_care',
      date: getDateStr(13),
      description: 'Barber Haircut & Beard Trim',
      paymentMethod: 'cash',
      tags: ['Grooming', 'Self-Care'],
      createdAt: Date.now() - 13 * 86400000,
    },
    {
      id: 'tx-15',
      amount: 95.0,
      type: 'expense',
      categoryId: 'utilities',
      date: getDateStr(15),
      description: 'Electricity & Power Utility',
      paymentMethod: 'transfer',
      tags: ['Power', 'Utilities'],
      isRecurring: true,
      createdAt: Date.now() - 15 * 86400000,
    },
    {
      id: 'tx-16',
      amount: 145.0,
      type: 'expense',
      categoryId: 'travel',
      date: getDateStr(17),
      description: 'Weekend High-speed Train Tickets',
      paymentMethod: 'card',
      tags: ['Weekend Trip', 'Transport'],
      createdAt: Date.now() - 17 * 86400000,
    },
    {
      id: 'tx-17',
      amount: 38.0,
      type: 'expense',
      categoryId: 'education',
      date: getDateStr(21),
      description: 'Algorithms & Architecture Books',
      paymentMethod: 'card',
      tags: ['Books', 'Learning'],
      createdAt: Date.now() - 21 * 86400000,
    },
  ];

  const sampleRecurring: RecurringSubscription[] = [
    {
      id: 'rec-1',
      title: 'Apartment Rent',
      amount: 1100,
      categoryId: 'housing',
      billingCycle: 'monthly',
      dueDay: 1,
      paymentMethod: 'transfer',
      isActive: true,
      reminderDaysBefore: 3,
    },
    {
      id: 'rec-2',
      title: 'Fiber Internet 1Gbps',
      amount: 62.1,
      categoryId: 'utilities',
      billingCycle: 'monthly',
      dueDay: 15,
      paymentMethod: 'transfer',
      isActive: true,
      reminderDaysBefore: 2,
    },
    {
      id: 'rec-3',
      title: 'Netflix Premium 4K',
      amount: 15.99,
      categoryId: 'entertainment',
      billingCycle: 'monthly',
      dueDay: 22,
      paymentMethod: 'card',
      isActive: true,
      reminderDaysBefore: 1,
    },
    {
      id: 'rec-4',
      title: 'Spotify Family Plan',
      amount: 16.99,
      categoryId: 'entertainment',
      billingCycle: 'monthly',
      dueDay: 12,
      paymentMethod: 'card',
      isActive: true,
      reminderDaysBefore: 1,
    },
    {
      id: 'rec-5',
      title: 'Bouldering Gym Membership',
      amount: 55.0,
      categoryId: 'health',
      billingCycle: 'monthly',
      dueDay: 5,
      paymentMethod: 'card',
      isActive: true,
      reminderDaysBefore: 2,
    },
  ];

  return {
    transactions: sampleTransactions,
    categories: DEFAULT_CATEGORIES,
    recurring: sampleRecurring,
  };
}

export function loadStoredTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    if (!raw) {
      saveStoredTransactions([]);
      return [];
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse stored transactions:', e);
    return [];
  }
}

export function saveStoredTransactions(transactions: Transaction[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  } catch (e) {
    console.error('Failed to save transactions to localStorage:', e);
  }
}

export function loadStoredCategories(): Category[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    if (!raw) {
      saveStoredCategories(DEFAULT_CATEGORIES);
      return DEFAULT_CATEGORIES;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse stored categories:', e);
    return DEFAULT_CATEGORIES;
  }
}

export function saveStoredCategories(categories: Category[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
  } catch (e) {
    console.error('Failed to save categories to localStorage:', e);
  }
}

export function loadStoredRecurring(): RecurringSubscription[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RECURRING);
    if (!raw) {
      saveStoredRecurring([]);
      return [];
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse stored recurring:', e);
    return [];
  }
}

export function saveStoredRecurring(recurring: RecurringSubscription[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.RECURRING, JSON.stringify(recurring));
  } catch (e) {
    console.error('Failed to save recurring to localStorage:', e);
  }
}

export function loadStoredCurrency(): CurrencyConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CURRENCY);
    if (!raw) return DEFAULT_CURRENCIES[0];
    return JSON.parse(raw);
  } catch (e) {
    return DEFAULT_CURRENCIES[0];
  }
}

export function saveStoredCurrency(currency: CurrencyConfig) {
  try {
    localStorage.setItem(STORAGE_KEYS.CURRENCY, JSON.stringify(currency));
  } catch (e) {
    console.error('Failed to save currency:', e);
  }
}

export function loadStoredTotalBudget(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MONTHLY_BUDGET);
    if (!raw) return 2800; // Default monthly target
    return parseFloat(raw) || 2800;
  } catch (e) {
    return 2800;
  }
}

export function saveStoredTotalBudget(amount: number) {
  try {
    localStorage.setItem(STORAGE_KEYS.MONTHLY_BUDGET, amount.toString());
  } catch (e) {
    console.error('Failed to save total budget:', e);
  }
}

export function loadStoredAppInstalled(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.APP_INSTALLED);
    return raw === 'true';
  } catch (e) {
    return false;
  }
}

export function saveStoredAppInstalled(installed: boolean) {
  try {
    localStorage.setItem(STORAGE_KEYS.APP_INSTALLED, installed ? 'true' : 'false');
  } catch (e) {
    console.error('Failed to save app installed status:', e);
  }
}
