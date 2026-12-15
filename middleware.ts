import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function redirectWithCookies(targetUrl: URL, sourceResponse: NextResponse): NextResponse {
  const redirectRes = NextResponse.redirect(targetUrl);
  sourceResponse.cookies.getAll().forEach((cookie) => {
    redirectRes.cookies.set(cookie);
  });
  redirectRes.headers.set("Cache-Control", "no-store, private");
  return redirectRes;
}

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const cookieStore = cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          response.cookies.set({
            name,
            value,
            ...options,
          });
        },
        remove(name: string, options: CookieOptions) {
          response.cookies.set({
            name,
            value: "",
            ...options,
          });
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const isDashboard = pathname.startsWith("/dashboard");
  const isAuth = pathname.startsWith("/auth");
  const isProtectedApi =
    pathname.startsWith("/api/assistant") ||
    pathname.startsWith("/api/sources") ||
    pathname.startsWith("/api/workspace");

  if (isProtectedApi && !user) {
    return NextResponse.json(
      { error: "Session requise." },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (isDashboard && !user) {
    const loginUrl = new URL("/auth/login", request.nextUrl.origin);
    // ── Sécurité : valider le redirect pour empêcher l'open redirect ──
    if (pathname.startsWith("/dashboard") && !pathname.startsWith("//")) {
      loginUrl.searchParams.set("redirectTo", pathname);
    }
    return redirectWithCookies(loginUrl, response);
  }

  if (isAuth && user) {
    return redirectWithCookies(new URL("/dashboard", request.nextUrl.origin), response);
  }

  // Si utilisateur déjà connecté sur la page d'accueil (/), redirection automatique vers le dashboard
  if (pathname === "/" && user) {
    return redirectWithCookies(new URL("/dashboard", request.nextUrl.origin), response);
  }

  if (isDashboard || isProtectedApi) {
    response.headers.set("Cache-Control", "no-store, private");
  }

  return response;
}

export const config = {
  matcher: [
    "/",
    "/dashboard/:path*",
    "/auth/:path*",
    "/api/assistant/:path*",
    "/api/sources/:path*",
    "/api/workspace/:path*",
  ],
};
