import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  authenticatedEntryRedirect,
  isProtectedAppPath,
  splitAppPath,
  unauthenticatedEntryRedirect,
} from "@/lib/auth-return";
import { getSupabaseAnonKey, getSupabaseUrl } from "@/lib/env";
import { OS_SYSTEM_COOKIE } from "@/lib/systems";

const PUBLIC_PREFIXES = [
  "/login",
  "/forgot-password",
  "/set-password",
  "/auth",
  "/r",
];

function isPublicPath(pathname: string) {
  return PUBLIC_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function redirectToPath(request: NextRequest, target: string) {
  const url = request.nextUrl.clone();
  const split = splitAppPath(target, url.origin);
  url.pathname = split.pathname;
  url.search = split.search;
  url.hash = "";
  return NextResponse.redirect(url);
}

function continueWithPath(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.set("x-liba-path", `${request.nextUrl.pathname}${request.nextUrl.search}`);
  return NextResponse.next({ request: { headers } });
}

/**
 * Fast session gate: JWT claims only — no profile DB round-trip per navigation.
 * Authoritative profile / is_active checks happen in the authenticated layout.
 */
export async function updateSession(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (
    process.env.SHEMESH_LOCAL_DEMO === "1" &&
    (pathname === "/login" || pathname === "/shemesh" || pathname.startsWith("/shemesh/"))
  ) {
    return continueWithPath(request);
  }

  if (process.env.OFFICE_LOCAL_DEMO === "1" && pathname.startsWith("/office")) {
    return continueWithPath(request);
  }

  let supabaseResponse = continueWithPath(request);

  const supabase = createServerClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        supabaseResponse = continueWithPath(request);
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
      },
    },
  });

  // Prefer local JWT claims; only hit Auth API when claims are missing/expired.
  const { data: claimsData } = await supabase.auth.getClaims();
  let userId = claimsData?.claims?.sub as string | undefined;

  if (!userId) {
    const { data: userData } = await supabase.auth.getUser();
    userId = userData.user?.id;
  }

  if (!userId) {
    const target = unauthenticatedEntryRedirect(pathname, request.nextUrl.search);
    if (target) return redirectToPath(request, target);
    return supabaseResponse;
  }

  const home = authenticatedEntryRedirect(
    pathname,
    request.nextUrl.searchParams,
    request.cookies.get(OS_SYSTEM_COOKIE)?.value,
  );
  if (home) return redirectToPath(request, home);

  if (!isPublicPath(pathname) && !isProtectedAppPath(pathname) && pathname !== "/") {
    return supabaseResponse;
  }

  return supabaseResponse;
}
