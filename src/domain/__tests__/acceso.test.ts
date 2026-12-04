import { PLANES, preguntasRestantes, productoId, puedeHacerSimulacro, registrarUso, tieneCuerpo, usoVacio } from '../acceso';

describe('plan gratis', () => {
  it('permite 20 preguntas al día y se reinicia al día siguiente', () => {
    let uso = registrarUso(usoVacio(), '2026-12-04', 15, false);
    expect(preguntasRestantes(uso, '2026-12-04')).toBe(5);
    uso = registrarUso(uso, '2026-12-04', 10, false);
    expect(preguntasRestantes(uso, '2026-12-04')).toBe(0);
    expect(preguntasRestantes(uso, '2026-12-05')).toBe(20);
  });

  it('permite un simulacro al mes', () => {
    const uso = registrarUso(usoVacio(), '2026-12-04', 20, true);
    expect(puedeHacerSimulacro(uso, '2026-12-20')).toBe(false);
    expect(puedeHacerSimulacro(uso, '2027-01-01')).toBe(true);
  });
});

describe('derechos y productos', () => {
  it('cada cuerpo se desbloquea por separado', () => {
    expect(tieneCuerpo(new Set(['pn']), 'PN')).toBe(true);
    expect(tieneCuerpo(new Set(['pn']), 'GC')).toBe(false);
  });

  it('el plan de un cuerpo tiene un producto por cuerpo', () => {
    const anual = PLANES.find((p) => p.id === 'un_cuerpo_anual')!;
    expect(productoId(anual, 'GC')).toBe('op_gc_anual');
    expect(() => productoId(anual)).toThrow();
    expect(productoId(PLANES.find((p) => p.id === 'dos_cuerpos_mensual')!)).toBe('op_dos_mensual');
  });

  it('solo los planes anuales incluyen la entrevista', () => {
    expect(PLANES.filter((p) => p.incluyeEntrevista).map((p) => p.periodo)).toEqual(['anual', 'anual']);
  });
});
