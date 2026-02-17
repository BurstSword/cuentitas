import { Injectable } from '@angular/core';
import { liveQuery } from 'dexie';
import { from, Observable } from 'rxjs';
import { v4 as uuid } from 'uuid';
import { Category } from '../models/domain.models';
import { DbService } from './db.service';

@Injectable({ providedIn: 'root' })
export class CategoriesService {
  categories$: Observable<Category[]> = liveQuery(() => this.db.db.categories.orderBy('order').toArray()) as Observable<Category[]>;

  constructor(private readonly db: DbService) {}

  create(name: string): Observable<string> {
    const id = uuid();
    return from(this.db.db.categories.add({ id, name, order: Date.now(), isActive: true }).then(() => id));
  }

  update(category: Category): Observable<void> {
    return from(this.db.db.categories.put(category).then(() => undefined));
  }

  delete(id: string): Observable<void> {
    return from(this.db.db.categories.delete(id).then(() => undefined));
  }
}
