/**
 * Plan adaptativo de estudio y entrenamiento, por cuerpo.
 *
 * El plan no es una plantilla fija: cada día se recalcula con
 * - los días que faltan para el examen (fases de base, intensificación,
 *   repaso final y puesta a punto),
 * - cómo va el opositor (nota estimada frente al corte, bloque más flojo,
 *   fallos pendientes de repaso y marcas físicas frente al baremo), y
 * - qué pruebas ya ha superado (si solo le quedan las físicas, o solo la teórica).
 *
 * Solo usa datos del cuerpo indicado: el plan de PN y el de GC son independientes.
 */
import { BAREMO_GC, BAREMO_PN, aptoGC, minimoGC, puntosPN, resumenFisico, ultimaMarca } from './baremos';
import { aISO, deISO, diasHasta } from './fechas';
import { notaEstimada, notaReferencia, porcentaje } from './nota';
import { pendientes } from './repaso';
import { REGLAS } from './reglas';
import type { CuerpoId, EstadoCuerpo, FechaISO, PerfilFisico } from './tipos';

export type FasePlan = 'base' | 'intensificacion' | 'final' | 'puesta-a-punto' | 'examen' | 'terminado';
export type TipoTarea = 'estudio' | 'simulacro' | 'repaso' | 'fisico' | 'descanso' | 'examen';
export type DestinoTarea = 'estudiar' | 'tema' | 'examenes' | 'repaso' | 'fisicas' | null;

export interface Tarea {
  tipo: TipoTarea;
  titulo: string;
  /** Por qué se propone esta tarea, en una frase. */
  motivo: string;
  destino: DestinoTarea;
  /** Tema del temario al que lleva la tarea, si es de estudio. */
  tema?: string;
}

export interface PlanDia {
  fecha: FechaISO;
  fase: FasePlan;
  /** Tarea principal (la que da color al día) y, a veces, una segunda de físicas o teoría. */
  tareas: Tarea[];
}

export interface ContextoPlan {
  cuerpo: CuerpoId;
  estado: EstadoCuerpo;
  perfil: PerfilFisico;
  hoy: FechaISO;
  /** Temas del temario del cuerpo. Sin ellos, el estudio se organiza por bloques. */
  temas?: TemaPlan[];
}

export interface TemaPlan {
  id: string;
  numero: number;
  titulo: string;
  bloque: number;
}

export interface TemaDiagnostico extends TemaPlan {
  total: number;
  pct: number | null;
}

/** Diagnóstico del opositor en un cuerpo. Se calcula una vez y sirve para todos los días. */
export interface Diagnostico {
  fase: (fecha: FechaISO) => FasePlan;
  diasHastaExamen: (fecha: FechaISO) => number | null;
  teoriaPendiente: boolean;
  fisicasPendientes: boolean;
  /** Sin simulacros todavía: lo primero es hacer uno para saber el nivel. */
  sinSimulacros: boolean;
  /** Distancia relativa a la referencia (positivo = por debajo de la nota de corte). */
  huecoTeoria: number | null;
  /** Bloques ordenados del más flojo al más fuerte, con su porcentaje si hay datos. */
  bloques: { indice: number; nombre: string; pct: number | null }[];
  repasoHoy: number;
  fisico: 'sin-datos' | 'flojo' | 'justo' | 'bien';
  /** Prueba física más floja, para centrar el entrenamiento. */
  pruebaFloja: string | null;
  /** Temas en orden de prioridad: primero los no empezados, después los de peor acierto. */
  temas: TemaDiagnostico[];
}

export function faseSegunDias(dias: number | null): FasePlan {
  if (dias == null) return 'base';
  if (dias < 0) return 'terminado';
  if (dias === 0) return 'examen';
  if (dias <= 7) return 'puesta-a-punto';
  if (dias <= 28) return 'final';
  if (dias <= 120) return 'intensificacion';
  return 'base';
}

export const NOMBRE_FASE: Record<FasePlan, string> = {
  base: 'Base',
  intensificacion: 'Intensificación',
  final: 'Repaso final',
  'puesta-a-punto': 'Puesta a punto',
  examen: 'Examen',
  terminado: 'Examen celebrado',
};

const DESCRIPCION_FASE: Record<FasePlan, string> = {
  base: 'construir temario y forma física con un ritmo sostenible',
  intensificacion: 'más simulacros y repaso para subir la nota',
  final: 'simulacros frecuentes y repasar fallos',
  'puesta-a-punto': 'repaso ligero y llegar descansado',
  examen: 'día del examen',
  terminado: 'el examen ya se ha celebrado',
};

export function diagnosticar({ cuerpo, estado, perfil, hoy, temas = [] }: ContextoPlan): Diagnostico {
  const reglas = REGLAS[cuerpo];
  const examen = estado.fechaExamen;
  const diasHastaExamen = (f: FechaISO) => (examen ? diasHasta(examen, f) : null);

  const estimada = notaEstimada(estado.simulacros);
  const ref = notaReferencia(cuerpo);
  const huecoTeoria = estimada == null ? null : (ref.valor - estimada) / reglas.escalaNota;

  const bloques = reglas.bloques
    .map((nombre, indice) => {
      const b = estado.bloques[indice];
      // Con menos de 10 respuestas el porcentaje no es fiable.
      const pct = b && b.total >= 10 ? porcentaje(b.aciertos, b.total) : null;
      return { indice, nombre, pct };
    })
    .sort((a, b) => (a.pct ?? -1) - (b.pct ?? -1));

  // Físicas: estado general y prueba más floja.
  const resumen = resumenFisico(cuerpo, perfil, estado.marcas);
  let fisico: Diagnostico['fisico'] = 'sin-datos';
  let pruebaFloja: string | null = null;
  if (cuerpo === 'PN') {
    const pts = BAREMO_PN[perfil.sexo].map((p) => {
      const m = ultimaMarca(estado.marcas, p.id);
      return { nombre: p.nombre, r: m ? puntosPN(p, m.valor) : null };
    });
    const conDatos = pts.filter((x) => x.r);
    if (conDatos.length) pruebaFloja = [...pts].sort((a, b) => (a.r?.puntos ?? -1) - (b.r?.puntos ?? -1))[0].nombre;
    if (resumen.estado !== 'sin-datos') {
      const media = conDatos.reduce((a, x) => a + (x.r?.puntos ?? 0), 0) / conDatos.length;
      fisico = resumen.estado === 'eliminado' || media < 5 ? 'flojo' : media < 6.5 ? 'justo' : 'bien';
    }
  } else {
    const res = BAREMO_GC[perfil.sexo].map((p) => {
      const m = ultimaMarca(estado.marcas, p.id);
      if (!m) return { nombre: p.nombre, margen: null as number | null };
      const min = minimoGC(p, perfil.edad);
      // Margen relativo sobre el mínimo (positivo = lo supera).
      const margen = (p.menosEsMejor ? min - m.valor : m.valor - min) / min;
      return { nombre: p.nombre, margen, apto: aptoGC(p, m.valor, perfil.edad) };
    });
    const conDatos = res.filter((x) => x.margen != null);
    if (conDatos.length) pruebaFloja = [...res].sort((a, b) => (a.margen ?? -1) - (b.margen ?? -1))[0].nombre;
    if (resumen.estado !== 'sin-datos') {
      const peor = Math.min(...conDatos.map((x) => x.margen as number));
      fisico = peor < 0 ? 'flojo' : peor < 0.05 ? 'justo' : 'bien';
    }
  }

  const temasOrden = temas
    .map((t) => {
      const a = estado.temas?.[t.id];
      const total = a?.total ?? 0;
      return { ...t, total, pct: a && total >= 5 ? porcentaje(a.aciertos, total) : null };
    })
    .sort((a, b) => {
      const ea = a.total === 0 ? 0 : 1;
      const eb = b.total === 0 ? 0 : 1;
      return ea - eb || (a.pct ?? -1) - (b.pct ?? -1) || a.numero - b.numero;
    });

  return {
    temas: temasOrden,
    fase: (f) => faseSegunDias(diasHastaExamen(f)),
    diasHastaExamen,
    teoriaPendiente: !estado.superadas.teorica,
    fisicasPendientes: !estado.superadas.fisicas,
    sinSimulacros: estado.simulacros.length === 0,
    huecoTeoria,
    bloques,
    repasoHoy: pendientes(estado.repaso, hoy).hoy.length,
    fisico,
    pruebaFloja,
  };
}

// Días de la semana: 0 = lunes ... 6 = domingo.
const PREF_SIMULACRO = [5, 2, 0];
const PREF_REPASO = [3, 1, 4, 0];
const PREF_FISICO = [1, 3, 5, 0, 4];

interface Reparto {
  simulacros: number;
  repasos: number;
  fisicos: number;
}

/** Cuántas sesiones de cada tipo tocan por semana en cada fase, ajustado al rendimiento. */
export function repartoSemanal(fase: FasePlan, d: Diagnostico): Reparto {
  const base: Record<'base' | 'intensificacion' | 'final', Reparto> = {
    base: { simulacros: 1, repasos: 1, fisicos: 3 },
    intensificacion: { simulacros: 2, repasos: 2, fisicos: 3 },
    final: { simulacros: 3, repasos: 2, fisicos: 2 },
  };
  const r = { ...(base[fase as keyof typeof base] ?? base.base) };
  const teoriaFloja = d.huecoTeoria != null && d.huecoTeoria > 0.1;
  const teoriaBien = d.huecoTeoria != null && d.huecoTeoria <= 0;
  // Más físicas si van flojas y la teoría va bien; menos si es al revés.
  if (d.fisico === 'flojo' && !teoriaFloja) r.fisicos += 1;
  if (d.fisico === 'flojo' && teoriaBien) r.simulacros = Math.max(1, r.simulacros - 1);
  if (d.fisico === 'bien' && teoriaFloja) r.fisicos = Math.max(2, r.fisicos - 1);
  if (teoriaFloja && fase !== 'base') r.repasos += 1;
  if (!d.teoriaPendiente) {
    // Solo quedan las físicas: entrenamiento casi diario con descansos.
    r.simulacros = 0;
    r.repasos = 0;
    r.fisicos = fase === 'final' ? 4 : 5;
  }
  if (!d.fisicasPendientes) r.fisicos = 0;
  return r;
}

const diaSemana = (f: FechaISO) => (deISO(f).getDay() + 6) % 7;

/** Lunes de la semana de una fecha, para que el reparto sea estable dentro de la semana. */
const lunes = (f: FechaISO) => {
  const d = deISO(f);
  d.setDate(d.getDate() - diaSemana(f));
  return aISO(d);
};

function tareaFisica(d: Diagnostico, fase: FasePlan, contador: number): Tarea {
  const motivoFase = `Fase de ${NOMBRE_FASE[fase].toLowerCase()}.`;
  if (d.fisico === 'sin-datos') {
    return {
      tipo: 'fisico',
      titulo: 'Test de marcas',
      motivo: 'Aún no tienes todas las marcas registradas: mídelas para saber dónde estás frente al baremo.',
      destino: 'fisicas',
    };
  }
  if (fase === 'final' || fase === 'puesta-a-punto') {
    return { tipo: 'fisico', titulo: 'Mantenimiento físico', motivo: `${motivoFase} Mantén la forma sin cargarte antes del examen.`, destino: 'fisicas' };
  }
  // Alterna la prueba más floja con sesiones generales.
  if (d.pruebaFloja && contador % 2 === 0) {
    const porque = d.fisico === 'flojo' ? 'todavía no llegas al baremo en ella' : 'es tu prueba con menos margen';
    return { tipo: 'fisico', titulo: `Entrena: ${d.pruebaFloja}`, motivo: `Tu prueba más floja es ${d.pruebaFloja} y ${porque}.`, destino: 'fisicas' };
  }
  return {
    tipo: 'fisico',
    titulo: contador % 3 === 1 ? 'Carrera y resistencia' : 'Fuerza y circuito',
    motivo: `${motivoFase} Sesión general para mejorar todas las pruebas.`,
    destino: 'fisicas',
  };
}

function tareaTema(d: Diagnostico, indice: number): Tarea {
  const t = d.temas[indice % d.temas.length];
  const motivo =
    t.total === 0
      ? 'Aún no lo has empezado: lee el resumen y haz las preguntas del día.'
      : t.pct != null && t.pct < 60
        ? `Es de tus temas más flojos (${t.pct} % de aciertos): por eso vuelve pronto.`
        : `Toca repasarlo para no olvidarlo${t.pct != null ? ` (${t.pct} % de aciertos)` : ''}.`;
  return { tipo: 'estudio', titulo: `Tema ${t.numero}: ${t.titulo}`, motivo, destino: 'tema', tema: t.id };
}

function tareaEstudio(d: Diagnostico, contador: number): Tarea {
  const conDatos = d.bloques.filter((b) => b.pct != null);
  if (!conDatos.length) {
    const b = d.bloques[contador % d.bloques.length];
    return { tipo: 'estudio', titulo: `Test: ${b.nombre}`, motivo: 'Aún no hay datos por bloque: el plan va rotando para conocer tu nivel en cada uno.', destino: 'estudiar' };
  }
  // El bloque más flojo sale el doble que los demás.
  const secuencia = [d.bloques[0], d.bloques[1] ?? d.bloques[0], d.bloques[0], d.bloques[2] ?? d.bloques[0]];
  const b = secuencia[contador % secuencia.length];
  const motivo =
    b === d.bloques[0] && b.pct != null
      ? `Es tu bloque más flojo (${b.pct} % de aciertos): por eso sale más a menudo.`
      : `Para no descuidar ${b.nombre}${b.pct != null ? ` (${b.pct} % de aciertos)` : ''}.`;
  return { tipo: 'estudio', titulo: `Test: ${b.nombre}`, motivo, destino: 'estudiar' };
}

/** Plan de un día concreto. */
export function planDelDia(ctx: ContextoPlan, d: Diagnostico, fecha: FechaISO): PlanDia {
  const fase = d.fase(fecha);
  const dias = d.diasHastaExamen(fecha);
  const nombre = REGLAS[ctx.cuerpo].nombre;

  if (fase === 'terminado') return { fecha, fase, tareas: [] };
  if (fase === 'examen') {
    return { fecha, fase, tareas: [{ tipo: 'examen', titulo: 'Examen', motivo: `Día del examen de ${nombre}. ¡Mucha suerte!`, destino: null }] };
  }
  if (!d.teoriaPendiente && !d.fisicasPendientes) {
    return {
      fecha,
      fase,
      tareas: [{ tipo: 'descanso', titulo: 'Pruebas superadas', motivo: 'Has marcado la teórica y las físicas como superadas.', destino: null }],
    };
  }

  const tareas: Tarea[] = [];
  const dia = diaSemana(fecha);

  if (fase === 'puesta-a-punto' && dias != null) {
    if (dias === 1) {
      return { fecha, fase, tareas: [{ tipo: 'descanso', titulo: 'Descanso', motivo: 'Mañana es el examen: descansa, prepara la documentación y duerme bien.', destino: null }] };
    }
    if (d.teoriaPendiente) {
      tareas.push(
        dias === 4
          ? { tipo: 'simulacro', titulo: 'Último simulacro', motivo: 'Último simulacro completo, a la misma hora que el examen real.', destino: 'examenes' }
          : { tipo: 'repaso', titulo: 'Repaso ligero de fallos', motivo: 'Última semana: repasa fallos y esquemas, sin temario nuevo.', destino: 'repaso' },
      );
    }
    if (d.fisicasPendientes && dias > 2 && (dias % 3 === 0 || !d.teoriaPendiente)) {
      tareas.push({ tipo: 'fisico', titulo: 'Activación suave', motivo: 'Última semana: sesiones cortas para llegar fresco a las pruebas.', destino: 'fisicas' });
    }
    if (!tareas.length) tareas.push({ tipo: 'descanso', titulo: 'Descanso activo', motivo: 'Última semana: recupera energía.', destino: null });
    return { fecha, fase, tareas };
  }

  const reparto = repartoSemanal(fase, d);

  // Domingo, descanso (salvo que solo queden físicas y toque descansar otro día).
  if (dia === 6) {
    return { fecha, fase, tareas: [{ tipo: 'descanso', titulo: 'Descanso', motivo: 'Un día de descanso a la semana ayuda a asimilar lo estudiado y a recuperar.', destino: null }] };
  }

  const diasSimulacro = PREF_SIMULACRO.slice(0, reparto.simulacros);
  const diasRepaso = PREF_REPASO.filter((x) => !diasSimulacro.includes(x)).slice(0, reparto.repasos);
  const diasFisico = PREF_FISICO.slice(0, reparto.fisicos);
  const indiceSemana = Math.round((deISO(lunes(fecha)).getTime() - deISO('2026-01-05').getTime()) / (7 * 86_400_000));
  const motivoFase = `Faltan ${dias ?? '?'} días: fase de ${NOMBRE_FASE[fase].toLowerCase()} (${DESCRIPCION_FASE[fase]}).`;

  if (d.teoriaPendiente) {
    const esHoy = fecha === ctx.hoy;
    if (d.sinSimulacros && (esHoy || diasSimulacro.includes(dia))) {
      tareas.push({ tipo: 'simulacro', titulo: 'Simulacro de diagnóstico', motivo: 'Aún no has hecho ningún simulacro: hazlo para saber tu nivel y ajustar el plan.', destino: 'examenes' });
    } else if (diasSimulacro.includes(dia)) {
      const extra = d.huecoTeoria != null && d.huecoTeoria > 0 ? ' Te faltan puntos para la referencia: los simulacros te acercan al formato real.' : '';
      tareas.push({ tipo: 'simulacro', titulo: 'Simulacro', motivo: `${motivoFase}${extra}`, destino: 'examenes' });
    } else if (esHoy && d.repasoHoy >= 10) {
      tareas.push({ tipo: 'repaso', titulo: `Repaso de ${d.repasoHoy} fallos`, motivo: `Tienes ${d.repasoHoy} fallos pendientes hoy: repásalos antes de que se acumulen.`, destino: 'repaso' });
    } else if (diasRepaso.includes(dia)) {
      tareas.push({ tipo: 'repaso', titulo: 'Repaso de fallos', motivo: `${motivoFase} Repasar los fallos fija lo aprendido.`, destino: 'repaso' });
    } else {
      // Cuenta los días de estudio anteriores de la semana para rotar bloques.
      const previos = Array.from({ length: dia }, (_, i) => i).filter((x) => !diasSimulacro.includes(x) && !diasRepaso.includes(x)).length;
      tareas.push(d.temas.length ? tareaTema(d, Math.max(0, diasHasta(fecha, ctx.hoy))) : tareaEstudio(d, indiceSemana * 3 + previos));
    }
  }

  if (d.fisicasPendientes && diasFisico.includes(dia)) {
    const t = tareaFisica(d, fase, indiceSemana * 5 + diasFisico.indexOf(dia));
    if (!d.teoriaPendiente) t.motivo = `Ya has superado la teórica: el plan se centra en las físicas. ${t.motivo}`;
    tareas.push(t);
  }

  if (!tareas.length) {
    tareas.push({ tipo: 'descanso', titulo: 'Descanso', motivo: 'Día de recuperación entre sesiones de entrenamiento.', destino: null });
  }
  return { fecha, fase, tareas };
}

/** Atajo: diagnostica y devuelve el plan de una fecha. */
export function planPara(ctx: ContextoPlan, fecha: FechaISO): PlanDia {
  return planDelDia(ctx, diagnosticar(ctx), fecha);
}
