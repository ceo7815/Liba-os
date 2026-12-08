import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseAnonKey, getSupabaseUrl } from "@/lib/env";
import { isOsSystem, osSystemHome, OS_SYSTEM_COOKIE } from "@/lib/systems";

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

function isProtectedPath(pathname: string) {
  return (
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/agents") ||
    pathname.startsWith("/portals") ||
    pathname.startsWith("/vault") ||
    pathname.startsWith("/organization") ||
    pathname.startsWith("/finance") ||
    pathname.startsWith("/employees") ||
    pathname.startsWith("/sales-dashboard") ||
    pathname.startsWith("/marketing-dashboard") ||
    pathname.startsWith("/lead-control") ||
    pathname.startsWith("/interfaces") ||
    pathname.startsWith("/academy") ||
    pathname.startsWith("/shemesh") ||
    pathname.startsWith("/office")
  );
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
    return NextResponse.next({ request });
  }

  if (process.env.OFFICE_LOCAL_DEMO === "1" && pathname.startsWith("/office")) {
    return NextResponse.next({ request });
  }

  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        supabaseResponse = NextResponse.next({ request });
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
    if (isProtectedPath(pathname) || pathname === "/") {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.search = "";
      return NextResponse.redirect(url);
    }
    return supabaseResponse;
  }

  const pickingSystem =
    pathname === "/login" && request.nextUrl.searchParams.get("pick") === "1";

  if ((pathname === "/login" || pathname === "/") && !pickingSystem) {
    const url = request.nextUrl.clone();
    const system = request.cookies.get(OS_SYSTEM_COOKIE)?.value;
    url.pathname = osSystemHome(isOsSystem(system) ? system : "liba");
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (!isPublicPath(pathname) && !isProtectedPath(pathname) && pathname !== "/") {
    return supabaseResponse;
  }

  return supabaseResponse;
}
