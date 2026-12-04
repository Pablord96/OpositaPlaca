import { Link, router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { GraficoSimulacros } from '@/components/grafico-simulacros';
import { Pantalla } from '@/components/pantalla';
import { SelectorCuerpo } from '@/components/selector-cuerpo';
import { Barra, Boton, Etiqueta, Fila, Nota, Subtitulo, Tarjeta, Texto } from '@/components/ui';
import { resumenFisico } from '@/domain/baremos';
import { DIAS_SEMANA, diaSemana, planSemanal } from '@/domain/calendario';
import { diasHasta, formatoFechaCorta, formatoNumero, hoy } from '@/domain/fechas';
import { notaEstimada, notaReferencia, porcentaje } from '@/domain/nota';
import { pendientes } from '@/domain/repaso';
import { useTema } from '@/hooks/use-tema';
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
  const plan = planSemanal(cuerpo);

  const hueco = estimada == null ? null : ref.valor - estimada;
  const nombreRef = ref.esCorte ? 'la nota de corte' : 'la referencia';

  return (
    <Pantalla>
      <Fila style={{ marginBottom: 12 }}>
        <Text style={{ fontSize: 22, fontWeight: '800', color: t.texto }}>{reglas.nombre}</Text>
        <Link href="/perfil" asChild>
          <Pressable accessibilityRole="button" hitSlop={10} style={{ borderWidth: 1.5, borderColor: t.linea, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6 }}>
            <Text style={{ color: t.acento, fontWeight: '700' }}>Perfil</Text>
          </Pressable>
        </Link>
      </Fila>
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

      <Subtitulo>Plan de la semana</Subtitulo>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {DIAS_SEMANA.map((d, i) => (
          <View
            key={d}
            style={{ flex: 1, backgroundColor: i === hoyDia ? t.cabecera : t.tarjeta, borderRadius: 10, padding: 6, minHeight: 92 }}>
            <Text style={{ fontWeight: '800', color: i === hoyDia ? '#fff' : t.texto }}>{d}</Text>
            <Text style={{ fontSize: 11, color: i === hoyDia ? '#fff' : t.suave }}>{plan[i]}</Text>
          </View>
        ))}
      </View>
      <Boton titulo="Ver calendario completo" variante="secundario" style={{ marginTop: 12 }} onPress={() => router.push('/calendario')} />
    </Pantalla>
  );
}
