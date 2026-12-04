/**
 * Bancos importados. Archivo generado por scripts/cargar-bancos.mjs:
 * no lo edites a mano. Un banco sin archivo vale null y la app usa el de ejemplo.
 */
import type { BancoGramatica, BancoOrtografia, BancoPsico } from '@/domain/bancos';
import ortografia_gc from './GC-ortografia.json';
import gramatica_gc from './GC-gramatica.json';
import psico_pn from './PN-psicotecnicos.json';
import psico_gc from './GC-psicotecnicos.json';

export const ORTOGRAFIA_GC: BancoOrtografia | null = ortografia_gc as BancoOrtografia;
export const GRAMATICA_GC: BancoGramatica | null = gramatica_gc as BancoGramatica;
export const PSICO_PN: BancoPsico | null = psico_pn as BancoPsico;
export const PSICO_GC: BancoPsico | null = psico_gc as BancoPsico;
