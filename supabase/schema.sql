-- Registro de asistentes al lanzamiento de Grageas.
create table if not exists registrations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact_channel text not null check (contact_channel in ('email', 'whatsapp')),
  email text,
  phone text, -- con código de país incluido, ej. +598991234567
  wants_calendar boolean default false,
  -- Última fecha (calendario, America/Montevideo) en la que se le mandó un
  -- recordatorio a este registro. Null = todavía no se le mandó ninguno.
  -- Evita mandar dos recordatorios el mismo día si el cron corre más de una vez.
  last_reminder_sent date,
  created_at timestamptz default now()
);

-- Config del evento en una sola fila editable (id=1), para poder cambiar la
-- fecha desde el Table Editor de Supabase sin redeployar el código. La
-- landing y el cron de recordatorios leen de acá.
--
-- `description` y `event_end_date` no estaban en el schema mínimo del brief,
-- pero ya los usa el código existente (link de Google Calendar, adjunto .ics,
-- copy de los emails) — se mantienen para no romper esas integraciones.
create table if not exists event_config (
  id int primary key default 1,
  event_name text not null default 'Lanzamiento de Grageas',
  event_date timestamptz not null, -- fecha/hora real del evento
  event_end_date timestamptz, -- null = se asumen 2hs de duración
  location text not null default 'Hotel Dazzler · Salón Ceibos',
  description text not null default ''
);

-- Fila única de config. Fecha confirmada: miércoles 30/09/2026, 18:30hs (America/Montevideo).
insert into event_config (id, event_name, event_date, location, description)
values (
  1,
  'Lanzamiento de Grageas',
  '2026-09-30T18:30:00-03:00',
  'Hotel Dazzler · Salón Ceibos',
  '"La pugna entre el éxito profesional y la vida personal" — reflexiones breves para decisiones profundas, de Washington Otero.'
)
on conflict (id) do nothing;

-- =========================================================================
-- Row Level Security
-- =========================================================================
-- El anon key va a quedar expuesto en el navegador (lo usa el panel de admin
-- para loguearse contra Supabase Auth), así que TODAS las tablas necesitan
-- políticas explícitas una vez habilitado RLS — nada queda abierto por
-- default. El backend (API routes de Next.js) sigue escribiendo con la
-- service role key, que ignora RLS por completo, así que estas políticas
-- solo importan para accesos hechos directamente con el anon key.

alter table registrations enable row level security;

-- El formulario público inserta un registro sin estar logueado.
create policy "public can insert registrations"
  on registrations for insert
  to anon
  with check (true);

-- Los datos de los registrados (nombre, email, teléfono) solo los puede leer
-- el admin logueado — nunca el público.
create policy "authenticated can read registrations"
  on registrations for select
  to authenticated
  using (true);

alter table event_config enable row level security;

-- Fecha/lugar del evento no es sensible: la landing la muestra públicamente.
create policy "anyone can read event config"
  on event_config for select
  using (true);

-- Sin política de insert/update/delete en ninguna de las dos tablas: solo el
-- service role (backend y script de administración) puede escribir.

-- Cuerpo editable del email de confirmación (panel /admin/mensaje). Null =
-- todavía no se editó, se usa el default hardcodeado en lib/email.ts.
alter table event_config
  add column if not exists confirmation_email_body text;

-- Calendario de días en los que se manda recordatorio a todos los
-- registrados (panel /admin/mensaje). Fecha calendario absoluta, no "días
-- antes" relativo — más simple de mostrar en un calendario visual y de
-- razonar para el admin. La excepción del día del evento ("¡Hoy es el
-- día!") no depende de esta tabla, se maneja aparte en el cron.
create table if not exists reminder_schedule (
  id uuid primary key default gen_random_uuid(),
  reminder_date date not null unique,
  enabled boolean default true
);

alter table reminder_schedule enable row level security;

create policy "authenticated can read reminder_schedule"
  on reminder_schedule for select
  to authenticated
  using (true);

-- Sin política de insert/update/delete: solo el service role (backend)
-- escribe, mismo patrón que `registrations` y `event_config`.
