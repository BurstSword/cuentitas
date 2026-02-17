import { computeAdjustedBalance } from './calculations.service';
import { Transaction } from '../models/domain.models';

describe('computeAdjustedBalance', () => {
  const baseTx: Transaction[] = [
    { id: '1', source: 'manual', date: '2026-01-02', valueDate: null, conceptRaw: 'A', concept: 'A', amount: -100, balance: null, categoryId: null, adjustmentFlag: false, monthKey: '2026-01', linkedLedgerIds: [] },
    { id: '2', source: 'manual', date: '2026-01-03', valueDate: null, conceptRaw: 'B', concept: 'B', amount: -20, balance: null, categoryId: null, adjustmentFlag: true, monthKey: '2026-01', linkedLedgerIds: [] }
  ];

  it('exclude resta ajustes', () => {
    const result = computeAdjustedBalance(baseTx, '2026-01', 'exclude');
    expect(result.balance).toBe(-120);
    expect(result.adjustedBalance).toBe(-100);
  });

  it('include incluye todo', () => {
    const result = computeAdjustedBalance(baseTx, '2026-01', 'include');
    expect(result.adjustedBalance).toBe(-120);
  });
});
