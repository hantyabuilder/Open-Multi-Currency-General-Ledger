import React, { useEffect, useState } from 'react';
import { Entity, InvoiceOrBill, BankTransaction } from '../types/accounting';
import { fetchInvoices, fetchBankTransactions, reconcileBankTx } from '../services/api';
import { Receipt, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

interface ArApViewProps {
  currentEntity: Entity;
}

export const ArApView: React.FC<ArApViewProps> = ({ currentEntity }) => {
  const [invoices, setInvoices] = useState<InvoiceOrBill[]>([]);
  const [bankTxs, setBankTxs] = useState<BankTransaction[]>([]);
  const [activeTab, setActiveTab] = useState<'ar' | 'ap' | 'bank'>('ar');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const invs = await fetchInvoices(currentEntity.id);
        const bt = await fetchBankTransactions(currentEntity.id);
        setInvoices(invs);
        setBankTxs(bt);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [currentEntity]);

  const handleReconcile = async (id: string) => {
    await reconcileBankTx(id);
    const bt = await fetchBankTransactions(currentEntity.id);
    setBankTxs(bt);
  };

  const arList = invoices.filter(i => i.type === 'AR_INVOICE');
  const apList = invoices.filter(i => i.type === 'AP_BILL');

  if (loading) {
    return <div className="text-slate-400 p-8 text-center">Loading AR, AP & Bank Reconciliation...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center space-x-2">
            <Receipt className="w-5 h-5 text-indigo-400" />
            <span>Accounts Receivable, Accounts Payable & Bank Reconciliation</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage multi-currency customer billings, vendor payables, and automated bank statement clearing.
          </p>
        </div>

        <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-800">
          <button
            onClick={() => setActiveTab('ar')}
            className={`px-4 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'ar' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            AR Invoices ({arList.length})
          </button>
          <button
            onClick={() => setActiveTab('ap')}
            className={`px-4 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'ap' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            AP Bills ({apList.length})
          </button>
          <button
            onClick={() => setActiveTab('bank')}
            className={`px-4 py-1.5 rounded-md text-xs font-semibold transition ${
              activeTab === 'bank' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Bank Recon ({bankTxs.length})
          </button>
        </div>
      </div>

      {activeTab === 'ar' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-800 text-slate-400 uppercase text-[11px] tracking-wider">
                <tr>
                  <th className="px-4 py-3">Invoice #</th>
                  <th className="px-4 py-3">Customer Name</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Due Date</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-right">Paid</th>
                  <th className="px-4 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {arList.map(inv => (
                  <tr key={inv.id} className="hover:bg-slate-800/50 transition">
                    <td className="px-4 py-3 font-mono font-bold text-indigo-400">{inv.invoiceNumber}</td>
                    <td className="px-4 py-3 font-medium text-white">{inv.partnerName}</td>
                    <td className="px-4 py-3 text-slate-400">{inv.date}</td>
                    <td className="px-4 py-3 text-slate-400">{inv.dueDate}</td>
                    <td className="px-4 py-3 text-right font-mono text-white">
                      {inv.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} {inv.currency}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-emerald-400">
                      {inv.paidAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        inv.status === 'PAID' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        inv.status === 'PARTIAL' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                        'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                      }`}>
                        {inv.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'ap' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-800 text-slate-400 uppercase text-[11px] tracking-wider">
                <tr>
                  <th className="px-4 py-3">Bill #</th>
                  <th className="px-4 py-3">Vendor Name</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Due Date</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {apList.map(bill => (
                  <tr key={bill.id} className="hover:bg-slate-800/50 transition">
                    <td className="px-4 py-3 font-mono font-bold text-indigo-400">{bill.invoiceNumber}</td>
                    <td className="px-4 py-3 font-medium text-white">{bill.partnerName}</td>
                    <td className="px-4 py-3 text-slate-400">{bill.date}</td>
                    <td className="px-4 py-3 text-slate-400">{bill.dueDate}</td>
                    <td className="px-4 py-3 text-right font-mono text-white">
                      {bill.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} {bill.currency}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        bill.status === 'PAID' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}>
                        {bill.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'bank' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-800 text-slate-400 uppercase text-[11px] tracking-wider">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Bank Account</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-center">Reconciliation Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {bankTxs.map(tx => (
                  <tr key={tx.id} className="hover:bg-slate-800/50 transition">
                    <td className="px-4 py-3 text-slate-400">{tx.date}</td>
                    <td className="px-4 py-3 font-mono font-medium text-indigo-400">{tx.bankAccountCode}</td>
                    <td className="px-4 py-3 font-medium text-white">{tx.description}</td>
                    <td className={`px-4 py-3 text-right font-mono font-bold ${tx.amount >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} {tx.currency}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {tx.reconciled ? (
                        <span className="inline-flex items-center space-x-1 text-emerald-400 text-xs font-semibold bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Cleared & Matched</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 text-amber-400 text-xs font-semibold bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
                          <Clock className="w-3.5 h-3.5" />
                          <span>Uncleared Statement Item</span>
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {!tx.reconciled && (
                        <button
                          onClick={() => handleReconcile(tx.id)}
                          className="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition"
                        >
                          Match & Reconcile
                        </button>
                      )}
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
