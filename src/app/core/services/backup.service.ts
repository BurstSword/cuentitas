import { Injectable } from '@angular/core';
import { from, Observable } from 'rxjs';
import { DbService } from './db.service';

@Injectable({ providedIn: 'root' })
export class BackupService {
  constructor(private readonly db: DbService) {}

  exportJson(): Observable<string> {
    return from(
      Promise.all([
        this.db.db.transactions.toArray(),
        this.db.db.categories.toArray(),
        this.db.db.ledgers.toArray(),
        this.db.db.ledgerEntries.toArray(),
        this.db.db.settings.toArray()
      ]).then(([transactions, categories, ledgers, ledgerEntries, settings]) =>
        JSON.stringify({ transactions, categories, ledgers, ledgerEntries, settings }, null, 2)
      )
    );
  }

  importJson(payload: string): Observable<void> {
    return from((async () => {
      const parsed = JSON.parse(payload);
      await this.db.db.transaction('rw', [
        this.db.db.transactions,
        this.db.db.categories,
        this.db.db.ledgers,
        this.db.db.ledgerEntries,
        this.db.db.settings
      ], async () => {
        await this.db.db.transactions.clear();
        await this.db.db.categories.clear();
        await this.db.db.ledgers.clear();
        await this.db.db.ledgerEntries.clear();
        await this.db.db.settings.clear();
        if (parsed.transactions?.length) await this.db.db.transactions.bulkAdd(parsed.transactions);
        if (parsed.categories?.length) await this.db.db.categories.bulkAdd(parsed.categories);
        if (parsed.ledgers?.length) await this.db.db.ledgers.bulkAdd(parsed.ledgers);
        if (parsed.ledgerEntries?.length) await this.db.db.ledgerEntries.bulkAdd(parsed.ledgerEntries);
        if (parsed.settings?.length) await this.db.db.settings.bulkAdd(parsed.settings);
      });
    })());
  }
}
