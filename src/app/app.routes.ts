import { Routes } from '@angular/router';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { TransactionsComponent } from './features/transactions/transactions.component';
import { CategoriesComponent } from './features/categories/categories.component';
import { LedgersComponent } from './features/ledgers/ledgers.component';
import { ImportComponent } from './features/import/import.component';
import { SettingsComponent } from './features/settings/settings.component';

export const appRoutes: Routes = [
  { path: '', component: DashboardComponent },
  { path: 'transactions', component: TransactionsComponent },
  { path: 'categories', component: CategoriesComponent },
  { path: 'ledgers', component: LedgersComponent },
  { path: 'import', component: ImportComponent },
  { path: 'settings', component: SettingsComponent }
];
