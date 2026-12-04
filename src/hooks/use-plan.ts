import { useMemo } from 'react';

import { temasDe } from '@/data/banco';
import { hoy } from '@/domain/fechas';
import { diagnosticar, planDelDia, type ContextoPlan } from '@/domain/plan';
import type { FechaISO } from '@/domain/tipos';
import { useAppStore, useCuerpoActual } from '@/store/app-store';

/** Plan adaptativo del cuerpo actual: diagnóstico y plan de cualquier día. */
export function usePlan() {
  const { cuerpo, estado } = useCuerpoActual();
  const perfil = useAppStore((s) => s.perfil);
  const fechaHoy = hoy();
  return useMemo(() => {
    const temas = temasDe(cuerpo).map(({ id, numero, titulo, bloque }) => ({ id, numero, titulo, bloque }));
    const ctx: ContextoPlan = { cuerpo, estado, perfil, hoy: fechaHoy, temas };
    const diagnostico = diagnosticar(ctx);
    return { diagnostico, plan: (fecha: FechaISO) => planDelDia(ctx, diagnostico, fecha) };
  }, [cuerpo, estado, perfil, fechaHoy]);
}
