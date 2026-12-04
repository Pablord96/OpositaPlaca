import { barajarCon, porNovedad, type Azar } from './seleccion';
import type { FechaISO } from './tipos';

/**
 * Bancos de ortografía, gramática y psicotécnicos.
 *
 * Ortografía y gramática siguen el formato de la Guardia Civil (convocatoria
 * 2026): en ortografía, 5 frases y 1 de reserva con 4 subrayados cada una; en
 * gramática, 20 frases y 4 de reserva. Cuenta como error tanto no marcar lo
 * incorrecto como marcar lo correcto, y 6 errores o más eliminan. La app
 * compone cada ficha al azar a partir del banco.
 *
 * Los psicotécnicos son de aptitudes intelectuales, con 4 opciones y la
 * corrección [A − E/(n−1)] · 10 / P.
 */

export interface Subrayado {
  texto: string;
  falta: boolean;
  correcta?: string;
  explicacion: string;
}

export interface ItemOrtografia {
  id: string;
  frase: string;
  subrayadas: Subrayado[];
}

export interface ItemGramatica {
  id: string;
  frase: string;
  correcta: boolean;
  forma_correcta?: string;
  explicacion: string;
}

export type TipoPsico = 'verbal' | 'numerico' | 'series' | 'abstracto' | 'espacial' | 'memoria' | 'atencion';

export const TIPOS_PSICO: { id: TipoPsico; nombre: string; detalle: string }[] = [
  { id: 'verbal', nombre: 'Verbal', detalle: 'Sinónimos, antónimos, analogías y significado' },
  { id: 'numerico', nombre: 'Numérico', detalle: 'Cálculo, porcentajes y problemas' },
  { id: 'series', nombre: 'Series', detalle: 'Series de números y de letras' },
  { id: 'abstracto', nombre: 'Razonamiento abstracto', detalle: 'Series y matrices de figuras' },
  { id: 'espacial', nombre: 'Espacial', detalle: 'Giros, cubos y figuras en el espacio' },
  { id: 'memoria', nombre: 'Memoria', detalle: 'Retener datos y responder después' },
  { id: 'atencion', nombre: 'Atención', detalle: 'Comparar códigos y contar símbolos' },
];

export interface PreguntaPsico {
  id: string;
  tipo: TipoPsico;
  enunciado: string;
  opciones: string[];
  correcta: number;
  explicacion: string;
  dificultad: 1 | 2 | 3;
  tiempo_seg?: number;
  /** Figura de la pregunta, como documento SVG completo. */
  svg?: string;
  /** Figuras de las opciones, cuando las respuestas son dibujos. */
  opciones_svg?: string[];
  /** Lo que hay que memorizar antes de ver la pregunta. */
  estimulo?: { texto?: string; svg?: string; segundos: number };
}

export interface BancoOrtografia {
  id: string;
  items: ItemOrtografia[];
}
export interface BancoGramatica {
  id: string;
  items: ItemGramatica[];
}
export interface BancoPsico {
  id: string;
  preguntas: PreguntaPsico[];
}

/** Errores que eliminan en ortografía y en gramática (Guardia Civil). */
export const ERRORES_ELIMINAN = 6;

export const FICHA_ORTOGRAFIA = { ordinarias: 5, reserva: 1 } as const;
export const FICHA_GRAMATICA = { ordinarias: 20, reserva: 4 } as const;

export interface Ficha<T> {
  ordinarias: T[];
  reserva: T[];
}

/** Compone una ficha al azar, primero con lo no visto. */
export function componerFicha<T extends { id: string }>(
  items: readonly T[],
  tam: { ordinarias: number; reserva: number },
  vistas: Record<string, FechaISO>,
  azar: Azar,
): Ficha<T> {
  const orden = porNovedad(items, vistas, azar);
  const elegidos = barajarCon(orden.slice(0, tam.ordinarias + tam.reserva), azar);
  return { ordinarias: elegidos.slice(0, tam.ordinarias), reserva: elegidos.slice(tam.ordinarias) };
}

/**
 * Errores de una ficha de ortografía. `marcadas` son claves "idItem:índice"
 * de los subrayados que el opositor ha marcado como falta.
 */
export function erroresOrtografia(items: readonly ItemOrtografia[], marcadas: ReadonlySet<string>): number {
  let e = 0;
  for (const it of items) it.subrayadas.forEach((s, i) => (s.falta !== marcadas.has(`${it.id}:${i}`) ? e++ : null));
  return e;
}

/** Errores de una ficha de gramática. `marcadas` son los ids marcados como incorrectos. */
export function erroresGramatica(items: readonly ItemGramatica[], marcadas: ReadonlySet<string>): number {
  return items.filter((it) => !it.correcta !== marcadas.has(it.id)).length;
}

/** Nota de psicotécnicos sobre 10: [A − E/(n−1)] · 10 / P. */
export function notaPsico(aciertos: number, errores: number, preguntas: number, opciones = 4): number {
  if (!preguntas) return 0;
  return Math.max(0, ((aciertos - errores / (opciones - 1)) * 10) / preguntas);
}

const esLetra = (c: string | undefined) => !!c && /[0-9A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(c);

/** Posición de `texto` en `frase` como palabra completa, desde `desde`, o −1. */
export function buscarPalabra(frase: string, texto: string, desde = 0): number {
  let p = frase.indexOf(texto, desde);
  while (p >= 0) {
    if (!esLetra(frase[p - 1]) && !esLetra(frase[p + texto.length])) return p;
    p = frase.indexOf(texto, p + 1);
  }
  return -1;
}

const apariciones = (frase: string, texto: string) => {
  let n = 0;
  for (let p = buscarPalabra(frase, texto); p >= 0; p = buscarPalabra(frase, texto, p + 1)) n++;
  return n;
};

/** Trocea una frase en texto normal y subrayados, en orden de aparición. */
export function trocearFrase(item: ItemOrtografia): { texto: string; indice: number | null }[] {
  const partes: { texto: string; indice: number | null }[] = [];
  // Se ordenan por posición, por si los subrayados no vienen en el orden de la frase.
  const pos = item.subrayadas
    .map((s, i) => ({ i, p: buscarPalabra(item.frase, s.texto), l: s.texto.length }))
    .filter((x) => x.p >= 0)
    .sort((a, b) => a.p - b.p);
  let cursor = 0;
  for (const x of pos) {
    if (x.p < cursor) continue;
    if (x.p > cursor) partes.push({ texto: item.frase.slice(cursor, x.p), indice: null });
    partes.push({ texto: item.frase.slice(x.p, x.p + x.l), indice: x.i });
    cursor = x.p + x.l;
  }
  if (cursor < item.frase.length) partes.push({ texto: item.frase.slice(cursor), indice: null });
  return partes;
}

// --- Validación de los bancos importados ---

const SVG_VALIDO = (s: string) => /^\s*<svg[\s>]/.test(s) && /viewBox=/.test(s) && !/<(image|script|foreignObject)\b/i.test(s) && !/href=["']https?:/i.test(s);

export function validarOrtografia(b: BancoOrtografia): string[] {
  const e: string[] = [];
  const ids = new Set<string>();
  for (const it of b.items) {
    const d = `ortografía ${it.id}`;
    if (!/^GC-ORT-\d{4}$/.test(it.id)) e.push(`${d}: id debe ser GC-ORT-NNNN`);
    if (ids.has(it.id)) e.push(`${d}: id repetido`);
    ids.add(it.id);
    if (it.subrayadas?.length !== 4) e.push(`${d}: debe tener 4 subrayados`);
    for (const s of it.subrayadas ?? []) {
      if (apariciones(it.frase, s.texto) !== 1) e.push(`${d}: "${s.texto}" debe aparecer una sola vez en la frase`);
      if (s.falta && !s.correcta?.trim()) e.push(`${d}: falta la forma correcta de "${s.texto}"`);
      if (!s.explicacion?.trim()) e.push(`${d}: falta explicación de "${s.texto}"`);
    }
    if (trocearFrase(it).filter((p) => p.indice != null).length !== (it.subrayadas?.length ?? 0)) e.push(`${d}: hay subrayados que se solapan`);
  }
  return e;
}

export function validarGramatica(b: BancoGramatica): string[] {
  const e: string[] = [];
  const ids = new Set<string>();
  for (const it of b.items) {
    const d = `gramática ${it.id}`;
    if (!/^GC-GRA-\d{4}$/.test(it.id)) e.push(`${d}: id debe ser GC-GRA-NNNN`);
    if (ids.has(it.id)) e.push(`${d}: id repetido`);
    ids.add(it.id);
    if (!it.frase?.trim()) e.push(`${d}: falta frase`);
    if (typeof it.correcta !== 'boolean') e.push(`${d}: correcta debe ser true o false`);
    if (it.correcta === false && !it.forma_correcta?.trim()) e.push(`${d}: falta forma_correcta`);
    if (!it.explicacion?.trim()) e.push(`${d}: falta explicación`);
  }
  return e;
}

export function validarPsico(b: BancoPsico, cuerpo: 'PN' | 'GC'): string[] {
  const e: string[] = [];
  const ids = new Set<string>();
  const tipos = new Set(TIPOS_PSICO.map((t) => t.id));
  const re = new RegExp(`^${cuerpo}-PSI-\\d{4}$`);
  for (const p of b.preguntas) {
    const d = `psicotécnico ${p.id}`;
    if (!re.test(p.id)) e.push(`${d}: id debe ser ${cuerpo}-PSI-NNNN`);
    if (ids.has(p.id)) e.push(`${d}: id repetido`);
    ids.add(p.id);
    if (!tipos.has(p.tipo)) e.push(`${d}: tipo no válido`);
    if (!p.enunciado?.trim()) e.push(`${d}: falta enunciado`);
    if (p.opciones?.length !== 4 || new Set(p.opciones).size !== 4) e.push(`${d}: debe tener 4 opciones distintas`);
    if (!Number.isInteger(p.correcta) || p.correcta < 0 || p.correcta > 3) e.push(`${d}: correcta fuera de rango`);
    if (!p.explicacion?.trim()) e.push(`${d}: falta explicación`);
    if (![1, 2, 3].includes(p.dificultad)) e.push(`${d}: dificultad debe ser 1, 2 o 3`);
    if (p.svg && !SVG_VALIDO(p.svg)) e.push(`${d}: svg no válido`);
    if (p.opciones_svg && (p.opciones_svg.length !== 4 || !p.opciones_svg.every(SVG_VALIDO))) e.push(`${d}: opciones_svg debe tener 4 svg válidos`);
    if (p.estimulo && ((!p.estimulo.texto && !p.estimulo.svg) || !(p.estimulo.segundos > 0))) e.push(`${d}: estimulo necesita texto o svg y segundos`);
    if (p.estimulo?.svg && !SVG_VALIDO(p.estimulo.svg)) e.push(`${d}: svg del estímulo no válido`);
  }
  return e;
}
