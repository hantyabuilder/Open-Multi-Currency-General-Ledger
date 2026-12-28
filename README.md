# Open Multi-Currency General Ledger & Enterprise ERP (`open-multicurrency-general-ledger`)

Enterprise-grade open-source alternative to Oracle NetSuite, SAP FI, and Xero Enterprise. Built with Node.js, TypeScript, Express, Drizzle ORM, PostgreSQL, Decimal.js, and React 19.

## Key Features

1. **Multi-Company & Hierarchical COA**: Supports Parent Holding (`USD`), Regional Subsidiaries (`SGD`, `EUR`, `IDR`), and standard double-entry account classifications (`ASSET`, `LIABILITY`, `EQUITY`, `REVENUE`, `EXPENSE`).
2. **Double-Entry Journal Engine & Period Lock**: Strict balanced journal entry posting verified to 4 decimal places via `decimal.js`. Fiscal month-end closing (`OPEN`, `SOFT_CLOSED`, `LOCKED`).
3. **Multi-Currency & FX Revaluation**: Realized and unrealized FX gain/loss engine with daily spot and month-end closing rates.
4. **AR, AP & Bank Reconciliation**: Customer invoices, vendor bills, payment allocation, and bank reconciliation statement matching.
5. **Real-Time Consolidated Financial Statements**: Trial Balance, Balance Sheet, P&L, and General Ledger drill-down.
6. **Public Financial Statement Verification Portal**: Route `/verify-report/:reportHash` for external auditors and banks to verify cryptographic SHA-256 integrity hashes.
7. **RBAC & Immutable Audit Log**: Roles for `ADMIN`, `CONTROLLER`, `JUNIOR_ACCOUNTANT`, and `EXTERNAL_AUDITOR`.
