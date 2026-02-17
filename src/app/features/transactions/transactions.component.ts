import { AsyncPipe, DatePipe, NgFor } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { combineLatest } from 'rxjs';
import { CategoriesService } from '../../core/services/categories.service';
import { LedgersService } from '../../core/services/ledgers.service';
import { TransactionsService } from '../../core/services/transactions.service';

@Component({
  standalone: true,
  imports: [AsyncPipe, NgFor, DatePipe, ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatSelectModule],
  template: `
    <section class="page">
      <mat-card>
        <mat-card-title>Nuevo movimiento</mat-card-title>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="create()" class="cards">
            <mat-form-field><mat-label>Fecha</mat-label><input matInput formControlName="date" /></mat-form-field>
            <mat-form-field><mat-label>Concepto</mat-label><input matInput formControlName="concept" /></mat-form-field>
            <mat-form-field><mat-label>Monto</mat-label><input matInput type="number" formControlName="amount" /></mat-form-field>
            <button mat-raised-button color="primary">Guardar</button>
          </form>
        </mat-card-content>
      </mat-card>

      <mat-card *ngIf="vm$ | async as vm">
        <mat-card-title>Movimientos</mat-card-title>
        <mat-card-content>
          <div *ngFor="let tx of vm.transactions" style="margin-bottom:12px;border-bottom:1px solid #ddd">
            <strong>{{ tx.date | date }}</strong> - {{ tx.concept }} - {{ tx.amount }}
            <mat-form-field>
              <mat-label>Vincular ledger</mat-label>
              <mat-select (selectionChange)="link(tx.id, $event.value)">
                <mat-option *ngFor="let ledger of vm.ledgers" [value]="ledger.id">{{ ledger.name }}</mat-option>
              </mat-select>
            </mat-form-field>
          </div>
        </mat-card-content>
      </mat-card>
    </section>
  `
})
export class TransactionsComponent {
  form = this.fb.nonNullable.group({ date: new Date().toISOString().slice(0, 10), concept: '', amount: 0 });
  vm$ = combineLatest({
    transactions: this.transactionsService.transactions$,
    categories: this.categoriesService.categories$,
    ledgers: this.ledgersService.ledgers$
  });

  constructor(
    private readonly fb: FormBuilder,
    private readonly transactionsService: TransactionsService,
    private readonly categoriesService: CategoriesService,
    private readonly ledgersService: LedgersService
  ) {}

  create(): void {
    const value = this.form.getRawValue();
    this.transactionsService.create({
      source: 'manual',
      date: value.date,
      valueDate: null,
      conceptRaw: value.concept,
      concept: value.concept,
      amount: Number(value.amount),
      balance: null,
      categoryId: null,
      adjustmentFlag: false
    }).subscribe();
  }

  link(transactionId: string, ledgerId: string): void {
    this.ledgersService.linkTransactionToLedger(transactionId, ledgerId).subscribe();
  }
}
