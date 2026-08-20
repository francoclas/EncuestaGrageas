import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/adminAuth";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import { emailConfigSchema } from "@/lib/validation";

export async function PUT(request: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Body inválido" }, { status: 400 });
  }

  const parsed = emailConfigSchema.safeParse(body);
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

  const trimmed = parsed.data.confirmationEmailBody.trim();

  const { error } = await supabase
    .from("event_config")
    .update({ confirmation_email_body: trimmed || null })
    .eq("id", 1);

  if (error) {
    console.error("Error guardando el mensaje de confirmación por email", error);
    return NextResponse.json({ error: "No pudimos guardar el mensaje" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
