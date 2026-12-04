import { Text, TextInput, View, type TextInputProps } from 'react-native';

import { useTema } from '@/hooks/use-tema';

import { estilos } from './ui';

export function CampoTexto({ etiqueta, ...props }: TextInputProps & { etiqueta: string }) {
  const t = useTema();
  return (
    <View style={{ marginBottom: 12, flex: 1 }}>
      <Text style={[estilos.nota, { color: t.suave, fontWeight: '600' }]}>{etiqueta}</Text>
      <TextInput
        accessibilityLabel={etiqueta}
        placeholderTextColor={t.suave}
        style={[estilos.texto, { borderWidth: 1.5, borderColor: t.linea, borderRadius: 10, padding: 12, color: t.texto, backgroundColor: t.tarjeta }]}
        {...props}
      />
    </View>
  );
}
