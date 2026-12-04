import { Pressable, StyleSheet, Text, View } from 'react-native';

import { REGLAS } from '@/domain/reglas';
import { CUERPOS } from '@/domain/tipos';
import { useTema } from '@/hooks/use-tema';
import { useAppStore } from '@/store/app-store';

/**
 * Cambia entre Policía Nacional y Guardia Civil. Solo aparece si el usuario
 * prepara los dos. Al cambiar, cambia todo: progreso, repaso, marcas y fecha.
 */
export function SelectorCuerpo() {
  const t = useTema();
  const actual = useAppStore((s) => s.cuerpoActual);
  const cuerpos = useAppStore((s) => s.cuerpos);
  const cambiar = useAppStore((s) => s.cambiarCuerpo);
  const activos = CUERPOS.filter((c) => cuerpos[c].activo);
  if (activos.length < 2) return null;

  return (
    <View style={[estilos.contenedor, { backgroundColor: t.linea }]} accessibilityRole="tablist">
      {activos.map((c) => {
        const sel = c === actual;
        const color = t.oscuro ? REGLAS[c].colores.principalOscuro : REGLAS[c].colores.principal;
        return (
          <Pressable
            key={c}
            accessibilityRole="tab"
            accessibilityState={{ selected: sel }}
            onPress={() => cambiar(c)}
            style={[estilos.boton, sel && { backgroundColor: t.tarjeta }]}>
            <Text style={[estilos.texto, { color: sel ? color : t.suave }]}>{REGLAS[c].nombre}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flexDirection: 'row', borderRadius: 999, padding: 3, marginBottom: 16 },
  boton: { flex: 1, borderRadius: 999, paddingVertical: 9, alignItems: 'center' },
  texto: { fontWeight: '700', fontSize: 14 },
});
