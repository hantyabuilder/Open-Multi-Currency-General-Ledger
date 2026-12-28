import React, { useEffect, useState } from 'react';
import { Entity, ExchangeRate, UserRole } from '../types/accounting';
import { fetchFxRates, runFxRevaluation } from '../services/api';
import { Coins, RefreshCw, CheckCircle2, ShieldAlert } from 'lucide-react';

interface FxRevalViewProps {
  currentEntity: Entity;
  currentUser: { email: string; role: UserRole };
}

export const FxRevalView: React.FC<FxRevalViewProps> = ({ currentEntity, currentUser }) => {
  const [rates, setRates] = useState<ExchangeRate[]>([]);
  const [loading, setLoading] = useState(true);
  const [revalStatus, setRevalStatus] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const r = await fetchFxRates();
        setRates(r);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleRunRevaluation = async () => {
    if (currentUser.role === 'JUNIOR_ACCOUNTANT' || currentUser.role === 'EXTERNAL_AUDITOR') {
      alert('Permission denied. Only Controllers and Admins can execute month-end FX revaluation batches.');
      return;
    }
    try {
      const res = await runFxRevaluation(currentEntity.id, '2026-12-31', currentUser.email);
      setRevalStatus(res.message);
    } catch (err: any) {
      alert(err.message || 'Failed to execute revaluation');
    }
  };

  if (loading) {
    return <div className="text-slate-400 p-8 text-center">Loading Multi-Currency Exchange Rates...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <Coins className="w-5 h-5 text-indigo-400" />
            <span>Multi-Currency Exchange Rates & FX Revaluation Engine</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Maintain daily spot and period-end closing rates with automated Unrealized & Realized FX gain/loss batches.
          </p>
        </div>

        <button
          onClick={handleRunRevaluation}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition flex items-center space-x-2 shadow-lg shadow-indigo-600/20"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Run Month-End Unrealized FX Revaluation</span>
        </button>
      </div>

      {revalStatus && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-4 rounded-xl text-sm flex items-center space-x-3">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{revalStatus}</span>
        </div>
      )}

      {/* FX Rates Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-800 font-semibold text-white text-sm">
          Active Foreign Exchange Spot & Period-End Rates (Base: USD)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-800 text-slate-400 uppercase text-[11px] tracking-wider">
              <tr>
                <th className="px-4 py-3">Effective Date</th>
                <th className="px-4 py-3">From Currency</th>
                <th className="px-4 py-3">To Currency</th>
                <th className="px-4 py-3 text-right">Exchange Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {rates.map((r, idx) => (
                <tr key={idx} className="hover:bg-slate-800/50 transition">
                  <td className="px-4 py-3 text-slate-400">{r.date}</td>
                  <td className="px-4 py-3 font-mono font-bold text-indigo-400">{r.fromCurrency}</td>
                  <td className="px-4 py-3 font-mono font-bold text-emerald-400">{r.toCurrency}</td>
                  <td className="px-4 py-3 text-right font-mono font-bold text-white">{r.rate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
