import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_NAME, verificarToken } from "@/lib/jwt";

// Protege /dashboard (clientes) y /admin (solo Laura).
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(COOKIE_NAME)?.value;
  const sesion = token ? await verificarToken(token) : null;

  if (!sesion) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // El área de administración es solo para el rol admin
  if (pathname.startsWith("/admin") && sesion.role !== "admin") {
    const url = req.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
