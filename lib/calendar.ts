import { createEvent, DateArray } from "ics";
import { EventInfo } from "./config";

const DEFAULT_DURATION_MS = 2 * 60 * 60 * 1000; // 2hs

function resolveRange(event: EventInfo): { start: Date; end: Date } | null {
  if (!event.date) return null;
  const start = new Date(event.date);
  const end = event.endDate
    ? new Date(event.endDate)
    : new Date(start.getTime() + DEFAULT_DURATION_MS);
  return { start, end };
}

function toGCalUtc(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
}

/** Link "Agregar a Google Calendar", sin backend ni OAuth. Null si todavía no hay fecha. */
export function buildGoogleCalendarUrl(event: EventInfo): string | null {
  const range = resolveRange(event);
  if (!range) return null;

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.name,
    dates: `${toGCalUtc(range.start)}/${toGCalUtc(range.end)}`,
    details: event.description,
    location: event.location,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function toDateArray(date: Date): DateArray {
  return [
    date.getUTCFullYear(),
    date.getUTCMonth() + 1,
    date.getUTCDate(),
    date.getUTCHours(),
    date.getUTCMinutes(),
  ];
}

/** Contenido de un archivo .ics para adjuntar al email de confirmación. Null si no hay fecha. */
export function buildIcsContent(event: EventInfo): string | null {
  const range = resolveRange(event);
  if (!range) return null;

  const { error, value } = createEvent({
    title: event.name,
    description: event.description,
    location: event.location,
    start: toDateArray(range.start),
    end: toDateArray(range.end),
    startInputType: "utc",
    endInputType: "utc",
    productId: "grageas-presentacion",
  });

  if (error || !value) {
    console.error("No se pudo generar el archivo .ics", error);
    return null;
  }

  return value;
}
