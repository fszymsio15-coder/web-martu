-- ============================================================================
--  TURNOS DE CLASES PARTICULARES — esquema completo
--  Pegá TODO este archivo en el SQL Editor de Supabase y ejecutalo una vez.
--  Es idempotente: si lo corrés dos veces no rompe nada.
-- ============================================================================

-- ---------------------------------------------------------------------------
--  Zona horaria de la aplicación.
--  ÚNICO lugar donde se define. Si algún día cambia, editá solo esta función.
-- ---------------------------------------------------------------------------
create or replace function public.tz_local()
returns text
language sql
immutable
as $$ select 'America/Argentina/Buenos_Aires'::text $$;

-- ---------------------------------------------------------------------------
--  Tipos
-- ---------------------------------------------------------------------------
do $$ begin
  create type public.rol_usuario as enum ('admin', 'alumno');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.estado_horario as enum ('disponible', 'reservado', 'bloqueado');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.estado_turno as enum ('reservado', 'completado', 'cancelado');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
--  profiles — datos públicos del usuario. Se llena solo al registrarse.
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  nombre     text not null,
  email      text not null,
  telefono   text,
  rol        public.rol_usuario not null default 'alumno',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
--  horarios — la agenda que publica la profesora
-- ---------------------------------------------------------------------------
create table if not exists public.horarios (
  id          uuid primary key default gen_random_uuid(),
  fecha       date not null,
  hora_inicio time not null,
  hora_fin    time not null,
  precio      numeric(10,2) not null check (precio >= 0),
  estado      public.estado_horario not null default 'disponible',
  notas       text,
  created_at  timestamptz not null default now(),
  constraint horario_rango_valido check (hora_fin > hora_inicio)
);

-- Dos clases nunca se pueden pisar en el tiempo (protege al admin de sí mismo).
-- Un EXCLUDE constraint crea también un índice: si ya existe, Postgres tira
-- duplicate_table (42P07) y no duplicate_object (42710) como las demás
-- constraints de este archivo, así que hace falta capturar los dos códigos.
do $$ begin
  alter table public.horarios add constraint horarios_sin_solapamiento
    exclude using gist (
      tsrange((fecha + hora_inicio)::timestamp, (fecha + hora_fin)::timestamp) with &&
    );
exception when duplicate_object or duplicate_table then null; end $$;

create index if not exists horarios_fecha_idx on public.horarios (fecha, hora_inicio);

-- ---------------------------------------------------------------------------
--  turnos — la reserva de un alumno sobre un horario
-- ---------------------------------------------------------------------------
create table if not exists public.turnos (
  id            uuid primary key default gen_random_uuid(),
  horario_id    uuid not null references public.horarios(id) on delete cascade,
  alumno_id     uuid not null references public.profiles(id) on delete cascade,
  estado        public.estado_turno not null default 'reservado',
  fecha_reserva timestamptz not null default now(),
  cancelado_at  timestamptz,
  cancelado_por uuid references public.profiles(id),
  notas_admin   text
);

-- ####  LA RED DE SEGURIDAD CONTRA DOBLE RESERVA  ####
-- Un horario no puede tener más de UN turno vivo. Esto lo garantiza el motor
-- de la base: aunque dos alumnos hagan click en el mismo milisegundo, uno de
-- los dos INSERT falla. No depende de que el código de la app esté bien.
create unique index if not exists turnos_horario_activo_unico
  on public.turnos (horario_id)
  where estado in ('reservado', 'completado');

create index if not exists turnos_alumno_idx on public.turnos (alumno_id);

-- ---------------------------------------------------------------------------
--  configuracion — fila única, editable desde el panel admin
-- ---------------------------------------------------------------------------
create table if not exists public.configuracion (
  id                   boolean primary key default true check (id),
  precio_default       numeric(10,2) not null default 10000 check (precio_default >= 0),
  duracion_default_min integer       not null default 60 check (duracion_default_min > 0),
  updated_at           timestamptz   not null default now()
);

insert into public.configuracion (id) values (true) on conflict (id) do nothing;

-- ============================================================================
--  FUNCIONES AUXILIARES
-- ============================================================================

-- ¿El usuario que hace este request es admin?
-- SECURITY DEFINER a propósito: si leyera profiles con RLS activo, las propias
-- políticas de profiles la llamarían a ella y se produciría recursión infinita.
create or replace function public.es_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and rol = 'admin'
  );
$$;

-- Convierte (fecha, hora) de pared a un instante real, respetando la zona.
create or replace function public.inicio_utc(p_fecha date, p_hora time)
returns timestamptz
language sql
stable
as $$ select (p_fecha + p_hora) at time zone public.tz_local() $$;

-- ============================================================================
--  TRIGGERS
-- ============================================================================

-- Al registrarse un usuario en auth.users, se le crea el profile automáticamente.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, nombre, email, telefono)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'nombre'), ''), split_part(new.email, '@', 1)),
    new.email,
    nullif(trim(new.raw_user_meta_data ->> 'telefono'), '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Nadie se puede auto-ascender a admin editando su propio perfil.
--
-- El chequeo solo se aplica cuando hay un usuario autenticado detrás del
-- request (auth.uid() no es null): así se bloquea a un alumno logueado que
-- intente tocar su propio rol desde la app, pero no al SQL Editor de
-- Supabase ni a una migración corriendo sin sesión de usuario — que es como
-- se hace admin a la primera persona (ver supabase/02_hacerme_admin.sql).
-- No es un agujero de seguridad: la tabla solo otorga UPDATE al rol
-- "authenticated" (ver GRANT al final de este archivo); sin sesión de app no
-- hay forma de llegar a este trigger salvo con acceso directo a la base,
-- que ya implica control total sobre ella.
create or replace function public.proteger_rol()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.rol is distinct from old.rol
     and auth.uid() is not null
     and not public.es_admin() then
    raise exception 'No podés cambiar el rol de un usuario' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists proteger_rol_trg on public.profiles;
create trigger proteger_rol_trg
  before update on public.profiles
  for each row execute function public.proteger_rol();

-- No dejar borrar un horario que tiene un turno vivo: primero hay que cancelarlo.
-- SECURITY DEFINER para que el chequeo vea TODOS los turnos y no solo los que
-- la RLS le dejaría ver a quien está borrando.
create or replace function public.proteger_horario_con_turnos()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (
    select 1 from public.turnos
    where horario_id = old.id and estado in ('reservado', 'completado')
  ) then
    raise exception 'Ese horario tiene un turno activo. Cancelalo antes de borrarlo.'
      using errcode = 'P0001';
  end if;
  return old;
end;
$$;

drop trigger if exists proteger_horario_trg on public.horarios;
create trigger proteger_horario_trg
  before delete on public.horarios
  for each row execute function public.proteger_horario_con_turnos();

-- ============================================================================
--  RPCs — todas las escrituras sobre turnos pasan por acá.
--  No existe ninguna policy de INSERT/UPDATE/DELETE sobre `turnos`, así que
--  estas funciones son el ÚNICO camino posible para modificar una reserva.
-- ============================================================================

-- ---------------------------------------------------------------------------
--  reservar_turno
-- ---------------------------------------------------------------------------
create or replace function public.reservar_turno(p_horario_id uuid)
returns public.turnos
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid     uuid := auth.uid();
  v_horario public.horarios;
  v_turno   public.turnos;
begin
  if v_uid is null then
    raise exception 'Tenés que iniciar sesión para reservar' using errcode = '42501';
  end if;

  -- FOR UPDATE bloquea la fila. Si dos alumnos reservan a la vez, el segundo
  -- espera acá hasta que el primero termine, y después ve estado = 'reservado'.
  select * into v_horario from public.horarios where id = p_horario_id for update;

  if not found then
    raise exception 'Ese horario no existe' using errcode = 'P0002';
  end if;

  if v_horario.estado <> 'disponible' then
    raise exception 'Ese horario ya no está disponible' using errcode = 'P0001';
  end if;

  if public.inicio_utc(v_horario.fecha, v_horario.hora_inicio) <= now() then
    raise exception 'Ese horario ya pasó' using errcode = 'P0001';
  end if;

  insert into public.turnos (horario_id, alumno_id)
  values (p_horario_id, v_uid)
  returning * into v_turno;

  update public.horarios set estado = 'reservado' where id = p_horario_id;

  return v_turno;
end;
$$;

-- ---------------------------------------------------------------------------
--  cancelar_turno — el alumno necesita 24hs de margen; el admin no.
-- ---------------------------------------------------------------------------
create or replace function public.cancelar_turno(p_turno_id uuid)
returns public.turnos
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid        uuid    := auth.uid();
  v_admin      boolean := public.es_admin();
  v_turno      public.turnos;
  v_horario    public.horarios;
  v_horario_id uuid;
  v_inicio     timestamptz;
begin
  if v_uid is null then
    raise exception 'Tenés que iniciar sesión' using errcode = '42501';
  end if;

  -- IMPORTANTE: siempre se bloquea primero `horarios` y después `turnos`.
  -- reservar_turno y set_bloqueo_horario usan el mismo orden. Si acá se
  -- invirtiera, un admin bloqueando un horario y un alumno cancelándolo al
  -- mismo tiempo se quedarían trabados esperándose mutuamente (deadlock).
  select horario_id into v_horario_id from public.turnos where id = p_turno_id;
  if not found then
    raise exception 'Ese turno no existe' using errcode = 'P0002';
  end if;

  select * into v_horario from public.horarios where id = v_horario_id for update;
  select * into v_turno   from public.turnos   where id = p_turno_id for update;

  if not v_admin and v_turno.alumno_id <> v_uid then
    raise exception 'No podés cancelar un turno que no es tuyo' using errcode = '42501';
  end if;

  -- Se relee después del lock: entre el primer select y este pudo cambiar.
  if v_turno.estado <> 'reservado' then
    raise exception 'Ese turno ya no está activo' using errcode = 'P0001';
  end if;

  v_inicio := public.inicio_utc(v_horario.fecha, v_horario.hora_inicio);

  if not v_admin and v_inicio < now() + interval '24 hours' then
    raise exception 'Solo podés cancelar con más de 24 horas de anticipación'
      using errcode = 'P0001';
  end if;

  update public.turnos
     set estado = 'cancelado', cancelado_at = now(), cancelado_por = v_uid
   where id = p_turno_id
  returning * into v_turno;

  -- Si la clase todavía no pasó, el hueco vuelve a estar a la venta.
  if v_inicio > now() then
    update public.horarios set estado = 'disponible'
     where id = v_horario.id and estado = 'reservado';
  end if;

  return v_turno;
end;
$$;

-- ---------------------------------------------------------------------------
--  completar_turno — solo admin
-- ---------------------------------------------------------------------------
create or replace function public.completar_turno(p_turno_id uuid)
returns public.turnos
language plpgsql
security definer
set search_path = public
as $$
declare v_turno public.turnos;
begin
  if not public.es_admin() then
    raise exception 'Solo el administrador puede hacer esto' using errcode = '42501';
  end if;

  update public.turnos
     set estado = 'completado'
   where id = p_turno_id and estado = 'reservado'
  returning * into v_turno;

  if not found then
    raise exception 'Ese turno no existe o no está reservado' using errcode = 'P0001';
  end if;

  return v_turno;
end;
$$;

-- ---------------------------------------------------------------------------
--  set_bloqueo_horario — solo admin.
--  Bloquear un horario que ya está reservado cancela el turno del alumno,
--  todo dentro de la misma transacción.
-- ---------------------------------------------------------------------------
create or replace function public.set_bloqueo_horario(p_horario_id uuid, p_bloquear boolean)
returns public.horarios
language plpgsql
security definer
set search_path = public
as $$
declare
  v_horario public.horarios;
  v_turno_id uuid;
begin
  if not public.es_admin() then
    raise exception 'Solo el administrador puede hacer esto' using errcode = '42501';
  end if;

  select * into v_horario from public.horarios where id = p_horario_id for update;
  if not found then
    raise exception 'Ese horario no existe' using errcode = 'P0002';
  end if;

  if p_bloquear then
    select id into v_turno_id from public.turnos
     where horario_id = p_horario_id and estado = 'reservado'
     for update;

    if v_turno_id is not null then
      update public.turnos
         set estado = 'cancelado', cancelado_at = now(), cancelado_por = auth.uid()
       where id = v_turno_id;
    end if;

    update public.horarios set estado = 'bloqueado' where id = p_horario_id
    returning * into v_horario;
  else
    if v_horario.estado <> 'bloqueado' then
      raise exception 'Ese horario no está bloqueado' using errcode = 'P0001';
    end if;
    update public.horarios set estado = 'disponible' where id = p_horario_id
    returning * into v_horario;
  end if;

  return v_horario;
end;
$$;

-- ============================================================================
--  ROW LEVEL SECURITY
-- ============================================================================

alter table public.profiles      enable row level security;
alter table public.horarios      enable row level security;
alter table public.turnos        enable row level security;
alter table public.configuracion enable row level security;

-- ---- profiles -------------------------------------------------------------
drop policy if exists "profiles_select_propio"  on public.profiles;
drop policy if exists "profiles_select_admin"   on public.profiles;
drop policy if exists "profiles_update_propio"  on public.profiles;
drop policy if exists "profiles_update_admin"   on public.profiles;

create policy "profiles_select_propio" on public.profiles
  for select to authenticated using (id = auth.uid());

create policy "profiles_select_admin" on public.profiles
  for select to authenticated using (public.es_admin());

create policy "profiles_update_propio" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "profiles_update_admin" on public.profiles
  for update to authenticated using (public.es_admin()) with check (public.es_admin());

-- ---- horarios -------------------------------------------------------------
drop policy if exists "horarios_select_todos" on public.horarios;
drop policy if exists "horarios_admin_todo"   on public.horarios;

create policy "horarios_select_todos" on public.horarios
  for select to authenticated using (true);

create policy "horarios_admin_todo" on public.horarios
  for all to authenticated using (public.es_admin()) with check (public.es_admin());

-- ---- turnos ---------------------------------------------------------------
-- Ojo: SOLO hay policies de SELECT. Escribir se hace por las RPC de arriba.
drop policy if exists "turnos_select_propio" on public.turnos;
drop policy if exists "turnos_select_admin"  on public.turnos;

create policy "turnos_select_propio" on public.turnos
  for select to authenticated using (alumno_id = auth.uid());

create policy "turnos_select_admin" on public.turnos
  for select to authenticated using (public.es_admin());

-- ---- configuracion --------------------------------------------------------
drop policy if exists "config_select_todos" on public.configuracion;
drop policy if exists "config_update_admin" on public.configuracion;

create policy "config_select_todos" on public.configuracion
  for select to authenticated using (true);

create policy "config_update_admin" on public.configuracion
  for update to authenticated using (public.es_admin()) with check (public.es_admin());

-- ============================================================================
--  PERMISOS
-- ============================================================================

grant usage on schema public to authenticated;

grant select                         on public.profiles      to authenticated;
grant update                         on public.profiles      to authenticated;
grant select, insert, update, delete on public.horarios      to authenticated;
grant select                         on public.turnos        to authenticated;
grant select, update                 on public.configuracion to authenticated;

-- Las RPC solo para usuarios logueados, nunca para visitantes anónimos.
revoke all on function public.reservar_turno(uuid)            from public, anon;
revoke all on function public.cancelar_turno(uuid)            from public, anon;
revoke all on function public.completar_turno(uuid)           from public, anon;
revoke all on function public.set_bloqueo_horario(uuid, bool) from public, anon;

grant execute on function public.reservar_turno(uuid)            to authenticated;
grant execute on function public.cancelar_turno(uuid)            to authenticated;
grant execute on function public.completar_turno(uuid)           to authenticated;
grant execute on function public.set_bloqueo_horario(uuid, bool) to authenticated;
grant execute on function public.es_admin()                      to authenticated;
