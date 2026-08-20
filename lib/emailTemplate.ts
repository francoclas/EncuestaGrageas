import { EventInfo } from "./config";
import { formatEventDateEs } from "./format";

// Sin dependencias server-only (a diferencia de lib/email.ts, que importa
// `resend`): esto lo usa también el preview del editor en /admin/mensaje,
// que corre en el cliente.
export const DEFAULT_CONFIRMATION_EMAIL_BODY = `¡Listo, {{nombre}}!

Confirmamos tu registro para {{evento}}.

Cuándo: {{fecha}}
Dónde: {{lugar}}

Te vamos a ir avisando a medida que se acerque la fecha. ¡Te esperamos!`;

export const CONFIRMATION_EMAIL_VARIABLES = [
  "{{nombre}}",
  "{{evento}}",
  "{{fecha}}",
  "{{lugar}}",
  "{{dias_faltantes}}",
] as const;

export type ConfirmationEmailVars = {
  nombre: string;
  evento: string;
  fecha: string;
  lugar: string;
  diasFaltantes: string;
};

export function buildConfirmationEmailVars(name: string, event: EventInfo): ConfirmationEmailVars {
  const fecha = event.date ? formatEventDateEs(event.date) : "Fecha a confirmar";

  let diasFaltantes = "";
  if (event.date) {
    const diffMs = new Date(event.date).getTime() - Date.now();
    diasFaltantes = String(Math.max(0, Math.ceil(diffMs / (24 * 60 * 60 * 1000))));
  }

  return { nombre: name, evento: event.name, fecha, lugar: event.location, diasFaltantes };
}

export function renderConfirmationEmailBody(template: string, vars: ConfirmationEmailVars): string {
  return template
    .replaceAll("{{nombre}}", vars.nombre)
    .replaceAll("{{evento}}", vars.evento)
    .replaceAll("{{fecha}}", vars.fecha)
    .replaceAll("{{lugar}}", vars.lugar)
    .replaceAll("{{dias_faltantes}}", vars.diasFaltantes);
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Texto plano -> HTML simple: línea en blanco separa párrafos, salto simple = <br/>. Escapa HTML. */
export function confirmationBodyToHtml(text: string): string {
  return text
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, "<br/>")}</p>`)
    .join("\n");
}
