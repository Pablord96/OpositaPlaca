import { preguntasQuePuntuan, type ExamenOficial } from '@/domain/examenes';
import type { CuerpoId, Pregunta, PreguntaOrtografia } from '@/domain/tipos';

import { EXAMENES_OFICIALES } from './examenes';
import { ORTOGRAFIA_EJEMPLO, PREGUNTAS_EJEMPLO } from './preguntas-ejemplo';

/**
 * Acceso al banco de preguntas.
 *
 * Las preguntas salen de los exámenes oficiales importados. Mientras un cuerpo
 * no tenga ninguno cargado, se usa el banco de ejemplo y la app lo indica.
 */

export const examenesDe = (cuerpo: CuerpoId): ExamenOficial[] =>
  EXAMENES_OFICIALES.filter((e) => e.cuerpo === cuerpo).sort((a, b) => b.anio - a.anio || (a.modelo ?? '').localeCompare(b.modelo ?? ''));

export const buscarExamen = (id: string) => EXAMENES_OFICIALES.find((e) => e.id === id);

export const hayOficiales = (cuerpo: CuerpoId) => examenesDe(cuerpo).length > 0;

export const idPreguntaOficial = (examen: ExamenOficial, numero: number) => `${examen.id}-${numero}`;

/** Preguntas de un examen oficial, en el orden del cuestionario y como las puntúa el tribunal. */
export function preguntasDeExamen(examen: ExamenOficial): Pregunta[] {
  return preguntasQuePuntuan(examen).map((p) => ({
    id: idPreguntaOficial(examen, p.numero),
    cuerpo: examen.cuerpo,
    bloque: p.bloque,
    comun: false,
    enunciado: p.enunciado,
    opciones: p.opciones,
    correcta: p.correcta as number,
    explicacion: `Examen oficial de ${examen.anio}${examen.modelo ? `, modelo ${examen.modelo}` : ''}, pregunta ${p.numero}. Respuesta según la plantilla definitiva.`,
    origen: { examen: examen.id, anio: examen.anio, numero: p.numero },
  }));
}

/** Clave para detectar la misma pregunta en modelos distintos (A, B...) del mismo examen. */
const claveDuplicado = (p: Pregunta) =>
  `${p.enunciado}|${p.opciones[p.correcta]}`.toLocaleLowerCase('es').replace(/[.\s]+$/g, '').replace(/\s+/g, ' ').trim();

/** Todas las preguntas oficiales de un cuerpo, sin repetir las que aparecen en varios modelos. */
export function preguntasDe(cuerpo: CuerpoId): Pregunta[] {
  const examenes = examenesDe(cuerpo);
  if (examenes.length) {
    const vistas = new Set<string>();
    return examenes.flatMap(preguntasDeExamen).filter((p) => {
      const k = claveDuplicado(p);
      if (vistas.has(k)) return false;
      vistas.add(k);
      return true;
    });
  }
  return PREGUNTAS_EJEMPLO.filter((p) => p.cuerpo === cuerpo);
}

export const preguntasDeBloque = (cuerpo: CuerpoId, bloque: number) =>
  preguntasDe(cuerpo).filter((p) => p.bloque === bloque);

export const ortografia = (): PreguntaOrtografia[] => ORTOGRAFIA_EJEMPLO;

/** Busca una pregunta del cuerpo o de ortografía por id. */
export function buscarPregunta(cuerpo: CuerpoId, id: string): Pregunta | PreguntaOrtografia | undefined {
  return preguntasDe(cuerpo).find((p) => p.id === id) ?? ORTOGRAFIA_EJEMPLO.find((p) => p.id === id);
}

export const esPreguntaCuerpo = (p: Pregunta | PreguntaOrtografia): p is Pregunta => 'cuerpo' in p;
