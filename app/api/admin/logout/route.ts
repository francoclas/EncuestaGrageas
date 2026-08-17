import { NextResponse } from "next/server";
import { createSupabaseRouteClient } from "@/lib/supabase-auth/server";

export async function POST() {
  try {
    const supabase = await createSupabaseRouteClient();
    await supabase.auth.signOut();
  } catch (err) {
    console.error(err);
    // Si Supabase Auth no está configurado no hay sesión que cerrar; no es
    // un error para quien llama a /logout.
  }

  return NextResponse.json({ ok: true });
}
