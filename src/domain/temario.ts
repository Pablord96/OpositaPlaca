import { REGLAS } from './reglas';
import type { CuerpoId, Pregunta } from './tipos';

/**
 * Temario propio de cada cuerpo.
 *
 * Cada tema trae su resumen, sus fuentes oficiales y sus preguntas, escritas
 * a partir de la legislación y el temario publicados. El formato de
 * importación está en /mnt/project-files/temario/FORMATO.md y se comprueba con
 * validarTema en npm test.
 */

export interface SeccionResumen {
  titulo: string;
  texto?: string;
  puntos?: string[];
}

export interface FuenteTema {
  titulo: string;
  url: string;
}

export interface PreguntaTema {
  id: string;
  enunciado: string;
  opciones: string[];
  correcta: number;
  explicacion: string;
  referencia: string;
  dificultad: 1 | 2 | 3;
}

export interface Tema {
  id: string;
  cuerpo: CuerpoId;
  numero: number;
  bloque: number;
  titulo: string;
  convocatoria?: string;
  actualizado?: string;
  fuentes: FuenteTema[];
  resumen: SeccionResumen[];
  preguntas: PreguntaTema[];
  /** Solo en los temas de ejemplo que se muestran mientras no hay temario cargado. */
  ejemplo?: boolean;
}

const dos = (n: number) => String(n).padStart(2, '0');

export const idTema = (cuerpo: CuerpoId, numero: number) => `${cuerpo}-T${dos(numero)}`;

export const nombreTema = (t: Pick<Tema, 'numero' | 'ejemplo'>) => (t.ejemplo ? 'Ejemplo' : `Tema ${t.numero}`);

/** Convierte las preguntas de un tema al tipo común que usan los tests. */
export function preguntasDeTema(tema: Tema): Pregunta[] {
  return tema.preguntas.map((p) => ({
    id: p.id,
    cuerpo: tema.cuerpo,
    bloque: tema.bloque,
    comun: false,
    enunciado: p.enunciado,
    opciones: p.opciones,
    correcta: p.correcta,
    explicacion: p.explicacion,
    referencia: p.referencia,
    tema: tema.id,
  }));
}

const RE_ID_PREGUNTA = /^(PN|GC)-T\d{2}-\d{3}$/;
const RESPUESTAS_PROHIBIDAS = /^(todas|ninguna) (las anteriores |de las anteriores )?(son|es) (correctas?|falsas?|incorrectas?)\.?$/i;

/** Devuelve la lista de problemas de un tema. Vacía si es válido. */
export function validarTema(t: Tema, nombreArchivo?: string): string[] {
  const e: string[] = [];
  const reglas = REGLAS[t.cuerpo];
  if (!reglas) return [`cuerpo no válido: ${String(t.cuerpo)}`];
  if (!Number.isInteger(t.numero) || t.numero < 1) e.push('numero debe ser un entero desde 1');
  if (t.id !== idTema(t.cuerpo, t.numero)) e.push(`id debe ser ${idTema(t.cuerpo, t.numero)}`);
  if (nombreArchivo && nombreArchivo !== `${t.id}.json`) e.push(`el archivo debe llamarse ${t.id}.json`);
  if (!Number.isInteger(t.bloque) || !reglas.bloques[t.bloque]) e.push(`bloque debe estar entre 0 y ${reglas.bloques.length - 1}`);
  if (!t.titulo?.trim()) e.push('falta titulo');
  if (!t.fuentes?.length) e.push('falta al menos una fuente');
  for (const f of t.fuentes ?? []) if (!f.titulo?.trim() || !/^https:\/\//.test(f.url ?? '')) e.push(`fuente no válida: ${f.titulo ?? f.url}`);
  if (!t.resumen?.length) e.push('falta el resumen');
  for (const s of t.resumen ?? []) {
    if (!s.titulo?.trim()) e.push('sección de resumen sin titulo');
    if (!s.texto?.trim() && !s.puntos?.length) e.push(`sección "${s.titulo}" sin texto ni puntos`);
  }
  const ids = new Set<string>();
  for (const p of t.preguntas ?? []) {
    const donde = `pregunta ${p.id}`;
    if (!RE_ID_PREGUNTA.test(p.id) || !p.id.startsWith(`${t.id}-`)) e.push(`${donde}: id debe ser ${t.id}-NNN`);
    if (ids.has(p.id)) e.push(`${donde}: id repetido`);
    ids.add(p.id);
    if (!p.enunciado?.trim()) e.push(`${donde}: falta enunciado`);
    if (p.opciones?.length !== reglas.opciones) e.push(`${donde}: debe tener ${reglas.opciones} opciones`);
    else {
      if (new Set(p.opciones.map((o) => o.trim().toLowerCase())).size !== p.opciones.length) e.push(`${donde}: opciones repetidas`);
      if (p.opciones.some((o) => !o.trim() || RESPUESTAS_PROHIBIDAS.test(o.trim()))) e.push(`${donde}: opción vacía o de tipo "todas/ninguna"`);
    }
    if (!Number.isInteger(p.correcta) || p.correcta < 0 || p.correcta >= reglas.opciones) e.push(`${donde}: correcta fuera de rango`);
    if (!p.explicacion?.trim()) e.push(`${donde}: falta explicacion`);
    if (!p.referencia?.trim()) e.push(`${donde}: falta referencia`);
    if (![1, 2, 3].includes(p.dificultad)) e.push(`${donde}: dificultad debe ser 1, 2 o 3`);
  }
  return e;
}
