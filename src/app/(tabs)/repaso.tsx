import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { CabeceraPestana } from '@/components/cabecera';
import { Pantalla } from '@/components/pantalla';
import { SelectorCuerpo } from '@/components/selector-cuerpo';
import { Boton, Nota, Subtitulo, Tarjeta } from '@/components/ui';
import { buscarPregunta, buscarTema, esPreguntaCuerpo } from '@/data/banco';
import { nombreTema } from '@/domain/temario';
import { formatoFechaCorta, hoy } from '@/domain/fechas';
import { ACIERTOS_PARA_SALIR, pendientes } from '@/domain/repaso';
import type { EntradaRepaso } from '@/domain/tipos';
import { useTema } from '@/hooks/use-tema';
import { useCuerpoActual } from '@/store/app-store';

export default function Repaso() {
  const t = useTema();
  const { cuerpo, estado, reglas } = useCuerpoActual();
  const fecha = hoy();
  const { hoy: deHoy, proximos } = pendientes(estado.repaso, fecha);

  const temaDe = (id: string) => {
    const tm = buscarTema(cuerpo, id);
    return tm ? `${nombreTema(tm)} · ${tm.titulo}` : null;
  };

  const fila = ([id, e]: [string, EntradaRepaso]) => {
    const p = buscarPregunta(cuerpo, id);
    if (!p) return null;
    const etiqueta = esPreguntaCuerpo(p)
      ? p.tema
        ? (temaDe(p.tema) ?? reglas.nombre)
        : p.bloque != null
          ? reglas.bloques[p.bloque]
          : reglas.nombre
      : 'Psicotécnicos';
    return (
      <Tarjeta key={id} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', gap: 3 }} accessibilityLabel={`${e.racha} de ${ACIERTOS_PARA_SALIR} aciertos seguidos`}>
          {Array.from({ length: ACIERTOS_PARA_SALIR }, (_, i) => (
            <View key={i} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: i < e.racha ? t.acento : t.linea }} />
          ))}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 12, color: t.acento, fontWeight: '700' }}>{etiqueta}</Text>
          <Text numberOfLines={2} style={{ color: t.texto }}>
            {p.enunciado}
          </Text>
        </View>
        <Text style={{ color: t.suave, fontSize: 12 }}>{e.vence <= fecha ? 'Hoy' : formatoFechaCorta(e.vence)}</Text>
      </Tarjeta>
    );
  };

  return (
    <Pantalla>
      <CabeceraPestana titulo="Repaso de fallos" />
      <SelectorCuerpo />
      <Tarjeta destacada style={{ flexDirection: 'row' }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 36, fontWeight: '800', color: t.acento }}>{deHoy.length}</Text>
          <Nota>para repasar hoy</Nota>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 36, fontWeight: '800', color: t.suave }}>{proximos.length}</Text>
          <Nota>programadas</Nota>
        </View>
      </Tarjeta>
      <Nota>
        Cada pregunta fallada vuelve a 1, 3 y 7 días. Sale del repaso cuando la aciertas tres veces seguidas; si fallas, vuelve a
        empezar. El repaso de {reglas.nombre} es independiente del otro cuerpo.
      </Nota>
      {deHoy.length ? (
        <Boton
          titulo={`Repasar ${deHoy.length} ahora`}
          style={{ marginVertical: 8 }}
          onPress={() => router.push({ pathname: '/test', params: { modo: 'repaso' } })}
        />
      ) : (
        <Tarjeta>
          <Text style={{ color: t.suave, textAlign: 'center' }}>Nada pendiente para hoy.</Text>
        </Tarjeta>
      )}
      {deHoy.length ? <Subtitulo>Hoy</Subtitulo> : null}
      {deHoy.map(fila)}
      {proximos.length ? <Subtitulo>Próximos días</Subtitulo> : null}
      {proximos.map(fila)}
    </Pantalla>
  );
}
