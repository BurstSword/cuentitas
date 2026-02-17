import { AsyncPipe } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { BackupService } from '../../core/services/backup.service';
import { SettingsService } from '../../core/services/settings.service';

@Component({
  standalone: true,
  imports: [AsyncPipe, ReactiveFormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  template: `
    <section class="page">
      <mat-card>
        <mat-card-title>SUPUESTOS y configuración</mat-card-title>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="save()" class="cards">
            <mat-form-field>
              <mat-label>Adjusted mode</mat-label>
              <mat-select formControlName="adjustedMode">
                <mat-option value="exclude">exclude</mat-option>
                <mat-option value="include">include</mat-option>
                <mat-option value="separate">separate</mat-option>
              </mat-select>
            </mat-form-field>
            <button mat-raised-button color="primary">Guardar settings</button>
          </form>
        </mat-card-content>
      </mat-card>

      <mat-card>
        <mat-card-title>Backup JSON</mat-card-title>
        <mat-card-content>
          <button mat-raised-button (click)="exportBackup()">Exportar</button>
          <textarea rows="10" style="width:100%" [value]="backupJson"></textarea>
          <button mat-raised-button color="accent" (click)="importBackup()">Importar JSON pegado</button>
        </mat-card-content>
      </mat-card>
    </section>
  `
})
export class SettingsComponent {
  form = this.fb.nonNullable.group({ adjustedMode: 'exclude' as 'exclude' | 'include' | 'separate' });
  backupJson = '';

  constructor(private readonly fb: FormBuilder, private readonly settings: SettingsService, private readonly backup: BackupService) {}

  save(): void {
    this.settings.patch(this.form.getRawValue()).subscribe();
  }

  exportBackup(): void {
    this.backup.exportJson().subscribe((json) => {
      this.backupJson = json;
    });
  }

  importBackup(): void {
    if (!this.backupJson.trim()) return;
    this.backup.importJson(this.backupJson).subscribe();
  }
}
