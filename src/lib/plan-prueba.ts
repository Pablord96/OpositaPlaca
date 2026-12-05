import type { Derecho } from '@/domain/acceso';

/**
 * Plan con el que arranca la app en las ramas de prueba (prueba-anual,
 * prueba-mensual y prueba-gratis). En el resto de ramas vale null y mandan
 * las compras reales de RevenueCat.
 */
export type PlanPrueba = 'anual' | 'mensual' | 'gratis';

export const PLAN_PRUEBA: PlanPrueba | null = 'mensual';

export const NOMBRE_PLAN_PRUEBA: Record<PlanPrueba, string> = {
  anual: 'Anual, dos cuerpos (119 €/año)',
  mensual: 'Mensual, dos cuerpos (17,99 €/mes)',
  gratis: 'Gratis',
};

/** Derechos que da cada plan de prueba: los anuales incluyen la entrevista. */
export function derechosPrueba(plan: PlanPrueba | null): ReadonlySet<Derecho> | null {
  if (plan === 'anual') return new Set<Derecho>(['pn', 'gc', 'entrevista']);
  if (plan === 'mensual') return new Set<Derecho>(['pn', 'gc']);
  if (plan === 'gratis') return new Set<Derecho>();
  return null;
}
