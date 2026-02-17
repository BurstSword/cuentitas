import { detectColumns, mapRowsToPreview } from './import.service';

describe('import helpers', () => {
  it('detecta columnas tolerantes', () => {
    const result = detectColumns(['Fecha', 'Concepto', 'Importe', 'Saldo']);
    expect(result.date).toBe('Fecha');
    expect(result.concept).toBe('Concepto');
    expect(result.amount).toBe('Importe');
  });

  it('mapea rows a preview', () => {
    const preview = mapRowsToPreview([{ Fecha: '01/01/2026', Concepto: 'Compra', Importe: '-10.5', Saldo: '100' }]);
    expect(preview.length).toBe(1);
    expect(preview[0].amount).toBe(-10.5);
  });
});
