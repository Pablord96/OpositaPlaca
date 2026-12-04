import { Link } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { useTema } from '@/hooks/use-tema';

/** Avatar circular que abre el perfil. Va arriba a la derecha, como en las apps de iOS y Android. */
export function BotonPerfil() {
  const t = useTema();
  return (
    <Link href="/perfil" asChild>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Perfil"
        hitSlop={8}
        style={({ pressed }) => ({
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: t.acentoSuave,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: pressed ? 0.7 : 1,
        })}>
        <Svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke={t.acento} strokeWidth={2} strokeLinecap="round">
          <Circle cx={12} cy={8} r={4} />
          <Path d="M4 21a8 8 0 0 1 16 0" />
        </Svg>
      </Pressable>
    </Link>
  );
}

/** Cabecera de las pestañas: título grande a la izquierda y perfil a la derecha. */
export function CabeceraPestana({ titulo, subtitulo }: { titulo: string; subtitulo?: string }) {
  const t = useTema();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, gap: 12 }}>
      <View style={{ flex: 1 }}>
        {subtitulo ? <Text style={{ fontSize: 13, fontWeight: '600', color: t.suave, textTransform: 'uppercase', letterSpacing: 0.6 }}>{subtitulo}</Text> : null}
        <Text accessibilityRole="header" style={{ fontSize: 28, fontWeight: '800', color: t.texto }} numberOfLines={1}>
          {titulo}
        </Text>
      </View>
      <BotonPerfil />
    </View>
  );
}
