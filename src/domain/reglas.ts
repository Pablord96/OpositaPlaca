import type { CuerpoId } from './tipos';

/**
 * Reglas de cada convocatoria (datos de 2026).
 *
 * En producción estas reglas se leen de la tabla `convocatorias` de Supabase,
 * para poder actualizarlas con cada BOE sin publicar una versión nueva.
 * Estos valores son el respaldo local y la referencia de los tests.
 */
export interface ReglasCuerpo {
  id: CuerpoId;
  nombre: string;
  nombreCorto: string;
  escala: string;
  opciones: 3 | 4;
  /** Fracción de acierto que resta cada error. */
  penalizacion: number;
  penalizacionTexto: string;
  /** Nota máxima del test (10 en PN, 100 en GC). */
  escalaNota: number;
  notaMinima: number;
  /** Última nota de corte conocida, si se ha publicado. */
  notaCorte: number | null;
  referenciaTexto: string;
  simulacro: { preguntas: number; minutos: number; descripcion: string };
  /** Prueba psicotécnica de aptitudes. `orientativo` si la convocatoria no fija el número de preguntas. */
  psicotecnico: { preguntas: number; minutos: number; orientativo: boolean; descripcion: string };
  bloques: string[];
  /** Errores de ortografía que eliminan (solo GC). */
  ortografiaElimina: number | null;
  colores: { principal: string; principalOscuro: string; suave: string; suaveOscuro: string };
}

export const REGLAS: Record<CuerpoId, ReglasCuerpo> = {
  PN: {
    id: 'PN',
    nombre: 'Policía Nacional',
    nombreCorto: 'PN',
    escala: 'Escala Básica',
    opciones: 3,
    penalizacion: 1 / 2,
    penalizacionTexto: 'cada error resta 1/2 acierto',
    escalaNota: 10,
    notaMinima: 5,
    notaCorte: null,
    referenciaTexto: 'Sin nota de corte oficial publicada; referencia 5,00',
    simulacro: { preguntas: 100, minutos: 50, descripcion: '100 preguntas en 50 minutos' },
    psicotecnico: { preguntas: 80, minutos: 60, orientativo: true, descripcion: 'Aptitudes de inteligencia general y específica, hasta 60 minutos' },
    bloques: ['Ciencias jurídicas', 'Ciencias sociales', 'Materias técnico-científicas'],
    ortografiaElimina: null,
    colores: { principal: '#1b3f94', principalOscuro: '#7ea2f2', suave: '#e6ecfa', suaveOscuro: '#1a2440' },
  },
  GC: {
    id: 'GC',
    nombre: 'Guardia Civil',
    nombreCorto: 'GC',
    escala: 'Cabos y Guardias',
    opciones: 4,
    penalizacion: 1 / 3,
    penalizacionTexto: 'cada error resta 1/3 acierto',
    escalaNota: 100,
    notaMinima: 50,
    notaCorte: 76.46,
    referenciaTexto: 'Corte acceso libre 2026: 76,46',
    psicotecnico: { preguntas: 80, minutos: 55, orientativo: false, descripcion: '80 preguntas de aptitudes intelectuales en 55 minutos' },
    simulacro: { preguntas: 100, minutos: 140, descripcion: '100 preguntas en una sesión de 140 minutos que incluye ortografía, gramática e inglés' },
    bloques: ['Ciencias jurídicas', 'Materias socioculturales', 'Materias técnico-científicas'],
    ortografiaElimina: 6,
    colores: { principal: '#0b5d3a', principalOscuro: '#5fcf96', suave: '#e3f2ea', suaveOscuro: '#14291f' },
  },
};
