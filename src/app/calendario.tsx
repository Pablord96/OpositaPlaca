import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { SelectorCuerpo } from '@/components/selector-cuerpo';
import { Fila, Nota, Subtitulo, Tarjeta, Texto } from '@/components/ui';
import { buscarExamen } from '@/data/banco';
import {
  DIAS_SEMANA,
  huboActividad,
  MESES,
  moverMes,
  resumenDia,
  semanasDelMes,
  tareaDelDia,
} from '@/domain/calendario';
import { tituloExamen } from '@/domain/examenes';
import { deISO, diasHasta, formatoNumero, hoy } from '@/domain/fechas';
import { ESPACIO, useTema } from '@/hooks/use-tema';
import { useCuerpoActual } from '@/store/app-store';

type Vista = 'mes' | 'anio';

export default function Calendario() {
  const t = useTema();
  const { cuerpo, estado, reglas } = useCuerpoActual();
  const fechaHoy = hoy();
  const [vista, setVista] = useState<Vista>('mes');
  const [{ anio, mes }, setMes] = useState(() => ({ anio: deISO(fechaHoy).getFullYear(), mes: deISO(fechaHoy).getMonth() }));
  const [seleccion, setSeleccion] = useState(fechaHoy);

  const examen = estado.fechaExamen;
  const dias = examen ? diasHasta(examen, fechaHoy) : null;
  const resumen = resumenDia(estado, seleccion);
  const tarea = tareaDelDia(cuerpo, seleccion, examen);

  const irAExamen = () => {
    if (!examen) return;
    const d = deISO(examen);
    setMes({ anio: d.getFullYear(), mes: d.getMonth() });
    setSeleccion(examen);
    setVista('mes');
  };

  const pestana = (v: Vista, texto: string) => (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: vista === v }}
      onPress={() => setVista(v)}
      style={{ flex: 1, paddingVertical: 8, borderRadius: 999, alignItems: 'center', backgroundColor: vista === v ? t.tarjeta : 'transparent' }}>
      <Text style={{ fontWeight: '700', color: vista === v ? t.acento : t.suave }}>{texto}</Text>
    </Pressable>
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.fondo }} contentContainerStyle={{ padding: ESPACIO.l, paddingBottom: 48 }}>
      <SelectorCuerpo />

      <Tarjeta destacada>
        <Fila>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '700', color: t.texto }}>Examen de {reglas.nombre}</Text>
            <Nota>
              {examen
                ? deISO(examen).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
                : 'Sin fecha. Añádela en Perfil.'}
            </Nota>
          </View>
          {dias != null ? (
            <Pressable onPress={irAExamen} accessibilityRole="button" accessibilityLabel="Ir al día del examen" style={{ alignItems: 'center' }}>
              <Text style={{ fontSize: 26, fontWeight: '800', color: t.acento }}>{dias >= 0 ? dias : '–'}</Text>
              <Nota>días</Nota>
            </Pressable>
          ) : null}
        </Fila>
      </Tarjeta>

      <View style={{ flexDirection: 'row', backgroundColor: t.linea, borderRadius: 999, padding: 3, marginBottom: ESPACIO.m }} accessibilityRole="tablist">
        {pestana('mes', 'Mes')}
        {pestana('anio', 'Año')}
      </View>

      <Fila style={{ marginBottom: ESPACIO.s }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={vista === 'mes' ? 'Mes anterior' : 'Año anterior'}
          hitSlop={12}
          onPress={() => setMes(vista === 'mes' ? moverMes(anio, mes, -1) : { anio: anio - 1, mes })}>
          <Text style={{ fontSize: 26, color: t.acento, paddingHorizontal: 8 }}>‹</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityHint="Vuelve a hoy"
          onPress={() => {
            const d = deISO(fechaHoy);
            setMes({ anio: d.getFullYear(), mes: d.getMonth() });
            setSeleccion(fechaHoy);
          }}>
          <Text style={{ fontSize: 18, fontWeight: '700', color: t.texto }}>
            {vista === 'mes' ? `${MESES[mes].charAt(0).toUpperCase()}${MESES[mes].slice(1)} ${anio}` : anio}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={vista === 'mes' ? 'Mes siguiente' : 'Año siguiente'}
          hitSlop={12}
          onPress={() => setMes(vista === 'mes' ? moverMes(anio, mes, 1) : { anio: anio + 1, mes })}>
          <Text style={{ fontSize: 26, color: t.acento, paddingHorizontal: 8 }}>›</Text>
        </Pressable>
      </Fila>

      {vista === 'mes' ? (
        <Tarjeta style={{ padding: ESPACIO.s }}>
          <View style={{ flexDirection: 'row' }}>
            {DIAS_SEMANA.map((d) => (
              <Text key={d} style={{ flex: 1, textAlign: 'center', color: t.suave, fontWeight: '700', marginBottom: 4 }}>
                {d}
              </Text>
            ))}
          </View>
          {semanasDelMes(anio, mes).map((semana, i) => (
            <View key={i} style={{ flexDirection: 'row' }}>
              {semana.map((f, j) => {
                if (!f) return <View key={j} style={{ flex: 1, aspectRatio: 1 }} />;
                const esExamen = f === examen;
                const esHoy = f === fechaHoy;
                const sel = f === seleccion;
                const r = resumenDia(estado, f);
                return (
                  <Pressable
                    key={f}
                    onPress={() => setSeleccion(f)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: sel }}
                    accessibilityLabel={`${deISO(f).getDate()} de ${MESES[mes]}${esExamen ? ', examen' : ''}${huboActividad(r) ? ', con actividad' : ''}`}
                    style={{
                      flex: 1,
                      aspectRatio: 1,
                      margin: 2,
                      borderRadius: 10,
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: esExamen ? t.cabecera : sel ? t.acentoSuave : 'transparent',
                      borderWidth: esHoy ? 2 : 0,
                      borderColor: t.acento,
                    }}>
                    <Text style={{ fontWeight: esHoy || esExamen ? '800' : '500', color: esExamen ? '#fff' : f < fechaHoy ? t.suave : t.texto }}>
                      {deISO(f).getDate()}
                    </Text>
                    <View style={{ flexDirection: 'row', gap: 2, height: 6, marginTop: 2 }}>
                      {r.simulacros.length ? <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: esExamen ? '#fff' : t.acento }} /> : null}
                      {r.preguntas && !r.simulacros.length ? <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: t.suave }} /> : null}
                      {r.marcas ? <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: t.ok }} /> : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ))}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 8, paddingHorizontal: 4 }}>
            {[
              { c: t.acento, l: 'Simulacro' },
              { c: t.suave, l: 'Test' },
              { c: t.ok, l: 'Marca física' },
            ].map((x) => (
              <View key={x.l} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: x.c }} />
                <Text style={{ fontSize: 12, color: t.suave }}>{x.l}</Text>
              </View>
            ))}
          </View>
        </Tarjeta>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          {MESES.map((nombre, m) => {
            const semanas = semanasDelMes(anio, m);
            return (
              <Pressable
                key={nombre}
                accessibilityRole="button"
                accessibilityLabel={`Ver ${nombre} de ${anio}`}
                onPress={() => {
                  setMes({ anio, mes: m });
                  setVista('mes');
                }}
                style={{ width: '31.5%', backgroundColor: t.tarjeta, borderRadius: 12, padding: 6, marginBottom: 8 }}>
                <Text style={{ fontWeight: '700', color: t.texto, fontSize: 12, marginBottom: 2 }}>{nombre}</Text>
                {semanas.map((s, i) => (
                  <View key={i} style={{ flexDirection: 'row' }}>
                    {s.map((f, j) => {
                      if (!f) return <View key={j} style={{ flex: 1, height: 9 }} />;
                      const esExamen = f === examen;
                      const activo = huboActividad(resumenDia(estado, f));
                      return (
                        <View key={j} style={{ flex: 1, height: 9, alignItems: 'center', justifyContent: 'center' }}>
                          <View
                            style={{
                              width: esExamen ? 8 : 5,
                              height: esExamen ? 8 : 5,
                              borderRadius: 4,
                              backgroundColor: esExamen ? t.mal : activo ? t.acento : f === fechaHoy ? t.texto : t.linea,
                            }}
                          />
                        </View>
                      );
                    })}
                  </View>
                ))}
              </Pressable>
            );
          })}
          <Nota>Rojo: examen. Color del cuerpo: días con actividad.</Nota>
        </View>
      )}

      {vista === 'mes' ? (
        <>
          <Subtitulo>{deISO(seleccion).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}</Subtitulo>
          <Tarjeta>
            <Fila>
              <Texto suave>Plan</Texto>
              <Text style={{ fontWeight: '700', color: tarea === 'Examen' ? t.mal : t.texto }}>{tarea ?? 'Examen ya celebrado'}</Text>
            </Fila>
            {huboActividad(resumen) ? (
              <View style={{ marginTop: 8, gap: 4 }}>
                {resumen.preguntas ? (
                  <Texto>
                    {resumen.preguntas} preguntas respondidas, {resumen.aciertos} acertadas
                  </Texto>
                ) : null}
                {resumen.simulacros.map((s, i) => {
                  const ex = s.examen ? buscarExamen(s.examen) : undefined;
                  return (
                    <Texto key={i}>
                      Simulacro{ex ? ` ${tituloExamen(ex)}` : ''}: {formatoNumero(s.nota)} / {reglas.escalaNota}
                    </Texto>
                  );
                })}
                {resumen.marcas ? <Texto>{resumen.marcas} marcas físicas registradas</Texto> : null}
                {resumen.ortografia ? <Texto>{resumen.ortografia} prácticas de ortografía</Texto> : null}
              </View>
            ) : seleccion <= fechaHoy ? (
              <Nota>Sin actividad registrada este día.</Nota>
            ) : null}
          </Tarjeta>
          <Nota>El calendario muestra solo {reglas.nombre}. Cada cuerpo tiene su propio calendario y su fecha de examen.</Nota>
        </>
      ) : null}
    </ScrollView>
  );
}
