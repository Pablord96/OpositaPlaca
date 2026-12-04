/**
 * Tipos del dominio.
 *
 * Regla clave: Policía Nacional y Guardia Civil son totalmente independientes.
 * Todo lo que cuelga de un cuerpo (progreso, repaso, estadísticas, marcas y
 * fecha de examen) se guarda por cuerpo. Lo único compartido es el perfil
 * físico (sexo y edad), que se usa para el baremo.
 */

export type CuerpoId = 'PN' | 'GC';
export const CUERPOS: readonly CuerpoId[] = ['PN', 'GC'] as const;

export type Sexo = 'H' | 'M';

/** Datos compartidos entre cuerpos. Solo se usan para el baremo físico. */
export interface PerfilFisico {
  sexo: Sexo;
  edad: number;
}

/** Fecha en formato YYYY-MM-DD, en hora local. */
export type FechaISO = string;

export interface Pregunta {
  id: string;
  cuerpo: CuerpoId;
  /** Índice del bloque dentro de las reglas del cuerpo, o null si aún no se ha clasificado. */
  bloque: number | null;
  /** Tema del temario común a los dos cuerpos (se marca, pero el progreso no se comparte). */
  comun: boolean;
  enunciado: string;
  opciones: string[];
  correcta: number;
  explicacion: string;
  /** Examen oficial del que sale la pregunta, o null si es de ejemplo. */
  origen: { examen: string; anio: number; numero: number } | null;
}

export interface PreguntaOrtografia {
  id: string;
  enunciado: string;
  opciones: string[];
  correcta: number;
  explicacion: string;
}

export interface ResultadoSimulacro {
  fecha: FechaISO;
  /** Examen oficial que se hizo como simulacro. */
  examen?: string;
  nota: number;
  aciertos: number;
  errores: number;
  blancos: number;
}

export interface EntradaRepaso {
  /** Aciertos seguidos (0 a 2). Con 3 sale del repaso. */
  racha: number;
  vence: FechaISO;
}

export interface Marca {
  id: string;
  fecha: FechaISO;
  prueba: string;
  valor: number;
}

/** Actividad de un día, para el calendario. */
export interface ActividadDia {
  preguntas: number;
  aciertos: number;
}

export interface AciertosBloque {
  aciertos: number;
  total: number;
}

/** Todo el estado de un cuerpo. Nunca se mezcla con el del otro. */
export interface EstadoCuerpo {
  activo: boolean;
  fechaExamen: FechaISO | null;
  simulacros: ResultadoSimulacro[];
  bloques: AciertosBloque[];
  repaso: Record<string, EntradaRepaso>;
  marcas: Marca[];
  ortografia: { fecha: FechaISO; errores: number }[];
  /** Preguntas respondidas por día en este cuerpo. */
  actividad: Record<FechaISO, ActividadDia>;
  /** Pruebas de este cuerpo que el opositor ya ha superado en la convocatoria actual. */
  superadas: PruebasSuperadas;
}

export interface PruebasSuperadas {
  /** Test de conocimientos (y ortografía, gramática e idioma en GC). */
  teorica: boolean;
  /** Pruebas físicas. */
  fisicas: boolean;
}
