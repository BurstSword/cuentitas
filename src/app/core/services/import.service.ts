import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';
import { v4 as uuid } from 'uuid';
import { ImportPreviewRow, Transaction } from '../models/domain.models';
import { toMonthKey } from '../utils/date.utils';

@Injectable({ providedIn: 'root' })
export class ImportService {
  parseWorkbook(buffer: ArrayBuffer): ImportPreviewRow[] {
    const workbook = XLSX.read(buffer, { type: 'array' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: null });
    return mapRowsToPreview(rows);
  }

  toTransactions(rows: ImportPreviewRow[]): Transaction[] {
    return rows.map((row) => ({
      id: uuid(),
      source: 'bankImport',
      date: row.date,
      valueDate: row.valueDate,
      conceptRaw: row.conceptRaw,
      concept: row.conceptRaw,
      amount: row.amount,
      balance: row.balance,
      categoryId: null,
      adjustmentFlag: false,
      monthKey: toMonthKey(row.date),
      linkedLedgerIds: []
    }));
  }
}

const normalizeHeader = (value: string): string => value.toLowerCase().replace(/\s+/g, '').replace(/[^a-z_]/g, '');

export const detectColumns = (headers: string[]): Record<'date'|'valueDate'|'concept'|'amount'|'balance', string | null> => {
  const norms = headers.map((h) => ({ raw: h, n: normalizeHeader(h) }));
  const pick = (candidates: string[]) => norms.find((h) => candidates.includes(h.n))?.raw ?? null;
  return {
    date: pick(['date', 'fecha', 'bookingdate']),
    valueDate: pick(['valuedate', 'fechavalor', 'fecha_valor']),
    concept: pick(['concept', 'concepto', 'description', 'detalle']),
    amount: pick(['amount', 'importe', 'monto']),
    balance: pick(['balance', 'saldo'])
  };
};

export const mapRowsToPreview = (rows: Record<string, unknown>[]): ImportPreviewRow[] => {
  if (!rows.length) return [];
  const columns = detectColumns(Object.keys(rows[0]));
  return rows
    .map((row) => ({
      date: toIsoDate(row[columns.date ?? ''] as string),
      valueDate: columns.valueDate ? toIsoDate(row[columns.valueDate] as string) : null,
      conceptRaw: String(row[columns.concept ?? ''] ?? '').trim(),
      amount: Number(row[columns.amount ?? ''] ?? 0),
      balance: columns.balance ? Number(row[columns.balance] ?? 0) : null
    }))
    .filter((row) => !!row.date && !!row.conceptRaw && !Number.isNaN(row.amount));
};

const toIsoDate = (value: string): string => {
  if (!value) return '';
  const date = new Date(value);
  if (!Number.isNaN(date.getTime())) return date.toISOString().slice(0, 10);
  const [d, m, y] = value.split(/[\/\-.]/).map((v) => Number(v));
  if (d && m && y) return new Date(y, m - 1, d).toISOString().slice(0, 10);
  return '';
};
