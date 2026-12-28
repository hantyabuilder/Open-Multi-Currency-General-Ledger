import React, { useEffect, useState } from 'react';
import { Entity, Account } from '../types/accounting';
import { fetchAccounts, fetchTrialBalance } from '../services/api';
import { BookOpen, Layers, CheckCircle2, Search } from 'lucide-react';

interface GeneralLedgerViewProps {
  currentEntity: Entity;
}

export const GeneralLedgerView: React.FC<GeneralLedgerViewProps> = ({ currentEntity }) => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [trialBalance, setTrialBalance] = useState<any[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<'coa' | 'tb'>('coa');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const accs = await fetchAccounts(currentEntity.id);
        const tb = await fetchTrialBalance(currentEntity.id);
        setAccounts(accs);
        setTrialBalance(tb);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [currentEntity]);

  const filteredAccounts = accounts.filter(
    a => a.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
         a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
         a.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredTb = trialBalance.filter(
    t => t.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
         t.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return <div className="text-slate-400 p-8 text-center">Loading General Ledger & Chart of Accounts...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <BookOpen className="w-5 h-5 text-indigo-400" />
            <span>General Ledger & Chart of Accounts (COA)</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Standard IFRS double-entry account classes with normal debit/credit balances for {currentEntity.name}.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-800">
            <button
              onClick={() => setActiveSubTab('coa')}
              className={`px-4 py-1.5 rounded-md text-xs font-semibold transition ${
                activeSubTab === 'coa' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Chart of Accounts ({accounts.length})
            </button>
            <button
              onClick={() => setActiveSubTab('tb')}
              className={`px-4 py-1.5 rounded-md text-xs font-semibold transition ${
                activeSubTab === 'tb' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Trial Balance
            </button>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
        <input
          type="text"
          placeholder="Search by account code, name, or classification..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
        />
      </div>

      {activeSubTab === 'coa' ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-800 text-slate-400 uppercase text-[11px] tracking-wider">
                <tr>
                  <th className="px-4 py-3">Account Code</th>
                  <th className="px-4 py-3">Account Name</th>
                  <th className="px-4 py-3">Classification</th>
                  <th className="px-4 py-3">Normal Balance</th>
                  <th className="px-4 py-3">Currency</th>
                  <th className="px-4 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredAccounts.map(acc => (
                  <tr key={acc.id} className="hover:bg-slate-800/50 transition">
                    <td className="px-4 py-3 font-mono font-bold text-indigo-400">{acc.code}</td>
                    <td className="px-4 py-3 font-medium text-white">{acc.name}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                        {acc.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-400 font-mono">{acc.normalBalance}</td>
                    <td className="px-4 py-3 text-slate-400">{acc.currency}</td>
                    <td className="px-4 py-3 text-right">
                      <span className="inline-flex items-center space-x-1 text-emerald-400 text-xs">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Active</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-800 text-slate-400 uppercase text-[11px] tracking-wider">
                <tr>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Account Name</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3 text-right">Total Debit</th>
                  <th className="px-4 py-3 text-right">Total Credit</th>
                  <th className="px-4 py-3 text-right">Net Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredTb.map(t => (
                  <tr key={t.accountId} className="hover:bg-slate-800/50 transition">
                    <td className="px-4 py-3 font-mono font-bold text-indigo-400">{t.code}</td>
                    <td className="px-4 py-3 font-medium text-white">{t.name}</td>
                    <td className="px-4 py-3 text-xs text-slate-400">{t.type}</td>
                    <td className="px-4 py-3 text-right font-mono text-emerald-400">
                      {t.totalDebit.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-amber-400">
                      {t.totalCredit.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-white">
                      {t.netBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })} {t.currency}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
