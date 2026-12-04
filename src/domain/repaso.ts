import { sumarDias } from './fechas';
import type { EntradaRepaso, FechaISO } from './tipos';

/** Días hasta el siguiente repaso según la racha de aciertos. */
export const INTERVALOS = [1, 3, 7] as const;
export const ACIERTOS_PARA_SALIR = 3;

/**
 * Aplica una respuesta al repaso espaciado.
 * Fallo: entra o vuelve a empezar (racha 0, mañana).
 * Acierto: sube la racha; con tres aciertos seguidos sale del repaso.
 * Un acierto en una pregunta que no estaba en repaso no la añade.
 */
export function aplicarRespuesta(
  repaso: Record<string, EntradaRepaso>,
  preguntaId: string,
  acierto: boolean,
  fecha: FechaISO,
): Record<string, EntradaRepaso> {
  const actual = repaso[preguntaId];
  const siguiente = { ...repaso };
  if (!acierto) {
    siguiente[preguntaId] = { racha: 0, vence: sumarDias(fecha, INTERVALOS[0]) };
    return siguiente;
  }
  if (!actual) return repaso;
  const racha = actual.racha + 1;
  if (racha >= ACIERTOS_PARA_SALIR) {
    delete siguiente[preguntaId];
  } else {
    siguiente[preguntaId] = { racha, vence: sumarDias(fecha, INTERVALOS[racha]) };
  }
  return siguiente;
}

export function pendientes(repaso: Record<string, EntradaRepaso>, fecha: FechaISO) {
  const lista = Object.entries(repaso).sort(([, a], [, b]) => (a.vence < b.vence ? -1 : 1));
  return {
    hoy: lista.filter(([, e]) => e.vence <= fecha),
    proximos: lista.filter(([, e]) => e.vence > fecha),
  };
}
