-- Esquema inicial de Oposita Placa.
--
-- Regla clave: Policía Nacional y Guardia Civil son independientes. Toda tabla
-- de progreso lleva la columna `cuerpo` y una clave foránea a `usuario_cuerpos`,
-- así cada fila pertenece a un único cuerpo y nunca se mezcla con el otro.
-- Lo único compartido es `perfiles.sexo` y `perfiles.edad` (baremo físico).
--
-- El proyecto de Supabase debe crearse en una región de la UE (RGPD).

create type public.cuerpo_id as enum ('PN', 'GC');
create type public.sexo as enum ('H', 'M');

-- ---------------------------------------------------------------------------
-- Contenido (lectura para usuarios autenticados; escritura solo con service role)
-- ---------------------------------------------------------------------------

-- Reglas de cada convocatoria como datos, para actualizarlas con cada BOE sin publicar versión.
create table public.convocatorias (
  id bigint generated always as identity primary key,
  cuerpo public.cuerpo_id not null,
  anio smallint not null,
  vigente boolean not null default false,
  reglas jsonb not null,               -- opciones, penalización, escala, bloques, simulacro...
  nota_corte numeric(6, 2),
  fuente_boe text,
  created_at timestamptz not null default now(),
  unique (cuerpo, anio)
);
create unique index convocatorias_una_vigente on public.convocatorias (cuerpo) where vigente;

create table public.baremos_fisicos (
  id bigint generated always as identity primary key,
  convocatoria_id bigint not null references public.convocatorias on delete cascade,
  sexo public.sexo not null,
  prueba text not null,                -- circuito, dominadas, m1000, coordinacion...
  datos jsonb not null,                -- PN: marcas de 0, 5 y 10 puntos; GC: mínimos por tramo de edad
  unique (convocatoria_id, sexo, prueba)
);

create table public.preguntas (
  id text primary key,
  cuerpo public.cuerpo_id not null,
  bloque smallint not null,
  tema smallint,
  comun boolean not null default false, -- tema común a los dos cuerpos (solo informativo)
  enunciado text not null,
  opciones text[] not null,
  correcta smallint not null,
  explicacion text not null,
  fuente text,                          -- examen oficial (año) o redacción propia
  activa boolean not null default true,
  revisada_at timestamptz,
  created_at timestamptz not null default now(),
  check (correcta >= 0 and correcta < cardinality(opciones)),
  check ((cuerpo = 'PN' and cardinality(opciones) = 3) or (cuerpo = 'GC' and cardinality(opciones) = 4))
);
create index preguntas_cuerpo_bloque on public.preguntas (cuerpo, bloque) where activa;

create table public.preguntas_ortografia (
  id text primary key,
  enunciado text not null,
  opciones text[] not null,
  correcta smallint not null,
  explicacion text not null,
  activa boolean not null default true,
  check (correcta >= 0 and correcta < cardinality(opciones))
);

-- Alertas de convocatoria revisadas a mano a partir del BOE.
create table public.alertas (
  id bigint generated always as identity primary key,
  cuerpo public.cuerpo_id not null,
  titulo text not null,
  texto text not null,
  url_boe text,
  publicada_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Datos del usuario
-- ---------------------------------------------------------------------------

-- Compartido entre cuerpos: solo sexo y edad, para el baremo físico.
create table public.perfiles (
  id uuid primary key references auth.users on delete cascade,
  sexo public.sexo not null,
  edad smallint not null check (edad between 16 and 70),
  consentimiento_datos_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Un registro por usuario y cuerpo. Aquí vive la fecha de examen de cada cuerpo.
create table public.usuario_cuerpos (
  user_id uuid not null references public.perfiles on delete cascade,
  cuerpo public.cuerpo_id not null,
  activo boolean not null default true,
  fecha_examen date,
  created_at timestamptz not null default now(),
  primary key (user_id, cuerpo)
);

create table public.respuestas (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  cuerpo public.cuerpo_id not null,
  pregunta_id text not null,
  acierto boolean not null,
  modo text not null check (modo in ('simulacro', 'bloque', 'ortografia', 'repaso')),
  respondida_at timestamptz not null default now(),
  foreign key (user_id, cuerpo) references public.usuario_cuerpos on delete cascade
);
create index respuestas_usuario on public.respuestas (user_id, cuerpo, respondida_at desc);

create table public.repaso (
  user_id uuid not null,
  cuerpo public.cuerpo_id not null,
  pregunta_id text not null,
  racha smallint not null default 0 check (racha between 0 and 2),
  vence date not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, cuerpo, pregunta_id),
  foreign key (user_id, cuerpo) references public.usuario_cuerpos on delete cascade
);

create table public.simulacros (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  cuerpo public.cuerpo_id not null,
  fecha date not null,
  nota numeric(6, 2) not null,
  aciertos smallint not null,
  errores smallint not null,
  blancos smallint not null,
  duracion_s integer,
  created_at timestamptz not null default now(),
  foreign key (user_id, cuerpo) references public.usuario_cuerpos on delete cascade
);
create index simulacros_usuario on public.simulacros (user_id, cuerpo, fecha);

create table public.marcas_fisicas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  cuerpo public.cuerpo_id not null,
  prueba text not null,
  valor numeric(8, 2) not null check (valor > 0),
  fecha date not null,
  created_at timestamptz not null default now(),
  foreign key (user_id, cuerpo) references public.usuario_cuerpos on delete cascade
);
create index marcas_usuario on public.marcas_fisicas (user_id, cuerpo, prueba, fecha);

create table public.ortografia_intentos (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  cuerpo public.cuerpo_id not null,
  errores smallint not null,
  fecha date not null,
  foreign key (user_id, cuerpo) references public.usuario_cuerpos on delete cascade
);

-- Espejo de los derechos de RevenueCat. Lo escribe solo el webhook (service role).
create table public.suscripciones (
  user_id uuid primary key references public.perfiles on delete cascade,
  derechos text[] not null default '{}',
  expira_at timestamptz,
  updated_at timestamptz not null default now()
);

create table public.reportes_error (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.perfiles on delete cascade,
  pregunta_id text not null,
  mensaje text not null check (char_length(mensaje) between 3 and 1000),
  estado text not null default 'pendiente' check (estado in ('pendiente', 'revisado', 'corregido', 'descartado')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Seguridad a nivel de fila
-- ---------------------------------------------------------------------------

alter table public.convocatorias enable row level security;
alter table public.baremos_fisicos enable row level security;
alter table public.preguntas enable row level security;
alter table public.preguntas_ortografia enable row level security;
alter table public.alertas enable row level security;
alter table public.perfiles enable row level security;
alter table public.usuario_cuerpos enable row level security;
alter table public.respuestas enable row level security;
alter table public.repaso enable row level security;
alter table public.simulacros enable row level security;
alter table public.marcas_fisicas enable row level security;
alter table public.ortografia_intentos enable row level security;
alter table public.suscripciones enable row level security;
alter table public.reportes_error enable row level security;

-- Contenido: lectura para cualquier usuario con sesión.
create policy "leer convocatorias" on public.convocatorias for select to authenticated using (true);
create policy "leer baremos" on public.baremos_fisicos for select to authenticated using (true);
create policy "leer preguntas" on public.preguntas for select to authenticated using (activa);
create policy "leer ortografía" on public.preguntas_ortografia for select to authenticated using (activa);
create policy "leer alertas" on public.alertas for select to authenticated using (true);

-- Datos propios: cada usuario solo ve y cambia lo suyo.
create policy "perfil propio" on public.perfiles for all to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "cuerpos propios" on public.usuario_cuerpos for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "respuestas propias" on public.respuestas for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "repaso propio" on public.repaso for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "simulacros propios" on public.simulacros for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "marcas propias" on public.marcas_fisicas for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "ortografía propia" on public.ortografia_intentos for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "ver mi suscripción" on public.suscripciones for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "crear reportes" on public.reportes_error for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "ver mis reportes" on public.reportes_error for select to authenticated
  using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- Datos de las convocatorias 2026 (contrastar con el BOE de la próxima convocatoria)
-- ---------------------------------------------------------------------------

insert into public.convocatorias (cuerpo, anio, vigente, reglas, nota_corte, fuente_boe) values
  ('PN', 2026, true,
   '{"opciones":3,"penalizacion":0.5,"escalaNota":10,"notaMinima":5,"simulacro":{"preguntas":100,"minutos":50},"bloques":["Ciencias jurídicas","Ciencias sociales","Materias técnico-científicas"],"temas":44}',
   null, 'BOE-A-2026-15055'),
  ('GC', 2026, true,
   '{"opciones":4,"penalizacion":0.3333,"escalaNota":100,"notaMinima":50,"simulacro":{"preguntas":100,"minutos":60},"bloques":["Ciencias jurídicas","Materias socioculturales","Materias técnico-científicas"],"temas":25,"ortografiaElimina":6}',
   76.46, 'Resolución 160/38243/2026');
