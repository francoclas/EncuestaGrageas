-- Registro de asistentes a la presentación de Grageas.
create table if not exists registrations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact_channel text not null check (contact_channel in ('email', 'whatsapp')),
  email text,
  phone text,
  wants_calendar boolean default false,
  -- Último hito de recordatorio ya enviado (7, 3, 1 o 0 días antes). Null =
  -- todavía no se le mandó ningún recordatorio. Evita reenviar el mismo hito.
  last_reminder_milestone int,
  created_at timestamptz default now()
);

-- Config del evento en una sola fila editable (id=1), para poder cambiar la
-- fecha desde el Table Editor de Supabase sin redeployar el código. La
-- landing y el cron de recordatorios leen de acá.
create table if not exists event_config (
  id int primary key default 1,
  event_name text not null default 'Presentación de Grageas',
  event_date timestamptz, -- null hasta que se confirme la fecha
  event_end_date timestamptz, -- null = se asumen 2hs de duración
  location text not null default 'A confirmar',
  description text not null default ''
);

-- Fila única de config, para poder hacer upsert por id=1 desde el Table Editor.
-- Fecha confirmada: miércoles 30/09/2026, 18:30hs (America/Argentina/Buenos_Aires).
insert into event_config (id, event_name, event_date, location, description)
values (
  1,
  'Lanzamiento de Grageas',
  '2026-09-30T18:30:00-03:00',
  'Hotel Dazzler · Salón Ceibos',
  '"La pugna entre el éxito profesional y la vida personal" — reflexiones breves para decisiones profundas, de Washington Otero.'
)
on conflict (id) do nothing;

-- Si la tabla ya existía de antes (sin fecha) y hay que cargarla ahora sin
-- perder otros datos, correr en cambio:
-- update event_config set event_name = 'Lanzamiento de Grageas',
--   event_date = '2026-09-30T18:30:00-03:00',
--   location = 'Hotel Dazzler · Salón Ceibos',
--   description = '"La pugna entre el éxito profesional y la vida personal" — reflexiones breves para decisiones profundas, de Washington Otero.'
-- where id = 1;
