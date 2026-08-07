-- ============================================================================
--  CONVERTIRTE EN ADMIN
--
--  Corré esto DESPUÉS de haberte registrado en la app con tu email.
--  Es el único paso que se hace a mano: no hay forma de que alguien se
--  auto-ascienda desde la interfaz (el trigger `proteger_rol` lo impide).
--
--  Cambiá el email de abajo por el tuyo y ejecutá en el SQL Editor.
-- ============================================================================

update public.profiles
   set rol = 'admin'
 where email = 'CAMBIAR@POR-TU-EMAIL.com';

-- Verificá que quedó bien:
select email, nombre, rol from public.profiles order by created_at;
