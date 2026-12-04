import type { PreguntaPsico } from './bancos';
import type { Pregunta } from './tipos';

export type ModoTest = 'simulacro' | 'tema' | 'dia' | 'aleatorio' | 'psico' | 'psico-simulacro' | 'repaso';

/** Pregunta lista para mostrarse, con las opciones ya barajadas. */
export interface ItemTest {
  id: string;
  enunciado: string;
  opciones: string[];
  correcta: number;
  explicacion: string;
  bloque: number | null;
  /** Tema del temario de la pregunta, o null. */
  tema: string | null;
  /** Artículo en que se basa la respuesta. */
  referencia: string | null;
  /** Tipo de psicotécnico, si lo es. */
  psico?: string;
  svg?: string;
  opcionesSvg?: string[];
  estimulo?: PreguntaPsico['estimulo'];
}

export function barajar<T>(lista: readonly T[], aleatorio: () => number = Math.random): T[] {
  const a = lista.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(aleatorio() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function aItem(p: Pregunta | PreguntaPsico, barajarOpciones = true): ItemTest {
  const orden = barajarOpciones ? barajar(p.opciones.map((_, i) => i)) : p.opciones.map((_, i) => i);
  return {
    id: p.id,
    enunciado: p.enunciado,
    opciones: orden.map((i) => p.opciones[i]),
    correcta: orden.indexOf(p.correcta),
    explicacion: p.explicacion,
    bloque: 'bloque' in p ? p.bloque : null,
    tema: 'tema' in p ? p.tema : null,
    referencia: 'referencia' in p && p.referencia ? p.referencia : null,
    ...('tipo' in p
      ? { psico: p.tipo, svg: p.svg, opcionesSvg: p.opciones_svg ? orden.map((i) => p.opciones_svg![i]) : undefined, estimulo: p.estimulo }
      : {}),
  };
}

export interface Recuento {
  aciertos: number;
  errores: number;
  blancos: number;
  dudosasBien: number;
  dudosasMal: number;
}

export function recontar(items: ItemTest[], respuestas: Record<string, number>, dudosas: Record<string, boolean> = {}): Recuento {
  const r: Recuento = { aciertos: 0, errores: 0, blancos: 0, dudosasBien: 0, dudosasMal: 0 };
  for (const it of items) {
    const a = respuestas[it.id];
    if (a === undefined) r.blancos++;
    else if (a === it.correcta) {
      r.aciertos++;
      if (dudosas[it.id]) r.dudosasBien++;
    } else {
      r.errores++;
      if (dudosas[it.id]) r.dudosasMal++;
    }
  }
  return r;
}
