import type { CuerpoId } from './tipos';

/**
 * Derechos (entitlements) de RevenueCat. Cada cuerpo es un derecho propio,
 * así cada cuerpo se desbloquea por separado:
 * - Plan de un cuerpo: da `pn` o `gc`.
 * - Plan de dos cuerpos: da `pn` y `gc`.
 * - Plan anual (de uno o dos cuerpos): además da `entrevista`.
 */
export type Derecho = 'pn' | 'gc' | 'entrevista';

export const DERECHO_CUERPO: Record<CuerpoId, Derecho> = { PN: 'pn', GC: 'gc' };

export const LIMITES_GRATIS = {
  preguntasDia: 20,
  simulacrosMes: 1,
} as const;

export interface Plan {
  id: string;
  cuerpos: 1 | 2;
  periodo: 'mensual' | 'anual';
  precio: string;
  equivalenteMes?: string;
  incluyeEntrevista: boolean;
}

/**
 * Precios de referencia (documento de producto). En la app se muestran los
 * precios que devuelve la tienda a través de RevenueCat; estos solo son el
 * texto de respaldo si la tienda no responde.
 */
export const PLANES: Plan[] = [
  { id: 'un_cuerpo_mensual', cuerpos: 1, periodo: 'mensual', precio: '12,99 €/mes', incluyeEntrevista: false },
  { id: 'un_cuerpo_anual', cuerpos: 1, periodo: 'anual', precio: '89 €/año', equivalenteMes: '7,42 €/mes', incluyeEntrevista: true },
  { id: 'dos_cuerpos_mensual', cuerpos: 2, periodo: 'mensual', precio: '17,99 €/mes', incluyeEntrevista: false },
  { id: 'dos_cuerpos_anual', cuerpos: 2, periodo: 'anual', precio: '119 €/año', equivalenteMes: '9,92 €/mes', incluyeEntrevista: true },
];

/**
 * Identificadores de producto en App Store y Google Play.
 * El plan de un cuerpo tiene un producto por cuerpo (mismo precio) para que
 * RevenueCat sepa qué cuerpo desbloquear.
 */
export function productoId(plan: Plan, cuerpo?: CuerpoId): string {
  if (plan.cuerpos === 2) return `op_dos_${plan.periodo}`;
  if (!cuerpo) throw new Error('El plan de un cuerpo necesita elegir cuerpo');
  return `op_${cuerpo.toLowerCase()}_${plan.periodo}`;
}

export const tieneCuerpo = (derechos: ReadonlySet<Derecho>, cuerpo: CuerpoId) =>
  derechos.has(DERECHO_CUERPO[cuerpo]);

export interface UsoGratis {
  /** Día (YYYY-MM-DD) y preguntas respondidas ese día. */
  dia: string;
  preguntasDia: number;
  /** Mes (YYYY-MM) y simulacros hechos ese mes. */
  mes: string;
  simulacrosMes: number;
}

export const usoVacio = (): UsoGratis => ({ dia: '', preguntasDia: 0, mes: '', simulacrosMes: 0 });

/** Preguntas que quedan hoy en el plan gratis de un cuerpo. */
export function preguntasRestantes(uso: UsoGratis, hoyISO: string): number {
  const usadas = uso.dia === hoyISO ? uso.preguntasDia : 0;
  return Math.max(0, LIMITES_GRATIS.preguntasDia - usadas);
}

export function puedeHacerSimulacro(uso: UsoGratis, hoyISO: string): boolean {
  const mes = hoyISO.slice(0, 7);
  return (uso.mes === mes ? uso.simulacrosMes : 0) < LIMITES_GRATIS.simulacrosMes;
}

export function registrarUso(uso: UsoGratis, hoyISO: string, preguntas: number, simulacro: boolean): UsoGratis {
  const mes = hoyISO.slice(0, 7);
  return {
    dia: hoyISO,
    preguntasDia: (uso.dia === hoyISO ? uso.preguntasDia : 0) + preguntas,
    mes,
    simulacrosMes: (uso.mes === mes ? uso.simulacrosMes : 0) + (simulacro ? 1 : 0),
  };
}
