import React, { useState } from 'react';
import {
  PieChart as PieIcon,
  BarChart2,
  TrendingUp,
  CreditCard,
  Tag,
  ArrowUpRight,
  Layers,
} from 'lucide-react';
import { Category, CurrencyConfig, Transaction } from '../types';
import { formatCurrency } from '../utils/formatters';
import { CategoryIcon } from './CategoryIcon';

interface AnalyticsChartsProps {
  transactions: Transaction[];
  categories: Category[];
  currency: CurrencyConfig;
  onSelectCategory?: (categoryId: string) => void;
}

export const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({
  transactions,
  categories,
  currency,
  onSelectCategory,
}) => {
  const [activeChartTab, setActiveChartTab] = useState<'trend' | 'bar'>('trend');
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [hoveredDataPoint, setHoveredDataPoint] = useState<{
    date: string;
    expense: number;
    income: number;
    x: number;
    y: number;
  } | null>(null);

  const expenses = transactions.filter((t) => t.type === 'expense');
  const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0);

  // Group expenses by category
  const categoryTotals: Record<string, number> = {};
  expenses.forEach((t) => {
    categoryTotals[t.categoryId] = (categoryTotals[t.categoryId] || 0) + t.amount;
  });

  const categoryBreakdown = Object.entries(categoryTotals)
    .map(([catId, amount]) => {
      const cat = categories.find((c) => c.id === catId);
      const percentage = totalExpense > 0 ? (amount / totalExpense) * 100 : 0;
      return {
        id: catId,
        name: cat?.name || 'Uncategorized',
        color: cat?.color || '#94a3b8',
        bgColor: cat?.bgColor || '#f1f5f9',
        iconName: cat?.iconName || 'Tag',
        amount,
        percentage,
      };
    })
    .sort((a, b) => b.amount - a.amount);

  // Group by date for spending trend (last 14 active days or chronological sequence)
  const dateMap: Record<string, { expense: number; income: number }> = {};
  transactions.forEach((t) => {
    if (!dateMap[t.date]) dateMap[t.date] = { expense: 0, income: 0 };
    if (t.type === 'expense') dateMap[t.date].expense += t.amount;
    if (t.type === 'income') dateMap[t.date].income += t.amount;
  });

  const chronologicalDates = Object.keys(dateMap).sort();
  const trendData = chronologicalDates.slice(-14).map((d) => ({
    date: d,
    formattedDate: new Date(d + 'T00:00:00').toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    }),
    expense: dateMap[d].expense,
    income: dateMap[d].income,
  }));

  // SVG Area Chart Calculations
  const chartHeight = 180;
  const chartWidth = 500;
  const maxVal = Math.max(...trendData.map((d) => Math.max(d.expense, d.income)), 100) * 1.15;

  const points = trendData.map((d, idx) => {
    const x =
      trendData.length > 1
        ? (idx / (trendData.length - 1)) * (chartWidth - 40) + 20
        : chartWidth / 2;
    const yExpense = chartHeight - (d.expense / maxVal) * (chartHeight - 30) - 20;
    const yIncome = chartHeight - (d.income / maxVal) * (chartHeight - 30) - 20;
    return { ...d, x, yExpense, yIncome };
  });

  const expensePathD =
    points.length > 0
      ? `M ${points[0].x} ${points[0].yExpense} ` +
        points
          .slice(1)
          .map((p) => `L ${p.x} ${p.yExpense}`)
          .join(' ')
      : '';

  const expenseAreaD =
    points.length > 0
      ? `${expensePathD} L ${points[points.length - 1].x} ${chartHeight - 15} L ${
          points[0].x
        } ${chartHeight - 15} Z`
      : '';

  // SVG Donut Chart Geometry
  const donutSize = 180;
  const strokeWidth = 28;
  const radius = (donutSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let currentOffset = 0;
  const donutSegments = categoryBreakdown.map((item) => {
    const strokeDasharray = `${(item.percentage / 100) * circumference} ${circumference}`;
    const strokeDashoffset = -currentOffset;
    currentOffset += (item.percentage / 100) * circumference;
    return {
      ...item,
      strokeDasharray,
      strokeDashoffset,
    };
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
      {/* Left Column: Spending & Cash Flow Trend Over Time */}
      <div className="lg:col-span-7 bg-[#111111] rounded-2xl border border-[#222222] shadow-sm p-4 sm:p-6 flex flex-col justify-between hover:border-[#333333] transition-colors">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1c1c1c] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                <h2 className="text-base font-semibold text-gray-100">
                  Spending Flow & Cash Trajectory
                </h2>
              </div>
              <p className="text-xs uppercase tracking-[0.15em] text-gray-500 mt-1">
                Daily expense velocity vs inflow
              </p>
            </div>

            {/* Area vs Bar Toggle */}
            <div className="flex items-center bg-[#1a1a1a] p-1 rounded-xl border border-[#262626] self-start sm:self-auto">
              <button
                id="chart-trend-mode-btn"
                onClick={() => setActiveChartTab('trend')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                  activeChartTab === 'trend'
                    ? 'bg-[#262626] text-white shadow-xs font-semibold'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Flow</span>
              </button>
              <button
                id="chart-bar-mode-btn"
                onClick={() => setActiveChartTab('bar')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                  activeChartTab === 'bar'
                    ? 'bg-[#262626] text-white shadow-xs font-semibold'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                <BarChart2 className="w-3.5 h-3.5" />
                <span>Daily</span>
              </button>
            </div>
          </div>

          {/* Chart Display Area */}
          <div className="mt-6 relative">
            {trendData.length === 0 ? (
              <div className="h-48 flex flex-col items-center justify-center text-gray-500 text-xs">
                <BarChart2 className="w-8 h-8 text-gray-700 mb-2" />
                <span>No transaction activity for this period</span>
              </div>
            ) : activeChartTab === 'trend' ? (
              /* Custom SVG Responsive Area Chart */
              <div className="relative w-full overflow-hidden">
                <svg
                  viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                  className="w-full h-48 sm:h-52 overflow-visible"
                >
                  <defs>
                    <linearGradient id="emeraldDarkGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Grid lines */}
                  {[0.25, 0.5, 0.75, 1].map((ratio) => {
                    const y = chartHeight - ratio * (chartHeight - 30) - 20;
                    return (
                      <line
                        key={ratio}
                        x1="10"
                        y1={y}
                        x2={chartWidth - 10}
                        y2={y}
                        stroke="#1c1c1c"
                        strokeDasharray="3 3"
                        strokeWidth="1"
                      />
                    );
                  })}

                  {/* Area Fill */}
                  <path d={expenseAreaD} fill="url(#emeraldDarkGrad)" />

                  {/* Stroke Line */}
                  <path
                    d={expensePathD}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Interactive Data Dots */}
                  {points.map((p, i) => (
                    <g key={i}>
                      <circle
                        cx={p.x}
                        cy={p.yExpense}
                        r={hoveredDataPoint?.date === p.date ? '5.5' : '3.5'}
                        className="cursor-pointer transition-all fill-black stroke-emerald-400 stroke-[2]"
                        onMouseEnter={() =>
                          setHoveredDataPoint({
                            date: p.formattedDate,
                            expense: p.expense,
                            income: p.income,
                            x: p.x,
                            y: p.yExpense,
                          })
                        }
                        onMouseLeave={() => setHoveredDataPoint(null)}
                      />
                    </g>
                  ))}
                </svg>

                {/* Hover Tooltip Popup */}
                {hoveredDataPoint && (
                  <div
                    className="absolute z-20 pointer-events-none bg-[#181818] border border-[#2e2e2e] text-white px-3 py-1.5 rounded-xl shadow-xl text-xs -translate-x-1/2 -translate-y-12 transition-all"
                    style={{
                      left: `${(hoveredDataPoint.x / chartWidth) * 100}%`,
                      top: `${(hoveredDataPoint.y / chartHeight) * 100}%`,
                    }}
                  >
                    <div className="font-semibold text-gray-300 border-b border-[#2e2e2e] pb-0.5 text-[11px]">
                      {hoveredDataPoint.date}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-emerald-400 font-bold">
                        {formatCurrency(hoveredDataPoint.expense, currency)}
                      </span>
                      {hoveredDataPoint.income > 0 && (
                        <span className="text-emerald-300 text-[10px]">
                          (+{formatCurrency(hoveredDataPoint.income, currency)})
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* High-Density Daily Bar Chart */
              <div className="h-48 sm:h-52 flex items-end gap-2 sm:gap-3 px-2 pt-4 pb-2 border-b border-[#1c1c1c]">
                {trendData.map((d, i) => {
                  const expenseHeightPct = Math.min((d.expense / maxVal) * 100, 100);
                  const incomeHeightPct = Math.min((d.income / maxVal) * 100, 100);

                  return (
                    <div
                      key={i}
                      className="flex-1 flex flex-col items-center justify-end h-full group relative"
                    >
                      <div className="w-full flex items-end justify-center gap-1 h-full">
                        {/* Expense Bar */}
                        <div
                          style={{ height: `${Math.max(expenseHeightPct, 4)}%` }}
                          className="w-full max-w-[14px] bg-rose-500/80 hover:bg-rose-400 rounded-t-md transition-all cursor-pointer"
                        />
                        {/* Income Bar */}
                        {d.income > 0 && (
                          <div
                            style={{ height: `${Math.max(incomeHeightPct, 4)}%` }}
                            className="w-full max-w-[14px] bg-emerald-500/80 hover:bg-emerald-400 rounded-t-md transition-all cursor-pointer"
                          />
                        )}
                      </div>

                      {/* Tooltip on hover */}
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-12 z-20 pointer-events-none bg-[#181818] border border-[#2e2e2e] text-white px-2.5 py-1 rounded-lg text-[11px] shadow-lg whitespace-nowrap">
                        <span className="font-bold text-gray-300">{d.formattedDate}: </span>
                        <span className="text-rose-400">
                          {formatCurrency(d.expense, currency)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* X-Axis Date Labels */}
            {trendData.length > 0 && (
              <div className="flex justify-between text-[11px] text-gray-500 mt-2.5 px-2">
                <span>{trendData[0]?.formattedDate}</span>
                {trendData.length > 2 && (
                  <span>{trendData[Math.floor(trendData.length / 2)]?.formattedDate}</span>
                )}
                <span>{trendData[trendData.length - 1]?.formattedDate}</span>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Legend */}
        <div className="mt-4 pt-3 border-t border-[#1c1c1c] flex items-center justify-between text-xs text-gray-400">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>Outflows (Expenses)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              <span>Inflows (Income)</span>
            </div>
          </div>
          <span className="text-gray-500 hidden sm:inline">
            Active tracking over {trendData.length} recorded dates
          </span>
        </div>
      </div>

      {/* Right Column: Category Distribution Donut Chart */}
      <div className="lg:col-span-5 bg-[#111111] rounded-2xl border border-[#222222] shadow-sm p-4 sm:p-6 flex flex-col justify-between hover:border-[#333333] transition-colors">
        <div>
          <div className="flex items-center justify-between border-b border-[#1c1c1c] pb-4">
            <div className="flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-emerald-400" />
              <h2 className="text-base font-semibold text-gray-100">Category Breakdown</h2>
            </div>
            <span className="text-xs uppercase tracking-[0.15em] text-gray-500">
              {categoryBreakdown.length} Active
            </span>
          </div>

          {categoryBreakdown.length === 0 ? (
            <div className="py-12 text-center text-gray-500 text-xs">
              <Layers className="w-8 h-8 text-gray-700 mx-auto mb-2" />
              <span>No expense transactions to categorize</span>
            </div>
          ) : (
            <div className="mt-4 flex flex-col sm:flex-row items-center gap-6">
              {/* Donut Graphic */}
              <div className="relative flex-shrink-0 flex items-center justify-center">
                <svg
                  width={donutSize}
                  height={donutSize}
                  viewBox={`0 0 ${donutSize} ${donutSize}`}
                  className="transform -rotate-90"
                >
                  {/* Outer / background ring */}
                  <circle
                    cx={donutSize / 2}
                    cy={donutSize / 2}
                    r={radius}
                    fill="transparent"
                    stroke="#1c1c1c"
                    strokeWidth={strokeWidth}
                  />

                  {/* Slices */}
                  {donutSegments.map((seg) => {
                    const isHovered = hoveredCategory === seg.id;
                    return (
                      <circle
                        key={seg.id}
                        cx={donutSize / 2}
                        cy={donutSize / 2}
                        r={radius}
                        fill="transparent"
                        stroke={seg.color}
                        strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                        strokeDasharray={seg.strokeDasharray}
                        strokeDashoffset={seg.strokeDashoffset}
                        strokeLinecap="round"
                        className="transition-all duration-200 cursor-pointer"
                        onMouseEnter={() => setHoveredCategory(seg.id)}
                        onMouseLeave={() => setHoveredCategory(null)}
                        onClick={() => onSelectCategory?.(seg.id)}
                      />
                    );
                  })}
                </svg>

                {/* Donut Center Total Display */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-[10px] uppercase tracking-[0.15em] text-gray-500 font-semibold">
                    Total
                  </span>
                  <span className="text-sm font-semibold text-white tracking-tight">
                    {formatCurrency(totalExpense, currency)}
                  </span>
                </div>
              </div>

              {/* Category Legend List */}
              <div className="flex-1 w-full space-y-1.5 max-h-52 overflow-y-auto pr-1 custom-scrollbar">
                {categoryBreakdown.map((cat) => {
                  const isHovered = hoveredCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => onSelectCategory?.(cat.id)}
                      onMouseEnter={() => setHoveredCategory(cat.id)}
                      onMouseLeave={() => setHoveredCategory(null)}
                      className={`w-full flex items-center justify-between p-1.5 sm:p-2 rounded-xl transition-all text-left ${
                        isHovered
                          ? 'bg-[#1e1e1e] ring-1 ring-[#333333]'
                          : 'hover:bg-[#161616]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{ backgroundColor: cat.color }}
                        />
                        <span className="text-xs font-medium text-gray-200 truncate">
                          {cat.name}
                        </span>
                      </div>

                      <div className="text-right flex-shrink-0 flex items-center gap-2">
                        <span className="text-xs font-semibold text-gray-100">
                          {formatCurrency(cat.amount, currency)}
                        </span>
                        <span className="text-[11px] font-medium text-gray-500 w-9 text-right">
                          {cat.percentage.toFixed(0)}%
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="mt-3 pt-3 border-t border-[#1c1c1c] flex items-center justify-between text-xs text-gray-500">
          <span>Click any category to filter ledger</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-gray-400" />
        </div>
      </div>
    </div>
  );
};
