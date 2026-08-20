import React, { useRef, useState } from 'react';
import {
  X,
  Download,
  Upload,
  FileSpreadsheet,
  FileCode,
  RotateCcw,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Database,
  Sparkles,
} from 'lucide-react';
import { Category, CurrencyConfig, RecurringSubscription, Transaction } from '../types';
import { exportTransactionsToCSV, downloadFile } from '../utils/formatters';

interface ExportImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  transactions: Transaction[];
  categories: Category[];
  recurring: RecurringSubscription[];
  currency: CurrencyConfig;
  monthlyBudget: number;
  onImportData: (data: {
    transactions?: Transaction[];
    categories?: Category[];
    recurring?: RecurringSubscription[];
    monthlyBudget?: number;
  }) => void;
  onResetToSample: () => void;
  onClearAll: () => void;
}

export const ExportImportModal: React.FC<ExportImportModalProps> = ({
  isOpen,
  onClose,
  transactions,
  categories,
  recurring,
  currency,
  monthlyBudget,
  onImportData,
  onResetToSample,
  onClearAll,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');

  if (!isOpen) return null;

  const handleExportCSV = () => {
    const csv = exportTransactionsToCSV(transactions, categories, currency);
    const dateStr = new Date().toISOString().split('T')[0];
    downloadFile(csv, `spending_tracker_records_${dateStr}.csv`);
    setStatusMessage('CSV spreadsheet downloaded successfully!');
  };

  const handleExportJSON = () => {
    const backupObject = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      currency,
      monthlyBudget,
      categories,
      recurring,
      transactions,
    };
    const jsonStr = JSON.stringify(backupObject, null, 2);
    const dateStr = new Date().toISOString().split('T')[0];
    downloadFile(jsonStr, `spending_backup_${dateStr}.json`, 'application/json');
    setStatusMessage('Full JSON backup downloaded successfully!');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        if (file.name.endsWith('.json')) {
          const parsed = JSON.parse(text);
          if (Array.isArray(parsed.transactions) || Array.isArray(parsed)) {
            onImportData({
              transactions: Array.isArray(parsed) ? parsed : parsed.transactions,
              categories: parsed.categories,
              recurring: parsed.recurring,
              monthlyBudget: parsed.monthlyBudget,
            });
            setStatusMessage(`Successfully restored data from ${file.name}!`);
          } else {
            setStatusMessage('Error: JSON file format not recognized.');
          }
        } else {
          setStatusMessage('Please upload a valid .json backup file.');
        }
      } catch (err) {
        setStatusMessage('Error reading file. Please check file format.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div
        className="bg-[#111111] rounded-2xl sm:rounded-3xl border border-[#222222] shadow-2xl w-full max-w-lg overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#1c1c1c] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#181818] border border-[#2a2a2a] text-emerald-400 flex items-center justify-center">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-gray-100">
                Data Management & Backup
              </h2>
              <p className="text-xs text-gray-400">Export, import, or reload application datasets</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-100 hover:bg-[#1a1a1a] rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {statusMessage && (
            <div className="p-3 bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs font-semibold rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-400" />
              <span>{statusMessage}</span>
            </div>
          )}

          {/* Export Section */}
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-[0.15em] mb-2">
              Export Spending Data
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={handleExportCSV}
                className="p-3.5 rounded-xl border border-[#242424] hover:border-[#383838] bg-[#141414] hover:bg-[#181818] transition-all text-left flex items-start gap-3 group"
              >
                <div className="p-2 rounded-lg bg-emerald-950/60 text-emerald-400 border border-emerald-900/60">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-gray-200 group-hover:text-emerald-400">
                    Export to CSV
                  </h4>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    For Excel, Google Sheets, or Numbers
                  </p>
                </div>
              </button>

              <button
                onClick={handleExportJSON}
                className="p-3.5 rounded-xl border border-[#242424] hover:border-[#383838] bg-[#141414] hover:bg-[#181818] transition-all text-left flex items-start gap-3 group"
              >
                <div className="p-2 rounded-lg bg-indigo-950/60 text-indigo-400 border border-indigo-900/60">
                  <FileCode className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-gray-200 group-hover:text-indigo-400">
                    Export JSON Backup
                  </h4>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    Complete backup with categories & budgets
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Import Section */}
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-[0.15em] mb-2">
              Restore / Import Data
            </h3>
            <input
              type="file"
              ref={fileInputRef}
              accept=".json"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full p-3.5 rounded-xl border border-dashed border-[#2c2c2c] hover:border-[#404040] bg-[#141414] hover:bg-[#181818] text-left flex items-center justify-between transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-[#1e1e1e] text-gray-300 border border-[#2a2a2a]">
                  <Upload className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-200">Upload Backup (.json)</p>
                  <p className="text-[11px] text-gray-500">Restore your saved data file</p>
                </div>
              </div>
              <span className="text-xs font-medium text-emerald-400 group-hover:underline">
                Browse file →
              </span>
            </button>
          </div>

          {/* Quick Actions / Reset */}
          <div className="pt-2 border-t border-[#1c1c1c] space-y-2">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-[0.15em] mb-2">
              Preset Datasets & Maintenance
            </h3>

            <div className="flex flex-col sm:flex-row gap-2">
              <button
                onClick={() => {
                  if (
                    window.confirm(
                      'Load realistic sample transactions for exploration? (Current data will be replaced with demo dataset)'
                    )
                  ) {
                    onResetToSample();
                    setStatusMessage('Realistic sample data loaded!');
                  }
                }}
                className="flex-1 px-3 py-2.5 rounded-xl border border-[#262626] hover:border-[#383838] bg-[#141414] hover:bg-[#181818] text-xs font-semibold text-gray-200 flex items-center justify-center gap-1.5 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Load Sample Data</span>
              </button>

              <button
                onClick={() => {
                  if (
                    window.confirm(
                      'Are you sure you want to clear all records and start with a blank ledger?'
                    )
                  ) {
                    onClearAll();
                    setStatusMessage('All transactions cleared. Starting fresh!');
                  }
                }}
                className="flex-1 px-3 py-2.5 rounded-xl border border-rose-900/60 hover:border-rose-800 bg-rose-950/30 hover:bg-rose-950/50 text-xs font-semibold text-rose-300 flex items-center justify-center gap-1.5 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                <span>Clear All Data</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#1c1c1c] bg-[#0e0e0e] flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-gray-300 bg-[#1a1a1a] hover:bg-[#242424] border border-[#2a2a2a] rounded-xl transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
