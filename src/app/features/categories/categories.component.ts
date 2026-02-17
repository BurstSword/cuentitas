import { AsyncPipe, NgFor } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CategoriesService } from '../../core/services/categories.service';

@Component({
  standalone: true,
  imports: [AsyncPipe, NgFor, ReactiveFormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule],
  template: `
    <section class="page">
      <mat-card>
        <mat-card-title>Categorías</mat-card-title>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="add()" class="cards">
            <mat-form-field><mat-label>Nombre</mat-label><input matInput formControlName="name" /></mat-form-field>
            <button mat-raised-button color="primary">Agregar</button>
          </form>
          <div *ngFor="let c of categories$ | async">{{ c.name }}</div>
        </mat-card-content>
      </mat-card>
    </section>
  `
})
export class CategoriesComponent {
  form = this.fb.nonNullable.group({ name: '' });
  categories$ = this.categories.categories$;
  constructor(private readonly fb: FormBuilder, private readonly categories: CategoriesService) {}
  add(): void {
    if (!this.form.value.name) return;
    this.categories.create(this.form.value.name).subscribe();
    this.form.patchValue({ name: '' });
  }
}
