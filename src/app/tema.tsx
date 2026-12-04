import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Linking, Pressable, Text, View } from 'react-native';

import { Pantalla } from '@/components/pantalla';
import { Barra, Boton, Fila, Nota, Subtitulo, Tarjeta, Texto } from '@/components/ui';
import { buscarTema } from '@/data/banco';
import { porcentaje } from '@/domain/nota';
import { nombreTema } from '@/domain/temario';
import { useAcceso } from '@/hooks/use-acceso';
import { useTema } from '@/hooks/use-tema';
import { useCuerpoActual } from '@/store/app-store';

/** Ficha de un tema: resumen, fuentes oficiales, progreso y tests. */
export default function PantallaTema() {
  const t = useTema();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { cuerpo, estado, reglas } = useCuerpoActual();
  const acceso = useAcceso(cuerpo);
  const tema = id ? buscarTema(cuerpo, id) : undefined;

  if (!tema) {
    return (
      <Pantalla conCabecera>
        <Texto>Este tema no está en el temario de {reglas.nombre}.</Texto>
        <Boton titulo="Volver" style={{ marginTop: 12 }} onPress={() => router.back()} />
      </Pantalla>
    );
  }

  const a = estado.temas?.[tema.id];
  const pct = a && a.total ? porcentaje(a.aciertos, a.total) : null;
  const vistas = tema.preguntas.filter((p) => estado.vistas?.[p.id]).length;

  const abrir = (modo: 'dia' | 'tema') => {
    if (acceso.preguntasRestantes <= 0) router.push('/suscripcion');
    else router.push({ pathname: '/test', params: { modo, tema: tema.id } });
  };

  return (
    <Pantalla conCabecera>
      <Stack.Screen options={{ title: nombreTema(tema) }} />
      <Nota>
        {reglas.nombre} · {reglas.bloques[tema.bloque]}
      </Nota>
      <Text accessibilityRole="header" style={{ fontSize: 24, fontWeight: '800', color: t.texto, marginBottom: 12 }}>
        {tema.titulo}
      </Text>

      <Tarjeta destacada>
        <Fila>
          <View style={{ flex: 1 }}>
            <Nota>Tu progreso</Nota>
            <Text style={{ fontSize: 26, fontWeight: '800', color: t.acento }}>{pct == null ? '–' : `${pct} %`}</Text>
            <Nota>
              {vistas} de {tema.preguntas.length} preguntas vistas
            </Nota>
          </View>
        </Fila>
        <View style={{ marginVertical: 10 }}>
          <Barra porcentaje={tema.preguntas.length ? (vistas / tema.preguntas.length) * 100 : 0} />
        </View>
        <Fila style={{ gap: 8 }}>
          <Boton titulo="10 preguntas" style={{ flex: 1 }} onPress={() => abrir('dia')} />
          <Boton titulo="Test de 20" variante="secundario" style={{ flex: 1 }} onPress={() => abrir('tema')} />
        </Fila>
      </Tarjeta>

      <Subtitulo>Resumen</Subtitulo>
      {tema.resumen.map((s, i) => (
        <Tarjeta key={i}>
          <Text style={{ fontSize: 16, fontWeight: '700', color: t.texto, marginBottom: 4 }}>{s.titulo}</Text>
          {s.texto ? <Texto>{s.texto}</Texto> : null}
          {s.puntos?.map((p, k) => (
            <View key={k} style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
              <Text style={{ color: t.acento, fontWeight: '800' }}>•</Text>
              <Text style={{ flex: 1, color: t.texto, fontSize: 15, lineHeight: 22 }}>{p}</Text>
            </View>
          ))}
        </Tarjeta>
      ))}

      {tema.fuentes.length ? (
        <>
          <Subtitulo>Fuentes oficiales</Subtitulo>
          {tema.fuentes.map((f) => (
            <Pressable key={f.url} accessibilityRole="link" onPress={() => Linking.openURL(f.url)}>
              <Tarjeta style={{ paddingVertical: 12 }}>
                <Text style={{ color: t.acento, fontWeight: '700' }}>{f.titulo}</Text>
                <Nota>{f.url.replace(/^https:\/\//, '').split('/')[0]}</Nota>
              </Tarjeta>
            </Pressable>
          ))}
        </>
      ) : null}
      {tema.convocatoria ? <Nota>Según {tema.convocatoria}.</Nota> : null}
      {tema.actualizado ? <Nota>Actualizado el {tema.actualizado.split('-').reverse().join('/')}.</Nota> : null}
    </Pantalla>
  );
}
