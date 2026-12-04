import type { ItemGramatica, ItemOrtografia, PreguntaPsico, TipoPsico } from '@/domain/bancos';
import type { CuerpoId } from '@/domain/tipos';

import { GRAMATICA_GC, ORTOGRAFIA_GC, PSICO_GC, PSICO_PN } from './bancos/index';
import { GRAMATICA_EJEMPLO, ORTOGRAFIA_EJEMPLO, psicoEjemplo } from './bancos-ejemplo';

/**
 * Acceso a los bancos de ortografía, gramática y psicotécnicos. El contenido
 * de lengua es el mismo para los dos cuerpos; el progreso se guarda por cuerpo.
 * Mientras un banco no esté importado se usa el de ejemplo.
 */

export const itemsOrtografia = (): ItemOrtografia[] => ORTOGRAFIA_GC?.items ?? ORTOGRAFIA_EJEMPLO;
export const itemsGramatica = (): ItemGramatica[] => GRAMATICA_GC?.items ?? GRAMATICA_EJEMPLO;
export const lenguaDeEjemplo = (tipo: 'ortografia' | 'gramatica') => (tipo === 'ortografia' ? !ORTOGRAFIA_GC : !GRAMATICA_GC);

const BANCO_PSICO: Record<CuerpoId, PreguntaPsico[] | null> = { PN: PSICO_PN?.preguntas ?? null, GC: PSICO_GC?.preguntas ?? null };

export const psicoDeEjemplo = (cuerpo: CuerpoId) => !BANCO_PSICO[cuerpo];
export const preguntasPsico = (cuerpo: CuerpoId): PreguntaPsico[] => BANCO_PSICO[cuerpo] ?? psicoEjemplo(cuerpo);
export const preguntasPsicoDe = (cuerpo: CuerpoId, tipo: TipoPsico) => preguntasPsico(cuerpo).filter((p) => p.tipo === tipo);
export const buscarPsico = (cuerpo: CuerpoId, id: string) => preguntasPsico(cuerpo).find((p) => p.id === id);
