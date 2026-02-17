import { Injectable } from '@angular/core';
import Dexie, { Table } from 'dexie';
import { AppSettings, Category, Ledger, LedgerEntry, Transaction } from '../models/domain.models';
import { v4 as uuid } from 'uuid';

class CuentitasDb extends Dexie {
  transactions!: Table<Transaction, string>;
  categories!: Table<Category, string>;
  ledgers!: Table<Ledger, string>;
  ledgerEntries!: Table<LedgerEntry, string>;
  settings!: Table<AppSettings, string>;

  constructor() {
    super('cuentitas-db');
    this.version(1).stores({
      transactions: 'id,monthKey,date,categoryId,adjustmentFlag,*linkedLedgerIds',
      categories: 'id,order,isActive',
      ledgers: 'id,behavior,showOnDashboard,isCoreSavings',
      ledgerEntries: 'id,ledgerId,monthKey,transactionId,createdFromTransaction,date',
      settings: 'id'
    });
  }
}

@Injectable({ providedIn: 'root' })
export class DbService {
  readonly db = new CuentitasDb();

  async bootstrapDefaults(): Promise<void> {
    const savingsCount = await this.db.ledgers.where('isCoreSavings').equals(1 as never).count();
    if (!savingsCount) {
      await this.db.ledgers.add({
        id: uuid(),
        name: 'Ahorro general',
        behavior: 'accumulating',
        startAmount: 0,
        showOnDashboard: true,
        isCoreSavings: true,
        notes: 'Ledger core creado automáticamente.'
      });
    }

    const settings = await this.db.settings.get('singleton');
    if (!settings) {
      await this.db.settings.put({
        id: 'singleton',
        adjustedMode: 'exclude',
        includePositiveIncomeOnAccumulatingLink: true,
        unlinkBehavior: 'deleteAutoEntries'
      });
    }
  }
}
