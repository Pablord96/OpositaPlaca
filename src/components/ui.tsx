import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { ESPACIO, RADIO, useTema } from '@/hooks/use-tema';

export function Titulo({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  const t = useTema();
  return <Text style={[estilos.titulo, { color: t.texto }, style]}>{children}</Text>;
}

export function Subtitulo({ children }: { children: ReactNode }) {
  const t = useTema();
  return <Text style={[estilos.subtitulo, { color: t.texto }]}>{children}</Text>;
}

export function Texto({ children, suave, style }: { children: ReactNode; suave?: boolean; style?: StyleProp<TextStyle> }) {
  const t = useTema();
  return <Text style={[estilos.texto, { color: suave ? t.suave : t.texto }, style]}>{children}</Text>;
}

export function Nota({ children }: { children: ReactNode }) {
  const t = useTema();
  return <Text style={[estilos.nota, { color: t.suave }]}>{children}</Text>;
}

export function Tarjeta({ children, destacada, style }: { children: ReactNode; destacada?: boolean; style?: StyleProp<ViewStyle> }) {
  const t = useTema();
  return (
    <View style={[estilos.tarjeta, { backgroundColor: destacada ? t.acentoSuave : t.tarjeta }, style]}>{children}</View>
  );
}

type BotonProps = Omit<PressableProps, 'children' | 'style'> & {
  titulo: string;
  variante?: 'principal' | 'secundario';
  style?: StyleProp<ViewStyle>;
};

export function Boton({ titulo, variante = 'principal', disabled, style, ...resto }: BotonProps) {
  const t = useTema();
  const principal = variante === 'principal';
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      style={({ pressed }) => [
        estilos.boton,
        principal
          ? { backgroundColor: t.cabecera }
          : { backgroundColor: 'transparent', borderColor: t.acento, borderWidth: 1.5 },
        (pressed || disabled) && { opacity: disabled ? 0.45 : 0.8 },
        style,
      ]}
      {...resto}>
      <Text style={[estilos.botonTexto, { color: principal ? '#fff' : t.acento }]}>{titulo}</Text>
    </Pressable>
  );
}

export function Etiqueta({ texto, tipo }: { texto: string; tipo: 'ok' | 'mal' | 'neutro' }) {
  const t = useTema();
  const color = tipo === 'ok' ? t.ok : tipo === 'mal' ? t.mal : t.suave;
  const fondo = tipo === 'ok' ? t.okFondo : tipo === 'mal' ? t.malFondo : t.linea;
  return (
    <View style={[estilos.etiqueta, { backgroundColor: fondo }]}>
      <Text style={[estilos.etiquetaTexto, { color }]}>{texto}</Text>
    </View>
  );
}

export function Barra({ porcentaje }: { porcentaje: number }) {
  const t = useTema();
  return (
    <View style={[estilos.barra, { backgroundColor: t.linea }]}>
      <View style={{ width: `${Math.max(0, Math.min(100, porcentaje))}%`, height: '100%', backgroundColor: t.acento, borderRadius: 999 }} />
    </View>
  );
}

export function Fila({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[estilos.fila, style]}>{children}</View>;
}

export function Opcion({
  texto,
  detalle,
  marcada,
  onPress,
  letra,
}: {
  texto: string;
  detalle?: string;
  marcada?: boolean;
  onPress: () => void;
  letra?: string;
}) {
  const t = useTema();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: !!marcada }}
      onPress={onPress}
      style={[
        estilos.opcion,
        { backgroundColor: t.tarjeta, borderColor: marcada ? t.acento : t.linea },
        marcada && { backgroundColor: t.acentoSuave },
      ]}>
      <View style={[estilos.opcionMarca, { borderColor: marcada ? t.acento : t.linea, backgroundColor: marcada ? t.acento : 'transparent' }]}>
        <Text style={{ color: marcada ? '#fff' : t.suave, fontWeight: '700' }}>{letra ?? (marcada ? '✓' : '')}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[estilos.texto, { color: t.texto, fontWeight: '600' }]}>{texto}</Text>
        {detalle ? <Text style={[estilos.nota, { color: t.suave, marginTop: 2 }]}>{detalle}</Text> : null}
      </View>
    </Pressable>
  );
}

export const estilos = StyleSheet.create({
  titulo: { fontSize: 26, fontWeight: '700', marginBottom: ESPACIO.m },
  subtitulo: { fontSize: 18, fontWeight: '700', marginTop: ESPACIO.l, marginBottom: ESPACIO.s },
  texto: { fontSize: 16, lineHeight: 22 },
  nota: { fontSize: 13, lineHeight: 18, marginVertical: ESPACIO.xs },
  tarjeta: { borderRadius: RADIO.m, padding: ESPACIO.l, marginBottom: ESPACIO.m, borderCurve: 'continuous' },
  boton: { minHeight: 50, borderRadius: RADIO.s, alignItems: 'center', justifyContent: 'center', paddingHorizontal: ESPACIO.l, borderCurve: 'continuous' },
  botonTexto: { fontSize: 16, fontWeight: '700' },
  etiqueta: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' },
  etiquetaTexto: { fontSize: 13, fontWeight: '700' },
  barra: { height: 8, borderRadius: 999, overflow: 'hidden', flex: 1 },
  fila: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: ESPACIO.m },
  opcion: { flexDirection: 'row', alignItems: 'center', gap: ESPACIO.m, padding: ESPACIO.m, borderRadius: RADIO.s, borderWidth: 1.5, marginBottom: ESPACIO.s },
  opcionMarca: { width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
});
