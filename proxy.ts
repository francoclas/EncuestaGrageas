import { NextResponse, type NextRequest } from "next/server";
import { getSessionUser } from "@/lib/supabase-auth/proxy";

// El login tiene que quedar accesible sin sesión — si no, cualquiera de los
// dos matchers de abajo redirige/bloquea `/admin/login` a sí mismo (loop).
const PUBLIC_PATHS = new Set(["/admin/login", "/api/admin/login"]);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (PUBLIC_PATHS.has(pathname)) {
    return NextResponse.next();
  }

  const { user, response } = await getSessionUser(request);

  if (!user) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
