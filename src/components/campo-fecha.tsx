import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';

import { aISO, deISO } from '@/domain/fechas';
import { useTema } from '@/hooks/use-tema';

import { estilos } from './ui';

interface Props {
  etiqueta: string;
  valor: string | null;
  onCambio: (fecha: string) => void;
  minimo?: Date;
  maximo?: Date;
}

/** Selector de fecha nativo. En Android se abre como diálogo; en iOS, en línea. */
export function CampoFecha({ etiqueta, valor, onCambio, minimo, maximo }: Props) {
  const t = useTema();
  const [abierto, setAbierto] = useState(false);
  const fecha = valor ? deISO(valor) : new Date();
  const texto = valor
    ? fecha.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'Elegir fecha';

  const alCambiar = (e: DateTimePickerEvent, d?: Date) => {
    if (Platform.OS === 'android') setAbierto(false);
    if (e.type === 'set' && d) onCambio(aISO(d));
  };

  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={[estilos.nota, { color: t.suave, fontWeight: '600' }]}>{etiqueta}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${etiqueta}: ${texto}`}
        onPress={() => setAbierto((a) => !a)}
        style={{ borderWidth: 1.5, borderColor: t.linea, borderRadius: 10, padding: 12, backgroundColor: t.tarjeta }}>
        <Text style={[estilos.texto, { color: valor ? t.texto : t.suave }]}>{texto}</Text>
      </Pressable>
      {abierto ? (
        <DateTimePicker
          value={fecha}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          locale="es-ES"
          minimumDate={minimo}
          maximumDate={maximo}
          accentColor={t.acento}
          onChange={alCambiar}
        />
      ) : null}
    </View>
  );
}
