import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/adminAuth";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import { registrationSchema } from "@/lib/validation";

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { data: registrations, error } = await auth.supabase
    .from("registrations")
    .select(
      "id, name, contact_channel, email, phone, wants_calendar, last_reminder_sent, created_at"
    )
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error leyendo registros para el panel de admin", error);
    return NextResponse.json({ error: "No pudimos leer los registros" }, { status: 500 });
  }

  const countsByDayMap = new Map<string, number>();
  for (const registration of registrations ?? []) {
    const day = registration.created_at.slice(0, 10); // "YYYY-MM-DD" del timestamptz
    countsByDayMap.set(day, (countsByDayMap.get(day) ?? 0) + 1);
  }
  const countsByDay = Array.from(countsByDayMap, ([date, count]) => ({ date, count })).sort(
    (a, b) => a.date.localeCompare(b.date)
  );

  return NextResponse.json({ registrations: registrations ?? [], countsByDay });
}

// Alta manual desde el panel — para gente que confirmó por otro medio
// (llamada, mensaje directo). A diferencia de /api/register, no dispara
// email/WhatsApp de confirmación.
export async function POST(request: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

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

  const { data: registration, error } = await supabase
    .from("registrations")
    .insert({
      name,
      contact_channel: contactChannel,
      email: email || null,
      phone: phone || null,
      wants_calendar: wantsCalendar,
    })
    .select(
      "id, name, contact_channel, email, phone, wants_calendar, last_reminder_sent, created_at"
    )
    .single();

  if (error) {
    console.error("Error insertando registro manual desde el admin", error);
    return NextResponse.json({ error: "No pudimos guardar el registro" }, { status: 500 });
  }

  return NextResponse.json({ registration }, { status: 201 });
}
