import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { CabeceraPestana } from '@/components/cabecera';
import { GraficoSimulacros } from '@/components/grafico-simulacros';
import { Pantalla } from '@/components/pantalla';
import { SelectorCuerpo } from '@/components/selector-cuerpo';
import { Boton, Etiqueta, Fila, Nota, Subtitulo, Tarjeta, Texto } from '@/components/ui';
import { hayTemario, preguntasDe, temasDe } from '@/data/banco';
import { deISO, formatoNumero } from '@/domain/fechas';
import { notaReferencia } from '@/domain/nota';
import { useAcceso } from '@/hooks/use-acceso';
import { useTema } from '@/hooks/use-tema';
import { useCuerpoActual } from '@/store/app-store';

export default function Examenes() {
  const t = useTema();
  const { cuerpo, estado, reglas } = useCuerpoActual();
  const acceso = useAcceso(cuerpo);
  const ref = notaReferencia(cuerpo);
  const disponibles = preguntasDe(cuerpo).length;
  const objetivo = reglas.simulacro.preguntas;
  const completo = disponibles >= objetivo;
  const hechos = [...estado.simulacros].reverse();
  const mejor = hechos.length ? Math.max(...hechos.map((s) => s.nota)) : null;

  const empezar = () => {
    if (!acceso.puedeSimulacro) {
      router.push('/suscripcion');
      return;
    }
    router.push({ pathname: '/test', params: { modo: 'simulacro' } });
  };

  return (
    <Pantalla>
      <CabeceraPestana subtitulo="Simulacros" titulo="Exámenes" />
      <SelectorCuerpo />

      <Tarjeta destacada>
        <Fila style={{ alignItems: 'flex-start' }}>
          <View style={{ flex: 1 }}>
            <Nota>Simulacro con formato oficial</Nota>
            <Text style={{ fontSize: 22, fontWeight: '800', color: t.texto, marginTop: 2 }}>{reglas.nombre}</Text>
          </View>
          <Etiqueta texto="Generado" tipo="neutro" />
        </Fila>
        <View style={{ flexDirection: 'row', gap: 8, marginVertical: 12 }}>
          {[
            { v: objetivo, l: 'preguntas' },
            { v: reglas.simulacro.minutos, l: 'minutos' },
            { v: reglas.opciones, l: 'opciones' },
          ].map((x) => (
            <View key={x.l} style={{ flex: 1, backgroundColor: t.tarjeta, borderRadius: 12, padding: 10, alignItems: 'center' }}>
              <Text style={{ fontSize: 22, fontWeight: '800', color: t.acento }}>{x.v}</Text>
              <Nota>{x.l}</Nota>
            </View>
          ))}
        </View>
        <Texto>
          Preguntas nuevas cada vez, repartidas entre los {temasDe(cuerpo).length} temas y empezando por las que no has visto.{' '}
          {reglas.penalizacionTexto.charAt(0).toUpperCase() + reglas.penalizacionTexto.slice(1)}.
        </Texto>
        {!completo ? (
          <Nota>
            {hayTemario(cuerpo) ? 'El temario' : 'El temario de ejemplo'} tiene {disponibles} preguntas: el simulacro tendrá {disponibles} hasta
            llegar a las {objetivo} del examen real. La nota se calcula igual.
          </Nota>
        ) : null}
        {!acceso.premium ? (
          <Nota>{acceso.puedeSimulacro ? 'Plan gratis: te queda 1 simulacro este mes.' : 'Plan gratis: ya has hecho el simulacro de este mes.'}</Nota>
        ) : null}
        <Boton titulo={hechos.length ? 'Nuevo simulacro' : 'Hacer mi primer simulacro'} style={{ marginTop: 12 }} onPress={empezar} />
      </Tarjeta>

      {hechos.length >= 2 ? (
        <>
          <Subtitulo>Evolución</Subtitulo>
          <Tarjeta>
            <GraficoSimulacros simulacros={estado.simulacros} escala={reglas.escalaNota} referencia={ref.valor} />
          </Tarjeta>
        </>
      ) : null}

      <Subtitulo>Tus simulacros</Subtitulo>
      {hechos.length === 0 ? (
        <Texto suave>Aún no has hecho ninguno. El primero sirve de diagnóstico para ajustar tu plan.</Texto>
      ) : (
        <>
          {mejor != null ? (
            <Nota>
              Mejor nota: {formatoNumero(mejor)} / {reglas.escalaNota} · {ref.esCorte ? 'nota de corte' : 'referencia'} {formatoNumero(ref.valor)}
            </Nota>
          ) : null}
          {hechos.slice(0, 20).map((s, i) => (
            <Tarjeta key={i} style={{ paddingVertical: 12 }}>
              <Fila>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '700', color: t.texto }}>
                    {deISO(s.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </Text>
                  <Nota>
                    {s.aciertos} aciertos · {s.errores} errores · {s.blancos} en blanco
                  </Nota>
                </View>
                <Etiqueta texto={`${formatoNumero(s.nota)} / ${reglas.escalaNota}`} tipo={s.nota >= ref.valor ? 'ok' : 'mal'} />
              </Fila>
            </Tarjeta>
          ))}
        </>
      )}
    </Pantalla>
  );
}
