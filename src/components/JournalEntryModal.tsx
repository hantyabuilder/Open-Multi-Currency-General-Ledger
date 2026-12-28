import React, { useState } from 'react';
import { Account, Entity, UserRole } from '../types/accounting';
import { createJournal } from '../services/api';
import { Decimal } from 'decimal.js';
import { X, Plus, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';

interface JournalEntryModalProps {
  currentEntity: Entity;
  accounts: Account[];
  currentUser: { email: string; role: UserRole };
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const JournalEntryModal: React.FC<JournalEntryModalProps> = ({
  currentEntity,
  accounts,
  currentUser,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [memo, setMemo] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [lines, setLines] = useState<Array<{ accountId: string; description: string; debit: number; credit: number }>>([
    { accountId: accounts[0]?.id || '', description: '', debit: 0, credit: 0 },
    { accountId: accounts[1]?.id || '', description: '', debit: 0, credit: 0 },
  ]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  // Calculate totals using Decimal.js
  let totalDebit = new Decimal(0);
  let totalCredit = new Decimal(0);
  lines.forEach(l => {
    totalDebit = totalDebit.plus(new Decimal(l.debit || 0));
    totalCredit = totalCredit.plus(new Decimal(l.credit || 0));
  });

  const isBalanced = totalDebit.equals(totalCredit) && totalDebit.greaterThan(0);

  const handleAddLine = () => {
    setLines([...lines, { accountId: accounts[0]?.id || '', description: '', debit: 0, credit: 0 }]);
  };

  const handleRemoveLine = (index: number) => {
    if (lines.length <= 2) {
      setError('A journal entry must have at least 2 lines.');
      return;
    }
    setLines(lines.filter((_, idx) => idx !== index));
  };

  const handleLineChange = (index: number, field: string, value: any) => {
    const updated = [...lines];
    updated[index] = { ...updated[index], [field]: value };
    // If debit is entered, set credit to 0 and vice versa for convenience
    if (field === 'debit' && Number(value) > 0) {
      updated[index].credit = 0;
    } else if (field === 'credit' && Number(value) > 0) {
      updated[index].debit = 0;
    }
    setLines(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isBalanced) {
      setError(`Journal entry is not balanced! Total Debits (${totalDebit.toFixed(4)}) must equal Total Credits (${totalCredit.toFixed(4)}).`);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await createJournal({
        entityId: currentEntity.id,
        memo,
        date,
        lines,
        user: currentUser.email,
        role: currentUser.role,
      });
      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to submit journal entry');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl p-6 shadow-2xl">
        <div className="flex justify-between items-center pb-4 border-b border-slate-800 mb-4">
          <div>
            <h3 className="text-lg font-bold text-white">New Double-Entry Journal Entry</h3>
            <p className="text-xs text-slate-400">
              Strict 4-decimal precision verification for entity: <span className="text-indigo-400 font-semibold">{currentEntity.name}</span>
            </p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 bg-rose-500/10 border border-rose-500/30 text-rose-400 p-3 rounded-xl text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Journal Date</label>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Memo / Description</label>
              <input
                type="text"
                placeholder="e.g. Monthly accruals & software subscriptions"
                value={memo}
                onChange={e => setMemo(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                required
              />
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Journal Lines</span>
              <button
                type="button"
                onClick={handleAddLine}
                className="bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600/30 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center space-x-1 transition border border-indigo-500/30"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Line</span>
              </button>
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {lines.map((line, idx) => (
                <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-2 bg-slate-800/60 p-3 rounded-xl border border-slate-700/60 items-center">
                  <div className="md:col-span-5">
                    <select
                      value={line.accountId}
                      onChange={e => handleLineChange(idx, 'accountId', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                    >
                      {accounts.map(acc => (
                        <option key={acc.id} value={acc.id}>
                          {acc.code} - {acc.name} ({acc.type})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-3">
                    <input
                      type="text"
                      placeholder="Line memo..."
                      value={line.description}
                      onChange={e => handleLineChange(idx, 'description', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <input
                      type="number"
                      step="0.0001"
                      placeholder="Debit"
                      value={line.debit || ''}
                      onChange={e => handleLineChange(idx, 'debit', parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-emerald-400 font-mono"
                    />
                  </div>
                  <div className="md:col-span-1.5">
                    <input
                      type="number"
                      step="0.0001"
                      placeholder="Credit"
                      value={line.credit || ''}
                      onChange={e => handleLineChange(idx, 'credit', parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-amber-400 font-mono"
                    />
                  </div>
                  <div className="md:col-span-0.5 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleRemoveLine(idx)}
                      className="text-slate-500 hover:text-rose-400 p-1 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Totals & Balance Verification Footer */}
          <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center space-x-6 text-sm">
              <div>
                <span className="text-slate-400 text-xs">Total Debits:</span>
                <span className="ml-2 font-mono font-bold text-emerald-400">{totalDebit.toFixed(4)}</span>
              </div>
              <div>
                <span className="text-slate-400 text-xs">Total Credits:</span>
                <span className="ml-2 font-mono font-bold text-amber-400">{totalCredit.toFixed(4)}</span>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              {isBalanced ? (
                <div className="flex items-center space-x-1.5 text-emerald-400 text-xs font-semibold bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Balanced & Ready to Post</span>
                </div>
              ) : (
                <div className="flex items-center space-x-1.5 text-rose-400 text-xs font-semibold bg-rose-500/10 px-3 py-1.5 rounded-lg border border-rose-500/20">
                  <AlertCircle className="w-4 h-4" />
                  <span>Out of Balance (Diff: {totalDebit.minus(totalCredit).abs().toFixed(4)})</span>
                </div>
              )}

              <button
                type="submit"
                disabled={!isBalanced || loading}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-5 py-2 rounded-xl text-xs font-bold transition shadow-lg shadow-indigo-600/20"
              >
                {loading ? 'Processing...' : currentUser.role === 'JUNIOR_ACCOUNTANT' ? 'Save Draft Journal' : 'Post Journal Entry'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
