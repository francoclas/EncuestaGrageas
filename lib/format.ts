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
