import { REGLAS } from './reglas';
import type { CuerpoId, FechaISO, Pregunta } from './tipos';

/**
 * Elección de preguntas para los tests del temario y los simulacros generados.
 * El azar se inyecta para que los tests sean deterministas.
 */

export type Azar = () => number;

export function barajarCon<T>(lista: readonly T[], azar: Azar): T[] {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Ordena las preguntas para no repetir pronto: primero las nunca vistas,
 * después las vistas hace más tiempo. Dentro de cada grupo, al azar.
 */
export function porNovedad<T extends { id: string }>(preguntas: readonly T[], vistas: Record<string, FechaISO>, azar: Azar): T[] {
  return barajarCon(preguntas, azar)
    .map((p, i) => ({ p, i, v: vistas[p.id] ?? '' }))
    .sort((a, b) => a.v.localeCompare(b.v) || a.i - b.i)
    .map((x) => x.p);
}

/** Las n preguntas más nuevas para el opositor, en orden aleatorio. */
export const elegir = <T extends { id: string }>(preguntas: readonly T[], n: number, vistas: Record<string, FechaISO>, azar: Azar) =>
  barajarCon(porNovedad(preguntas, vistas, azar).slice(0, n), azar);

/**
 * Reparte n entre grupos de forma lo más igual posible, sin pedir a ningún
 * grupo más de lo que tiene (resto mayor). Devuelve cuántas tomar de cada uno.
 */
export function repartir(disponibles: number[], n: number): number[] {
  const toma = disponibles.map(() => 0);
  let quedan = Math.min(n, disponibles.reduce((a, b) => a + b, 0));
  while (quedan > 0) {
    const abiertos = disponibles.map((d, i) => i).filter((i) => toma[i] < disponibles[i]);
    const cuota = Math.max(1, Math.floor(quedan / abiertos.length));
    for (const i of abiertos) {
      if (quedan === 0) break;
      const x = Math.min(cuota, disponibles[i] - toma[i], quedan);
      toma[i] += x;
      quedan -= x;
    }
  }
  return toma;
}

export interface SimulacroGenerado {
  preguntas: Pregunta[];
  /** Preguntas que tendría el examen oficial. */
  objetivo: number;
  minutos: number;
  completo: boolean;
}

/**
 * Simulacro con el formato oficial del cuerpo: mismo número de preguntas y
 * tiempo, repartidas por igual entre todos los temas y priorizando las que el
 * opositor no ha visto. Si el temario aún no llega, devuelve las que haya.
 */
export function generarSimulacro(
  cuerpo: CuerpoId,
  porTema: Pregunta[][],
  vistas: Record<string, FechaISO>,
  azar: Azar = Math.random,
): SimulacroGenerado {
  const { preguntas: objetivo, minutos } = REGLAS[cuerpo].simulacro;
  const grupos = porTema.filter((g) => g.length);
  const cuantas = repartir(
    grupos.map((g) => g.length),
    objetivo,
  );
  const elegidas = grupos.flatMap((g, i) => porNovedad(g, vistas, azar).slice(0, cuantas[i]));
  return { preguntas: barajarCon(elegidas, azar), objetivo, minutos, completo: elegidas.length >= objetivo };
}

/** Generador pseudoaleatorio con semilla (mulberry32), para tests. */
export function azarConSemilla(semilla: number): Azar {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
