import { Pressable, Text, View } from 'react-native';

import type { Sexo } from '@/domain/tipos';
import { useTema } from '@/hooks/use-tema';

import { estilos } from './ui';

export function SelectorSexo({ valor, onCambio }: { valor: Sexo; onCambio: (s: Sexo) => void }) {
  const t = useTema();
  return (
    <View style={{ marginBottom: 12, flex: 1 }}>
      <Text style={[estilos.nota, { color: t.suave, fontWeight: '600' }]}>Sexo (baremo físico)</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {(['H', 'M'] as const).map((s) => {
          const sel = valor === s;
          return (
            <Pressable
              key={s}
              accessibilityRole="radio"
              accessibilityState={{ selected: sel }}
              onPress={() => onCambio(s)}
              style={{ flex: 1, padding: 12, borderRadius: 10, borderWidth: 1.5, alignItems: 'center', borderColor: sel ? t.acento : t.linea, backgroundColor: sel ? t.acentoSuave : t.tarjeta }}>
              <Text style={{ color: sel ? t.acento : t.texto, fontWeight: '600' }}>{s === 'H' ? 'Hombre' : 'Mujer'}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
