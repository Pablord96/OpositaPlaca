import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { registrarUso, usoVacio, type UsoGratis } from '@/domain/acceso';
import { hoy } from '@/domain/fechas';
import { aplicarRespuesta } from '@/domain/repaso';
import { REGLAS } from '@/domain/reglas';
import {
  CUERPOS,
  type CuerpoId,
  type EstadoCuerpo,
  type Marca,
  type PerfilFisico,
  type PruebasSuperadas,
  type ResultadoSimulacro,
} from '@/domain/tipos';

const estadoCuerpoVacio = (cuerpo: CuerpoId): EstadoCuerpo => ({
  activo: false,
  fechaExamen: null,
  simulacros: [],
  bloques: REGLAS[cuerpo].bloques.map(() => ({ aciertos: 0, total: 0 })),
  repaso: {},
  marcas: [],
  ortografia: [],
  actividad: {},
  superadas: { teorica: false, fisicas: false },
  temas: {},
  vistas: {},
  psicotecnicos: {},
  simulacrosPsico: [],
});

export interface RespuestaTest {
  preguntaId: string;
  /** Bloque de la pregunta, o null si no cuenta para el rendimiento por bloque (ortografía). */
  bloque: number | null;
  /** Tema del temario, si la pregunta es de uno. */
  tema?: string | null;
  /** Tipo de psicotécnico, si la pregunta es de uno. */
  psico?: string | null;
  acierto: boolean;
}

interface Estado {
  altaCompletada: boolean;
  /** Compartido entre cuerpos: solo para el baremo físico. */
  perfil: PerfilFisico;
  cuerpoActual: CuerpoId;
  /** Cada cuerpo con su propio estado. Nada de aquí se comparte entre cuerpos. */
  cuerpos: Record<CuerpoId, EstadoCuerpo>;
  /** Uso del plan gratis, también por cuerpo. */
  uso: Record<CuerpoId, UsoGratis>;

  completarAlta: (datos: { cuerpos: CuerpoId[]; perfil: PerfilFisico; fechas: Partial<Record<CuerpoId, string>> }) => void;
  cambiarCuerpo: (cuerpo: CuerpoId) => void;
  actualizarPerfil: (perfil: PerfilFisico) => void;
  activarCuerpo: (cuerpo: CuerpoId, activo: boolean) => void;
  fijarFechaExamen: (cuerpo: CuerpoId, fecha: string | null) => void;
  marcarSuperada: (cuerpo: CuerpoId, prueba: keyof PruebasSuperadas, superada: boolean) => void;
  registrarRespuestas: (cuerpo: CuerpoId, respuestas: RespuestaTest[], opciones?: { simulacro?: boolean }) => void;
  guardarSimulacro: (cuerpo: CuerpoId, resultado: ResultadoSimulacro) => void;
  guardarOrtografia: (cuerpo: CuerpoId, errores: number, tipo?: 'ortografia' | 'gramatica', vistos?: string[]) => void;
  guardarSimulacroPsico: (cuerpo: CuerpoId, resultado: ResultadoSimulacro) => void;
  guardarMarca: (cuerpo: CuerpoId, marca: Omit<Marca, 'id'>) => void;
  borrarMarca: (cuerpo: CuerpoId, id: string) => void;
  reiniciar: () => void;
}

const estadoInicial = () => ({
  altaCompletada: false,
  perfil: { sexo: 'H' as const, edad: 25 },
  cuerpoActual: 'PN' as CuerpoId,
  cuerpos: { PN: estadoCuerpoVacio('PN'), GC: estadoCuerpoVacio('GC') },
  uso: { PN: usoVacio(), GC: usoVacio() },
});

/** Actualiza solo el estado de un cuerpo, sin tocar el otro. */
const conCuerpo = (s: Estado, cuerpo: CuerpoId, cambio: (c: EstadoCuerpo) => EstadoCuerpo) => ({
  cuerpos: { ...s.cuerpos, [cuerpo]: cambio(s.cuerpos[cuerpo]) },
});

const nuevoId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

export const useAppStore = create<Estado>()(
  persist(
    (set) => ({
      ...estadoInicial(),

      completarAlta: ({ cuerpos, perfil, fechas }) =>
        set((s) => {
          const nuevos = { ...s.cuerpos };
          for (const c of CUERPOS) {
            nuevos[c] = { ...nuevos[c], activo: cuerpos.includes(c), fechaExamen: fechas[c] ?? nuevos[c].fechaExamen };
          }
          return { altaCompletada: true, perfil, cuerpos: nuevos, cuerpoActual: cuerpos[0] };
        }),

      cambiarCuerpo: (cuerpo) => set((s) => (s.cuerpos[cuerpo].activo ? { cuerpoActual: cuerpo } : {})),

      actualizarPerfil: (perfil) => set({ perfil }),

      activarCuerpo: (cuerpo, activo) =>
        set((s) => {
          const otro: CuerpoId = cuerpo === 'PN' ? 'GC' : 'PN';
          // Siempre tiene que quedar al menos un cuerpo activo.
          if (!activo && !s.cuerpos[otro].activo) return {};
          return {
            ...conCuerpo(s, cuerpo, (c) => ({ ...c, activo })),
            cuerpoActual: activo ? s.cuerpoActual : otro,
          };
        }),

      fijarFechaExamen: (cuerpo, fecha) => set((s) => conCuerpo(s, cuerpo, (c) => ({ ...c, fechaExamen: fecha }))),

      marcarSuperada: (cuerpo, prueba, superada) =>
        set((s) => conCuerpo(s, cuerpo, (c) => ({ ...c, superadas: { ...c.superadas, [prueba]: superada } }))),

      registrarRespuestas: (cuerpo, respuestas, opciones) =>
        set((s) => {
          const fecha = hoy();
          const cambios = conCuerpo(s, cuerpo, (c) => {
            let repaso = c.repaso;
            const bloques = c.bloques.map((b) => ({ ...b }));
            const temas = { ...c.temas };
            const vistas = { ...c.vistas };
            const psicotecnicos = { ...c.psicotecnicos };
            const dia = c.actividad[fecha] ?? { preguntas: 0, aciertos: 0 };
            const actividad = {
              ...c.actividad,
              [fecha]: {
                preguntas: dia.preguntas + respuestas.length,
                aciertos: dia.aciertos + respuestas.filter((r) => r.acierto).length,
              },
            };
            for (const r of respuestas) {
              repaso = aplicarRespuesta(repaso, r.preguntaId, r.acierto, fecha);
              if (r.bloque != null && bloques[r.bloque]) {
                bloques[r.bloque].total += 1;
                if (r.acierto) bloques[r.bloque].aciertos += 1;
              }
              if (r.tema) {
                const t = temas[r.tema] ?? { aciertos: 0, total: 0 };
                temas[r.tema] = { aciertos: t.aciertos + (r.acierto ? 1 : 0), total: t.total + 1 };
              }
              if (r.psico) {
                const t = psicotecnicos[r.psico] ?? { aciertos: 0, total: 0 };
                psicotecnicos[r.psico] = { aciertos: t.aciertos + (r.acierto ? 1 : 0), total: t.total + 1 };
              }
              if (r.bloque != null || r.psico) vistas[r.preguntaId] = fecha;
            }
            return { ...c, repaso, bloques, actividad, temas, vistas, psicotecnicos };
          });
          return {
            ...cambios,
            uso: { ...s.uso, [cuerpo]: registrarUso(s.uso[cuerpo], fecha, respuestas.length, !!opciones?.simulacro) },
          };
        }),

      guardarSimulacro: (cuerpo, resultado) =>
        set((s) => conCuerpo(s, cuerpo, (c) => ({ ...c, simulacros: [...c.simulacros, resultado] }))),

      guardarOrtografia: (cuerpo, errores, tipo = 'ortografia', vistos = []) =>
        set((s) =>
          conCuerpo(s, cuerpo, (c) => {
            const fecha = hoy();
            const vistas = { ...c.vistas };
            for (const id of vistos) vistas[id] = fecha;
            return { ...c, vistas, ortografia: [...c.ortografia, { fecha, errores, tipo }] };
          }),
        ),

      guardarSimulacroPsico: (cuerpo, resultado) =>
        set((s) => conCuerpo(s, cuerpo, (c) => ({ ...c, simulacrosPsico: [...c.simulacrosPsico, resultado] }))),

      guardarMarca: (cuerpo, marca) =>
        set((s) => conCuerpo(s, cuerpo, (c) => ({ ...c, marcas: [...c.marcas, { ...marca, id: nuevoId() }] }))),

      borrarMarca: (cuerpo, id) =>
        set((s) => conCuerpo(s, cuerpo, (c) => ({ ...c, marcas: c.marcas.filter((m) => m.id !== id) }))),

      reiniciar: () => set(estadoInicial()),
    }),
    {
      name: 'oposita-placa',
      version: 5,
      migrate: (guardado, version) => {
        const s = guardado as { cuerpos?: Record<CuerpoId, EstadoCuerpo> };
        // v2: actividad diaria por cuerpo para el calendario.
        if (version < 2 && s.cuerpos) {
          for (const c of CUERPOS) s.cuerpos[c] = { ...s.cuerpos[c], actividad: s.cuerpos[c].actividad ?? {} };
        }
        // v3: pruebas superadas por cuerpo para el plan adaptativo.
        if (version < 3 && s.cuerpos) {
          for (const c of CUERPOS) {
            s.cuerpos[c] = { ...s.cuerpos[c], superadas: s.cuerpos[c].superadas ?? { teorica: false, fisicas: false } };
          }
        }
        // v4: progreso por tema del temario y preguntas vistas.
        if (version < 4 && s.cuerpos) {
          for (const c of CUERPOS) s.cuerpos[c] = { ...s.cuerpos[c], temas: s.cuerpos[c].temas ?? {}, vistas: s.cuerpos[c].vistas ?? {} };
        }
        // v5: psicotécnicos por cuerpo.
        if (version < 5 && s.cuerpos) {
          for (const c of CUERPOS) {
            s.cuerpos[c] = { ...s.cuerpos[c], psicotecnicos: s.cuerpos[c].psicotecnicos ?? {}, simulacrosPsico: s.cuerpos[c].simulacrosPsico ?? [] };
          }
        }
        return s as never;
      },
      storage: createJSONStorage(() => Storage),
      partialize: ({ altaCompletada, perfil, cuerpoActual, cuerpos, uso }) => ({
        altaCompletada,
        perfil,
        cuerpoActual,
        cuerpos,
        uso,
      }),
    },
  ),
);

/** Estado del cuerpo que se está viendo. */
export const useCuerpoActual = () => {
  const cuerpo = useAppStore((s) => s.cuerpoActual);
  const estado = useAppStore((s) => s.cuerpos[s.cuerpoActual]);
  return { cuerpo, estado, reglas: REGLAS[cuerpo] };
};
