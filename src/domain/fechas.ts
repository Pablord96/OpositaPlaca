import type { FechaISO } from './tipos';

const pad = (n: number) => String(n).padStart(2, '0');

export const aISO = (d: Date): FechaISO =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const deISO = (s: FechaISO): Date => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const hoy = (): FechaISO => aISO(new Date());

export const sumarDias = (s: FechaISO, n: number): FechaISO => {
  const d = deISO(s);
  d.setDate(d.getDate() + n);
  return aISO(d);
};

export const diasHasta = (s: FechaISO, desde: FechaISO = hoy()): number =>
  Math.round((deISO(s).getTime() - deISO(desde).getTime()) / 86_400_000);

export const formatoFechaCorta = (s: FechaISO): string =>
  deISO(s).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });

export const formatoNumero = (x: number, decimales = 2): string =>
  x.toLocaleString('es-ES', { minimumFractionDigits: decimales, maximumFractionDigits: decimales });

export const mmss = (segundos: number): string =>
  `${Math.floor(segundos / 60)}:${pad(Math.round(segundos % 60))}`;

export const esFechaISO = (s: string): boolean =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(deISO(s).getTime());
