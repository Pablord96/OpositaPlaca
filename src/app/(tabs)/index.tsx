import { Link, router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { GraficoSimulacros } from '@/components/grafico-simulacros';
import { CabeceraPestana } from '@/components/cabecera';
import { Pantalla } from '@/components/pantalla';
import { SelectorCuerpo } from '@/components/selector-cuerpo';
import { Barra, Boton, Etiqueta, Fila, Nota, Subtitulo, Tarjeta, Texto } from '@/components/ui';
import { resumenFisico } from '@/domain/baremos';
import { DIAS_SEMANA, diaSemana } from '@/domain/calendario';
import { aISO, deISO, diasHasta, formatoFechaCorta, formatoNumero, hoy } from '@/domain/fechas';
import { notaEstimada, notaReferencia, porcentaje } from '@/domain/nota';
import { pendientes } from '@/domain/repaso';
import { useColoresCalendario } from '@/hooks/use-colores-calendario';
import { usePlan } from '@/hooks/use-plan';
import { useTema } from '@/hooks/use-tema';
import { NOMBRE_PLAN_PRUEBA, PLAN_PRUEBA } from '@/lib/plan-prueba';
import { useAppStore, useCuerpoActual } from '@/store/app-store';

export default function Inicio() {
  const t = useTema();
  const { cuerpo, estado, reglas } = useCuerpoActual();
  const perfil = useAppStore((s) => s.perfil);

  const estimada = notaEstimada(estado.simulacros);
  const ref = notaReferencia(cuerpo);
  const dias = estado.fechaExamen ? diasHasta(estado.fechaExamen) : null;
  const repasoHoy = pendientes(estado.repaso, hoy()).hoy.length;
  const fisico = resumenFisico(cuerpo, perfil, estado.marcas);
  const hoyDia = diaSemana(hoy());
  const { plan } = usePlan();
  const col = useColoresCalendario();
  const semana = DIAS_SEMANA.map((_, i) => {
    const d = deISO(hoy());
    d.setDate(d.getDate() - hoyDia + i);
    return plan(aISO(d));
  });
  const hoyPlan = semana[hoyDia];

  const hueco = estimada == null ? null : ref.valor - estimada;
  const nombreRef = ref.esCorte ? 'la nota de corte' : 'la referencia';

  return (
    <Pantalla>
      <CabeceraPestana subtitulo={reglas.escala} titulo={reglas.nombre} />
      {PLAN_PRUEBA ? (
        <View style={{ alignSelf: 'flex-start', backgroundColor: t.acentoSuave, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 8 }}>
          <Text style={{ color: t.acento, fontWeight: '700', fontSize: 12 }}>Prueba · plan {NOMBRE_PLAN_PRUEBA[PLAN_PRUEBA].toLowerCase()}</Text>
        </View>
      ) : null}
      <SelectorCuerpo />

      <Tarjeta destacada>
        <Fila style={{ alignItems: 'flex-start' }}>
          <View style={{ flex: 1 }}>
            <Nota>Nota estimada · media de los 3 últimos simulacros</Nota>
            <Text style={{ fontSize: 44, fontWeight: '800', color: t.acento, fontVariant: ['tabular-nums'] }}>
              {estimada == null ? '–' : formatoNumero(estimada)}
              <Text style={{ fontSize: 20, color: t.suave }}> / {reglas.escalaNota}</Text>
            </Text>
          </View>
          <View style={{ alignItems: 'center', backgroundColor: t.tarjeta, borderRadius: 14, padding: 10, minWidth: 84 }}>
            <Text style={{ fontSize: 26, fontWeight: '800', color: t.texto }}>{dias != null && dias >= 0 ? dias : '–'}</Text>
            <Nota>días al examen</Nota>
          </View>
        </Fila>
        <View style={{ marginVertical: 12 }}>
          <Barra porcentaje={estimada == null ? 0 : (estimada / reglas.escalaNota) * 100} />
        </View>
        <Texto>
          {hueco == null
            ? 'Haz tu primer simulacro para calcular tu nota.'
            : hueco > 0
              ? `Te faltan ${formatoNumero(hueco)} puntos para ${nombreRef} (${formatoNumero(ref.valor)}).`
              : `Estás ${formatoNumero(-hueco)} puntos por encima de ${nombreRef} (${formatoNumero(ref.valor)}).`}
        </Texto>
      </Tarjeta>
      <Nota>
        {reglas.referenciaTexto}.{' '}
        {estado.fechaExamen ? `Examen previsto: ${formatoFechaCorta(estado.fechaExamen)}.` : 'Añade la fecha del examen en Perfil.'}
      </Nota>

      {estado.simulacros.length > 1 ? (
        <>
          <Subtitulo>Evolución de simulacros</Subtitulo>
          <Tarjeta>
            <GraficoSimulacros simulacros={estado.simulacros} escala={reglas.escalaNota} referencia={ref.valor} />
          </Tarjeta>
        </>
      ) : null}

      <View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}>
        <Boton titulo="Simulacro" style={{ flex: 1 }} onPress={() => router.navigate('/examenes')} />
        <Boton titulo={`Repaso (${repasoHoy})`} variante="secundario" style={{ flex: 1 }} onPress={() => router.navigate('/repaso')} />
      </View>

      <Subtitulo>Rendimiento por bloque</Subtitulo>
      <Tarjeta>
        {reglas.bloques.map((b, i) => {
          const p = porcentaje(estado.bloques[i]?.aciertos ?? 0, estado.bloques[i]?.total ?? 0);
          return (
            <Fila key={b} style={{ marginVertical: 6 }}>
              <Text style={{ width: '50%', color: t.texto, fontSize: 14 }}>{b}</Text>
              <Barra porcentaje={p ?? 0} />
              <Text style={{ width: 44, textAlign: 'right', fontWeight: '700', color: t.texto }}>{p == null ? '–' : `${p}%`}</Text>
            </Fila>
          );
        })}
      </Tarjeta>

      <Subtitulo>Pruebas físicas</Subtitulo>
      <Link href="/fisicas" asChild>
        <Pressable accessibilityRole="button">
          <Tarjeta>
            <Fila>
              <Texto style={{ flex: 1 }}>{fisico.texto}</Texto>
              <Etiqueta
                texto={{ 'sin-datos': 'Sin datos', supera: 'Supera', 'por-debajo': 'Por debajo', eliminado: 'Eliminado', apto: 'Apto', 'no-apto': 'No apto' }[fisico.estado]}
                tipo={fisico.estado === 'sin-datos' ? 'neutro' : fisico.ok ? 'ok' : 'mal'}
              />
            </Fila>
          </Tarjeta>
        </Pressable>
      </Link>

      <Subtitulo>Tu plan de hoy</Subtitulo>
      <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/dia', params: { fecha: hoy() } })}>
        <Tarjeta>
          {hoyPlan.tareas.map((ta, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 10, marginBottom: i < hoyPlan.tareas.length - 1 ? 10 : 0 }}>
              <View style={{ width: 4, borderRadius: 2, backgroundColor: col.categoria[ta.tipo] }} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', color: t.texto, fontSize: 16 }}>{ta.titulo}</Text>
                <Nota>{ta.motivo}</Nota>
              </View>
            </View>
          ))}
        </Tarjeta>
      </Pressable>

      <Subtitulo>Esta semana</Subtitulo>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {DIAS_SEMANA.map((d, i) => (
          <Pressable
            key={d}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/dia', params: { fecha: semana[i].fecha } })}
            style={{ flex: 1, backgroundColor: i === hoyDia ? t.cabecera : t.tarjeta, borderRadius: 10, padding: 6, minHeight: 92, gap: 4 }}>
            <Text style={{ fontWeight: '800', color: i === hoyDia ? '#fff' : t.texto }}>{d}</Text>
            {semana[i].tareas.map((ta, k) => (
              <View key={k} style={{ gap: 2 }}>
                <View style={{ height: 3, borderRadius: 2, backgroundColor: col.categoria[ta.tipo] }} />
                <Text numberOfLines={2} style={{ fontSize: 10, color: i === hoyDia ? '#fff' : t.suave }}>
                  {col.nombreCategoria[ta.tipo]}
                </Text>
              </View>
            ))}
          </Pressable>
        ))}
      </View>
      <Boton titulo="Ver calendario completo" variante="secundario" style={{ marginTop: 12 }} onPress={() => router.push('/calendario')} />
    </Pantalla>
  );
}
