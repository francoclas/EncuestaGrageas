/** Formatea una fecha ISO en español rioplatense, ej: "jueves 18 de septiembre de 2026, 19:00 hs". */
export function formatEventDateEs(iso: string): string {
  const date = new Date(iso);
  const datePart = new Intl.DateTimeFormat("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(date);
  const timePart = new Intl.DateTimeFormat("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(date);
  return `${datePart}, ${timePart} hs`;
}

/**
 * Solo la hora, en formato 24hs (ej: "18:30"), zona horaria del evento
 * (Montevideo). Usada en el copy de los recordatorios ("te esperamos a las
 * 18:30..."), no en la landing — no toca `formatEventDateEs` de arriba.
 */
export function formatEventTimeEs(iso: string): string {
  return new Intl.DateTimeFormat("es-UY", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "America/Montevideo",
  }).format(new Date(iso));
}
