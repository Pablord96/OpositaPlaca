import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { FadeIn, FadeOut, SlideInLeft, SlideInRight } from 'react-native-reanimated';

import { SelectorCuerpo } from '@/components/selector-cuerpo';
import {
  DIAS_SEMANA,
  intensidad,
  MESES,
  moverMes,
  rachaActual,
  resumenDia,
  resumenMes,
  semanasDelMes,
  type CategoriaPlan,
} from '@/domain/calendario';
import { deISO, diasHasta, formatoNumero, hoy } from '@/domain/fechas';
import { useColoresCalendario } from '@/hooks/use-colores-calendario';
import { usePlan } from '@/hooks/use-plan';
import { NOMBRE_FASE, type Diagnostico } from '@/domain/plan';
import { ESPACIO, RADIO, useTema } from '@/hooks/use-tema';
import { useCuerpoActual } from '@/store/app-store';

type Vista = 'mes' | 'anio';

/** Frases que explican en qué se basa el plan ahora mismo. */
function razonesPlan(d: Diagnostico, escala: number): string[] {
  const r: string[] = [];
  const dias = d.diasHastaExamen(hoy());
  r.push(dias == null ? 'Sin fecha de examen: plan de base. Añádela en Perfil para ajustar las fases.' : `Faltan ${dias} días para el examen.`);
  if (!d.teoriaPendiente && !d.fisicasPendientes) r.push('Has marcado la teórica y las físicas como superadas.');
  else if (!d.teoriaPendiente) r.push('Teórica superada: el plan se centra en las físicas.');
  else if (!d.fisicasPendientes) r.push('Físicas superadas: el plan se centra en la teórica.');
  if (d.teoriaPendiente) {
    if (d.sinSimulacros) r.push('Aún no hay simulacros: el primero sirve de diagnóstico.');
    else if (d.huecoTeoria != null)
      r.push(
        d.huecoTeoria > 0
          ? `Tu nota estimada está ${formatoNumero(d.huecoTeoria * escala)} puntos por debajo de la referencia: más simulacros y repaso.`
          : 'Tu nota estimada supera la referencia: el plan mantiene el ritmo.',
      );
    const flojo = d.bloques.find((b) => b.pct != null);
    if (flojo) r.push(`Bloque más flojo: ${flojo.nombre} (${flojo.pct} %).`);
  }
  if (d.fisicasPendientes) {
    r.push(
      {
        'sin-datos': 'Faltan marcas físicas: el plan empieza por un test de marcas.',
        flojo: `Físicas por debajo del baremo${d.pruebaFloja ? `, sobre todo ${d.pruebaFloja}` : ''}: más entrenamiento.`,
        justo: `Físicas justas${d.pruebaFloja ? ` (${d.pruebaFloja} es la que menos margen tiene)` : ''}.`,
        bien: 'Físicas con margen sobre el baremo: entrenamiento de mantenimiento.',
      }[d.fisico],
    );
  }
  return r;
}
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function Calendario() {
  const t = useTema();
  const col = useColoresCalendario();
  const { estado, reglas } = useCuerpoActual();
  const { plan, diagnostico } = usePlan();
  const fechaHoy = hoy();
  const [vista, setVista] = useState<Vista>('mes');
  const [{ anio, mes }, setMes] = useState(() => ({ anio: deISO(fechaHoy).getFullYear(), mes: deISO(fechaHoy).getMonth() }));
  const [direccion, setDireccion] = useState<1 | -1>(1);

  const examen = estado.fechaExamen;
  const dias = examen ? diasHasta(examen, fechaHoy) : null;
  const racha = rachaActual(estado, fechaHoy);
  const delMes = resumenMes(estado, anio, mes);

  const cambiarMes = (delta: 1 | -1) => {
    setDireccion(delta);
    setMes((m) => (vista === 'mes' ? moverMes(m.anio, m.mes, delta) : { anio: m.anio + delta, mes: m.mes }));
    Haptics.selectionAsync().catch(() => {});
  };
  const irA = (fecha: string) => {
    const d = deISO(fecha);
    setDireccion(fecha >= `${anio}-${String(mes + 1).padStart(2, '0')}-01` ? 1 : -1);
    setMes({ anio: d.getFullYear(), mes: d.getMonth() });
    setVista('mes');
  };
  const abrirDia = (fecha: string) => {
    Haptics.selectionAsync().catch(() => {});
    router.push({ pathname: '/dia', params: { fecha } });
  };

  // Deslizar a izquierda o derecha cambia de mes (o de año).
  const deslizar = Gesture.Pan()
    .runOnJS(true)
    .activeOffsetX([-25, 25])
    .failOffsetY([-15, 15])
    .onEnd((e) => {
      if (e.translationX < -50 || e.velocityX < -500) cambiarMes(1);
      else if (e.translationX > 50 || e.velocityX > 500) cambiarMes(-1);
    });

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.fondo }} contentContainerStyle={{ padding: ESPACIO.l, paddingBottom: 56 }}>
      <SelectorCuerpo />

      {/* Cuenta atrás */}
      <Pressable
        onPress={() => examen && irA(examen)}
        accessibilityRole="button"
        accessibilityLabel={examen ? `Faltan ${dias} días para el examen. Toca para verlo en el calendario` : 'Sin fecha de examen'}
        style={({ pressed }) => ({
          backgroundColor: t.cabecera,
          borderRadius: RADIO.l,
          padding: ESPACIO.l,
          marginBottom: ESPACIO.m,
          opacity: pressed ? 0.9 : 1,
          borderCurve: 'continuous',
        })}>
        <Text style={{ color: 'rgba(255,255,255,0.8)', fontWeight: '600', fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.6 }}>
          Examen de {reglas.nombre}
        </Text>
        {examen && dias != null ? (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: 4 }}>
              <Text style={{ color: '#fff', fontSize: 56, fontWeight: '800', fontVariant: ['tabular-nums'], lineHeight: 60 }}>
                {Math.max(0, dias)}
              </Text>
              <Text style={{ color: '#fff', fontSize: 18, fontWeight: '600', marginBottom: 8 }}>{dias === 1 ? 'día' : 'días'}</Text>
            </View>
            <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 15 }}>
              {capital(deISO(examen).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}
            </Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
              {[
                { v: Math.max(0, Math.ceil(dias / 7)), l: 'semanas' },
                { v: racha, l: racha === 1 ? 'día de racha' : 'días de racha' },
                { v: estado.simulacros.length, l: 'simulacros' },
              ].map((x) => (
                <View key={x.l} style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 12, paddingVertical: 8, alignItems: 'center' }}>
                  <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800' }}>{x.v}</Text>
                  <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 11 }}>{x.l}</Text>
                </View>
              ))}
            </View>
          </>
        ) : (
          <Pressable onPress={() => router.push('/perfil')} accessibilityRole="button">
            <Text style={{ color: '#fff', fontSize: 20, fontWeight: '700', marginTop: 6 }}>Añade la fecha del examen</Text>
            <Text style={{ color: 'rgba(255,255,255,0.85)', marginTop: 2 }}>Toca para ir a Perfil</Text>
          </Pressable>
        )}
      </Pressable>

      {/* Por qué el plan es así */}
      <View style={{ backgroundColor: t.tarjeta, borderRadius: RADIO.l, padding: ESPACIO.l, marginBottom: ESPACIO.m, gap: 6 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontSize: 16, fontWeight: '800', color: t.texto }}>Tu plan se adapta a ti</Text>
          <View style={{ backgroundColor: t.acentoSuave, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 }}>
            <Text style={{ color: t.acento, fontWeight: '700', fontSize: 12 }}>Fase: {NOMBRE_FASE[diagnostico.fase(fechaHoy)]}</Text>
          </View>
        </View>
        {razonesPlan(diagnostico, reglas.escalaNota).map((r) => (
          <View key={r} style={{ flexDirection: 'row', gap: 8 }}>
            <Text style={{ color: t.acento, fontWeight: '800' }}>·</Text>
            <Text style={{ flex: 1, color: t.suave, fontSize: 14, lineHeight: 20 }}>{r}</Text>
          </View>
        ))}
        <Text style={{ color: t.suave, fontSize: 12, marginTop: 2 }}>El plan se recalcula cada vez que haces un test, un simulacro o registras una marca.</Text>
      </View>

      {/* Mes / Año */}
      <View style={{ flexDirection: 'row', backgroundColor: t.linea, borderRadius: 999, padding: 3, marginBottom: ESPACIO.m }} accessibilityRole="tablist">
        {(['mes', 'anio'] as const).map((v) => (
          <Pressable
            key={v}
            accessibilityRole="tab"
            accessibilityState={{ selected: vista === v }}
            onPress={() => setVista(v)}
            style={{ flex: 1, paddingVertical: 9, borderRadius: 999, alignItems: 'center', backgroundColor: vista === v ? t.tarjeta : 'transparent' }}>
            <Text style={{ fontWeight: '700', color: vista === v ? t.acento : t.suave }}>{v === 'mes' ? 'Mes' : 'Año'}</Text>
          </Pressable>
        ))}
      </View>

      {/* Navegación */}
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: ESPACIO.s }}>
        <Text style={{ flex: 1, fontSize: 22, fontWeight: '800', color: t.texto }}>
          {vista === 'mes' ? `${capital(MESES[mes])} ${anio}` : anio}
        </Text>
        <Pressable
          onPress={() => irA(fechaHoy)}
          accessibilityRole="button"
          style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: t.acentoSuave, marginRight: 8 }}>
          <Text style={{ color: t.acento, fontWeight: '700' }}>Hoy</Text>
        </Pressable>
        {([-1, 1] as const).map((d) => (
          <Pressable
            key={d}
            onPress={() => cambiarMes(d)}
            accessibilityRole="button"
            accessibilityLabel={d < 0 ? 'Anterior' : 'Siguiente'}
            hitSlop={8}
            style={{ width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: t.tarjeta, marginLeft: 6 }}>
            <Text style={{ fontSize: 22, color: t.acento, marginTop: -2 }}>{d < 0 ? '‹' : '›'}</Text>
          </Pressable>
        ))}
      </View>

      <GestureDetector gesture={deslizar}>
        <View>
          {vista === 'mes' ? (
            <Animated.View
              key={`${anio}-${mes}`}
              entering={(direccion > 0 ? SlideInRight : SlideInLeft).duration(240)}
              exiting={FadeOut.duration(120)}
              style={{ backgroundColor: t.tarjeta, borderRadius: RADIO.l, padding: ESPACIO.s, borderCurve: 'continuous' }}>
              <View style={{ flexDirection: 'row', marginBottom: 4 }}>
                {DIAS_SEMANA.map((d, i) => (
                  <Text key={d} style={{ flex: 1, textAlign: 'center', color: i >= 5 ? t.suave : t.texto, fontWeight: '700', fontSize: 12, opacity: 0.7 }}>
                    {d}
                  </Text>
                ))}
              </View>
              {semanasDelMes(anio, mes).map((semana, i) => (
                <View key={i} style={{ flexDirection: 'row' }}>
                  {semana.map((f, j) => {
                    if (!f) return <View key={j} style={{ flex: 1, aspectRatio: 0.9, margin: 2 }} />;
                    const r = resumenDia(estado, f);
                    const nivel = intensidad(r);
                    const esExamen = f === examen;
                    const esHoy = f === fechaHoy;
                    const futuro = f > fechaHoy;
                    const tareasDia = futuro || esHoy ? plan(f).tareas : [];
                    return (
                      <Pressable
                        key={f}
                        onPress={() => abrirDia(f)}
                        accessibilityRole="button"
                        accessibilityLabel={`${deISO(f).getDate()} de ${MESES[mes]}${esExamen ? ', día del examen' : ''}${nivel ? ', con actividad' : ''}`}
                        style={({ pressed }) => ({
                          flex: 1,
                          aspectRatio: 0.9,
                          margin: 2,
                          borderRadius: 12,
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: esExamen ? t.mal : col.calor(nivel),
                          borderWidth: esHoy ? 2 : 0,
                          borderColor: t.texto,
                          transform: [{ scale: pressed ? 0.92 : 1 }],
                          borderCurve: 'continuous',
                        })}>
                        <Text
                          style={{
                            fontSize: 15,
                            fontWeight: esHoy || esExamen ? '800' : '600',
                            color: esExamen ? '#fff' : nivel ? col.textoSobreCalor(nivel) : futuro ? t.texto : t.suave,
                            fontVariant: ['tabular-nums'],
                          }}>
                          {deISO(f).getDate()}
                        </Text>
                        {esExamen ? (
                          <Text style={{ fontSize: 8, fontWeight: '800', color: '#fff', letterSpacing: 0.3 }}>EXAMEN</Text>
                        ) : tareasDia.length ? (
                          <View style={{ flexDirection: 'row', gap: 2, marginTop: 3 }}>
                            {tareasDia.slice(0, 2).map((ta, k) => (
                              <View key={k} style={{ width: tareasDia.length > 1 ? 7 : 14, height: 3, borderRadius: 2, backgroundColor: col.categoria[ta.tipo] }} />
                            ))}
                          </View>
                        ) : (
                          <View style={{ height: 6 }} />
                        )}
                      </Pressable>
                    );
                  })}
                </View>
              ))}
            </Animated.View>
          ) : (
            <Animated.View key={`anio-${anio}`} entering={FadeIn.duration(220)} style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
              {MESES.map((nombre, m) => {
                const rm = resumenMes(estado, anio, m);
                const actual = anio === deISO(fechaHoy).getFullYear() && m === deISO(fechaHoy).getMonth();
                return (
                  <Pressable
                    key={nombre}
                    accessibilityRole="button"
                    accessibilityLabel={`${nombre} de ${anio}: ${rm.diasActivos} días con actividad`}
                    onPress={() => {
                      setDireccion(1);
                      setMes({ anio, mes: m });
                      setVista('mes');
                    }}
                    style={({ pressed }) => ({
                      width: '31.8%',
                      backgroundColor: t.tarjeta,
                      borderRadius: 14,
                      padding: 8,
                      marginBottom: 8,
                      borderWidth: actual ? 1.5 : 0,
                      borderColor: t.acento,
                      opacity: pressed ? 0.75 : 1,
                    })}>
                    <Text style={{ fontWeight: '800', color: actual ? t.acento : t.texto, fontSize: 13 }}>{capital(nombre.slice(0, 3))}</Text>
                    <View style={{ marginVertical: 4 }}>
                      {semanasDelMes(anio, m).map((s, i) => (
                        <View key={i} style={{ flexDirection: 'row' }}>
                          {s.map((f, j) => (
                            <View key={j} style={{ flex: 1, aspectRatio: 1, padding: 0.8 }}>
                              {f ? (
                                <View
                                  style={{
                                    flex: 1,
                                    borderRadius: 2,
                                    backgroundColor: f === examen ? t.mal : intensidad(resumenDia(estado, f)) ? col.calor(intensidad(resumenDia(estado, f))) : t.linea,
                                    borderWidth: f === fechaHoy ? 1 : 0,
                                    borderColor: t.texto,
                                  }}
                                />
                              ) : null}
                            </View>
                          ))}
                        </View>
                      ))}
                    </View>
                    <Text style={{ fontSize: 11, color: t.suave }}>{rm.diasActivos ? `${rm.diasActivos} días activos` : ' '}</Text>
                  </Pressable>
                );
              })}
            </Animated.View>
          )}
        </View>
      </GestureDetector>

      {/* Resumen del mes */}
      {vista === 'mes' ? (
        <View style={{ flexDirection: 'row', gap: 8, marginTop: ESPACIO.m }}>
          {[
            { v: delMes.diasActivos, l: 'días activos' },
            { v: delMes.preguntas, l: 'preguntas' },
            { v: delMes.simulacros, l: 'simulacros' },
          ].map((x) => (
            <View key={x.l} style={{ flex: 1, backgroundColor: t.tarjeta, borderRadius: 14, padding: 10, alignItems: 'center' }}>
              <Text style={{ fontSize: 20, fontWeight: '800', color: t.texto }}>{x.v}</Text>
              <Text style={{ fontSize: 12, color: t.suave }}>{x.l}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {/* Leyenda */}
      <View style={{ backgroundColor: t.tarjeta, borderRadius: 14, padding: 12, marginTop: ESPACIO.m, gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Text style={{ fontSize: 12, color: t.suave, width: 64 }}>Actividad</Text>
          <Text style={{ fontSize: 11, color: t.suave }}>Menos</Text>
          {[0, 1, 2, 3, 4].map((n) => (
            <View key={n} style={{ width: 16, height: 16, borderRadius: 4, backgroundColor: n ? col.calor(n) : t.linea }} />
          ))}
          <Text style={{ fontSize: 11, color: t.suave }}>Más</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 6 }}>
          <Text style={{ fontSize: 12, color: t.suave, width: 64 }}>Plan</Text>
          <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {(Object.keys(col.categoria) as CategoriaPlan[]).map((c) => (
              <View key={c} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <View style={{ width: 14, height: c === 'examen' ? 10 : 3, borderRadius: 2, backgroundColor: col.categoria[c] }} />
                <Text style={{ fontSize: 12, color: t.texto }}>{col.nombreCategoria[c]}</Text>
              </View>
            ))}
          </View>
        </View>
        <Text style={{ fontSize: 12, color: t.suave }}>Toca un día para ver su detalle. Desliza para cambiar de {vista === 'mes' ? 'mes' : 'año'}.</Text>
      </View>
    </ScrollView>
  );
}
