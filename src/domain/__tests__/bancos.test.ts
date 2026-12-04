import { GRAMATICA_GC, ORTOGRAFIA_GC, PSICO_GC, PSICO_PN } from '@/data/bancos/index';
import { GRAMATICA_EJEMPLO, ORTOGRAFIA_EJEMPLO, psicoEjemplo } from '@/data/bancos-ejemplo';

import {
  buscarPalabra,
  componerFicha,
  erroresGramatica,
  erroresOrtografia,
  FICHA_ORTOGRAFIA,
  notaPsico,
  trocearFrase,
  validarGramatica,
  validarOrtografia,
  validarPsico,
} from '../bancos';
import { azarConSemilla } from '../seleccion';

describe('bancos importados', () => {
  it('son válidos', () => {
    expect(ORTOGRAFIA_GC ? validarOrtografia(ORTOGRAFIA_GC) : []).toEqual([]);
    expect(GRAMATICA_GC ? validarGramatica(GRAMATICA_GC) : []).toEqual([]);
    expect(PSICO_PN ? validarPsico(PSICO_PN, 'PN') : []).toEqual([]);
    expect(PSICO_GC ? validarPsico(PSICO_GC, 'GC') : []).toEqual([]);
  });

  it('los de ejemplo trocean bien sus frases', () => {
    for (const it of ORTOGRAFIA_EJEMPLO) expect(trocearFrase(it).filter((p) => p.indice != null)).toHaveLength(4);
    expect(GRAMATICA_EJEMPLO.length).toBeGreaterThan(0);
    expect(psicoEjemplo('PN')).toHaveLength(psicoEjemplo('GC').length);
  });
});

describe('ortografía', () => {
  it('busca los subrayados como palabra completa', () => {
    expect(buscarPalabra('vaya a haber si llueve', 'a')).toBe(5);
    expect(buscarPalabra('vaya a haber si llueve', 'a haber si')).toBe(5);
    expect(buscarPalabra('casa', 'a')).toBe(-1);
  });

  it('cuenta como error tanto no marcar una falta como marcar una palabra bien escrita', () => {
    const item = ORTOGRAFIA_EJEMPLO[1]; // «vufanda» (índice 2) es la falta
    expect(erroresOrtografia([item], new Set([`${item.id}:2`]))).toBe(0);
    expect(erroresOrtografia([item], new Set())).toBe(1);
    expect(erroresOrtografia([item], new Set([`${item.id}:2`, `${item.id}:0`]))).toBe(1);
  });

  it('compone fichas de 5 frases más 1 de reserva', () => {
    const f = componerFicha(ORTOGRAFIA_EJEMPLO, FICHA_ORTOGRAFIA, {}, azarConSemilla(2));
    expect(f.ordinarias).toHaveLength(5);
    expect(f.reserva).toHaveLength(1);
  });
});

describe('gramática y psicotécnicos', () => {
  it('cuenta errores en gramática en los dos sentidos', () => {
    const items = GRAMATICA_EJEMPLO.slice(0, 3); // incorrecta, incorrecta, correcta
    expect(erroresGramatica(items, new Set([items[0].id, items[1].id]))).toBe(0);
    expect(erroresGramatica(items, new Set([items[0].id, items[2].id]))).toBe(2);
  });

  it('calcula la nota con [A − E/(n−1)] · 10 / P', () => {
    expect(notaPsico(60, 15, 80)).toBeCloseTo(6.875);
    expect(notaPsico(0, 30, 80)).toBe(0);
  });
});
