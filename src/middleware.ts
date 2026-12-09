import { NextResponse, type NextRequest } from "next/server";
import { isLocalDevelopmentHost } from "@/lib/local-dev-access";
import { PUBLIC_CONSULTATIONS_PATH } from "@/server/auth/roles";
import {
  ADMIN_COOKIE,
  createSessionId,
  isAdminToken,
  readSessionIdFromToken,
  SESSION_COOKIE,
  sessionCookieOptions,
  signSessionToken,
} from "@/lib/session";

function isPrefetch(req: NextRequest): boolean {
  return (
    req.headers.get("next-router-prefetch") === "1" ||
    req.headers.get("purpose") === "prefetch" ||
    req.headers.get("sec-purpose") === "prefetch"
  );
}

function withSessionCookie(req: NextRequest, token: string): NextResponse {
  const requestHeaders = new Headers(req.headers);
  const current = requestHeaders.get("cookie");
  const pair = `${SESSION_COOKIE}=${token}`;
  requestHeaders.set("cookie", current ? `${current}; ${pair}` : pair);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
  return response;
}

async function hasAdministrator(req: NextRequest): Promise<boolean> {
  if (isLocalDevelopmentHost(req.nextUrl.host)) return true;
  const token = req.cookies.get(ADMIN_COOKIE)?.value;
  return Boolean(token && (await isAdminToken(token)));
}

async function handleAdmin(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const administrator = await hasAdministrator(req);

  if (pathname === "/admin/login") {
    if (!administrator) return NextResponse.next();
    const url = req.nextUrl.clone();
    url.pathname = "/admin";
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (pathname === "/api/admin/login") return NextResponse.next();
  if (administrator) {
    const requestHeaders = new Headers(req.headers);
    requestHeaders.set("x-agora-path", pathname);
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const url = req.nextUrl.clone();
  url.pathname = PUBLIC_CONSULTATIONS_PATH;
  url.search = "";
  return NextResponse.redirect(url);
}

/**
 * La herramienta (ciudadanía, panel y sus APIs) está cerrada al público.
 * Solo responde en `next dev` sobre el bucle local; en cualquier otro caso, 404.
 */
function closedToPublic(req: NextRequest): NextResponse {
  if (req.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "No encontrado." }, { status: 404 });
  }
  const url = req.nextUrl.clone();
  url.pathname = "/__herramienta-cerrada";
  url.search = "";
  return NextResponse.rewrite(url, { status: 404 });
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (!isLocalDevelopmentHost(req.nextUrl.host)) return closedToPublic(req);
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    return handleAdmin(req);
  }

  if (isPrefetch(req)) return NextResponse.next();

  const current = req.cookies.get(SESSION_COOKIE)?.value;
  if (current) {
    const sessionId = await readSessionIdFromToken(current);
    if (sessionId) return NextResponse.next();
  }

  // Cookie httpOnly firmada. En base solo se guarda el SHA-256 de la sesión, nunca la IP ni el agente.
  const token = await signSessionToken(createSessionId());
  return withSessionCookie(req, token);
}

export const config = {
  matcher: [
    "/consultas",
    "/consultas/:path*",
    "/participar",
    "/inicio",
    "/estadisticas",
    "/funcionamiento",
    "/perfil",
    "/ajustes",
    "/topic/:path*",
    "/api/vote",
    "/api/statement",
    "/api/topic/:path*",
    "/api/documents/:path*",
    "/admin",
    "/admin/:path*",
    "/api/admin/:path*",
  ],
};
