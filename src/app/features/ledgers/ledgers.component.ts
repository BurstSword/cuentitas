import { AsyncPipe, CurrencyPipe, NgFor } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { CalculationsService } from '../../core/services/calculations.service';
import { LedgersService } from '../../core/services/ledgers.service';

@Component({
  standalone: true,
  imports: [AsyncPipe, NgFor, CurrencyPipe, ReactiveFormsModule, MatButtonModule, MatCardModule, MatCheckboxModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  template: `
    <section class="page">
      <mat-card>
        <mat-card-title>Nuevo ledger</mat-card-title>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="create()" class="cards">
            <mat-form-field><mat-label>Nombre</mat-label><input matInput formControlName="name" /></mat-form-field>
            <mat-form-field>
              <mat-label>Behavior</mat-label>
              <mat-select formControlName="behavior">
                <mat-option value="accumulating">Accumulating</mat-option>
                <mat-option value="debt">Debt</mat-option>
                <mat-option value="monthlyBucket">Monthly bucket</mat-option>
              </mat-select>
            </mat-form-field>
            <mat-form-field><mat-label>Start amount</mat-label><input matInput type="number" formControlName="startAmount" /></mat-form-field>
            <mat-checkbox formControlName="showOnDashboard">Mostrar en dashboard</mat-checkbox>
            <button mat-raised-button color="primary">Crear</button>
          </form>
        </mat-card-content>
      </mat-card>

      <mat-card>
        <mat-card-title>Ledgers (mes actual)</mat-card-title>
        <mat-card-content>
          <div *ngFor="let item of ledgers$ | async">{{ item.ledger.name }}: {{ item.total | currency:'EUR' }}</div>
        </mat-card-content>
      </mat-card>
    </section>
  `
})
export class LedgersComponent {
  form = this.fb.nonNullable.group({
    name: '',
    behavior: 'accumulating' as 'accumulating' | 'debt' | 'monthlyBucket',
    startAmount: 0,
    showOnDashboard: true
  });

  ledgers$ = this.calc.ledgersForDashboard$(new Date().toISOString().slice(0, 7));

  constructor(private readonly fb: FormBuilder, private readonly ledgers: LedgersService, private readonly calc: CalculationsService) {}

  create(): void {
    const v = this.form.getRawValue();
    this.ledgers.create({ ...v }).subscribe();
  }
}
