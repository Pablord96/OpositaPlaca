import { preguntasRestantes, puedeHacerSimulacro, tieneCuerpo } from '@/domain/acceso';
import { hoy } from '@/domain/fechas';
import type { CuerpoId } from '@/domain/tipos';
import { useDerechos } from '@/lib/compras';
import { useAppStore } from '@/store/app-store';

/** Qué puede hacer el usuario en un cuerpo según su suscripción. */
export function useAcceso(cuerpo: CuerpoId) {
  const derechos = useDerechos();
  const uso = useAppStore((s) => s.uso[cuerpo]);
  const premium = tieneCuerpo(derechos, cuerpo);
  const fecha = hoy();
  return {
    premium,
    entrevista: derechos.has('entrevista'),
    preguntasRestantes: premium ? Infinity : preguntasRestantes(uso, fecha),
    puedeSimulacro: premium || puedeHacerSimulacro(uso, fecha),
    /** En el plan gratis se registran marcas, pero sin baremo. */
    baremoFisico: premium,
  };
}
