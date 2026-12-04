/**
 * Exámenes oficiales importados. Archivo generado por scripts/cargar-examenes.mjs:
 * no lo edites a mano. Cada examen se valida con validarExamen en npm test.
 */
import type { ExamenOficial } from '@/domain/examenes';
import GC_2026_A from './GC-2026-A.json';
import GC_2026_B from './GC-2026-B.json';

export const EXAMENES_OFICIALES: ExamenOficial[] = [
  GC_2026_A as ExamenOficial,
  GC_2026_B as ExamenOficial,
];
