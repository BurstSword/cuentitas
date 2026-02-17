import { AsyncPipe, JsonPipe, NgFor } from '@angular/common';
import { Component } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { ImportPreviewRow } from '../../core/models/domain.models';
import { ImportService } from '../../core/services/import.service';
import { TransactionsService } from '../../core/services/transactions.service';

@Component({
  standalone: true,
  imports: [AsyncPipe, NgFor, JsonPipe, MatButtonModule, MatCardModule],
  template: `
    <section class="page">
      <mat-card>
        <mat-card-title>Importar Excel banco</mat-card-title>
        <mat-card-content>
          <input type="file" (change)="onFile($event)" accept=".xlsx,.xls" />
          <button mat-raised-button color="primary" (click)="commit()">Confirmar importación</button>
          <div *ngFor="let row of preview$ | async">{{ row.date }} - {{ row.conceptRaw }} - {{ row.amount }}</div>
        </mat-card-content>
      </mat-card>
    </section>
  `
})
export class ImportComponent {
  private readonly previewSubject = new BehaviorSubject<ImportPreviewRow[]>([]);
  preview$ = this.previewSubject.asObservable();

  constructor(private readonly importService: ImportService, private readonly txService: TransactionsService) {}

  async onFile(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const buffer = await file.arrayBuffer();
    this.previewSubject.next(this.importService.parseWorkbook(buffer));
  }

  commit(): void {
    const txs = this.importService.toTransactions(this.previewSubject.value);
    this.txService.bulkUpsert(txs).subscribe();
  }
}
