import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/adminAuth";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import { reminderScheduleSchema } from "@/lib/validation";

// Un solo endpoint marca y desmarca un día: mismo upsert, distinto `enabled`.
export async function PUT(request: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Body inválido" }, { status: 400 });
  }

  const parsed = reminderScheduleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Datos inválidos", issues: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "El servidor no tiene Supabase configurado todavía." },
      { status: 500 }
    );
  }

  const { error } = await supabase
    .from("reminder_schedule")
    .upsert(
      { reminder_date: parsed.data.date, enabled: parsed.data.enabled },
      { onConflict: "reminder_date" }
    );

  if (error) {
    console.error("Error guardando el calendario de recordatorios", error);
    return NextResponse.json({ error: "No pudimos guardar el calendario" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
