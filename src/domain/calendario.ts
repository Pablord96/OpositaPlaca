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
