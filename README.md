# Grageas — landing de presentación

Landing de registro para la presentación del libro **Grageas**, de Washington Otero.

## Stack

- Next.js (App Router) + Tailwind
- Supabase (tablas `registrations` + `event_config`, RLS, Auth para el admin)
- Resend (emails)
- Meta WhatsApp Cloud API (mensajes)
- Vercel Cron (recordatorios automáticos)

## Setup local

```bash
npm install
cp .env.example .env.local   # completar con las credenciales reales
npm run dev
```

Sin las env vars de Supabase configuradas, la app sigue funcionando (fecha del
evento "a confirmar", formulario intenta registrar pero avisa que falta
configurar el backend) — útil para maquetar el diseño sin depender del
backend todavía.

## Setup de Supabase desde cero

1. Crear el proyecto en [supabase.com](https://supabase.com) (New Project).
   Anotar la región cercana a Uruguay/Argentina si da la opción.
2. **SQL Editor** → pegar y correr todo `supabase/schema.sql`. Crea:
   - `registrations`: cada persona anotada (con RLS: cualquiera puede
     insertar, solo un usuario logueado puede leer).
   - `event_config`: fila única (id=1) con nombre/fecha/lugar/descripción del
     evento, ya cargada con la fecha real (miércoles 30/09/2026, 18:30hs,
     Hotel Dazzler · Salón Ceibos) — editable después desde el Table Editor
     sin redeployar nada (RLS: lectura pública, escritura solo service role).
3. **Project Settings → API** → copiar `Project URL`, `anon public` key y
   `service_role` key a `.env.local` (`NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`). El
   `service_role` key nunca se expone al cliente — hace bypass de RLS, así
   que solo lo usan las API routes del backend.
4. **Authentication → Sign In / Providers** → desactivar "Allow new users to
   sign up" (self-signup apagado — el único usuario admin se crea a mano).
5. Crear el usuario admin, por cualquiera de las dos vías:
   - **Dashboard:** Authentication → Users → Add user → Create new user
     (email + password, marcar "Auto Confirm User").
   - **Script:** `node --env-file=.env.local scripts/create-admin-user.mjs admin@ejemplo.com "contraseñaSegura123"`
     (requiere `NEXT_PUBLIC_SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` ya en
     `.env.local`).

## Panel de admin (backend)

Solo la capa de datos — el frontend del panel se resuelve aparte.

- `POST /api/admin/login` — `{ email, password }`, inicia sesión contra
  Supabase Auth y deja la cookie de sesión puesta.
- `POST /api/admin/logout` — cierra la sesión.
- `GET /api/admin/registrations` — protegido; devuelve
  `{ registrations: [...], countsByDay: [{ date, count }, ...] }` (conteo
  agrupado por `created_at::date`, calculado en el server a partir de la
  lista completa).
- `proxy.ts` (el archivo que reemplaza a `middleware.ts` desde Next.js 16)
  protege todo lo que empiece con `/admin/*` y `/api/admin/*`: sin sesión
  válida, las rutas de API devuelven 401 y las páginas redirigen a
  `/admin/login`. `/admin/login` y `/api/admin/login` quedan afuera de esa
  protección a propósito (si no, nadie podría loguearse).
- Cada handler además vuelve a validar la sesión por su cuenta con
  `supabase.auth.getUser()` — no depende solo del proxy como única barrera.

## Recordatorios automáticos

`vercel.json` define un cron diario que pega a `/api/send-reminders`. Cada
corrida:

1. Lee `event_date` de `event_config`. Si es null o ya pasó, no hace nada.
2. Calcula los días restantes (en huso horario de Montevideo, no UTC).
3. Le manda a cada registro cuyo `last_reminder_sent` no sea la fecha de hoy
   un mensaje por su `contact_channel`: "Faltan X días...", "Falta 1
   día..." o, el día del evento, "¡Hoy es el día! Te esperamos a las 18:30
   en Hotel Dazzler · Salón Ceibos".
4. Actualiza `last_reminder_sent` a hoy para cada uno al que le mandó algo,
   así no se duplica si el cron corre dos veces el mismo día.

Ojo: esto manda un mensaje **todos los días** desde que alguien se registra
hasta el evento (no solo en hitos como 7/3/1 día) — así lo pidió el brief,
pero si el registro abre con mucha anticipación puede acumular bastantes
mensajes de WhatsApp contra el límite gratis de 1000/mes. Si eso preocupa,
la mitigación más simple es abrir el registro pocas semanas antes del evento.

Protegido con `CRON_SECRET` si está seteado (Vercel lo manda solo si la env
var existe en el proyecto).

## Deploy

Sin dominio propio — el evento es temporal (~1 mes), así que alcanza con el
subdominio gratuito de Vercel (`*.vercel.app`). No comprar dominio salvo que
después lo quieran reusar para algo permanente del libro.

## Paleta

Definida en `app/globals.css`: crema (`#f8f3ee`) para el hero, negro cálido
(`#1c1a17`) para la card del formulario, dorado (`#cda349` / `#dbb865` hover)
como acento principal (título, línea divisoria, botón, bordes de input), y
azul (`#0365a1`) reservado a detalles puntuales (ícono de confirmación) para
no competir con el dorado.

## Nota sobre el contrato de `/api/register`

El brief de backend describe el payload en snake_case (`contact_channel`,
`wants_calendar`). El frontend ya construido manda camelCase
(`contactChannel`, `wantsCalendar`) — como el frontend estaba fuera de
scope acá, se mantuvo tal cual está y no se tocó `lib/validation.ts` ni
`components/RegistrationForm.tsx`. La columna de Supabase sigue siendo
`contact_channel` (snake_case), la conversión pasa en `app/api/register/route.ts`.

## Pendiente antes de producción

- Correr `supabase/schema.sql` en el proyecto real y cargar `.env.local` con
  sus credenciales (ver "Setup de Supabase desde cero" arriba) — sin esto
  nada de lo de esta sección funciona todavía, solo se degrada con gracia.
- Crear el usuario admin (dashboard o `scripts/create-admin-user.mjs`).
- Verificar un dominio propio en Resend (por ahora manda desde
  `onboarding@resend.dev`, solo válido para pruebas).
- Dar de alta el número de WhatsApp Business en Meta Business Suite y, para
  mensajes que arranca el negocio (confirmación, recordatorios), crear una
  plantilla aprobada — Meta no deja mandar texto libre fuera de una
  conversación iniciada por el usuario. Ver comentario en `lib/whatsapp.ts`.
