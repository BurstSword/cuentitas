import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { DbService } from './core/services/db.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, MatToolbarModule, MatButtonModule],
  template: `
    <mat-toolbar color="primary">
      <span>Cuentitas</span>
      <span style="flex:1"></span>
      <a mat-button routerLink="/">Dashboard</a>
      <a mat-button routerLink="/transactions">Movimientos</a>
      <a mat-button routerLink="/categories">Categorías</a>
      <a mat-button routerLink="/ledgers">Ledgers</a>
      <a mat-button routerLink="/import">Importar</a>
      <a mat-button routerLink="/settings">Settings/Backup</a>
    </mat-toolbar>
    <router-outlet />
  `
})
export class AppComponent implements OnInit {
  constructor(private readonly db: DbService) {}
  ngOnInit(): void {
    void this.db.bootstrapDefaults();
  }
}
