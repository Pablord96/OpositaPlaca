# Oposita Placa

App móvil (Android e iOS) para preparar las oposiciones a **Policía Nacional** (Escala Básica) y **Guardia Civil** (Cabos y Guardias): test con la penalización real, simulacros, ortografía, entrenador físico con baremo, repaso espaciado de fallos y nota estimada frente a la nota de corte.

## Regla de oro: cada cuerpo va por separado

Policía Nacional y Guardia Civil son **totalmente independientes**. Cada cuerpo tiene su propio progreso, repaso, estadísticas, marcas físicas, uso del plan gratis y fecha de examen. Lo único compartido es el **sexo** y la **edad**, que se usan para el baremo físico.

Esto se aplica en todas las capas:

- **App**: `useAppStore` guarda `cuerpos.PN` y `cuerpos.GC` por separado (`src/store/app-store.ts`), y hay tests que lo comprueban.
- **Base de datos**: cada tabla de progreso lleva la columna `cuerpo` y una clave foránea a `usuario_cuerpos` (`supabase/migrations`).
- **Suscripciones**: cada cuerpo es un derecho distinto en RevenueCat (`pn`, `gc`).

## Tecnología

| Pieza | Elección |
| --- | --- |
| App | React Native con Expo SDK 58 y TypeScript |
| Navegación | Expo Router (pestañas nativas) |
| Estado local | Zustand, guardado con `expo-sqlite/kv-store` |
| Backend | Supabase en región UE (Auth, Postgres con RLS) |
| Suscripciones | RevenueCat (`react-native-purchases`) |
| Compilación y publicación | EAS Build, EAS Submit y EAS Update |
| Tests | Jest con `jest-expo` |

## Puesta en marcha

```bash
npm install
cp .env.example .env.local   # rellena Supabase y RevenueCat (opcional para empezar)
npx expo start
```

Sin claves, la app funciona entera en local con el banco de preguntas de ejemplo y en modo gratis. En desarrollo, la pantalla Perfil tiene interruptores para simular una suscripción.

RevenueCat y el selector de fecha usan código nativo, así que para probar compras hace falta una compilación de desarrollo:

```bash
npx eas-cli@latest build --profile development --platform android   # o ios
```

## Comandos

```bash
npm run typecheck   # TypeScript
npm run lint        # ESLint (config de Expo)
npm test            # tests de la lógica de dominio y del almacén
```

## Estructura

```
src/
  app/            Pantallas (Expo Router)
    (tabs)/       Inicio, Estudiar, Físicas, Repaso, Perfil
    alta.tsx      Alta inicial: cuerpos, sexo, edad y fechas
    test.tsx      Test por bloque, simulacro, ortografía y repaso
    suscripcion.tsx  Planes y compra
  domain/         Lógica pura y testeada: reglas, notas, baremos, repaso, acceso
  data/           Banco de preguntas de ejemplo
  store/          Estado de la app, separado por cuerpo
  lib/            Clientes de Supabase y RevenueCat
  components/     Componentes de interfaz
  hooks/          Tema por cuerpo y permisos de acceso
supabase/migrations/  Esquema de la base de datos con RLS
docs/PLAN.md      Plan de trabajo hasta la publicación
```

## Temario y preguntas

Las preguntas son propias, escritas a partir del temario y la legislación publicados. La app no incluye exámenes oficiales. Cada tema es un JSON en `src/data/temario/` (`PN-T01.json`, `GC-T12.json`...) con el formato de `src/domain/temario.ts`: título, bloque, fuentes oficiales, resumen por secciones y preguntas con explicación y referencia. Para cargarlos:

```bash
node scripts/cargar-temario.mjs <carpeta-con-los-json>
npm test   # valida cada tema con validarTema
```

Ortografía, gramática (formato de Guardia Civil) y psicotécnicos (un banco por cuerpo) se cargan igual con `node scripts/cargar-bancos.mjs <carpeta>`, con el formato de `src/domain/bancos.ts`.

Los simulacros se generan a partir del temario con el formato oficial de cada cuerpo (número de preguntas, tiempo y penalización), repartidos entre todos los temas y empezando por las preguntas no vistas. Mientras un cuerpo no tenga temario cargado, la app muestra temas de ejemplo y lo indica.

## Publicación

1. `npx eas-cli@latest init` para crear el proyecto en EAS (añade `extra.eas.projectId` a `app.json`).
2. `npx eas-cli@latest update:configure` para activar EAS Update.
3. Define las variables `EXPO_PUBLIC_*` en EAS para cada entorno.
4. `npx eas-cli@latest build --profile production --platform all`.
5. `npx eas-cli@latest submit --profile production --platform all`.
6. Correcciones de JavaScript sin pasar por tienda: `npx eas-cli@latest update --channel production`.

Los pasos detallados y lo que falta están en [docs/PLAN.md](docs/PLAN.md).
