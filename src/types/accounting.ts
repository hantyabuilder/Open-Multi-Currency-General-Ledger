export interface Entity {
  id: string;
  name: string;
  code: string;
  baseCurrency: string;
  parentId?: string;
  country: string;
}

export interface Account {
  id: string;
  entityId: string;
  code: string;
  name: string;
  type: 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'EXPENSE';
  normalBalance: 'DEBIT' | 'CREDIT';
  isHeader: boolean;
  parentId?: string;
  currency: string;
  isActive: boolean;
}

export interface JournalLine {
  accountId: string;
  accountCode?: string;
  accountName?: string;
  description?: string;
  debit: number;
  credit: number;
  foreignCurrency?: string;
  foreignAmount?: number;
  exchangeRate?: number;
}

export interface JournalEntry {
  id: string;
  entityId: string;
  entryNumber: string;
  date: string;
  memo: string;
  status: 'DRAFT' | 'POSTED' | 'REVERSED';
  lines: JournalLine[];
  periodId: string;
  createdBy: string;
  createdAt: string;
  postedAt?: string;
}

export interface FiscalPeriod {
  id: string;
  entityId: string;
  year: number;
  month: number;
  status: 'OPEN' | 'SOFT_CLOSED' | 'LOCKED';
  startDate: string;
  endDate: string;
}

export interface InvoiceOrBill {
  id: string;
  entityId: string;
  type: 'AR_INVOICE' | 'AP_BILL';
  partnerName: string;
  invoiceNumber: string;
  date: string;
  dueDate: string;
  currency: string;
  amount: number;
  paidAmount: number;
  status: 'UNPAID' | 'PARTIAL' | 'PAID' | 'OVERDUE';
  exchangeRate: number;
}

export interface BankTransaction {
  id: string;
  entityId: string;
  bankAccountCode: string;
  date: string;
  description: string;
  amount: number;
  currency: string;
  reconciled: boolean;
  matchedJournalId?: string;
}

export interface ExchangeRate {
  date: string;
  fromCurrency: string;
  toCurrency: string;
  rate: number;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  role: string;
  action: string;
  details: string;
  ipAddress: string;
}

export type UserRole = 'ADMIN' | 'CONTROLLER' | 'JUNIOR_ACCOUNTANT' | 'EXTERNAL_AUDITOR';
