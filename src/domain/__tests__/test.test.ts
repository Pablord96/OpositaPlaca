import { aItem, recontar } from '../test';

describe('aItem', () => {
  it('mantiene la respuesta correcta al barajar las opciones', () => {
    const p = { id: 'x', tipo: 'verbal' as const, dificultad: 1 as const, enunciado: '¿?', opciones: ['A', 'B', 'C', 'D'], correcta: 2, explicacion: '' };
    for (let i = 0; i < 20; i++) {
      const it = aItem(p);
      expect(it.opciones[it.correcta]).toBe('C');
    }
  });
});

describe('recontar', () => {
  it('cuenta aciertos, errores, blancos y dudosas', () => {
    const items = [0, 1, 2].map((i) => ({ id: `p${i}`, enunciado: '', opciones: ['a', 'b', 'c'], correcta: 0, explicacion: '', bloque: 0, tema: null, referencia: null }));
    const r = recontar(items, { p0: 0, p1: 2 }, { p0: true, p1: true });
    expect(r).toEqual({ aciertos: 1, errores: 1, blancos: 1, dudosasBien: 1, dudosasMal: 1 });
  });
});
