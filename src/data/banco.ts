import { REGLAS } from '@/domain/reglas';
import { preguntasDeTema, type Tema } from '@/domain/temario';
import type { CuerpoId, Pregunta, PreguntaOrtografia } from '@/domain/tipos';

import { ORTOGRAFIA_EJEMPLO, PREGUNTAS_EJEMPLO } from './preguntas-ejemplo';
import { TEMARIO } from './temario';

/**
 * Acceso al banco de preguntas.
 *
 * Las preguntas salen del temario propio de cada cuerpo. Mientras un cuerpo no
 * tenga temario cargado, se muestran temas de ejemplo (uno por bloque) y la
 * app lo indica.
 */

/** Temas de ejemplo, agrupando el banco de ejemplo por bloque. */
function temasEjemplo(cuerpo: CuerpoId): Tema[] {
  return REGLAS[cuerpo].bloques.flatMap((nombre, bloque) => {
    const preguntas = PREGUNTAS_EJEMPLO.filter((p) => p.cuerpo === cuerpo && p.bloque === bloque);
    if (!preguntas.length) return [];
    return [
      {
        id: `${cuerpo}-EJ${bloque + 1}`,
        cuerpo,
        numero: bloque + 1,
        bloque,
        titulo: nombre,
        ejemplo: true,
        fuentes: [],
        resumen: [
          {
            titulo: 'Tema de ejemplo',
            texto: 'Estas preguntas sirven para probar la app. Cuando se cargue el temario, aquí verás el resumen de cada tema y sus fuentes oficiales.',
          },
        ],
        preguntas: preguntas.map((p) => ({
          id: p.id,
          enunciado: p.enunciado,
          opciones: p.opciones,
          correcta: p.correcta,
          explicacion: p.explicacion,
          referencia: '',
          dificultad: 2 as const,
        })),
      },
    ];
  });
}

const reales = (cuerpo: CuerpoId) => TEMARIO.filter((t) => t.cuerpo === cuerpo).sort((a, b) => a.numero - b.numero);

/** ¿Tiene el cuerpo temario cargado (no de ejemplo)? */
export const hayTemario = (cuerpo: CuerpoId) => reales(cuerpo).length > 0;

export function temasDe(cuerpo: CuerpoId): Tema[] {
  const r = reales(cuerpo);
  return r.length ? r : temasEjemplo(cuerpo);
}

export const buscarTema = (cuerpo: CuerpoId, id: string) => temasDe(cuerpo).find((t) => t.id === id);

export const preguntasDe = (cuerpo: CuerpoId): Pregunta[] => temasDe(cuerpo).flatMap(preguntasDeTema);

export const ortografia = (): PreguntaOrtografia[] => ORTOGRAFIA_EJEMPLO;

/** Busca una pregunta del cuerpo o de ortografía por id. */
export function buscarPregunta(cuerpo: CuerpoId, id: string): Pregunta | PreguntaOrtografia | undefined {
  return preguntasDe(cuerpo).find((p) => p.id === id) ?? ORTOGRAFIA_EJEMPLO.find((p) => p.id === id);
}

export const esPreguntaCuerpo = (p: Pregunta | PreguntaOrtografia): p is Pregunta => 'cuerpo' in p;
