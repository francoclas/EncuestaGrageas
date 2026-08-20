import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/adminAuth";
import { getSupabaseServerClient } from "@/lib/supabase-server";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession();
  if (!auth.ok) return auth.response;

  const { id } = await params;

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "El servidor no tiene Supabase configurado todavía." },
      { status: 500 }
    );
  }

  const { error } = await supabase.from("registrations").delete().eq("id", id);

  if (error) {
    console.error("Error eliminando registro desde el admin", error);
    return NextResponse.json({ error: "No pudimos eliminar el registro" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
