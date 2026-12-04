import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useSyncExternalStore } from 'react';
import { useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { iniciarCompras } from '@/lib/compras';
import { useAppStore } from '@/store/app-store';

SplashScreen.preventAutoHideAsync();

const suscribirHidratacion = (aviso: () => void) => useAppStore.persist.onFinishHydration(aviso);
const estaHidratado = () => useAppStore.persist.hasHydrated();

/** Espera a que el estado guardado en el móvil se haya cargado. */
const useHidratado = () => useSyncExternalStore(suscribirHidratacion, estaHidratado);

export default function RootLayout() {
  const oscuro = useColorScheme() === 'dark';
  const hidratado = useHidratado();
  const altaCompletada = useAppStore((s) => s.altaCompletada);

  useEffect(() => {
    iniciarCompras().catch(() => {
      // Sin tienda disponible (Expo Go o sin claves): la app sigue en modo gratis.
    });
  }, []);

  useEffect(() => {
    if (hidratado) SplashScreen.hideAsync();
  }, [hidratado]);

  if (!hidratado) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={oscuro ? DarkTheme : DefaultTheme}>
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerBackButtonDisplayMode: 'minimal' }}>
          <Stack.Protected guard={!altaCompletada}>
            <Stack.Screen name="alta" options={{ headerShown: false }} />
          </Stack.Protected>
          <Stack.Protected guard={altaCompletada}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="test" options={{ headerShown: false, presentation: 'fullScreenModal', gestureEnabled: false }} />
            <Stack.Screen name="suscripcion" options={{ title: 'Suscripción', presentation: 'modal' }} />
            <Stack.Screen name="calendario" options={{ title: 'Calendario' }} />
            <Stack.Screen name="perfil" options={{ title: 'Perfil' }} />
            <Stack.Screen name="tema" options={{ title: 'Tema' }} />
            <Stack.Screen name="lengua" options={{ title: 'Ortografía' }} />
            <Stack.Screen
              name="dia"
              options={{
                headerShown: false,
                presentation: 'formSheet',
                sheetAllowedDetents: [0.5, 0.9],
                sheetGrabberVisible: true,
                sheetCornerRadius: 24,
              }}
            />
          </Stack.Protected>
        </Stack>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
