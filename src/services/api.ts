import { Entity, Account, JournalEntry, FiscalPeriod, InvoiceOrBill, BankTransaction, ExchangeRate, AuditLog } from '../types/accounting';

export async function fetchEntities(): Promise<Entity[]> {
  const res = await fetch('/api/entities');
  return res.json();
}

export async function fetchAccounts(entityId?: string): Promise<Account[]> {
  const url = entityId ? `/api/accounts?entityId=${entityId}` : '/api/accounts';
  const res = await fetch(url);
  return res.json();
}

export async function fetchJournals(entityId?: string): Promise<JournalEntry[]> {
  const url = entityId ? `/api/journals?entityId=${entityId}` : '/api/journals';
  const res = await fetch(url);
  return res.json();
}

export async function createJournal(data: any): Promise<JournalEntry> {
  const res = await fetch('/api/journals', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to create journal entry');
  }
  return res.json();
}

export async function postJournalEntry(id: string, user: string, role: string): Promise<JournalEntry> {
  const res = await fetch(`/api/journals/${id}/post`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user, role }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to post journal entry');
  }
  return res.json();
}

export async function fetchPeriods(entityId?: string): Promise<FiscalPeriod[]> {
  const url = entityId ? `/api/periods?entityId=${entityId}` : '/api/periods';
  const res = await fetch(url);
  return res.json();
}

export async function fetchInvoices(entityId?: string): Promise<InvoiceOrBill[]> {
  const url = entityId ? `/api/invoices?entityId=${entityId}` : '/api/invoices';
  const res = await fetch(url);
  return res.json();
}

export async function createInvoice(data: any): Promise<InvoiceOrBill> {
  const res = await fetch('/api/invoices', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function fetchFxRates(): Promise<ExchangeRate[]> {
  const res = await fetch('/api/fx-rates');
  return res.json();
}

export async function runFxRevaluation(entityId: string, rateDate: string, user: string): Promise<any> {
  const res = await fetch('/api/fx-revaluation', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ entityId, rateDate, user }),
  });
  return res.json();
}

export async function fetchBankTransactions(entityId?: string): Promise<BankTransaction[]> {
  const url = entityId ? `/api/bank-transactions?entityId=${entityId}` : '/api/bank-transactions';
  const res = await fetch(url);
  return res.json();
}

export async function reconcileBankTx(id: string): Promise<BankTransaction> {
  const res = await fetch(`/api/bank-transactions/${id}/reconcile`, { method: 'POST' });
  return res.json();
}

export async function fetchAuditLogs(): Promise<AuditLog[]> {
  const res = await fetch('/api/audit-logs');
  return res.json();
}

export async function fetchTrialBalance(entityId?: string): Promise<any[]> {
  const url = entityId ? `/api/reports/trial-balance?entityId=${entityId}` : '/api/reports/trial-balance';
  const res = await fetch(url);
  return res.json();
}

export async function fetchFinancialStatements(entityId?: string): Promise<any> {
  const url = entityId ? `/api/reports/statements?entityId=${entityId}` : '/api/reports/statements';
  const res = await fetch(url);
  return res.json();
}

export async function verifyReportHash(hash: string): Promise<any> {
  const res = await fetch(`/api/verify-report/${hash}`);
  return res.json();
}

export async function triggerSeed(): Promise<any> {
  const res = await fetch('/api/seed', { method: 'POST' });
  return res.json();
}
