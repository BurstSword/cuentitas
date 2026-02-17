# Cuentitas (Angular + PWA offline-first)

App de finanzas personales local-first para reemplazar Excel, con **Transactions core** y **Ledgers custom** híbridos.

## Stack
- Angular 18 standalone
- Angular Material
- PWA service worker
- IndexedDB con Dexie
- Importación .xlsx (SheetJS)

## Features implementadas
- Dashboard mensual con balance, balance ajustado y breakdown por categorías.
- Movimientos (`Transactions`) con alta manual y panel de vinculación a ledgers.
- Categorías CRUD básico.
- Ledgers custom con behavior `accumulating`, `debt`, `monthlyBucket`.
- Reglas de vínculo transacción→ledger entry con prevención de duplicados por (`transactionId`, `ledgerId`).
- Importación de Excel con detección flexible de columnas y preview.
- Settings con supuesto `adjustedMode` configurable (`exclude|include|separate`).
- Backup local export/import JSON.
- Seeder de ledger core de ahorro obligatorio: **Ahorro general**.

## Reglas/supuestos
- Signo de `amount`: negativo = gasto, positivo = ingreso.
- `accumulating`: gasto suma en positivo, ingreso suma directo (supuesto configurable en settings de dominio).
- `debt`: siempre aplica `-ABS(amount)`.
- `monthlyBucket`: usa `ABS(amount)` y `monthKey` de la transacción.
- `adjustedMode` por defecto: `exclude`.
- `unlinkBehavior` por defecto: `deleteAutoEntries`.

## Setup
```bash
npm install
npm start
```

## Tests
```bash
npm test
```

## Estructura
- `src/app/core/models`: contratos de dominio.
- `src/app/core/services`: DB, transacciones, ledgers, cálculos, importación, backup/settings.
- `src/app/features`: dashboard, movimientos, categorías, ledgers, import, settings.
