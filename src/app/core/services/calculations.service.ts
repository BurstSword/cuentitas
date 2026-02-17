import { Injectable } from '@angular/core';
import { combineLatest, map, Observable } from 'rxjs';
import { Category, Ledger, LedgerEntry, Transaction } from '../models/domain.models';
import { CategoriesService } from './categories.service';
import { LedgersService, computeLedgerTotal } from './ledgers.service';
import { SettingsService } from './settings.service';
import { TransactionsService } from './transactions.service';

@Injectable({ providedIn: 'root' })
export class CalculationsService {
  constructor(
    private readonly txService: TransactionsService,
    private readonly categoriesService: CategoriesService,
    private readonly ledgersService: LedgersService,
    private readonly settingsService: SettingsService
  ) {}

  monthlySummary$(monthKey: string): Observable<{ balance: number; adjustedBalance: number; adjustedAmount: number }> {
    return combineLatest([this.txService.transactions$, this.settingsService.settings$]).pipe(
      map(([transactions, settings]) => {
        const monthTx = transactions.filter((tx) => tx.monthKey === monthKey);
        const balance = monthTx.reduce((acc, tx) => acc + tx.amount, 0);
        const adjusted = monthTx.filter((tx) => tx.adjustmentFlag).reduce((acc, tx) => acc + tx.amount, 0);
        const mode = settings?.adjustedMode ?? 'exclude';
        const adjustedBalance = mode === 'include' ? balance : mode === 'exclude' ? balance - adjusted : balance;
        return { balance, adjustedBalance, adjustedAmount: adjusted };
      })
    );
  }

  categoriesBreakdown$(monthKey: string): Observable<Array<{ category: Category | null; total: number }>> {
    return combineLatest([this.txService.transactions$, this.categoriesService.categories$]).pipe(
      map(([transactions, categories]) => groupByCategory(transactions.filter((tx) => tx.monthKey === monthKey), categories))
    );
  }

  ledgersForDashboard$(monthKey: string): Observable<Array<{ ledger: Ledger; total: number }>> {
    return combineLatest([this.ledgersService.ledgers$, this.ledgersService.ledgerEntries$]).pipe(
      map(([ledgers, entries]) =>
        ledgers.filter((ledger) => ledger.showOnDashboard).map((ledger) => ({
          ledger,
          total: computeLedgerTotal(ledger, entries.filter((entry) => entry.ledgerId === ledger.id), monthKey)
        }))
      )
    );
  }
}

export const groupByCategory = (transactions: Transaction[], categories: Category[]) => {
  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const totals = new Map<string, number>();
  for (const tx of transactions) {
    const key = tx.categoryId ?? 'uncategorized';
    totals.set(key, (totals.get(key) ?? 0) + tx.amount);
  }
  return [...totals.entries()].map(([key, total]) => ({
    category: key === 'uncategorized' ? null : (categoryMap.get(key) ?? null),
    total
  }));
};

export const computeMonthlyBalance = (transactions: Transaction[], monthKey: string): number =>
  transactions.filter((tx) => tx.monthKey === monthKey).reduce((acc, tx) => acc + tx.amount, 0);

export const computeAdjustedBalance = (
  transactions: Transaction[],
  monthKey: string,
  mode: 'exclude' | 'include' | 'separate'
): { balance: number; adjustedBalance: number; adjustedAmount: number } => {
  const monthTx = transactions.filter((tx) => tx.monthKey === monthKey);
  const balance = monthTx.reduce((acc, tx) => acc + tx.amount, 0);
  const adjustedAmount = monthTx.filter((tx) => tx.adjustmentFlag).reduce((acc, tx) => acc + tx.amount, 0);
  const adjustedBalance = mode === 'include' ? balance : mode === 'exclude' ? balance - adjustedAmount : balance;
  return { balance, adjustedBalance, adjustedAmount };
};
