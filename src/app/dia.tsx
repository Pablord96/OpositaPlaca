import { router, useLocalSearchParams, type Href } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';

import { Boton } from '@/components/ui';
import { huboActividad, resumenDia } from '@/domain/calendario';
import { NOMBRE_FASE, type DestinoTarea } from '@/domain/plan';
import { deISO, diasHasta, esFechaISO, formatoNumero, hoy } from '@/domain/fechas';
import { useColoresCalendario } from '@/hooks/use-colores-calendario';
import { usePlan } from '@/hooks/use-plan';
import { ESPACIO, useTema } from '@/hooks/use-tema';
import { useCuerpoActual } from '@/store/app-store';

const DESTINO: Record<Exclude<DestinoTarea, 'tema' | null>, Href> = {
  examenes: '/examenes',
  fisicas: '/fisicas',
  repaso: '/repaso',
  estudiar: '/estudiar',
};

/** Detalle de un día del calendario, en una hoja inferior. */
export default function Dia() {
  const t = useTema();
  const col = useColoresCalendario();
  const { fecha: param } = useLocalSearchParams<{ fecha?: string }>();
  const { estado, reglas } = useCuerpoActual();
  const { plan } = usePlan();
  const fechaHoy = hoy();
  const fecha = param && esFechaISO(param) ? param : fechaHoy;
  const r = resumenDia(estado, fecha);
  const dia = plan(fecha);
  const futuroOHoy = fecha >= fechaHoy;
  const esHoy = fecha === fechaHoy;
  const faltan = estado.fechaExamen ? diasHasta(estado.fechaExamen, fecha) : null;
  const titulo = deISO(fecha).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

  const ir = (destino: Href) => {
    router.back();
    router.navigate(destino);
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.fondo }} contentContainerStyle={{ padding: ESPACIO.l, paddingTop: ESPACIO.xl, gap: 12 }}>
      <View>
        <Text style={{ fontSize: 13, color: t.suave, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.6 }}>
          {esHoy ? 'Hoy' : fecha < fechaHoy ? 'Pasado' : 'Próximo'} · {reglas.nombre}
        </Text>
        <Text accessibilityRole="header" style={{ fontSize: 26, fontWeight: '800', color: t.texto }}>
          {titulo.charAt(0).toUpperCase() + titulo.slice(1)}
        </Text>
        {faltan != null && faltan > 0 ? <Text style={{ color: t.suave, marginTop: 2 }}>Faltarán {faltan} días para el examen</Text> : null}
      </View>

      {futuroOHoy ? (
        <>
          <Text style={{ fontSize: 13, color: t.suave, fontWeight: '600' }}>
            {esHoy ? 'Tu plan de hoy' : 'Plan previsto'} · fase {NOMBRE_FASE[dia.fase].toLowerCase()}
          </Text>
          {dia.tareas.map((ta, i) => (
            <View key={i} style={{ backgroundColor: t.tarjeta, borderRadius: 16, padding: 14, flexDirection: 'row', gap: 12 }}>
              <View style={{ width: 6, alignSelf: 'stretch', borderRadius: 3, backgroundColor: col.categoria[ta.tipo] }} />
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={{ fontSize: 12, color: t.suave }}>{col.nombreCategoria[ta.tipo]}</Text>
                <Text style={{ fontSize: 18, fontWeight: '700', color: ta.tipo === 'examen' ? t.mal : t.texto }}>{ta.titulo}</Text>
                <Text style={{ fontSize: 14, color: t.suave, lineHeight: 20 }}>
                  <Text style={{ fontWeight: '700' }}>Por qué: </Text>
                  {ta.motivo}
                </Text>
                {esHoy && ta.destino ? (
                  <View style={{ marginTop: 6 }}>
                    <Boton
                      titulo={ta.tema ? 'Preguntas del día' : 'Empezar'}
                      onPress={() =>
                        ir(ta.tema ? { pathname: '/test', params: { modo: 'dia', tema: ta.tema } } : DESTINO[ta.destino as keyof typeof DESTINO])
                      }
                    />
                  </View>
                ) : null}
              </View>
            </View>
          ))}
          {!esHoy ? <Text style={{ fontSize: 12, color: t.suave }}>El plan de días futuros puede cambiar según tus resultados.</Text> : null}
        </>
      ) : null}

      {huboActividad(r) ? (
        <>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {[
              { v: r.preguntas, l: 'preguntas' },
              { v: r.preguntas ? `${Math.round((r.aciertos / r.preguntas) * 100)}%` : '–', l: 'aciertos' },
              { v: r.marcas, l: 'marcas' },
            ].map((x) => (
              <View key={x.l} style={{ flex: 1, backgroundColor: t.tarjeta, borderRadius: 14, padding: 12, alignItems: 'center' }}>
                <Text style={{ fontSize: 22, fontWeight: '800', color: t.acento }}>{x.v}</Text>
                <Text style={{ fontSize: 12, color: t.suave }}>{x.l}</Text>
              </View>
            ))}
          </View>
          {r.simulacros.map((s, i) => {
            return (
              <View key={i} style={{ backgroundColor: t.acentoSuave, borderRadius: 14, padding: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ color: t.texto, fontWeight: '600', flex: 1 }}>Simulacro</Text>
                <Text style={{ color: t.acento, fontWeight: '800', fontSize: 18 }}>
                  {formatoNumero(s.nota)} / {reglas.escalaNota}
                </Text>
              </View>
            );
          })}
          {r.ortografia ? <Text style={{ color: t.suave }}>{r.ortografia} fichas de ortografía y gramática</Text> : null}
        </>
      ) : (
        <Text style={{ color: t.suave }}>{fecha <= fechaHoy ? 'Sin actividad registrada este día.' : 'Todavía no ha llegado este día.'}</Text>
      )}

    </ScrollView>
  );
}
