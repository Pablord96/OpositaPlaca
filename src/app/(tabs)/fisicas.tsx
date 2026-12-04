import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { CampoFecha } from '@/components/campo-fecha';
import { CampoTexto } from '@/components/campo-texto';
import { CabeceraPestana } from '@/components/cabecera';
import { Pantalla } from '@/components/pantalla';
import { SelectorCuerpo } from '@/components/selector-cuerpo';
import { Boton, Etiqueta, Fila, Nota, Subtitulo, Tarjeta, Texto } from '@/components/ui';
import {
  aptoGC,
  formatoMarca,
  leerMarca,
  minimoGC,
  pruebasDe,
  puntosPN,
  resumenFisico,
  tramoEdad,
  type PruebaGC,
  type PruebaPN,
} from '@/domain/baremos';
import { formatoFechaCorta, formatoNumero, hoy } from '@/domain/fechas';
import { useAcceso } from '@/hooks/use-acceso';
import { useTema } from '@/hooks/use-tema';
import { useAppStore, useCuerpoActual } from '@/store/app-store';

const esPN = (p: PruebaPN | PruebaGC): p is PruebaPN => 'cinco' in p;

export default function Fisicas() {
  const t = useTema();
  const { cuerpo, estado } = useCuerpoActual();
  const perfil = useAppStore((s) => s.perfil);
  const guardarMarca = useAppStore((s) => s.guardarMarca);
  const borrarMarca = useAppStore((s) => s.borrarMarca);
  const acceso = useAcceso(cuerpo);
  const pruebas = pruebasDe(cuerpo, perfil.sexo);
  const resumen = resumenFisico(cuerpo, perfil, estado.marcas);

  const [pruebaId, setPruebaId] = useState(pruebas[0].id);
  const [valor, setValor] = useState('');
  const [fecha, setFecha] = useState(hoy());
  const prueba = pruebas.find((p) => p.id === pruebaId) ?? pruebas[0];
  const leido = leerMarca(prueba.unidad, valor);

  const guardar = () => {
    if (Number.isNaN(leido)) return;
    guardarMarca(cuerpo, { prueba: prueba.id, valor: leido, fecha });
    setValor('');
  };

  const confirmarBorrado = (id: string) =>
    Alert.alert('Borrar marca', '¿Seguro que quieres borrar esta marca?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Borrar', style: 'destructive', onPress: () => borrarMarca(cuerpo, id) },
    ]);

  return (
    <Pantalla>
      <CabeceraPestana titulo="Pruebas físicas" />
      <SelectorCuerpo />

      {acceso.baremoFisico ? (
        <Tarjeta destacada>
          <Fila>
            <Texto style={{ flex: 1 }}>{resumen.texto}</Texto>
            <Etiqueta
              texto={{ 'sin-datos': 'Sin datos', supera: 'Supera', 'por-debajo': 'Por debajo', eliminado: 'Eliminado', apto: 'Apto', 'no-apto': 'No apto' }[resumen.estado]}
              tipo={resumen.estado === 'sin-datos' ? 'neutro' : resumen.ok ? 'ok' : 'mal'}
            />
          </Fila>
        </Tarjeta>
      ) : (
        <Tarjeta destacada>
          <Texto>En el plan gratis registras tus marcas. Con la suscripción ves tus puntos o si eres apto según tu baremo.</Texto>
          <Boton titulo="Ver planes" variante="secundario" style={{ marginTop: 10 }} onPress={() => router.push('/suscripcion')} />
        </Tarjeta>
      )}
      <Nota>
        {cuerpo === 'PN'
          ? `Baremo de Policía Nacional para ${perfil.sexo === 'H' ? 'hombres' : 'mujeres'}: puntos de 0 a 10 por prueba, media mínima 5.`
          : `Baremo de Guardia Civil apto o no apto para ${perfil.sexo === 'H' ? 'hombres' : 'mujeres'} de ${['menos de 35', '35 a 39', '40 o más'][tramoEdad(perfil.edad)]} años.`}
      </Nota>

      {pruebas.map((p) => {
        const marcas = estado.marcas.filter((m) => m.prueba === p.id).sort((a, b) => (a.fecha < b.fecha ? -1 : 1));
        const ultima = marcas.at(-1);
        let etiqueta: { texto: string; tipo: 'ok' | 'mal' } | null = null;
        let detalle: string;
        if (esPN(p)) {
          detalle = `5 pts: ${formatoMarca(p.unidad, p.cinco)} · 10 pts: ${formatoMarca(p.unidad, p.diez)}`;
          if (ultima && acceso.baremoFisico) {
            const r = puntosPN(p, ultima.valor);
            etiqueta = r.eliminado ? { texto: 'Eliminado', tipo: 'mal' } : { texto: `${formatoNumero(r.puntos, 1)} pts`, tipo: r.puntos >= 5 ? 'ok' : 'mal' };
          }
        } else {
          detalle = `Tu mínimo: ${formatoMarca(p.unidad, minimoGC(p, perfil.edad))}${p.menosEsMejor ? ' o menos' : ' o más'}`;
          if (ultima && acceso.baremoFisico) {
            const ok = aptoGC(p, ultima.valor, perfil.edad);
            etiqueta = { texto: ok ? 'Apto' : 'No apto', tipo: ok ? 'ok' : 'mal' };
          }
        }
        return (
          <Tarjeta key={p.id}>
            <Fila>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', fontSize: 16, color: t.texto }}>{p.nombre}</Text>
                <Nota>{acceso.baremoFisico ? detalle : `${marcas.length} marcas registradas`}</Nota>
              </View>
              <Text style={{ fontSize: 20, fontWeight: '800', color: t.texto, fontVariant: ['tabular-nums'] }}>
                {ultima ? formatoMarca(p.unidad, ultima.valor) : '–'}
              </Text>
              {etiqueta ? <Etiqueta texto={etiqueta.texto} tipo={etiqueta.tipo} /> : null}
            </Fila>
            {marcas.length > 0 ? (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                {marcas.slice(-6).map((m) => (
                  <Pressable
                    key={m.id}
                    onLongPress={() => confirmarBorrado(m.id)}
                    accessibilityHint="Mantén pulsado para borrar"
                    style={{ backgroundColor: t.fondo, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 }}>
                    <Text style={{ fontSize: 12, color: t.suave }}>
                      {formatoFechaCorta(m.fecha)} · {formatoMarca(p.unidad, m.valor)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : null}
          </Tarjeta>
        );
      })}

      <Subtitulo>Registrar marca</Subtitulo>
      <Tarjeta>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
          {pruebas.map((p) => {
            const sel = p.id === prueba.id;
            return (
              <Pressable
                key={p.id}
                accessibilityRole="radio"
                accessibilityState={{ selected: sel }}
                onPress={() => setPruebaId(p.id)}
                style={{ borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1.5, borderColor: sel ? t.acento : t.linea, backgroundColor: sel ? t.acentoSuave : 'transparent' }}>
                <Text style={{ color: sel ? t.acento : t.texto, fontWeight: '600', fontSize: 13 }}>{p.nombre}</Text>
              </Pressable>
            );
          })}
        </View>
        <CampoTexto
          etiqueta={prueba.unidad === 't' ? 'Tiempo (mm:ss)' : prueba.unidad === 'rep' ? 'Repeticiones' : 'Segundos'}
          value={valor}
          onChangeText={setValor}
          keyboardType={prueba.unidad === 't' ? 'numbers-and-punctuation' : 'decimal-pad'}
          placeholder={prueba.unidad === 't' ? '3:15' : prueba.unidad === 'rep' ? '12' : '9,8'}
        />
        {valor && Number.isNaN(leido) ? <Nota>Marca no válida.</Nota> : null}
        <CampoFecha etiqueta="Fecha" valor={fecha} maximo={new Date()} onCambio={setFecha} />
        <Boton titulo="Guardar marca" disabled={Number.isNaN(leido)} onPress={guardar} />
      </Tarjeta>
      <Nota>
        La app registra marcas y no prescribe entrenamientos. Consulta a un médico antes de entrenar y contrasta los baremos con
        el anexo de tu convocatoria.
      </Nota>
    </Pantalla>
  );
}
