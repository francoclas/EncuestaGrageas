import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Valida (y refresca) la sesión del usuario a partir de las cookies de la
 * request, para usar desde `proxy.ts` (el ex-`middleware.ts`, renombrado en
 * Next.js 16). Devuelve tanto el usuario (o null) como la response con las
 * cookies ya actualizadas para propagar.
 */
export async function getSessionUser(request: NextRequest) {
  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return { user: null, response };
  }

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  // getUser() (no getSession()) porque revalida el token contra Supabase Auth
  // en vez de confiar ciegamente en lo que diga la cookie.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return { user, response };
}
