import type { Pregunta, PreguntaOrtografia } from './tipos';

export type ModoTest = 'simulacro' | 'bloque' | 'aleatorio' | 'ortografia' | 'repaso';

/** Pregunta lista para mostrarse, con las opciones ya barajadas. */
export interface ItemTest {
  id: string;
  enunciado: string;
  opciones: string[];
  correcta: number;
  explicacion: string;
  bloque: number | null;
  /** Texto con el examen oficial de origen, p. ej. "2024 · pregunta 37". */
  origen: string | null;
}

export function barajar<T>(lista: readonly T[], aleatorio: () => number = Math.random): T[] {
  const a = lista.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(aleatorio() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function aItem(p: Pregunta | PreguntaOrtografia, barajarOpciones = true): ItemTest {
  const orden = barajarOpciones ? barajar(p.opciones.map((_, i) => i)) : p.opciones.map((_, i) => i);
  return {
    id: p.id,
    enunciado: p.enunciado,
    opciones: orden.map((i) => p.opciones[i]),
    correcta: orden.indexOf(p.correcta),
    explicacion: p.explicacion,
    bloque: 'bloque' in p ? p.bloque : null,
    origen: 'origen' in p && p.origen ? `${p.origen.anio} · pregunta ${p.origen.numero}` : null,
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
