import { NextRequest, NextResponse } from "next/server";
import { registrationSchema } from "@/lib/validation";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import { getEventConfig } from "@/lib/event";
import { buildGoogleCalendarUrl, buildIcsContent } from "@/lib/calendar";
import { formatEventDateEs } from "@/lib/format";
import { sendConfirmationEmail, sendOrganizerNotification } from "@/lib/email";
import { sendConfirmationWhatsapp } from "@/lib/whatsapp";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Body inválido" }, { status: 400 });
  }

  const parsed = registrationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Datos inválidos", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { name, contactChannel, email, phone, wantsCalendar } = parsed.data;

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "El servidor no tiene Supabase configurado todavía." },
      { status: 500 }
    );
  }

  const { error: insertError } = await supabase.from("registrations").insert({
    name,
    contact_channel: contactChannel,
    email: email || null,
    phone: phone || null,
    wants_calendar: wantsCalendar,
  });

  if (insertError) {
    console.error("Error insertando registro", insertError);
    return NextResponse.json(
      { error: "No pudimos guardar tu registro, intentá de nuevo." },
      { status: 500 }
    );
  }

  const event = await getEventConfig();
  const googleCalendarUrl = wantsCalendar ? buildGoogleCalendarUrl(event) : null;

  // El envío de notificaciones no debe hacer fallar el registro ya guardado.
  try {
    if (contactChannel === "email" && email) {
      const icsContent = wantsCalendar ? buildIcsContent(event) : null;
      await sendConfirmationEmail({
        to: email,
        name,
        event,
        googleCalendarUrl,
        icsContent,
      });
    } else if (contactChannel === "whatsapp" && phone) {
      await sendConfirmationWhatsapp({
        to: phone,
        name,
        eventName: event.name,
        eventDateLine: event.date ? formatEventDateEs(event.date) : "Fecha a confirmar",
        location: event.location,
        googleCalendarUrl,
      });
    }

    await sendOrganizerNotification({
      name,
      contactChannel,
      email: email || null,
      phone: phone || null,
      wantsCalendar,
    });
  } catch (err) {
    console.error("Error enviando notificaciones de registro", err);
  }

  return NextResponse.json({ ok: true, googleCalendarUrl }, { status: 201 });
}
