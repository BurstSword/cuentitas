import { Injectable } from '@angular/core';
import { liveQuery } from 'dexie';
import { from, Observable } from 'rxjs';
import { v4 as uuid } from 'uuid';
import { Transaction } from '../models/domain.models';
import { toMonthKey } from '../utils/date.utils';
import { DbService } from './db.service';

@Injectable({ providedIn: 'root' })
export class TransactionsService {
  transactions$: Observable<Transaction[]> = liveQuery(() => this.db.db.transactions.orderBy('date').reverse().toArray()) as Observable<Transaction[]>;

  constructor(private readonly db: DbService) {}

  create(partial: Omit<Transaction, 'id' | 'monthKey' | 'linkedLedgerIds'> & Partial<Pick<Transaction, 'linkedLedgerIds'>>): Observable<string> {
    const id = uuid();
    const entity: Transaction = {
      ...partial,
      id,
      monthKey: toMonthKey(partial.date),
      linkedLedgerIds: partial.linkedLedgerIds ?? []
    };
    return from(this.db.db.transactions.add(entity).then(() => id));
  }

  update(tx: Transaction): Observable<void> {
    return from(this.db.db.transactions.put({ ...tx, monthKey: toMonthKey(tx.date) }).then(() => undefined));
  }

  bulkUpsert(txs: Transaction[]): Observable<void> {
    return from(this.db.db.transactions.bulkPut(txs).then(() => undefined));
  }

  delete(id: string): Observable<void> {
    return from(this.db.db.transactions.delete(id).then(() => undefined));
  }
}
