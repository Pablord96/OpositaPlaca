import { diagnosticar, faseSegunDias, planDelDia, repartoSemanal, type ContextoPlan } from '../plan';
import type { EstadoCuerpo } from '../tipos';

const estadoBase = (extra: Partial<EstadoCuerpo> = {}): EstadoCuerpo => ({
  activo: true,
  fechaExamen: '2027-09-25',
  simulacros: [{ fecha: '2026-11-20', nota: 6, aciertos: 70, errores: 20, blancos: 10 }],
  bloques: [
    { aciertos: 50, total: 100 },
    { aciertos: 80, total: 100 },
    { aciertos: 70, total: 100 },
  ],
  repaso: {},
  marcas: [],
  ortografia: [],
  actividad: {},
  superadas: { teorica: false, fisicas: false },
  ...extra,
});

const ctx = (estado: EstadoCuerpo, cuerpo: 'PN' | 'GC' = 'PN'): ContextoPlan => ({
  cuerpo,
  estado,
  perfil: { sexo: 'H', edad: 26 },
  hoy: '2026-12-04',
});

// Semana del lunes 7 al domingo 13 de diciembre de 2026.
const semana = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13'];
const plan = (c: ContextoPlan) => {
  const d = diagnosticar(c);
  return semana.map((f) => planDelDia(c, d, f));
};
const tipos = (c: ContextoPlan) => plan(c).map((p) => p.tareas.map((t) => t.tipo));

describe('fases según los días que faltan', () => {
  it('pasa de base a intensificación, repaso final y puesta a punto', () => {
    expect(faseSegunDias(null)).toBe('base');
    expect(faseSegunDias(200)).toBe('base');
    expect(faseSegunDias(90)).toBe('intensificacion');
    expect(faseSegunDias(20)).toBe('final');
    expect(faseSegunDias(5)).toBe('puesta-a-punto');
    expect(faseSegunDias(0)).toBe('examen');
    expect(faseSegunDias(-1)).toBe('terminado');
  });

  it('hace más simulacros cuanto más cerca está el examen', () => {
    const lejos = tipos(ctx(estadoBase())).flat().filter((t) => t === 'simulacro').length;
    const cerca = tipos(ctx(estadoBase({ fechaExamen: '2027-01-01' }))).flat().filter((t) => t === 'simulacro').length;
    expect(lejos).toBe(1);
    expect(cerca).toBe(3);
  });
});

describe('se adapta al opositor', () => {
  it('el bloque más flojo sale más a menudo y explica por qué', () => {
    const estudio = plan(ctx(estadoBase())).flatMap((p) => p.tareas).filter((t) => t.tipo === 'estudio');
    const jur = estudio.filter((t) => t.titulo.includes('Ciencias jurídicas'));
    expect(jur.length).toBeGreaterThanOrEqual(estudio.length / 2);
    expect(jur[0].motivo).toContain('más flojo');
  });

  it('propone un simulacro de diagnóstico si no ha hecho ninguno', () => {
    const c = ctx(estadoBase({ simulacros: [] }));
    const hoy = planDelDia(c, diagnosticar(c), '2026-12-04');
    expect(hoy.tareas[0].titulo).toBe('Simulacro de diagnóstico');
  });

  it('pide registrar marcas si no hay datos físicos', () => {
    const fis = plan(ctx(estadoBase())).flatMap((p) => p.tareas).filter((t) => t.tipo === 'fisico');
    expect(fis.length).toBe(3);
    expect(fis[0].titulo).toBe('Test de marcas');
  });

  it('da más físicas si van flojas y la teoría va bien', () => {
    const c = ctx(
      estadoBase({
        simulacros: [{ fecha: '2026-11-20', nota: 8, aciertos: 85, errores: 10, blancos: 5 }],
        marcas: [
          { id: '1', fecha: '2026-11-01', prueba: 'circuito', valor: 11 },
          { id: '2', fecha: '2026-11-01', prueba: 'dominadas', valor: 6 },
          { id: '3', fecha: '2026-11-01', prueba: 'm1000', valor: 240 },
        ],
      }),
    );
    const d = diagnosticar(c);
    expect(d.fisico).toBe('flojo');
    expect(repartoSemanal('base', d).fisicos).toBe(4);
    expect(plan(c).flatMap((p) => p.tareas).some((t) => t.titulo.startsWith('Entrena:'))).toBe(true);
  });

  it('repasa hoy si hay muchos fallos pendientes', () => {
    const repaso = Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`p${i}`, { racha: 0, vence: '2026-12-04' }]));
    const c = ctx(estadoBase({ repaso }));
    // El 4 de diciembre de 2026 es viernes: no toca simulacro.
    expect(planDelDia(c, diagnosticar(c), '2026-12-04').tareas[0].titulo).toBe('Repaso de 12 fallos');
  });
});

describe('pruebas superadas', () => {
  it('con la teórica superada solo planifica físicas', () => {
    const t = tipos(ctx(estadoBase({ superadas: { teorica: true, fisicas: false } }))).flat();
    expect(t).not.toContain('simulacro');
    expect(t).not.toContain('estudio');
    expect(t.filter((x) => x === 'fisico')).toHaveLength(5);
  });

  it('con las físicas superadas solo planifica teoría', () => {
    const t = tipos(ctx(estadoBase({ superadas: { teorica: false, fisicas: true } }))).flat();
    expect(t).not.toContain('fisico');
    expect(t).toContain('simulacro');
  });
});

describe('final del proceso', () => {
  it('descansa el día antes del examen y marca el examen', () => {
    const c = ctx(estadoBase({ fechaExamen: '2026-12-10' }));
    const d = diagnosticar(c);
    expect(planDelDia(c, d, '2026-12-09').tareas[0].tipo).toBe('descanso');
    expect(planDelDia(c, d, '2026-12-10').tareas[0].tipo).toBe('examen');
    expect(planDelDia(c, d, '2026-12-11').tareas).toEqual([]);
  });

  it('el domingo es de descanso', () => {
    expect(tipos(ctx(estadoBase()))[6]).toEqual(['descanso']);
  });
});

describe('independencia entre cuerpos', () => {
  it('cada plan usa solo los datos de su cuerpo', () => {
    const gc = ctx(estadoBase({ simulacros: [], bloques: [] }), 'GC');
    expect(diagnosticar(gc).sinSimulacros).toBe(true);
    expect(diagnosticar(ctx(estadoBase())).sinSimulacros).toBe(false);
  });
});
