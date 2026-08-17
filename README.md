# Grageas — landing de presentación

Landing de registro para la presentación del libro **Grageas**, de Washington Otero.

## Stack

- Next.js (App Router) + Tailwind
- Supabase (tabla `registrations` + `event_config`)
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

## Base de datos

Correr `supabase/schema.sql` en el SQL editor de Supabase. Crea:

- `registrations`: cada persona anotada.
- `event_config`: fila única (id=1) con nombre/fecha/lugar/descripción del
  evento — se edita desde el Table Editor de Supabase cuando se confirme la
  fecha real, sin redeployar nada.

## Recordatorios automáticos

`vercel.json` define un cron diario que pega a `/api/send-reminders`. Ese
endpoint manda un mensaje a los registrados cuando faltan 7, 3 o 1 día(s), y
el día del evento — usando el canal que cada uno eligió al registrarse.
Protegido con `CRON_SECRET` si está seteado.

## Deploy

Sin dominio propio — el evento es temporal (~1 mes), así que alcanza con el
subdominio gratuito de Vercel (`*.vercel.app`). No comprar dominio salvo que
después lo quieran reusar para algo permanente del libro.

## Paleta

Definida en `app/globals.css`: crema (`#f8f3ee`) para el hero, negro cálido
(`#1c1a17`) para la card del formulario, dorado (`#cda349` / `#dbb865` hover)
como acento principal (título, línea divisoria, botón, bordes de input), y
azul (`#0365a1`) reservado a detalles puntuales (badge "Presentación de
libro", ícono de confirmación) para no competir con el dorado.

## Pendiente antes de producción

- Cargar la fecha confirmada (miércoles 30/09/2026, 18:30hs, Hotel Dazzler ·
  Salón Ceibos) en la tabla `event_config` real de Supabase — ya está en el
  seed de `supabase/schema.sql` y en `DEFAULT_EVENT` (`lib/config.ts`) como
  respaldo, pero la fuente de verdad en producción es la fila de Supabase.
- Verificar un dominio propio en Resend (por ahora manda desde
  `onboarding@resend.dev`, solo válido para pruebas).
- Dar de alta el número de WhatsApp Business en Meta Business Suite y, para
  mensajes que arranca el negocio (confirmación, recordatorios), crear una
  plantilla aprobada — Meta no deja mandar texto libre fuera de una
  conversación iniciada por el usuario. Ver comentario en `lib/whatsapp.ts`.
