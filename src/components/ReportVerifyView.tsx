import React, { useState } from 'react';
import { verifyReportHash } from '../services/api';
import { SearchCheck, ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react';

export const ReportVerifyView: React.FC = () => {
  const [hashInput, setHashInput] = useState('');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hashInput.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const res = await verifyReportHash(hashInput.trim());
      setResult(res);
    } catch (err: any) {
      setError(err.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-8">
      <div className="text-center space-y-2">
        <div className="inline-flex p-3 rounded-2xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
          <SearchCheck className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-white">Public Financial Statement Verification Portal</h2>
        <p className="text-sm text-slate-400 max-w-lg mx-auto">
          External auditors, banks, and investors can verify the cryptographic SHA-256 integrity hash of exported financial statements without accessing raw ledgers.
        </p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Cryptographic Report Hash</label>
            <div className="flex space-x-2">
              <input
                type="text"
                placeholder="e.g. sha256-4a9984bf..."
                value={hashInput}
                onChange={e => setHashInput(e.target.value)}
                className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm font-mono text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                required
              />
              <button
                type="submit"
                disabled={loading}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2.5 rounded-xl text-sm font-bold transition shadow-lg shadow-indigo-600/20"
              >
                {loading ? 'Verifying...' : 'Verify Hash'}
              </button>
            </div>
          </div>
        </form>

        {error && (
          <div className="mt-6 bg-rose-500/10 border border-rose-500/30 text-rose-400 p-4 rounded-xl text-sm flex items-center space-x-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <div className="mt-6 bg-slate-800/80 border border-emerald-500/30 rounded-2xl p-6 space-y-4">
            <div className="flex items-center space-x-3 text-emerald-400">
              <CheckCircle2 className="w-6 h-6" />
              <div>
                <h4 className="font-bold text-base text-white">Cryptographic Integrity Verified Successfully</h4>
                <p className="text-xs text-slate-400">Report matches immutable general ledger snapshot.</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm pt-4 border-t border-slate-700">
              <div>
                <span className="text-slate-400 text-xs">Report Type:</span>
                <div className="font-medium text-white">{result.reportType}</div>
              </div>
              <div>
                <span className="text-slate-400 text-xs">Entity Name:</span>
                <div className="font-medium text-white">{result.entityName}</div>
              </div>
              <div>
                <span className="text-slate-400 text-xs">Reporting Period:</span>
                <div className="font-medium text-white">{result.period}</div>
              </div>
              <div>
                <span className="text-slate-400 text-xs">Generated At:</span>
                <div className="font-medium text-white">{new Date(result.generatedAt).toLocaleString()}</div>
              </div>
            </div>

            {result.summary && (
              <div className="pt-4 border-t border-slate-700">
                <div className="text-xs font-semibold text-slate-400 uppercase mb-2">Summary Balances</div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-900 p-4 rounded-xl font-mono text-xs">
                  <div>
                    <span className="text-slate-500 block">Total Assets</span>
                    <span className="text-emerald-400 font-bold">${result.summary.totalAssets?.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Liabilities</span>
                    <span className="text-rose-400 font-bold">${result.summary.totalLiabilities?.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Equity</span>
                    <span className="text-white font-bold">${result.summary.totalEquity?.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Net Income</span>
                    <span className="text-indigo-400 font-bold">${result.summary.netIncome?.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
