import { categoriaTarea, huboActividad, intensidad, moverMes, rachaActual, resumenDia, resumenMes, semanasDelMes, tareaDelDia } from '../calendario';
import type { EstadoCuerpo } from '../tipos';

describe('semanasDelMes', () => {
  it('empieza en lunes y rellena los huecos', () => {
    // 1 de diciembre de 2026 es martes.
    const s = semanasDelMes(2026, 11);
    expect(s[0]).toEqual([null, '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06']);
    expect(s.flat().filter(Boolean)).toHaveLength(31);
    expect(s.every((sem) => sem.length === 7)).toBe(true);
  });

  it('maneja febrero de año bisiesto', () => {
    expect(semanasDelMes(2028, 1).flat().filter(Boolean)).toHaveLength(29);
  });
});

describe('tareaDelDia', () => {
  it('sigue la plantilla semanal hasta el examen', () => {
    expect(tareaDelDia('PN', '2026-12-07', '2027-09-25')).toBe('Test de jurídicas 40′'); // lunes
    expect(tareaDelDia('GC', '2026-12-12', null)).toBe('Ortografía y simulacro'); // sábado
  });

  it('marca el día del examen y no planifica después', () => {
    expect(tareaDelDia('GC', '2027-07-10', '2027-07-10')).toBe('Examen');
    expect(tareaDelDia('GC', '2027-07-11', '2027-07-10')).toBeNull();
  });
});

describe('resumenDia', () => {
  const estado: EstadoCuerpo = {
    activo: true,
    fechaExamen: null,
    simulacros: [{ fecha: '2026-12-04', nota: 7.2, aciertos: 80, errores: 14, blancos: 6, examen: 'PN-2025' }],
    bloques: [],
    repaso: {},
    marcas: [{ id: 'm', fecha: '2026-12-04', prueba: 'circuito', valor: 9.8 }],
    ortografia: [],
    actividad: { '2026-12-04': { preguntas: 100, aciertos: 80 } },
  };

  it('reúne la actividad de un día', () => {
    const r = resumenDia(estado, '2026-12-04');
    expect(r.preguntas).toBe(100);
    expect(r.simulacros).toEqual([{ nota: 7.2, examen: 'PN-2025' }]);
    expect(r.marcas).toBe(1);
    expect(huboActividad(r)).toBe(true);
    expect(huboActividad(resumenDia(estado, '2026-12-05'))).toBe(false);
  });
});

describe('moverMes', () => {
  it('cruza el cambio de año', () => {
    expect(moverMes(2026, 11, 1)).toEqual({ anio: 2027, mes: 0 });
    expect(moverMes(2027, 0, -1)).toEqual({ anio: 2026, mes: 11 });
  });
});

describe('mapa de calor y rachas', () => {
  const base: EstadoCuerpo = {
    activo: true,
    fechaExamen: null,
    simulacros: [],
    bloques: [],
    repaso: {},
    marcas: [],
    ortografia: [],
    actividad: {},
  };

  it('clasifica las tareas del plan', () => {
    expect(categoriaTarea('Carrera continua')).toBe('fisico');
    expect(categoriaTarea('Simulacro oficial')).toBe('simulacro');
    expect(categoriaTarea('Descanso')).toBe('descanso');
    expect(categoriaTarea('Examen')).toBe('examen');
    expect(categoriaTarea(null)).toBeNull();
  });

  it('da más intensidad a más trabajo y la máxima a un simulacro', () => {
    const r = (preguntas: number, simulacros = 0) => ({ preguntas, aciertos: 0, simulacros: Array(simulacros).fill({ nota: 5 }), marcas: 0, ortografia: 0 });
    expect(intensidad(r(0))).toBe(0);
    expect(intensidad(r(10))).toBe(1);
    expect(intensidad(r(30))).toBe(2);
    expect(intensidad(r(80))).toBe(3);
    expect(intensidad(r(0, 1))).toBe(4);
  });

  it('cuenta la racha aunque hoy aún no haya actividad', () => {
    const e = { ...base, actividad: { '2026-12-01': { preguntas: 5, aciertos: 3 }, '2026-12-02': { preguntas: 5, aciertos: 3 }, '2026-12-03': { preguntas: 5, aciertos: 3 } } };
    expect(rachaActual(e, '2026-12-04')).toBe(3);
    expect(rachaActual(e, '2026-12-05')).toBe(0);
  });

  it('resume el mes', () => {
    const e = { ...base, actividad: { '2026-12-01': { preguntas: 20, aciertos: 10 }, '2026-11-30': { preguntas: 7, aciertos: 1 } } };
    expect(resumenMes(e, 2026, 11)).toEqual({ diasActivos: 1, preguntas: 20, simulacros: 0 });
  });
});
