import type { CuerpoId, Pregunta, PreguntaOrtografia } from '@/domain/tipos';

import { ORTOGRAFIA_EJEMPLO, PREGUNTAS_EJEMPLO } from './preguntas-ejemplo';

/**
 * Acceso al banco de preguntas. Hoy lee el banco de ejemplo; cuando el banco
 * real esté en Supabase, estas funciones leerán la caché local descargada
 * por cuerpo (ver docs/PLAN.md, fase 2).
 */
export const preguntasDe = (cuerpo: CuerpoId): Pregunta[] => PREGUNTAS_EJEMPLO.filter((p) => p.cuerpo === cuerpo);

export const preguntasDeBloque = (cuerpo: CuerpoId, bloque: number) =>
  preguntasDe(cuerpo).filter((p) => p.bloque === bloque);

export const ortografia = (): PreguntaOrtografia[] => ORTOGRAFIA_EJEMPLO;

/** Busca una pregunta del cuerpo o de ortografía por id. */
export function buscarPregunta(cuerpo: CuerpoId, id: string): Pregunta | PreguntaOrtografia | undefined {
  return preguntasDe(cuerpo).find((p) => p.id === id) ?? ORTOGRAFIA_EJEMPLO.find((p) => p.id === id);
}

export const esPreguntaCuerpo = (p: Pregunta | PreguntaOrtografia): p is Pregunta => 'cuerpo' in p;
