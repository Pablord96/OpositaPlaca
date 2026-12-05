import { Platform } from 'react-native';
import Purchases, { type PurchasesPackage } from 'react-native-purchases';
import { create } from 'zustand';

import type { Derecho } from '@/domain/acceso';
import type { CuerpoId } from '@/domain/tipos';

import { derechosPrueba, PLAN_PRUEBA } from './plan-prueba';

/**
 * Suscripciones con RevenueCat.
 *
 * Configuración en el panel de RevenueCat:
 * - Derechos: `pn`, `gc`, `entrevista`.
 * - Ofertas: `pn`, `gc` y `dos`, cada una con los paquetes $rc_monthly y $rc_annual.
 *   Los productos anuales dan además el derecho `entrevista`.
 */
const claves = {
  ios: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY,
  android: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY,
};

const DERECHOS_VALIDOS: Derecho[] = ['pn', 'gc', 'entrevista'];

interface EstadoCompras {
  configurado: boolean;
  derechos: ReadonlySet<Derecho>;
  /** Solo en desarrollo: simula una suscripción sin pasar por la tienda. */
  simulado: ReadonlySet<Derecho> | null;
  fijarDerechos: (d: ReadonlySet<Derecho>) => void;
  simular: (d: ReadonlySet<Derecho> | null) => void;
}

export const useCompras = create<EstadoCompras>()((set) => ({
  configurado: false,
  derechos: new Set(),
  // En las ramas de prueba la app arranca ya con el plan de la rama.
  simulado: derechosPrueba(PLAN_PRUEBA),
  fijarDerechos: (derechos) => set({ derechos }),
  simular: (simulado) => set({ simulado }),
}));

/** Derechos efectivos (los simulados mandan en desarrollo). */
export const useDerechos = () => useCompras((s) => s.simulado ?? s.derechos);

const aDerechos = (activos: Record<string, unknown>): Set<Derecho> =>
  new Set(Object.keys(activos).filter((k): k is Derecho => DERECHOS_VALIDOS.includes(k as Derecho)));

export async function iniciarCompras(usuarioId?: string) {
  const apiKey = Platform.OS === 'ios' ? claves.ios : claves.android;
  if (!apiKey) return;
  Purchases.configure({ apiKey, appUserID: usuarioId });
  useCompras.setState({ configurado: true });
  Purchases.addCustomerInfoUpdateListener((info) => {
    useCompras.getState().fijarDerechos(aDerechos(info.entitlements.active));
  });
  const info = await Purchases.getCustomerInfo();
  useCompras.getState().fijarDerechos(aDerechos(info.entitlements.active));
}

/** Vincula las compras con el usuario de Supabase al iniciar sesión. */
export async function identificarUsuario(usuarioId: string) {
  if (!useCompras.getState().configurado) return;
  const { customerInfo } = await Purchases.logIn(usuarioId);
  useCompras.getState().fijarDerechos(aDerechos(customerInfo.entitlements.active));
}

export type OfertaId = 'pn' | 'gc' | 'dos';

export const ofertaPara = (cuerpos: CuerpoId[]): OfertaId =>
  cuerpos.length === 2 ? 'dos' : cuerpos[0] === 'PN' ? 'pn' : 'gc';

export async function paquetesDe(oferta: OfertaId): Promise<PurchasesPackage[]> {
  if (!useCompras.getState().configurado) return [];
  const ofertas = await Purchases.getOfferings();
  return ofertas.all[oferta]?.availablePackages ?? [];
}

export type ResultadoCompra = 'ok' | 'cancelada' | 'error';

export async function comprar(paquete: PurchasesPackage): Promise<ResultadoCompra> {
  try {
    const { customerInfo } = await Purchases.purchasePackage(paquete);
    useCompras.getState().fijarDerechos(aDerechos(customerInfo.entitlements.active));
    return 'ok';
  } catch (e) {
    return (e as { userCancelled?: boolean }).userCancelled ? 'cancelada' : 'error';
  }
}

export async function restaurarCompras(): Promise<boolean> {
  if (!useCompras.getState().configurado) return false;
  const info = await Purchases.restorePurchases();
  const derechos = aDerechos(info.entitlements.active);
  useCompras.getState().fijarDerechos(derechos);
  return derechos.size > 0;
}
