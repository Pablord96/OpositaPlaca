import { REGLAS } from './reglas';
import type { CuerpoId } from './tipos';

/**
 * Formato de un examen oficial importado.
 *
 * Cada archivo de `src/data/examenes/` es un examen real, con sus preguntas en
 * el orden del cuestionario, las de reserva y las anuladas por el tribunal,
 * y la respuesta correcta tomada de la plantilla definitiva publicada.
 */
export interface PreguntaOficial {
  /** Número en el cuestionario (1 a 100, y 101 en adelante para las de reserva). */
  numero: number;
  enunciado: string;
  opciones: string[];
  /** Índice de la opción correcta según la plantilla definitiva, o null si se anuló. */
  correcta: number | null;
  /** Pregunta de reserva: solo cuenta si se anula alguna de las ordinarias. */
  reserva: boolean;
  /** Bloque del temario, si ya se ha clasificado (índice en REGLAS[cuerpo].bloques). */
  bloque: number | null;
}

export interface ExamenOficial {
  /** Identificador estable, p. ej. "GC-2025-A" o "PN-2024-P41". */
  id: string;
  cuerpo: CuerpoId;
  /** Año de la convocatoria. */
  anio: number;
  /** Convocatoria o promoción, p. ej. "Resolución 160/38243/2026" o "Promoción 41". */
  convocatoria: string;
  /** Día del examen (YYYY-MM-DD). */
  fecha: string;
  /** Modelo del cuestionario cuando hay varios (A, B...). */
  modelo: string | null;
  /** Tiempo oficial en minutos. */
  minutos: number;
  /**
   * Preguntas ordinarias del cuestionario original (sin contar las de reserva).
   * El simulacro tiene exactamente este número, sin recortes.
   */
  preguntasOficiales: number;
  /** Aclaración sobre el tiempo, p. ej. que en GC incluye ortografía, gramática e inglés. */
  notaTiempo: string | null;
  fuentes: { cuestionario: string; plantilla: string };
  preguntas: PreguntaOficial[];
}

/** Preguntas ordinarias habituales del test de conocimientos (convocatorias recientes). */
export const PREGUNTAS_HABITUALES: Record<CuerpoId, number> = { PN: 100, GC: 100 };

/**
 * Preguntas que puntúan, como hace el tribunal: las ordinarias no anuladas y,
 * por cada anulada, la siguiente de reserva no anulada, en orden.
 */
export function preguntasQuePuntuan(examen: ExamenOficial): PreguntaOficial[] {
  const ordinarias = examen.preguntas.filter((p) => !p.reserva).sort((a, b) => a.numero - b.numero);
  const reservas = examen.preguntas.filter((p) => p.reserva && p.correcta != null).sort((a, b) => a.numero - b.numero);
  const validas = ordinarias.filter((p) => p.correcta != null);
  const anuladas = ordinarias.length - validas.length;
  return [...validas, ...reservas.slice(0, anuladas)].sort((a, b) => a.numero - b.numero);
}

export interface ProblemaExamen {
  examen: string;
  mensaje: string;
}

/** Comprueba que un examen importado es coherente antes de cargarlo en la app. */
export function validarExamen(e: ExamenOficial): ProblemaExamen[] {
  const problemas: ProblemaExamen[] = [];
  const mal = (mensaje: string) => problemas.push({ examen: e.id, mensaje });
  const opciones = REGLAS[e.cuerpo].opciones;

  const total = e.preguntasOficiales;
  if (!Number.isInteger(total) || total <= 0) mal('falta el número de preguntas del examen original');
  const ordinarias = e.preguntas.filter((p) => !p.reserva);
  if (ordinarias.length !== total) {
    mal(`tiene ${ordinarias.length} preguntas ordinarias y el examen original tenía ${total}`);
  }
  for (const p of e.preguntas) {
    if (p.reserva && p.numero <= total) mal(`la pregunta de reserva ${p.numero} lleva un número de pregunta ordinaria`);
    if (!p.reserva && p.numero > total) mal(`la pregunta ${p.numero} pasa del total del examen original`);
  }
  const numeros = new Set<number>();
  for (const p of e.preguntas) {
    if (numeros.has(p.numero)) mal(`la pregunta ${p.numero} está repetida`);
    numeros.add(p.numero);
    if (!p.enunciado.trim()) mal(`la pregunta ${p.numero} no tiene enunciado`);
    if (p.opciones.length !== opciones) mal(`la pregunta ${p.numero} tiene ${p.opciones.length} opciones y deberían ser ${opciones}`);
    if (p.opciones.some((o) => !o.trim())) mal(`la pregunta ${p.numero} tiene una opción vacía`);
    if (p.correcta != null && (p.correcta < 0 || p.correcta >= p.opciones.length)) {
      mal(`la respuesta de la pregunta ${p.numero} no es válida`);
    }
  }
  const sinNumero = Array.from({ length: total > 0 ? total : 0 }, (_, i) => i + 1).filter((n) => !numeros.has(n));
  if (sinNumero.length) mal(`faltan las preguntas ${sinNumero.join(', ')}`);
  if (preguntasQuePuntuan(e).length < total && ordinarias.length === total) {
    mal('no hay suficientes preguntas de reserva para cubrir las anuladas');
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(e.fecha)) mal('la fecha no tiene formato YYYY-MM-DD');
  if (!e.fuentes.cuestionario || !e.fuentes.plantilla) mal('faltan las fuentes oficiales');
  return problemas;
}

/** Texto corto para listar el examen en la app. */
export const tituloExamen = (e: ExamenOficial) =>
  `${REGLAS[e.cuerpo].nombre} ${e.anio}${e.modelo ? ` · modelo ${e.modelo}` : ''}`;
