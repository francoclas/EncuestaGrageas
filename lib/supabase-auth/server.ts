import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Cliente de Supabase para Route Handlers, atado a las cookies de la
 * request — respeta la sesión del usuario logueado (y por lo tanto las
 * políticas RLS del rol `authenticated`). Usa el anon key, a diferencia del
 * cliente con service role de `lib/supabase-server.ts` (que bypassea RLS y
 * no sabe nada de sesiones de usuario).
 *
 * Uso: login/logout del admin, y cualquier ruta que deba leer datos
 * respetando quién está logueado (ej. `/api/admin/registrations`).
 */
export async function createSupabaseRouteClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Supabase Auth no está configurado (faltan NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY)."
    );
  }

  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Falla si se llama desde un Server Component (no se pueden setear
          // cookies ahí) — inofensivo mientras el middleware refresque la
          // sesión en cada request.
        }
      },
    },
  });
}
