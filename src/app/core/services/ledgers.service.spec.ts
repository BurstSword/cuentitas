import { computeLedgerDelta } from './ledgers.service';

describe('computeLedgerDelta', () => {
  it('accumulating convierte gasto a positivo', () => {
    expect(computeLedgerDelta(-50, 'accumulating')).toBe(50);
  });

  it('debt reduce remaining con negativo', () => {
    expect(computeLedgerDelta(-50, 'debt')).toBe(-50);
  });

  it('monthly bucket suma absoluto', () => {
    expect(computeLedgerDelta(-80, 'monthlyBucket')).toBe(80);
  });
});
