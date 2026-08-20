export type EventInfo = {
  name: string;
  /** ISO 8601 UTC, or null si la fecha todavía no está confirmada */
  date: string | null;
  /** ISO 8601 UTC, o null (se asume 2hs de duración si hay date pero no endDate) */
  endDate: string | null;
  location: string;
  description: string;
  /** Texto editable desde /admin/mensaje. Null = usar el default de lib/email.ts. */
  confirmationEmailBody: string | null;
};

/**
 * Config de respaldo usada si Supabase no está configurado todavía (desarrollo local)
 * o si la fila de `event_config` no existe. La fuente de verdad en producción es
 * la tabla `event_config` (ver supabase/schema.sql) para poder editar la fecha
 * sin redeployar. Fecha confirmada: miércoles 30/09/2026, 18:30hs (ART).
 */
export const DEFAULT_EVENT: EventInfo = {
  name: "Lanzamiento de Grageas",
  date: "2026-09-30T18:30:00-03:00",
  endDate: null,
  location: "Hotel Dazzler · Salón Ceibos",
  description:
    '"La pugna entre el éxito profesional y la vida personal" — reflexiones breves para decisiones profundas, de Washington Otero.',
  confirmationEmailBody: null,
};

export const BOOK = {
  title: "Grageas",
  subtitle: "La pugna entre el éxito profesional y la vida personal",
  author: "Washington Otero",
};

/** Detalles extra del evento, mostrados como lista en la landing. */
export const EVENT_EXTRAS = [
  "Cada invitado se lleva un ejemplar de Grageas",
  "Obsequio de Grupo Feno",
];

/** Nombre del venue tal como aparece en `event.location`, para linkearlo a un mapa. */
export const VENUE_NAME = "Hotel Dazzler";
export const VENUE_MAP_URL = "https://maps.app.goo.gl/px52N6pxAWTzDnF89";

export const ORGANIZER_EMAIL = process.env.ORGANIZER_EMAIL;
