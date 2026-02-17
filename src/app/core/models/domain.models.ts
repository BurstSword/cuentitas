export type TransactionSource = 'manual' | 'bankImport';
export type LedgerBehavior = 'accumulating' | 'debt' | 'monthlyBucket';
export type AdjustedMode = 'exclude' | 'include' | 'separate';

export interface Transaction {
  id: string;
  source: TransactionSource;
  date: string;
  valueDate: string | null;
  conceptRaw: string;
  concept: string;
  amount: number;
  balance: number | null;
  categoryId: string | null;
  adjustmentFlag: boolean;
  monthKey: string;
  linkedLedgerIds: string[];
}

export interface Category {
  id: string;
  name: string;
  order: number;
  isActive: boolean;
  color?: string;
}

export interface Ledger {
  id: string;
  name: string;
  behavior: LedgerBehavior;
  startAmount: number;
  showOnDashboard: boolean;
  notes?: string;
  color?: string;
  icon?: string;
  monthScoped?: boolean;
  isCoreSavings?: boolean;
}

export interface LedgerEntry {
  id: string;
  ledgerId: string;
  date: string;
  description: string;
  delta: number;
  monthKey: string | null;
  transactionId: string | null;
  createdFromTransaction: boolean;
}

export interface AppSettings {
  id: 'singleton';
  adjustedMode: AdjustedMode;
  includePositiveIncomeOnAccumulatingLink: boolean;
  unlinkBehavior: 'deleteAutoEntries' | 'markUnlinked';
}

export interface ImportPreviewRow {
  date: string;
  valueDate: string | null;
  conceptRaw: string;
  amount: number;
  balance: number | null;
}
