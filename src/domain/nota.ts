import { REGLAS } from './reglas';
import type { CuerpoId, ResultadoSimulacro } from './tipos';

/**
 * Nota del test con la penalización real de cada cuerpo, escalada a `n` preguntas.
 * PN: [A − E/2] × 10 / n. GC: 100 × (A − E/3) / n. Nunca baja de 0.
 */
export function calcularNota(cuerpo: CuerpoId, aciertos: number, errores: number, n: number): number {
  if (n <= 0) return 0;
  const r = REGLAS[cuerpo];
  const netos = aciertos - errores * r.penalizacion;
  return Math.max(0, (netos * r.escalaNota) / n);
}

export const redondear2 = (x: number) => Math.round(x * 100) / 100;

/** Nota estimada: media de los 3 últimos simulacros del cuerpo. */
export function notaEstimada(simulacros: ResultadoSimulacro[]): number | null {
  const ultimos = simulacros.slice(-3);
  if (!ultimos.length) return null;
  return ultimos.reduce((a, s) => a + s.nota, 0) / ultimos.length;
}

/** Referencia frente a la que se compara: nota de corte si existe, si no la mínima. */
export function notaReferencia(cuerpo: CuerpoId): { valor: number; esCorte: boolean } {
  const r = REGLAS[cuerpo];
  return r.notaCorte != null ? { valor: r.notaCorte, esCorte: true } : { valor: r.notaMinima, esCorte: false };
}

export interface EstrategiaPenalizacion {
  /** Puntos de nota perdidos por todos los errores. */
  perdidosPorErrores: number;
  /** Balance neto de las dudosas que se respondieron (positivo = compensó arriesgar). */
  balanceDudosas: number;
  dudosasBien: number;
  dudosasMal: number;
}

/** Cuántos puntos ganó o perdió el opositor por arriesgar en las dudosas. */
export function estrategiaPenalizacion(
  cuerpo: CuerpoId,
  n: number,
  errores: number,
  dudosasBien: number,
  dudosasMal: number,
): EstrategiaPenalizacion {
  const r = REGLAS[cuerpo];
  const escala = n > 0 ? r.escalaNota / n : 0;
  return {
    perdidosPorErrores: errores * r.penalizacion * escala,
    balanceDudosas: (dudosasBien - dudosasMal * r.penalizacion) * escala,
    dudosasBien,
    dudosasMal,
  };
}

/** Rendimiento por bloque en porcentaje (0 a 100), o null si no hay respuestas. */
export const porcentaje = (aciertos: number, total: number): number | null =>
  total > 0 ? Math.round((aciertos / total) * 100) : null;
