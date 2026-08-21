import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import { getEventConfig } from "@/lib/event";
import { reminderCopy, sendReminderEmail } from "@/lib/email";
import { sendReminderWhatsapp } from "@/lib/whatsapp";

// Vercel Cron manda Authorization: Bearer <CRON_SECRET> automáticamente si la
// env var CRON_SECRET está seteada en el proyecto. Sirve para que este
// endpoint (que le manda un mensaje a todos los registrados) no quede abierto
// al público.
function isAuthorized(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return true; // sin secreto configurado, no bloqueamos (dev local)
  return request.headers.get("authorization") === `Bearer ${secret}`;
}

const EVENT_TZ = "America/Montevideo";
const ymdFormatter = new Intl.DateTimeFormat("en-CA", { timeZone: EVENT_TZ }); // "en-CA" da YYYY-MM-DD

/** Fecha calendario (YYYY-MM-DD) de una fecha ISO, en la zona horaria del evento. */
function toEventYmd(iso: string): string {
  return ymdFormatter.format(new Date(iso));
}

/** Días entre dos fechas YYYY-MM-DD (positivo si `to` es posterior a `from`). */
function daysBetweenYmd(fromYmd: string, toYmd: string): number {
  const [fy, fm, fd] = fromYmd.split("-").map(Number);
  const [ty, tm, td] = toYmd.split("-").map(Number);
  // Date.UTC espera el mes 0-indexado; fy/fm/fd vienen 1-indexados del string.
  const from = Date.UTC(fy, fm - 1, fd);
  const to = Date.UTC(ty, tm - 1, td);
  return Math.round((to - from) / 86_400_000);
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase no configurado" }, { status: 500 });
  }

  const event = await getEventConfig();
  if (!event.date) {
    return NextResponse.json({ skipped: true, reason: "Fecha del evento no confirmada" });
  }

  const today = toEventYmd(new Date().toISOString());
  const eventDay = toEventYmd(event.date);
  const daysRemaining = daysBetweenYmd(today, eventDay);

  if (daysRemaining < 0) {
    return NextResponse.json({ skipped: true, reason: "El evento ya pasó" });
  }

  // El día del evento es una excepción que no depende del calendario (se
  // manda siempre). Cualquier otro día, solo se manda si el admin lo marcó
  // en /admin/mensaje.
  if (daysRemaining > 0) {
    const { data: scheduled, error: scheduleError } = await supabase
      .from("reminder_schedule")
      .select("reminder_date")
      .eq("reminder_date", today)
      .eq("enabled", true)
      .maybeSingle();

    if (scheduleError) {
      console.error("Error leyendo el calendario de recordatorios", scheduleError);
      return NextResponse.json(
        { error: "No pudimos leer el calendario de recordatorios" },
        { status: 500 }
      );
    }

    if (!scheduled) {
      return NextResponse.json({ skipped: true, reason: "No hay recordatorio programado para hoy" });
    }
  }

  // `last_reminder_sent` empieza en null (nunca se mandó nada), así que el
  // filtro tiene que cubrir tanto null como "no es hoy" — un .neq() solo no
  // matchea filas null en SQL.
  const { data: registrations, error } = await supabase
    .from("registrations")
    .select("id, name, contact_channel, email, phone")
    .or(`last_reminder_sent.is.null,last_reminder_sent.neq.${today}`);

  if (error) {
    console.error("Error leyendo registros para recordatorios", error);
    return NextResponse.json({ error: "No pudimos leer los registros" }, { status: 500 });
  }

  const copy = reminderCopy(daysRemaining, event);
  let sent = 0;
  let failed = 0;

  for (const registration of registrations ?? []) {
    try {
      if (registration.contact_channel === "email" && registration.email) {
        await sendReminderEmail({
          to: registration.email,
          name: registration.name,
          event,
          daysRemaining,
        });
      } else if (registration.contact_channel === "whatsapp" && registration.phone) {
        await sendReminderWhatsapp({ to: registration.phone, copy });
      }

      await supabase
        .from("registrations")
        .update({ last_reminder_sent: today })
        .eq("id", registration.id);

      sent += 1;
    } catch (err) {
      console.error("Error mandando recordatorio a", registration.id, err);
      failed += 1;
    }
  }

  return NextResponse.json({ daysRemaining, sent, failed, total: registrations?.length ?? 0 });
}
