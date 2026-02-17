import { Injectable } from '@angular/core';
import { liveQuery } from 'dexie';
import { from, Observable } from 'rxjs';
import { AppSettings } from '../models/domain.models';
import { DbService } from './db.service';

@Injectable({ providedIn: 'root' })
export class SettingsService {
  settings$: Observable<AppSettings | undefined> = liveQuery(() => this.db.db.settings.get('singleton')) as Observable<AppSettings | undefined>;

  constructor(private readonly db: DbService) {}

  patch(partial: Partial<AppSettings>): Observable<void> {
    return from(
      this.db.db.settings.get('singleton').then((current) => {
        if (!current) return;
        return this.db.db.settings.put({ ...current, ...partial });
      }).then(() => undefined)
    );
  }
}
