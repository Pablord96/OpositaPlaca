import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { CabeceraPestana } from '@/components/cabecera';
import { Pantalla } from '@/components/pantalla';
import { SelectorCuerpo } from '@/components/selector-cuerpo';
import { Boton, Etiqueta, Fila, Nota, Subtitulo, Tarjeta, Texto } from '@/components/ui';
import { examenesDe } from '@/data/banco';
import { preguntasQuePuntuan, type ExamenOficial } from '@/domain/examenes';
import { deISO, formatoNumero } from '@/domain/fechas';
import { notaReferencia } from '@/domain/nota';
import { useAcceso } from '@/hooks/use-acceso';
import { useTema } from '@/hooks/use-tema';
import { useCuerpoActual } from '@/store/app-store';

export default function Examenes() {
  const t = useTema();
  const { cuerpo, estado, reglas } = useCuerpoActual();
  const acceso = useAcceso(cuerpo);
  const examenes = examenesDe(cuerpo);
  const ref = notaReferencia(cuerpo);

  // Agrupados por año, del más reciente al más antiguo.
  const porAnio = new Map<number, ExamenOficial[]>();
  for (const e of examenes) porAnio.set(e.anio, [...(porAnio.get(e.anio) ?? []), e]);

  const empezar = (e: ExamenOficial) => {
    if (!acceso.puedeSimulacro) {
      router.push('/suscripcion');
      return;
    }
    router.push({ pathname: '/test', params: { modo: 'simulacro', examen: e.id } });
  };

  return (
    <Pantalla>
      <CabeceraPestana subtitulo="Oficiales" titulo="Exámenes" />
      <SelectorCuerpo />
      <Tarjeta destacada>
        <Texto>
          Haz un examen oficial de {reglas.nombre} completo: las mismas preguntas y en el mismo orden, con {reglas.opciones} opciones,
          el tiempo oficial y la penalización real ({reglas.penalizacionTexto}).
        </Texto>
        <Nota>Las preguntas anuladas por el tribunal se sustituyen por las de reserva. Las respuestas son las de la plantilla definitiva.</Nota>
        {!acceso.premium ? (
          <Nota>{acceso.puedeSimulacro ? 'Plan gratis: te queda 1 examen este mes.' : 'Plan gratis: ya has hecho el examen de este mes.'}</Nota>
        ) : null}
      </Tarjeta>

      {examenes.length === 0 ? (
        <Tarjeta>
          <Text style={{ fontSize: 17, fontWeight: '700', color: t.texto, marginBottom: 6 }}>Aún no hay exámenes cargados</Text>
          <Texto suave>
            Estamos importando los exámenes oficiales de {reglas.nombre} de los últimos 10 años, con sus plantillas de respuestas. En
            cuanto estén, aparecerán aquí ordenados por año.
          </Texto>
          <Boton titulo="Practicar mientras tanto" variante="secundario" style={{ marginTop: 12 }} onPress={() => router.navigate('/estudiar')} />
        </Tarjeta>
      ) : (
        [...porAnio.entries()].map(([anio, lista]) => (
          <View key={anio}>
            <Subtitulo>{anio}</Subtitulo>
            {lista.map((e) => {
              const hechos = estado.simulacros.filter((s) => s.examen === e.id);
              const mejor = hechos.length ? Math.max(...hechos.map((s) => s.nota)) : null;
              return (
                <Pressable key={e.id} accessibilityRole="button" accessibilityLabel={`Empezar examen ${anio}${e.modelo ? ` modelo ${e.modelo}` : ''}`} onPress={() => empezar(e)}>
                  <Tarjeta>
                    <Fila style={{ alignItems: 'flex-start' }}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 16, fontWeight: '700', color: t.texto }}>
                          {e.convocatoria}
                          {e.modelo ? ` · modelo ${e.modelo}` : ''}
                        </Text>
                        <Nota>
                          {deISO(e.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })} ·{' '}
                          {preguntasQuePuntuan(e).length} preguntas · {e.minutos} min
                        </Nota>
                        {e.notaTiempo ? <Nota>{e.notaTiempo}</Nota> : null}
                      </View>
                      {mejor != null ? (
                        <Etiqueta texto={`Mejor: ${formatoNumero(mejor)}`} tipo={mejor >= ref.valor ? 'ok' : 'mal'} />
                      ) : (
                        <Etiqueta texto="Sin hacer" tipo="neutro" />
                      )}
                    </Fila>
                    <Text style={{ color: t.acento, fontWeight: '700', marginTop: 8 }}>
                      {hechos.length ? `Repetir examen (${hechos.length} ${hechos.length === 1 ? 'intento' : 'intentos'})` : 'Empezar examen'}
                    </Text>
                  </Tarjeta>
                </Pressable>
              );
            })}
          </View>
        ))
      )}
    </Pantalla>
  );
}
