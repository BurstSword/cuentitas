import { Injectable } from '@angular/core';
import { liveQuery } from 'dexie';
import { combineLatest, from, map, Observable } from 'rxjs';
import { v4 as uuid } from 'uuid';
import { Ledger, LedgerBehavior, LedgerEntry, Transaction } from '../models/domain.models';
import { toMonthKey } from '../utils/date.utils';
import { DbService } from './db.service';
import { SettingsService } from './settings.service';

@Injectable({ providedIn: 'root' })
export class LedgersService {
  ledgers$: Observable<Ledger[]> = liveQuery(() => this.db.db.ledgers.toArray()) as Observable<Ledger[]>;
  ledgerEntries$: Observable<LedgerEntry[]> = liveQuery(() => this.db.db.ledgerEntries.toArray()) as Observable<LedgerEntry[]>;

  constructor(private readonly db: DbService, private readonly settingsService: SettingsService) {}

  create(ledger: Omit<Ledger, 'id'>): Observable<string> {
    const id = uuid();
    return from(this.db.db.ledgers.add({ ...ledger, id }).then(() => id));
  }

  update(ledger: Ledger): Observable<void> {
    return from(this.db.db.ledgers.put(ledger).then(() => undefined));
  }

  addManualEntry(entry: Omit<LedgerEntry, 'id' | 'createdFromTransaction'>): Observable<string> {
    const id = uuid();
    return from(this.db.db.ledgerEntries.add({ ...entry, id, createdFromTransaction: false }).then(() => id));
  }

  linkTransactionToLedger(transactionId: string, ledgerId: string): Observable<void> {
    return from(this.linkTransactionToLedgerInternal(transactionId, ledgerId));
  }

  unlinkTransactionFromLedger(transactionId: string, ledgerId: string): Observable<void> {
    return from(this.unlinkTransactionFromLedgerInternal(transactionId, ledgerId));
  }

  async syncFromTransaction(transaction: Transaction): Promise<void> {
    for (const ledgerId of transaction.linkedLedgerIds) {
      const ledger = await this.db.db.ledgers.get(ledgerId);
      if (!ledger) continue;
      const existing = await this.db.db.ledgerEntries.where({ ledgerId, transactionId: transaction.id }).first();
      if (!existing) {
        await this.db.db.ledgerEntries.add(buildLinkedLedgerEntry(transaction, ledger));
      } else {
        await this.db.db.ledgerEntries.put({ ...existing, ...buildLinkedLedgerEntry(transaction, ledger), id: existing.id });
      }
    }
  }

  dashboardCards$(monthKey: string): Observable<Array<{ ledger: Ledger; total: number }>> {
    return combineLatest([this.ledgers$, this.ledgerEntries$]).pipe(
      map(([ledgers, entries]) => ledgers.filter((l) => l.showOnDashboard).map((ledger) => ({
        ledger,
        total: computeLedgerTotal(ledger, entries.filter((e) => e.ledgerId === ledger.id), monthKey)
      })))
    );
  }

  private async linkTransactionToLedgerInternal(transactionId: string, ledgerId: string): Promise<void> {
    const tx = await this.db.db.transactions.get(transactionId);
    const ledger = await this.db.db.ledgers.get(ledgerId);
    if (!tx || !ledger) return;
    if (tx.linkedLedgerIds.includes(ledgerId)) {
      await this.syncFromTransaction(tx);
      return;
    }
    tx.linkedLedgerIds = [...tx.linkedLedgerIds, ledgerId];
    await this.db.db.transactions.put(tx);
    const existing = await this.db.db.ledgerEntries.where({ ledgerId, transactionId }).first();
    if (!existing) {
      await this.db.db.ledgerEntries.add(buildLinkedLedgerEntry(tx, ledger));
    }
  }

  private async unlinkTransactionFromLedgerInternal(transactionId: string, ledgerId: string): Promise<void> {
    const tx = await this.db.db.transactions.get(transactionId);
    if (!tx) return;
    tx.linkedLedgerIds = tx.linkedLedgerIds.filter((id) => id !== ledgerId);
    await this.db.db.transactions.put(tx);

    const settings = await this.db.db.settings.get('singleton');
    const linked = await this.db.db.ledgerEntries.where({ ledgerId, transactionId }).toArray();
    for (const entry of linked) {
      if (!entry.createdFromTransaction) continue;
      if (settings?.unlinkBehavior === 'markUnlinked') {
        await this.db.db.ledgerEntries.put({ ...entry, transactionId: null, description: `${entry.description} (desvinculado)` });
      } else {
        await this.db.db.ledgerEntries.delete(entry.id);
      }
    }
  }
}

export const computeLedgerDelta = (amount: number, behavior: LedgerBehavior): number => {
  if (behavior === 'accumulating') {
    return amount < 0 ? Math.abs(amount) : amount;
  }
  if (behavior === 'debt') {
    return -Math.abs(amount);
  }
  return Math.abs(amount);
};

export const buildLinkedLedgerEntry = (transaction: Transaction, ledger: Ledger): LedgerEntry => ({
  id: uuid(),
  ledgerId: ledger.id,
  date: transaction.date,
  description: transaction.concept,
  delta: computeLedgerDelta(transaction.amount, ledger.behavior),
  monthKey: ledger.behavior === 'monthlyBucket' ? toMonthKey(transaction.date) : null,
  transactionId: transaction.id,
  createdFromTransaction: true
});

export const computeLedgerTotal = (ledger: Ledger, entries: LedgerEntry[], monthKey: string): number => {
  if (ledger.behavior === 'monthlyBucket') {
    return entries.filter((e) => e.monthKey === monthKey).reduce((acc, e) => acc + e.delta, 0);
  }
  return ledger.startAmount + entries.reduce((acc, e) => acc + e.delta, 0);
};
