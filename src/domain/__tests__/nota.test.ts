import { calcularNota, estrategiaPenalizacion, notaEstimada, notaReferencia } from '../nota';

describe('calcularNota', () => {
  it('Policía Nacional: cada error resta 1/2 y la nota va de 0 a 10', () => {
    // [A − E/2] × 10 / 100
    expect(calcularNota('PN', 70, 20, 100)).toBeCloseTo(6);
    expect(calcularNota('PN', 100, 0, 100)).toBe(10);
  });

  it('Guardia Civil: cada error resta 1/3 y la nota va de 0 a 100', () => {
    // 100 × (A − E/3) / 100
    expect(calcularNota('GC', 80, 15, 100)).toBeCloseTo(75);
    expect(calcularNota('GC', 100, 0, 100)).toBe(100);
  });

  it('escala simulacros cortos al total del examen', () => {
    expect(calcularNota('PN', 15, 2, 20)).toBeCloseTo(7);
    expect(calcularNota('GC', 16, 3, 20)).toBeCloseTo(75);
  });

  it('nunca baja de cero', () => {
    expect(calcularNota('PN', 1, 10, 20)).toBe(0);
    expect(calcularNota('GC', 0, 0, 0)).toBe(0);
  });
});

describe('notaEstimada', () => {
  it('es la media de los tres últimos simulacros', () => {
    const s = [5, 6, 7, 8].map((nota) => ({ fecha: '2026-01-01', nota, aciertos: 0, errores: 0, blancos: 0 }));
    expect(notaEstimada(s)).toBeCloseTo(7);
  });

  it('es null sin simulacros', () => {
    expect(notaEstimada([])).toBeNull();
  });
});

describe('notaReferencia', () => {
  it('usa la nota de corte de GC y la mínima de PN', () => {
    expect(notaReferencia('GC')).toEqual({ valor: 76.46, esCorte: true });
    expect(notaReferencia('PN')).toEqual({ valor: 5, esCorte: false });
  });
});

describe('estrategiaPenalizacion', () => {
  it('calcula lo perdido por errores y el balance de dudosas en PN', () => {
    const e = estrategiaPenalizacion('PN', 20, 4, 3, 2);
    expect(e.perdidosPorErrores).toBeCloseTo(1); // 4 × 1/2 × 10/20
    expect(e.balanceDudosas).toBeCloseTo(1); // (3 − 2 × 1/2) × 10/20
  });

  it('un balance negativo indica que no compensó arriesgar', () => {
    expect(estrategiaPenalizacion('GC', 100, 10, 0, 6).balanceDudosas).toBeCloseTo(-2);
  });
});
