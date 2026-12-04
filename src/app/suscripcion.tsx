import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, View } from 'react-native';
import type { PurchasesPackage } from 'react-native-purchases';

import { Boton, Nota, Opcion, Subtitulo, Tarjeta, Texto } from '@/components/ui';
import { PLANES } from '@/domain/acceso';
import { REGLAS } from '@/domain/reglas';
import { CUERPOS, type CuerpoId } from '@/domain/tipos';
import { comprar, ofertaPara, type OfertaId, paquetesDe, restaurarCompras, useCompras } from '@/lib/compras';
import { ESPACIO, useTema } from '@/hooks/use-tema';
import { useAppStore } from '@/store/app-store';

type Periodo = 'mensual' | 'anual';

export default function Suscripcion() {
  const t = useTema();
  const actual = useAppStore((s) => s.cuerpoActual);
  const configurado = useCompras((s) => s.configurado);
  const [cuerpos, setCuerpos] = useState<CuerpoId[]>([actual]);
  const [periodo, setPeriodo] = useState<Periodo>('anual');
  const [cargados, setCargados] = useState<{ oferta: OfertaId; paquetes: PurchasesPackage[] } | null>(null);

  const oferta = ofertaPara(cuerpos);
  const cargando = cargados?.oferta !== oferta;
  const paquetes = cargando ? [] : cargados.paquetes;
  useEffect(() => {
    let vivo = true;
    paquetesDe(oferta)
      .catch(() => [])
      .then((p) => vivo && setCargados({ oferta, paquetes: p }));
    return () => {
      vivo = false;
    };
  }, [oferta]);

  const alternar = (c: CuerpoId) =>
    setCuerpos((l) => (l.includes(c) ? (l.length > 1 ? l.filter((x) => x !== c) : l) : [...l, c].sort()));

  const plan = PLANES.find((p) => p.cuerpos === cuerpos.length && p.periodo === periodo)!;
  const paquete = paquetes.find((p) => p.packageType === (periodo === 'anual' ? 'ANNUAL' : 'MONTHLY'));

  const suscribirse = async () => {
    if (!paquete) return;
    const r = await comprar(paquete);
    if (r === 'error') Alert.alert('No se pudo completar la compra', 'Inténtalo de nuevo en unos minutos.');
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.fondo }} contentContainerStyle={{ padding: ESPACIO.l, paddingBottom: 48 }}>
      <Texto suave>
        Test ilimitados, simulacros con la penalización real, baremo físico, nota frente al corte y repaso espaciado.
      </Texto>

      <Subtitulo>¿Qué cuerpos quieres desbloquear?</Subtitulo>
      {CUERPOS.map((c) => (
        <Opcion key={c} texto={REGLAS[c].nombre} marcada={cuerpos.includes(c)} onPress={() => alternar(c)} />
      ))}
      <Nota>Preparar los dos cuesta menos que dos suscripciones sueltas.</Nota>

      <Subtitulo>Periodo</Subtitulo>
      {(['anual', 'mensual'] as const).map((p) => {
        const info = PLANES.find((x) => x.cuerpos === cuerpos.length && x.periodo === p)!;
        const pq = paquetes.find((x) => x.packageType === (p === 'anual' ? 'ANNUAL' : 'MONTHLY'));
        return (
          <Opcion
            key={p}
            texto={`${p === 'anual' ? 'Anual' : 'Mensual'} · ${pq?.product.priceString ?? info.precio}`}
            detalle={p === 'anual' ? `Equivale a ${info.equivalenteMes}. Incluye la preparación de la entrevista.` : 'Sin permanencia.'}
            marcada={periodo === p}
            onPress={() => setPeriodo(p)}
          />
        );
      })}

      <Tarjeta destacada style={{ marginTop: ESPACIO.m }}>
        <Text style={{ color: t.texto, fontWeight: '700' }}>
          {cuerpos.map((c) => REGLAS[c].nombre).join(' y ')} · {paquete?.product.priceString ?? plan.precio}
        </Text>
        {plan.incluyeEntrevista ? <Nota>La entrevista llega en la fase 2 y la recibirás sin coste adicional.</Nota> : null}
      </Tarjeta>

      {cargando ? (
        <ActivityIndicator color={t.acento} style={{ marginVertical: 16 }} />
      ) : (
        <Boton titulo="Suscribirme" disabled={!paquete} onPress={suscribirse} style={{ marginTop: 8 }} />
      )}
      {!configurado ? (
        <Nota>Las compras no están disponibles en esta compilación. Hace falta una compilación de desarrollo con las claves de RevenueCat.</Nota>
      ) : null}
      <View style={{ marginTop: 8 }}>
        <Boton titulo="Restaurar compras" variante="secundario" onPress={() => restaurarCompras().catch(() => false)} />
      </View>
      <Nota>
        La suscripción se renueva automáticamente hasta que la canceles desde los ajustes de tu cuenta de App Store o Google
        Play.
      </Nota>
    </ScrollView>
  );
}
