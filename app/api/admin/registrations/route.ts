import { NextResponse } from "next/server";
import { createSupabaseRouteClient } from "@/lib/supabase-auth/server";

export async function GET() {
  let supabase;
  try {
    supabase = await createSupabaseRouteClient();
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Supabase Auth no está configurado" }, { status: 500 });
  }

  // El middleware ya bloquea esta ruta sin sesión, pero cada handler vuelve a
  // validar por su cuenta — no hay que confiar solo en el middleware.
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { data: registrations, error } = await supabase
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
