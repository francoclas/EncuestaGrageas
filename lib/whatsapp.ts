const GRAPH_API_VERSION = "v20.0";

/**
 * IMPORTANTE: Meta solo permite mandar mensajes de texto libre dentro de una
 * ventana de 24hs abierta por el usuario (o sea, si el usuario te escribió
 * primero). Para mensajes que arranca el negocio —como el de confirmación al
 * registrarse, o los recordatorios— fuera de esa ventana, Meta exige usar un
 * "message template" pre-aprobado en Meta Business Suite, no texto libre.
 * Esta función manda texto libre y funcionará en modo test/sandbox, pero para
 * producción va a haber que dar de alta una plantilla aprobada y cambiar el
 * payload a type: "template".
 */
async function sendText(to: string, body: string): Promise<void> {
  const token = process.env.WHATSAPP_CLOUD_API_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (!token || !phoneNumberId) {
    console.warn(
      "WhatsApp Cloud API no configurada (faltan WHATSAPP_CLOUD_API_TOKEN / WHATSAPP_PHONE_NUMBER_ID)."
    );
    return;
  }

  const res = await fetch(
    `https://graph.facebook.com/${GRAPH_API_VERSION}/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: normalizePhone(to),
        type: "text",
        text: { body, preview_url: true },
      }),
    }
  );

  if (!res.ok) {
    const text = await res.text();
    console.error("Falló el envío de WhatsApp", res.status, text);
  }
}

function normalizePhone(phone: string): string {
  return phone.replace(/[^\d]/g, "");
}

export async function sendConfirmationWhatsapp(params: {
  to: string;
  name: string;
  eventName: string;
  eventDateLine: string;
  location: string;
  googleCalendarUrl: string | null;
}) {
  const { to, name, eventName, eventDateLine, location, googleCalendarUrl } = params;

  const lines = [
    `¡Hola ${name}! Confirmamos tu registro para *${eventName}*.`,
    `Cuándo: ${eventDateLine}`,
    `Dónde: ${location}`,
  ];
  if (googleCalendarUrl) {
    lines.push(`Agregalo a tu calendario: ${googleCalendarUrl}`);
  }
  lines.push("¡Te esperamos!");

  await sendText(to, lines.join("\n"));
}

export async function sendReminderWhatsapp(params: {
  to: string;
  copy: string;
}) {
  await sendText(params.to, params.copy);
}
