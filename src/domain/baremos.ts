import type { CuerpoId, Marca, PerfilFisico, Sexo } from './tipos';

/** s = segundos con decimales, t = tiempo mm:ss guardado en segundos, rep = repeticiones. */
export type Unidad = 's' | 't' | 'rep';

export interface PruebaPN {
  id: string;
  nombre: string;
  unidad: Unidad;
  /** true si menos es mejor (tiempos). */
  menosEsMejor: boolean;
  cinco: number;
  diez: number;
  cero: number;
  elimina?: number;
}

export interface PruebaGC {
  id: string;
  nombre: string;
  unidad: Unidad;
  menosEsMejor: boolean;
  /** Mínimos por tramo de edad: menos de 35, 35 a 39, 40 o más. */
  minimos: [number, number, number];
}

/**
 * Policía Nacional: puntos de 0 a 10 por sexo (Anexo II, BOE-A-2026-15055).
 * Entre la marca de 5 y la de 10 se interpola. Por debajo de 5 se interpola hasta `cero`,
 * que es una estimación nuestra; hay que sustituirla por la tabla completa del anexo.
 */
export const BAREMO_PN: Record<Sexo, PruebaPN[]> = {
  H: [
    { id: 'circuito', nombre: 'Circuito de agilidad', unidad: 's', menosEsMejor: true, cinco: 10.5, diez: 8.2, cero: 11.7, elimina: 11.7 },
    { id: 'dominadas', nombre: 'Dominadas', unidad: 'rep', menosEsMejor: false, cinco: 10, diez: 17, cero: 3 },
    { id: 'm1000', nombre: '1.000 m', unidad: 't', menosEsMejor: true, cinco: 204, diez: 174, cero: 260 },
  ],
  M: [
    { id: 'circuito', nombre: 'Circuito de agilidad', unidad: 's', menosEsMejor: true, cinco: 11.6, diez: 9.3, cero: 12.8, elimina: 12.8 },
    { id: 'suspension', nombre: 'Suspensión en barra', unidad: 's', menosEsMejor: false, cinco: 57, diez: 95, cero: 20 },
    { id: 'm1000', nombre: '1.000 m', unidad: 't', menosEsMejor: true, cinco: 249, diez: 204, cero: 310 },
  ],
};

/** Guardia Civil: apto o no apto por sexo y edad (Orden PCM/286/2023). */
export const BAREMO_GC: Record<Sexo, PruebaGC[]> = {
  H: [
    { id: 'coordinacion', nombre: 'Circuito de coordinación', unidad: 's', menosEsMejor: true, minimos: [14.0, 14.4, 15.1] },
    { id: 'm2000', nombre: '2.000 m', unidad: 't', menosEsMejor: true, minimos: [565, 588, 633] },
    { id: 'flexiones', nombre: 'Flexiones', unidad: 'rep', menosEsMejor: false, minimos: [16, 16, 14] },
    { id: 'nado', nombre: '50 m nado libre', unidad: 's', menosEsMejor: true, minimos: [70, 71, 73] },
  ],
  M: [
    { id: 'coordinacion', nombre: 'Circuito de coordinación', unidad: 's', menosEsMejor: true, minimos: [16.0, 16.4, 17.9] },
    { id: 'm2000', nombre: '2.000 m', unidad: 't', menosEsMejor: true, minimos: [674, 695, 769] },
    { id: 'flexiones', nombre: 'Flexiones', unidad: 'rep', menosEsMejor: false, minimos: [11, 11, 9] },
    { id: 'nado', nombre: '50 m nado libre', unidad: 's', menosEsMejor: true, minimos: [81, 83, 88] },
  ],
};

export function puntosPN(p: PruebaPN, valor: number): { puntos: number; eliminado: boolean } {
  if (p.elimina != null && valor > p.elimina) return { puntos: 0, eliminado: true };
  let pts: number;
  if (p.menosEsMejor) {
    if (valor <= p.diez) pts = 10;
    else if (valor <= p.cinco) pts = 5 + (5 * (p.cinco - valor)) / (p.cinco - p.diez);
    else pts = (5 * (p.cero - valor)) / (p.cero - p.cinco);
  } else {
    if (valor >= p.diez) pts = 10;
    else if (valor >= p.cinco) pts = 5 + (5 * (valor - p.cinco)) / (p.diez - p.cinco);
    else pts = (5 * (valor - p.cero)) / (p.cinco - p.cero);
  }
  return { puntos: Math.max(0, Math.min(10, Math.round(pts * 10) / 10)), eliminado: false };
}

export const tramoEdad = (edad: number): 0 | 1 | 2 => (edad < 35 ? 0 : edad < 40 ? 1 : 2);

export const minimoGC = (p: PruebaGC, edad: number) => p.minimos[tramoEdad(edad)];

export function aptoGC(p: PruebaGC, valor: number, edad: number): boolean {
  const min = minimoGC(p, edad);
  return p.menosEsMejor ? valor <= min : valor >= min;
}

export const pruebasDe = (cuerpo: CuerpoId, sexo: Sexo): (PruebaPN | PruebaGC)[] =>
  cuerpo === 'PN' ? BAREMO_PN[sexo] : BAREMO_GC[sexo];

export const ultimaMarca = (marcas: Marca[], prueba: string): Marca | undefined =>
  marcas.filter((m) => m.prueba === prueba).sort((a, b) => (a.fecha < b.fecha ? -1 : 1)).at(-1);

export type EstadoFisico = 'sin-datos' | 'supera' | 'por-debajo' | 'eliminado' | 'apto' | 'no-apto';

export interface ResumenFisico {
  estado: EstadoFisico;
  texto: string;
  ok: boolean;
}

/** Resumen de las físicas de un cuerpo, a partir solo de las marcas de ese cuerpo. */
export function resumenFisico(cuerpo: CuerpoId, perfil: PerfilFisico, marcas: Marca[]): ResumenFisico {
  if (cuerpo === 'PN') {
    const res = BAREMO_PN[perfil.sexo].map((p) => {
      const m = ultimaMarca(marcas, p.id);
      return m ? puntosPN(p, m.valor) : null;
    });
    if (res.some((r) => r == null)) {
      return { estado: 'sin-datos', texto: 'Registra las tres pruebas para calcular tu media.', ok: false };
    }
    const lista = res as { puntos: number; eliminado: boolean }[];
    const media = lista.reduce((a, r) => a + r.puntos, 0) / lista.length;
    const eliminado = lista.some((r) => r.eliminado);
    const texto = `Media de ${media.toLocaleString('es-ES', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} sobre 10 (mínimo 5)`;
    if (eliminado) return { estado: 'eliminado', texto, ok: false };
    return media >= 5 ? { estado: 'supera', texto, ok: true } : { estado: 'por-debajo', texto, ok: false };
  }
  const res = BAREMO_GC[perfil.sexo].map((p) => {
    const m = ultimaMarca(marcas, p.id);
    return m ? aptoGC(p, m.valor, perfil.edad) : null;
  });
  if (res.some((r) => r == null)) {
    return { estado: 'sin-datos', texto: 'Registra las cuatro pruebas para ver si eres apto.', ok: false };
  }
  const n = res.filter(Boolean).length;
  const texto = `${n} de 4 pruebas superan tu mínimo`;
  return n === 4 ? { estado: 'apto', texto, ok: true } : { estado: 'no-apto', texto, ok: false };
}

export function formatoMarca(unidad: Unidad, valor: number): string {
  if (unidad === 't') {
    const m = Math.floor(valor / 60);
    const s = Math.round(valor % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }
  if (unidad === 'rep') return `${valor} rep`;
  return `${valor.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s`;
}

/** Acepta "3:12", "192", "9,8" o "9.8". Devuelve NaN si no es válido. */
export function leerMarca(unidad: Unidad, texto: string): number {
  const s = texto.trim().replace(',', '.');
  if (!s) return NaN;
  if (unidad === 't' && s.includes(':')) {
    const [m, seg] = s.split(':');
    if (!/^\d+$/.test(m) || !/^\d+(\.\d+)?$/.test(seg) || Number(seg) >= 60) return NaN;
    return Number(m) * 60 + Number(seg);
  }
  const n = Number(s);
  if (!Number.isFinite(n) || n <= 0) return NaN;
  if (unidad === 'rep' && !Number.isInteger(n)) return NaN;
  return n;
}
