import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import { getEventConfig } from "@/lib/event";
import { REMINDER_MILESTONES } from "@/lib/config";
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

function daysUntil(eventDateIso: string): number {
  const now = new Date();
  const event = new Date(eventDateIso);
  const startOfToday = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const startOfEventDay = Date.UTC(
    event.getUTCFullYear(),
    event.getUTCMonth(),
    event.getUTCDate()
  );
  return Math.round((startOfEventDay - startOfToday) / 86_400_000);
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

  const daysRemaining = daysUntil(event.date);

  if (!REMINDER_MILESTONES.includes(daysRemaining as (typeof REMINDER_MILESTONES)[number])) {
    return NextResponse.json({ skipped: true, daysRemaining });
  }

  // `last_reminder_milestone` empieza en null (nunca se mandó nada), así que
  // el filtro tiene que cubrir tanto null como "milestone distinto" — un
  // .neq() solo no matchea filas null en SQL.
  const { data: registrations, error } = await supabase
    .from("registrations")
    .select("id, name, contact_channel, email, phone, last_reminder_milestone")
    .or(`last_reminder_milestone.is.null,last_reminder_milestone.neq.${daysRemaining}`);

  if (error) {
    console.error("Error leyendo registros para recordatorios", error);
    return NextResponse.json({ error: "No pudimos leer los registros" }, { status: 500 });
  }

  const copy = reminderCopy(daysRemaining);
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
        .update({ last_reminder_milestone: daysRemaining })
        .eq("id", registration.id);

      sent += 1;
    } catch (err) {
      console.error("Error mandando recordatorio a", registration.id, err);
      failed += 1;
    }
  }

  return NextResponse.json({ daysRemaining, sent, failed, total: registrations?.length ?? 0 });
}
