import { NextResponse } from "next/server";
import { createSupabaseRouteClient } from "@/lib/supabase-auth/server";

type SupabaseRouteClient = Awaited<ReturnType<typeof createSupabaseRouteClient>>;

// El middleware (proxy.ts) ya bloquea /api/admin/* sin sesión, pero cada
// handler vuelve a validar por su cuenta — no hay que confiar solo en el
// middleware. Compartido por todas las rutas de /api/admin/*. Devuelve el
// cliente de sesión ya autenticado por si el handler necesita leer algo
// respetando RLS (para escribir, usar getSupabaseServerClient en su lugar —
// ninguna tabla tiene policies de insert/update/delete para `authenticated`).
export async function requireAdminSession(): Promise<
  { ok: true; supabase: SupabaseRouteClient } | { ok: false; response: NextResponse }
> {
  let supabase;
  try {
    supabase = await createSupabaseRouteClient();
  } catch (err) {
    console.error(err);
    return {
      ok: false,
      response: NextResponse.json({ error: "Supabase Auth no está configurado" }, { status: 500 }),
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, response: NextResponse.json({ error: "No autorizado" }, { status: 401 }) };
  }

  return { ok: true, supabase };
}
