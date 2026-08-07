# Turnos de clases particulares

App para que los alumnos reserven clases y la profesora administre horarios y precios.

Next.js 16 (App Router) · TypeScript · Supabase · Tailwind v4 · deploy en Netlify.

---

## Puesta en marcha

Son 6 pasos. Hacelos en orden. Tardan unos 20 minutos la primera vez.

### 1. Crear el proyecto en Supabase

1. Entrá a **https://supabase.com** y hacé clic en **Start your project**. Creá la cuenta (podés usar tu cuenta de GitHub o tu email).
2. Ya adentro, botón verde **New project**.
3. Completá:
   - **Name**: `clases-particulares` (o lo que quieras)
   - **Database Password**: hacé clic en **Generate a password** y **guardala en algún lado**. No la vas a necesitar para esta app, pero si la perdés no se puede recuperar.
   - **Region**: elegí `South America (São Paulo)` si estás en Argentina — es la más cercana y hace que la app responda más rápido.
   - **Plan**: Free.
4. **Create new project**. Tarda 1 o 2 minutos en aprovisionarse. Esperá a que el cartel de "Setting up project" desaparezca.

### 2. Crear las tablas

1. En el menú de la izquierda, **SQL Editor** (ícono de terminal).
2. Botón **New query** (o **+**).
3. Abrí el archivo [`supabase/01_esquema.sql`](supabase/01_esquema.sql) de este proyecto, copiá **todo** el contenido y pegalo en el editor.
4. Botón **Run** (abajo a la derecha, o `Ctrl+Enter`).
5. Tiene que decir **Success. No rows returned**. Si sale un error en rojo, copiámelo y lo arreglamos.

> Este script crea las tablas, las reglas de seguridad y las funciones. Está escrito para poder correrse más de una vez sin romper nada, así que si tenés dudas de si te salió, corrélo de nuevo.

### 3. Configurar el login por email

Por defecto Supabase le manda un mail de confirmación a cada persona que se registra. Para probar en tu máquina eso es un estorbo, y en producción el servicio de mail gratuito de Supabase tiene un límite muy bajo.

1. Menú izquierdo: **Authentication**.
2. Submenú **Sign In / Providers** (en algunas versiones se llama **Providers**).
3. Entrá a **Email**.
4. Buscá el switch **Confirm email** y **apagalo**.
5. **Save**.

Con eso, cuando alguien se registra entra directo. Si algún día querés activar la confirmación, la app ya lo contempla: muestra un cartel diciendo "revisá tu mail".

### 4. Conectar la app con Supabase

1. Menú izquierdo, abajo del todo: **Project Settings** (el engranaje).
2. Entrá a **API Keys**.
3. Vas a ver dos datos que necesitás:
   - **Project URL** — algo como `https://abcdefghijkl.supabase.co`
   - **Publishable key** (en proyectos más viejos figura como **anon** / **public**) — un texto largo que arranca con `sb_publishable_...` o con `eyJ...`
4. Abrí el archivo **`.env.local`** que está en la raíz de este proyecto y pegá los valores después del `=`, sin comillas y sin espacios:

```
NEXT_PUBLIC_SUPABASE_URL=https://abcdefghijkl.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_xxxxxxxxxxxxx
```

5. Guardá el archivo.

> Esta clave es pública a propósito: viaja al navegador y no pasa nada. Lo que protege los datos son las políticas de seguridad que creaste en el paso 2, no la clave. La clave que **no** hay que compartir nunca es la `service_role` / `secret` — esta app no la usa.
>
> `.env.local` está en `.gitignore`, así que no se sube a GitHub.

### 5. Levantar la app en tu máquina

En una terminal, parado en la carpeta del proyecto:

```bash
npm run dev
```

Abrí **http://localhost:3000**. Deberías ver la pantalla de login.

### 6. Convertirte en administradora

El rol de admin no se puede dar desde la interfaz — es a propósito, para que nadie se auto-ascienda.

1. En la app, entrá a **Registrate** y creá tu cuenta con tu email real.
2. Volvé a Supabase → **SQL Editor** → **New query**.
3. Copiá el contenido de [`supabase/02_hacerme_admin.sql`](supabase/02_hacerme_admin.sql), **cambiá el email de ejemplo por el tuyo** y ejecutalo.
4. Volvé a la app, **salí y volvé a entrar**. Ahora vas a ver el panel de administración.

Listo. Publicá un horario desde **Horarios → Publicar un horario** y ya podés reservarlo desde otra cuenta.

---

## Cómo probar que funciona

Registrá una segunda cuenta (podés usar otro email, o el mismo con `+alumno`: `tunombre+alumno@gmail.com` llega a la misma casilla).

Vale la pena verificar estos casos:

| Qué probar | Qué tiene que pasar |
|---|---|
| Reservar un horario | Te lleva a "Mis turnos" con el turno confirmado |
| Ese mismo horario desde la otra cuenta | Ya no aparece en la lista |
| Cancelar un turno a más de 24hs | Se cancela y el horario vuelve a estar disponible |
| Cancelar un turno a menos de 24hs | No aparece el botón; si forzás la acción, la base la rechaza |
| Cambiar el precio default en Configuración | El próximo horario que publiques viene con ese precio |
| Borrar un horario que tiene un turno | Da error pidiéndote cancelar el turno primero |

Para probar la condición de carrera en serio: abrí dos navegadores distintos (uno en incógnito), logueados con dos alumnos, en el mismo horario, y apretá "Reservar" casi al mismo tiempo. Uno reserva; el otro recibe *"Alguien reservó ese horario justo antes que vos"*.

---

## Deploy a Netlify

Cuando esté probado localmente.

### 1. Subir el proyecto a GitHub

En la terminal, parada en la carpeta del proyecto:

```bash
git init && git add -A && git commit -m "primera version"
```

Después entrá a **https://github.com/new**, creá un repositorio **vacío** (sin README, sin .gitignore) llamado por ejemplo `clases-particulares`, y copiá los dos comandos que GitHub te muestra en la sección *"…or push an existing repository"*. Son estos, con tu usuario:

```bash
git remote add origin https://github.com/TU-USUARIO/clases-particulares.git
git branch -M main && git push -u origin main
```

> Tu `.env.local` **no** se sube: está en `.gitignore`. Las claves se cargan aparte, en el paso 3.

### 2. Conectar Netlify al repositorio

1. Entrá a **https://app.netlify.com** y registrate con GitHub.
2. **Add new site → Import an existing project**.
3. Elegí **GitHub**, autorizá el acceso y seleccioná tu repositorio.
4. Netlify va a detectar Next.js solo y completar el comando de build. No cambies nada: el archivo [`netlify.toml`](netlify.toml) del proyecto ya trae la configuración correcta.

### 3. Cargar las variables de entorno — NO SALTEAR

Este es el paso que más se olvida y es la causa número uno de que el primer deploy falle.

**Antes de dar Deploy**, en la misma pantalla buscá **Add environment variables** (si ya deployaste, está en **Site configuration → Environment variables**) y cargá las dos:

| Key | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | lo mismo que tenés en `.env.local` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | lo mismo que tenés en `.env.local` |

### 4. Deploy

Apretá **Deploy**. Tarda unos minutos. Te queda una URL tipo `https://algo-random-123.netlify.app`.

Para cambiarla: **Site configuration → Change site name**.

### 5. Avisarle a Supabase cuál es tu dominio

Volvé a Supabase → **Authentication → URL Configuration** y poné tu URL de Netlify en **Site URL**. Sin esto, los links que Supabase manda por mail apuntan a `localhost`.

De acá en adelante, cada `git push` redeploya solo.

> **Nota técnica.** Next 16 renombró `middleware.ts` a `proxy.ts` y lo pasó al runtime de Node. El runtime de Netlify (`@netlify/plugin-nextjs` 5.15.13+) contempla ese cambio, así que la protección de rutas funciona igual en producción. Si algún día el deploy empieza a dejar entrar sin login, el sospechoso es una versión vieja del plugin.

---

## Cómo está armado

```
supabase/01_esquema.sql   Tablas, seguridad y funciones. La lógica crítica vive acá.
supabase/02_hacerme_admin.sql
netlify.toml              Configuración del deploy

src/proxy.ts              Refresca la sesión y manda al login. (En Next 16 esto
                          antes se llamaba middleware.ts)
src/lib/fechas.ts         Todo el manejo de fechas y zona horaria
src/lib/sesion.ts         exigirSesion() / exigirAdmin()
src/lib/marca.ts          Nombre, materias y teléfono del cartel
src/lib/supabase/         Cliente de Supabase para el servidor

src/components/ui.tsx     Botón, campo, tarjeta, insignia, precio
src/app/globals.css       Paleta y tipografía
src/app/(auth)/           Login y registro
src/app/(alumno)/         Horarios disponibles y mis turnos
src/app/admin/            Panel de la profesora
```

### Diseño

Está calcado del cartel:

| | |
|---|---|
| Fondo crema | `#F3F2F0` — `bg-crema` |
| Tinta (títulos, botones) | `#2B1A24` — `text-tinta` |
| Amarillo | `#F0C24B` — `bg-amarillo` |
| Títulos | **Anton**, mayúscula — clase `.titulo` |
| Texto | **Lato** |
| Etiquetas espaciadas | clase `.epigrafe` |
| Corte diagonal | clase `.cuna-diagonal` |
| Precio resaltado | clase `.resaltado` |

Los colores y las clases están todos en [`src/app/globals.css`](src/app/globals.css); las fuentes se cargan con `next/font` en [`src/app/layout.tsx`](src/app/layout.tsx), o sea que se sirven desde tu propio dominio y no dependen de Google.

Tu nombre, las materias y el teléfono salen de [`src/lib/marca.ts`](src/lib/marca.ts). Si cambia el teléfono, se toca ahí y se actualiza en toda la app.

### Por qué un turno no se puede reservar dos veces

Hay tres barreras, de afuera hacia adentro:

1. **El botón se deshabilita** mientras se envía el formulario. Frena el doble click, nada más.
2. **La función `reservar_turno`** hace `SELECT ... FOR UPDATE` sobre el horario antes de tocar nada. Si dos personas reservan a la vez, la segunda queda esperando y, cuando le toca, ve el horario ya reservado.
3. **El índice `turnos_horario_activo_unico`** es la red final: la base de datos directamente no acepta dos turnos vivos sobre el mismo horario. Aunque el código de la app tuviera un bug, esto no se puede violar.

Escribir en `turnos` solo se puede a través de esas funciones: la tabla no tiene ninguna política de INSERT, UPDATE ni DELETE.

### Zona horaria

Está fijada en **`America/Argentina/Buenos_Aires`** y se define en dos lugares que tienen que coincidir:

- `public.tz_local()` en `supabase/01_esquema.sql` (es la que manda)
- `ZONA` en `src/lib/fechas.ts` (solo se usa para decidir qué mostrar)

---

## Todavía no está (v2)

- Pagos online
- Avisos automáticos por mail o WhatsApp
- Recuperar contraseña olvidada
- Publicar varios horarios de una (por ahora es de a uno)
