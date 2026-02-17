import { AsyncPipe, CurrencyPipe, NgFor } from '@angular/common';
import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { combineLatest, startWith, switchMap } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CalculationsService } from '../../core/services/calculations.service';

@Component({
  standalone: true,
  imports: [AsyncPipe, NgFor, CurrencyPipe, ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule],
  template: `
    <section class="page">
      <mat-form-field>
        <mat-label>Mes (YYYY-MM)</mat-label>
        <input matInput [formControl]="monthControl" />
      </mat-form-field>

      <div class="cards" *ngIf="vm$ | async as vm">
        <mat-card>
          <mat-card-title>Balance mensual</mat-card-title>
          <mat-card-content>{{ vm.summary.balance | currency:'EUR' }}</mat-card-content>
        </mat-card>
        <mat-card>
          <mat-card-title>Balance ajustado</mat-card-title>
          <mat-card-content>{{ vm.summary.adjustedBalance | currency:'EUR' }}</mat-card-content>
        </mat-card>
        <mat-card *ngFor="let ledger of vm.ledgers">
          <mat-card-title>{{ ledger.ledger.name }}</mat-card-title>
          <mat-card-content>{{ ledger.total | currency:'EUR' }}</mat-card-content>
        </mat-card>
      </div>

      <mat-card *ngIf="vm$ | async as vm2">
        <mat-card-title>Breakdown categorías</mat-card-title>
        <mat-card-content>
          <div *ngFor="let b of vm2.breakdown">{{ b.category?.name || 'Sin categoría' }}: {{ b.total | currency:'EUR' }}</div>
        </mat-card-content>
      </mat-card>
    </section>
  `
})
export class DashboardComponent {
  monthControl = new FormControl(new Date().toISOString().slice(0, 7), { nonNullable: true });

  vm$ = this.monthControl.valueChanges.pipe(
    startWith(this.monthControl.value),
    switchMap((month) =>
      combineLatest({
        summary: this.calc.monthlySummary$(month),
        breakdown: this.calc.categoriesBreakdown$(month),
        ledgers: this.calc.ledgersForDashboard$(month)
      })
    )
  );

  constructor(private readonly calc: CalculationsService) {}
}
