import type { ReactNode } from 'react';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ESPACIO, useTema } from '@/hooks/use-tema';

/** Contenedor con scroll para las pantallas de las pestañas. */
/** `conCabecera`: la pantalla ya tiene cabecera de navegación y no necesita el margen superior. */
export function Pantalla({ children, conCabecera }: { children: ReactNode; conCabecera?: boolean }) {
  const t = useTema();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.fondo }}
      contentContainerStyle={{
        paddingHorizontal: ESPACIO.l,
        paddingTop: (conCabecera ? 0 : insets.top) + ESPACIO.m,
        paddingBottom: insets.bottom + ESPACIO.xl * 2,
      }}>
      {children}
    </ScrollView>
  );
}
