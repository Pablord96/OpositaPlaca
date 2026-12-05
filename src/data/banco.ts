import { REGLAS } from '@/domain/reglas';
import { preguntasDeTema, type Tema } from '@/domain/temario';
import type { PreguntaPsico } from '@/domain/bancos';
import type { CuerpoId, Pregunta } from '@/domain/tipos';

import { buscarPsico } from './bancos';
import { PREGUNTAS_EJEMPLO } from './preguntas-ejemplo';
import { TEMARIO } from './temario';
import CONVOCATORIA_GC from './temario/convocatoria-GC.json';
import CONVOCATORIA_PN from './temario/convocatoria-PN.json';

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

/** Temas de la convocatoria vigente, por cuerpo (número, bloque y título literal). */
const CONVOCATORIA: Record<CuerpoId, { numero: number; bloque: number; titulo: string }[]> = {
  PN: CONVOCATORIA_PN,
  GC: CONVOCATORIA_GC,
};

export interface EntradaTemario {
  numero: number;
  bloque: number;
  titulo: string;
  /** El tema con su contenido, o undefined si aún no está preparado. */
  tema?: Tema;
}

/**
 * Índice completo del temario: todos los temas de la convocatoria, con o sin
 * contenido. Sin temario cargado, solo los temas de ejemplo.
 */
export function indiceTemario(cuerpo: CuerpoId): EntradaTemario[] {
  const temas = temasDe(cuerpo);
  if (!hayTemario(cuerpo)) return temas.map((t) => ({ numero: t.numero, bloque: t.bloque, titulo: t.titulo, tema: t }));
  const conv = CONVOCATORIA[cuerpo];
  const lista: EntradaTemario[] = conv.map((c) => ({ ...c, tema: temas.find((t) => t.numero === c.numero) }));
  for (const t of temas) if (!conv.some((c) => c.numero === t.numero)) lista.push({ numero: t.numero, bloque: t.bloque, titulo: t.titulo, tema: t });
  return lista.sort((a, b) => a.numero - b.numero);
}

export const buscarTema = (cuerpo: CuerpoId, id: string) => temasDe(cuerpo).find((t) => t.id === id);

export const preguntasDe = (cuerpo: CuerpoId): Pregunta[] => temasDe(cuerpo).flatMap(preguntasDeTema);

/** Busca una pregunta del temario o de psicotécnicos por id. */
export function buscarPregunta(cuerpo: CuerpoId, id: string): Pregunta | PreguntaPsico | undefined {
  return preguntasDe(cuerpo).find((p) => p.id === id) ?? buscarPsico(cuerpo, id);
}

export const esPreguntaCuerpo = (p: Pregunta | PreguntaPsico): p is Pregunta => 'cuerpo' in p;
