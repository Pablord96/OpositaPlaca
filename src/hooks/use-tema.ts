import { useColorScheme } from 'react-native';

import { REGLAS } from '@/domain/reglas';
import type { CuerpoId } from '@/domain/tipos';
import { useAppStore } from '@/store/app-store';

const BASE = {
  light: { fondo: '#f4f5f8', tarjeta: '#ffffff', texto: '#14161c', suave: '#5d6370', linea: '#e3e5ea', ok: '#137a3f', mal: '#b42318', okFondo: '#e3f4ea', malFondo: '#fdeceb' },
  dark: { fondo: '#0d0f13', tarjeta: '#181b21', texto: '#f2f3f5', suave: '#a3a8b3', linea: '#2a2e36', ok: '#5fcf96', mal: '#ff8a80', okFondo: '#12291d', malFondo: '#3a1614' },
} as const;

export type Tema = ReturnType<typeof crearTema>;

function crearTema(cuerpo: CuerpoId, oscuro: boolean) {
  const c = REGLAS[cuerpo].colores;
  const b = oscuro ? BASE.dark : BASE.light;
  return {
    ...b,
    oscuro,
    /** Color del cuerpo para textos y acentos. */
    acento: oscuro ? c.principalOscuro : c.principal,
    /** Color del cuerpo para cabeceras y botones con texto blanco. */
    cabecera: c.principal,
    acentoSuave: oscuro ? c.suaveOscuro : c.suave,
  };
}

/** Colores del cuerpo actual: azul para Policía Nacional y verde para Guardia Civil. */
export function useTema(cuerpo?: CuerpoId): Tema {
  const actual = useAppStore((s) => s.cuerpoActual);
  const oscuro = useColorScheme() === 'dark';
  return crearTema(cuerpo ?? actual, oscuro);
}

export const ESPACIO = { xs: 4, s: 8, m: 12, l: 16, xl: 24 } as const;
export const RADIO = { s: 10, m: 16, l: 20 } as const;
