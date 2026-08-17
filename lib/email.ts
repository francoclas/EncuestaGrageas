import { Resend } from "resend";
import { EventInfo, ORGANIZER_EMAIL } from "./config";
import { formatEventDateEs, formatEventTimeEs } from "./format";

// TODO: una vez verificado el dominio propio en Resend, reemplazar por algo
// como "Grageas <hola@tudominio.com>". onboarding@resend.dev solo funciona
// para pruebas / mientras no haya dominio verificado.
const FROM_ADDRESS = "Grageas <onboarding@resend.dev>";

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("RESEND_API_KEY no configurada, se omite el envío de email.");
    return null;
  }
  return new Resend(apiKey);
}

function eventDateLine(event: EventInfo): string {
  return event.date ? formatEventDateEs(event.date) : "Fecha a confirmar";
}

export async function sendConfirmationEmail(params: {
  to: string;
  name: string;
  event: EventInfo;
  googleCalendarUrl: string | null;
  icsContent: string | null;
}) {
  const resend = getResendClient();
  if (!resend) return;

  const { to, name, event, googleCalendarUrl, icsContent } = params;

  const calendarBlock = googleCalendarUrl
    ? `<p><a href="${googleCalendarUrl}" style="color:#cda349;">Agregar a Google Calendar</a></p>`
    : "";

  const html = `
    <div style="font-family: Georgia, 'Times New Roman', serif; color:#1c1a17; max-width:480px;">
      <h1 style="font-size:22px; margin-bottom:4px;">¡Listo, ${name}!</h1>
      <p>Confirmamos tu registro para <strong>${event.name}</strong>.</p>
      <p><strong>Cuándo:</strong> ${eventDateLine(event)}<br/>
         <strong>Dónde:</strong> ${event.location}</p>
      ${calendarBlock}
      <p>Te vamos a ir avisando a medida que se acerque la fecha. ¡Te esperamos!</p>
    </div>
  `;

  await resend.emails.send({
    from: FROM_ADDRESS,
    to,
    subject: `Confirmamos tu registro — ${event.name}`,
    html,
    attachments: icsContent
      ? [
          {
            filename: "grageas.ics",
            content: Buffer.from(icsContent).toString("base64"),
          },
        ]
      : undefined,
  });
}

// v1: un email por registro, en tiempo real. Si el volumen crece y esto
// satura al organizador, se puede migrar a un resumen diario reusando el
// mismo cron de /api/send-reminders en vez de mandar uno por registro.
export async function sendOrganizerNotification(params: {
  name: string;
  contactChannel: "email" | "whatsapp";
  email: string | null;
  phone: string | null;
  wantsCalendar: boolean;
}) {
  const resend = getResendClient();
  if (!resend || !ORGANIZER_EMAIL) return;

  const { name, contactChannel, email, phone, wantsCalendar } = params;

  const html = `
    <div style="font-family: sans-serif; color:#1c1a17;">
      <h2>Nuevo registro — Grageas</h2>
      <ul>
        <li><strong>Nombre:</strong> ${name}</li>
        <li><strong>Canal preferido:</strong> ${contactChannel}</li>
        ${email ? `<li><strong>Email:</strong> ${email}</li>` : ""}
        ${phone ? `<li><strong>Teléfono:</strong> ${phone}</li>` : ""}
        <li><strong>Quiere agregar a su calendario:</strong> ${wantsCalendar ? "Sí" : "No"}</li>
      </ul>
    </div>
  `;

  await resend.emails.send({
    from: FROM_ADDRESS,
    to: ORGANIZER_EMAIL,
    subject: `Nuevo registro: ${name}`,
    html,
  });
}

export async function sendReminderEmail(params: {
  to: string;
  name: string;
  event: EventInfo;
  daysRemaining: number;
}) {
  const resend = getResendClient();
  if (!resend) return;

  const { to, name, event, daysRemaining } = params;
  const copy = reminderCopy(daysRemaining, event);

  await resend.emails.send({
    from: FROM_ADDRESS,
    to,
    subject: `${copy} — ${event.name}`,
    html: `
      <div style="font-family: Georgia, 'Times New Roman', serif; color:#1c1a17;">
        <p>Hola ${name},</p>
        <p>${copy}</p>
      </div>
    `,
  });
}

/** "Faltan X días..." / "Falta 1 día..." / mensaje especial el día del evento. */
export function reminderCopy(daysRemaining: number, event: EventInfo): string {
  if (daysRemaining <= 0) {
    const time = event.date ? formatEventTimeEs(event.date) : null;
    return time
      ? `¡Hoy es el día! Te esperamos a las ${time} en ${event.location}`
      : `¡Hoy es el día! Te esperamos en ${event.location}`;
  }
  if (daysRemaining === 1) return "Falta 1 día para la presentación de Grageas, te esperamos";
  return `Faltan ${daysRemaining} días para la presentación de Grageas, te esperamos`;
}
