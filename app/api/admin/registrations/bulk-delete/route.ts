import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/adminAuth";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import { bulkDeleteSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Body inválido" }, { status: 400 });
  }

  const parsed = bulkDeleteSchema.safeParse(body);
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

  const { error } = await supabase.from("registrations").delete().in("id", parsed.data.ids);

  if (error) {
    console.error("Error eliminando registros en lote desde el admin", error);
    return NextResponse.json({ error: "No pudimos eliminar los registros" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, deletedCount: parsed.data.ids.length });
}
