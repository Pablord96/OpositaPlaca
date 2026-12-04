import type { CategoriaPlan } from '@/domain/calendario';
import { useTema } from '@/hooks/use-tema';

/** Convierte #rrggbb en rgba con la opacidad indicada. */
export function conOpacidad(hex: string, alfa: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alfa})`;
}

const OPACIDADES = [0, 0.16, 0.34, 0.58, 0.9] as const;

/** Colores del calendario: mapa de calor en el color del cuerpo y un color por tipo de tarea. */
export function useColoresCalendario() {
  const t = useTema();
  const categoria: Record<CategoriaPlan, string> = {
    estudio: t.acento,
    simulacro: t.oscuro ? '#f5b84d' : '#c27803',
    fisico: t.ok,
    repaso: t.oscuro ? '#b49cff' : '#6d4bd8',
    descanso: t.oscuro ? '#5b616d' : '#c3c7cf',
    examen: t.mal,
  };
  return {
    calor: (nivel: number) => (nivel <= 0 ? 'transparent' : conOpacidad(t.acento, OPACIDADES[Math.min(4, nivel)])),
    textoSobreCalor: (nivel: number) => (nivel >= 3 ? '#fff' : t.texto),
    categoria,
    nombreCategoria: {
      estudio: 'Estudio',
      simulacro: 'Simulacro',
      fisico: 'Físico',
      repaso: 'Repaso',
      descanso: 'Descanso',
      examen: 'Examen',
    } satisfies Record<CategoriaPlan, string>,
  };
}
