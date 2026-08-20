import { Category, CurrencyConfig, Transaction } from '../types';

export function formatCurrency(amount: number, currency: CurrencyConfig): string {
  const isNegative = amount < 0;
  const absAmount = Math.abs(amount);
  const formattedNumber = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(absAmount);

  const sign = isNegative ? '-' : '';
  if (currency.position === 'prefix') {
    return `${sign}${currency.symbol}${formattedNumber}`;
  } else {
    return `${sign}${formattedNumber} ${currency.symbol}`;
  }
}

export function formatDate(dateString: string): string {
  if (!dateString) return '';
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatShortDate(dateString: string): string {
  if (!dateString) return '';
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function getRelativeDayLabel(dateString: string): string {
  if (!dateString) return '';
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  if (dateString === todayStr) return 'Today';
  if (dateString === yesterdayStr) return 'Yesterday';

  return formatDate(dateString);
}

export function exportTransactionsToCSV(
  transactions: Transaction[],
  categories: Category[],
  currency: CurrencyConfig
): string {
  const categoryMap = new Map<string, string>(categories.map((c) => [c.id, c.name]));
  const headers = ['ID', 'Date', 'Type', 'Category', 'Description', 'Amount', 'Currency', 'Payment Method', 'Tags', 'Notes'];

  const rows = transactions.map((t) => {
    const catName = categoryMap.get(t.categoryId) || 'Uncategorized';
    const tagList = t.tags ? t.tags.join('; ') : '';
    const cleanDesc = (t.description || '').replace(/"/g, '""');
    const cleanNote = (t.note || '').replace(/"/g, '""');

    return [
      `"${t.id}"`,
      `"${t.date}"`,
      `"${t.type}"`,
      `"${catName}"`,
      `"${cleanDesc}"`,
      t.amount.toFixed(2),
      `"${currency.code}"`,
      `"${t.paymentMethod}"`,
      `"${tagList}"`,
      `"${cleanNote}"`,
    ].join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}

export function downloadFile(content: string, filename: string, mimeType: string = 'text/csv;charset=utf-8;') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
