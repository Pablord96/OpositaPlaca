import { aISO, deISO } from './fechas';
import type { CuerpoId, EstadoCuerpo, FechaISO } from './tipos';

export const DIAS_SEMANA = ['L', 'M', 'X', 'J', 'V', 'S', 'D'] as const;
export const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
] as const;

/** Plantilla semanal fija del MVP, de lunes a domingo. */
export function planSemanal(cuerpo: CuerpoId): string[] {
  return [
    'Test de jurídicas 40′',
    'Carrera continua',
    'Simulacro oficial',
    'Repaso de fallos',
    'Fuerza y circuito',
    cuerpo === 'GC' ? 'Ortografía y simulacro' : 'Simulacro oficial',
    'Descanso',
  ];
}

/** Lunes = 0 ... domingo = 6. */
export const diaSemana = (fecha: FechaISO) => (deISO(fecha).getDay() + 6) % 7;

/** Tarea del plan para un día, teniendo en cuenta la fecha del examen del cuerpo. */
export function tareaDelDia(cuerpo: CuerpoId, fecha: FechaISO, fechaExamen: FechaISO | null): string | null {
  if (fechaExamen) {
    if (fecha === fechaExamen) return 'Examen';
    if (fecha > fechaExamen) return null;
  }
  return planSemanal(cuerpo)[diaSemana(fecha)];
}

/**
 * Semanas de un mes para pintar el calendario, empezando en lunes.
 * Los huecos antes del día 1 y después del último día van a null.
 */
export function semanasDelMes(anio: number, mes: number): (FechaISO | null)[][] {
  const primero = new Date(anio, mes, 1);
  const dias = new Date(anio, mes + 1, 0).getDate();
  const hueco = (primero.getDay() + 6) % 7;
  const celdas: (FechaISO | null)[] = Array.from({ length: hueco }, () => null);
  for (let d = 1; d <= dias; d++) celdas.push(aISO(new Date(anio, mes, d)));
  while (celdas.length % 7) celdas.push(null);
  const semanas: (FechaISO | null)[][] = [];
  for (let i = 0; i < celdas.length; i += 7) semanas.push(celdas.slice(i, i + 7));
  return semanas;
}

export interface ResumenDia {
  preguntas: number;
  aciertos: number;
  simulacros: { nota: number; examen?: string }[];
  marcas: number;
  ortografia: number;
}

/** Lo que el opositor hizo un día en un cuerpo (solo ese cuerpo). */
export function resumenDia(estado: EstadoCuerpo, fecha: FechaISO): ResumenDia {
  const a = estado.actividad[fecha];
  return {
    preguntas: a?.preguntas ?? 0,
    aciertos: a?.aciertos ?? 0,
    simulacros: estado.simulacros.filter((s) => s.fecha === fecha).map((s) => ({ nota: s.nota, examen: s.examen })),
    marcas: estado.marcas.filter((m) => m.fecha === fecha).length,
    ortografia: estado.ortografia.filter((o) => o.fecha === fecha).length,
  };
}

export const huboActividad = (r: ResumenDia) => r.preguntas > 0 || r.simulacros.length > 0 || r.marcas > 0 || r.ortografia > 0;

/** Mes siguiente o anterior. */
export function moverMes(anio: number, mes: number, delta: number): { anio: number; mes: number } {
  const d = new Date(anio, mes + delta, 1);
  return { anio: d.getFullYear(), mes: d.getMonth() };
}

export type CategoriaPlan = 'estudio' | 'simulacro' | 'fisico' | 'repaso' | 'descanso' | 'examen';

/** Tipo de tarea del plan, para colorear el día. */
export function categoriaTarea(tarea: string | null): CategoriaPlan | null {
  if (!tarea) return null;
  if (tarea === 'Examen') return 'examen';
  if (/simulacro/i.test(tarea)) return 'simulacro';
  if (/carrera|fuerza|circuito/i.test(tarea)) return 'fisico';
  if (/repaso/i.test(tarea)) return 'repaso';
  if (/descanso/i.test(tarea)) return 'descanso';
  return 'estudio';
}

/** Intensidad de 0 a 4 según lo que se hizo el día, para el mapa de calor. */
export function intensidad(r: ResumenDia): 0 | 1 | 2 | 3 | 4 {
  if (r.simulacros.length) return 4;
  const puntos = r.preguntas + r.marcas * 10 + r.ortografia * 10;
  if (puntos === 0) return 0;
  if (puntos < 20) return 1;
  if (puntos < 50) return 2;
  return 3;
}

/** Días seguidos con actividad que terminan hoy (o ayer, si hoy aún no hay nada). */
export function rachaActual(estado: EstadoCuerpo, hoyISO: FechaISO): number {
  const activo = (f: FechaISO) => huboActividad(resumenDia(estado, f));
  const d = deISO(hoyISO);
  if (!activo(hoyISO)) d.setDate(d.getDate() - 1);
  let n = 0;
  while (activo(aISO(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export interface ResumenMes {
  diasActivos: number;
  preguntas: number;
  simulacros: number;
}

export function resumenMes(estado: EstadoCuerpo, anio: number, mes: number): ResumenMes {
  const r: ResumenMes = { diasActivos: 0, preguntas: 0, simulacros: 0 };
  for (const f of semanasDelMes(anio, mes).flat()) {
    if (!f) continue;
    const d = resumenDia(estado, f);
    if (huboActividad(d)) r.diasActivos++;
    r.preguntas += d.preguntas;
    r.simulacros += d.simulacros.length;
  }
  return r;
}
