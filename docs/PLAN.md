# Plan de trabajo

Objetivo: publicar el MVP en App Store y Google Play antes de la primavera de 2027, a tiempo para quien prepara el examen de Guardia Civil (julio) y el de Policía Nacional (septiembre).

## Fase 0. Base del proyecto (este PR)

- [x] Proyecto Expo SDK 58 con TypeScript, Expo Router y pestañas nativas, solo Android e iOS.
- [x] Lógica de dominio pura y testeada: reglas por cuerpo, nota con penalización real, estrategia de penalización, baremos físicos de PN (puntos) y GC (apto por sexo y edad), repaso espaciado 1, 3 y 7 días, límites del plan gratis.
- [x] Estado local separado por cuerpo, guardado en el móvil.
- [x] Pantallas: alta, inicio, estudiar, test y simulacro, físicas, repaso, perfil y suscripción.
- [x] Esquema de Supabase con RLS y clave foránea por cuerpo en todas las tablas de progreso.
- [x] Integración de RevenueCat (derechos, ofertas, compra y restaurar).
- [x] Perfiles de EAS Build (development, preview, production), EAS Submit y canales de EAS Update.

## Fase 1. Cuentas y servicios (1 a 2 semanas)

- [ ] Crear el proyecto de Supabase en región UE (Fráncfort o Irlanda) y aplicar la migración.
- [ ] Inicio de sesión: Sign in with Apple (obligatorio en iOS si hay otros proveedores), Google y correo con enlace mágico.
- [ ] Sincronizar el estado local con Supabase al iniciar sesión (subida inicial y después escritura en segundo plano). Local primero: la app funciona sin conexión.
- [ ] Crear apps en App Store Connect y Google Play Console con el identificador definitivo (ahora `com.opositaplaca.app`, a confirmar).
- [ ] Configurar RevenueCat:
  - Productos: `op_pn_mensual`, `op_pn_anual`, `op_gc_mensual`, `op_gc_anual`, `op_dos_mensual`, `op_dos_anual`.
  - Derechos: `pn`, `gc` y `entrevista` (este último solo en los anuales).
  - Ofertas: `pn`, `gc` y `dos`, cada una con `$rc_monthly` y `$rc_annual`.
  - Webhook a una Edge Function de Supabase que actualice `suscripciones`.
- [ ] `eas init`, `eas update:configure` y variables de entorno en EAS.

## Fase 2. Contenido real (en paralelo, la parte más larga)

- [x] Temario propio por cuerpo (`src/domain/temario.ts`), validación, script `scripts/cargar-temario.mjs`, preguntas del día y simulacros generados con formato oficial. Sin exámenes oficiales.
- [x] Simulacros reales: examen oficial completo, en su orden, con su tiempo y su penalización; las anuladas se sustituyen por las de reserva.
- [ ] Cargar los exámenes oficiales de los últimos 10 años de cada cuerpo, con su plantilla definitiva.
- [ ] Clasificar por bloque las preguntas oficiales para el test por bloque.
- [ ] Explicación propia de cada respuesta oficial.
- [ ] Banco de ortografía y gramática con el formato de GC.
- [ ] Descarga del banco por cuerpo y caché local (sustituye a `src/data/preguntas-ejemplo.ts`).
- [ ] Leer reglas y baremos de las tablas `convocatorias` y `baremos_fisicos` en lugar de los valores locales.
- [ ] Sustituir la interpolación por debajo de 5 puntos de PN por la tabla completa del Anexo II.
- [ ] Contrastar todos los baremos y reglas con el BOE de la convocatoria 2027.
- [ ] Botón «Reportar error» en cada pregunta (tabla `reportes_error`) con respuesta en 48 h.

## Fase 3. Cierre del MVP (2 a 3 semanas)

- [ ] Alertas de convocatoria con notificaciones push (`expo-notifications`), revisadas a mano a partir del BOE.
- [ ] Controlar el límite gratis también en el servidor (hoy solo se controla en la app).
- [ ] Textos legales: política de privacidad, términos, consentimiento explícito para datos de salud (marcas físicas) y borrado de cuenta desde la app (obligatorio en las dos tiendas).
- [ ] Icono, pantalla de inicio y capturas para las tiendas.
- [ ] Analítica de las métricas del documento de producto (simulacro semanal, activación, retención D30, conversión).
- [ ] Pruebas con opositores reales vía `preview` (TestFlight y prueba interna de Google Play).

## Fase 4. Publicación

- [ ] `eas build --profile production --platform all` y `eas submit`.
- [ ] Revisión de Apple y Google (prever una o dos rondas por las suscripciones).
- [ ] Lanzamiento coordinado con el anuncio de la OEP.

## Fuera del MVP

Simulador de entrevista con IA, psicotécnicos completos, plan de estudio automático, ranking entre usuarios, inglés de GC, planes de entrenamiento guiados y Policía Local.

## Decisiones tomadas

- **Cada cuerpo, un derecho de RevenueCat.** El plan de un cuerpo tiene un producto por cuerpo con el mismo precio. Así la tienda sabe qué desbloquear sin lógica extra en el servidor, y pasar de uno a dos cuerpos es un cambio de suscripción normal con prorrateo.
- **El plan gratis cuenta por cuerpo.** Quien prepara los dos tiene 20 preguntas al día y un simulacro al mes en cada uno, coherente con que los cuerpos sean independientes.
- **La pregunta de ortografía es común, el repaso no.** El banco de ortografía es uno solo, pero si fallas la misma pregunta en PN y en GC, cada cuerpo la repasa por su cuenta.
- **Local primero.** Todo funciona sin conexión; Supabase sincroniza cuando hay sesión.
- **Simulacro con el banco de ejemplo.** Mientras el banco tenga menos de 100 preguntas, el simulacro usa las que hay y ajusta el tiempo en proporción.

## Dudas abiertas para Pablo

- Identificador de la app y nombre en tienda (ahora `com.opositaplaca.app` y «Oposita Placa»).
- Cuenta de Apple Developer y de Google Play: ¿personal o de empresa?
- ¿Quién redacta y revisa el banco de preguntas?
