import { useMemo } from 'react';

import { hoy } from '@/domain/fechas';
import { diagnosticar, planDelDia, type ContextoPlan } from '@/domain/plan';
import type { FechaISO } from '@/domain/tipos';
import { useAppStore, useCuerpoActual } from '@/store/app-store';

/** Plan adaptativo del cuerpo actual. Se recalcula cuando cambian sus datos. */
export function usePlan() {
  const { cuerpo, estado } = useCuerpoActual();
  const perfil = useAppStore((s) => s.perfil);
  const fechaHoy = hoy();
  return useMemo(() => {
    const ctx: ContextoPlan = { cuerpo, estado, perfil, hoy: fechaHoy };
    const diagnostico = diagnosticar(ctx);
    return { diagnostico, plan: (fecha: FechaISO) => planDelDia(ctx, diagnostico, fecha) };
  }, [cuerpo, estado, perfil, fechaHoy]);
}
