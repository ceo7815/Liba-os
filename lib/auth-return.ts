import { isOsSystem, osSystemHome, type OsSystem } from "@/lib/systems";

const LOCAL_ORIGIN = "http://liba.local";

/**
 * A same-origin office path: starts with `/`, never `//` or a scheme,
 * and still sits under `/office` after the URL parser normalizes `.` and `..`.
 */
export function safeOfficeReturn(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return null;
  if (trimmed.includes("\\") || trimmed.includes("\0") || trimmed.includes("://")) return null;

  let decoded = trimmed;
  try {
    decoded = decodeURIComponent(trimmed);
  } catch {
    return null;
  }
  if (
    !decoded.startsWith("/") ||
    decoded.startsWith("//") ||
    decoded.includes("\\") ||
    decoded.includes("\0") ||
    decoded.includes("://")
  ) {
    return null;
  }

  let url: URL;
  try {
    url = new URL(trimmed, LOCAL_ORIGIN);
  } catch {
    return null;
  }
  if (url.origin !== LOCAL_ORIGIN) return null;
  if (url.username || url.password) return null;
  const path = url.pathname;
  if (path !== "/office" && !path.startsWith("/office/")) return null;
  return `${path}${url.search}`;
}

/** Keep the office page and force the Shemesh view on. */
export function ensureShemeshEntity(path: string): string {
  const safe = safeOfficeReturn(path);
  if (!safe) return path;
  const url = new URL(safe, LOCAL_ORIGIN);
  url.searchParams.set("entity", "shemesh");
  return `${url.pathname}?${url.searchParams.toString()}`;
}

/**
 * Where the system chooser sends someone after they pick a system.
 * A safe `/office` return path keeps the page. Choosing Shemesh turns that
 * page's view to Shemesh. Liba without a return path stays on `/dashboard`.
 */
export function loginDestination(system: OsSystem, returnTo: string | null | undefined): string {
  const safe = safeOfficeReturn(returnTo);
  if (!safe) return osSystemHome(system);
  return system === "shemesh" ? ensureShemeshEntity(safe) : safe;
}

export function officeReturnFromLocation(pathname: string, search: string): string | null {
  if (pathname !== "/office" && !pathname.startsWith("/office/")) return null;
  const query = search.startsWith("?") || search.length === 0 ? search : `?${search}`;
  return safeOfficeReturn(`${pathname}${query}`);
}

/** Logged-out gate. Office requests keep a safe `next`; everything else is plain `/login`. */
export function unauthenticatedEntryRedirect(pathname: string, search: string): string | null {
  if (!isLoginGatedPath(pathname)) return null;
  const next = officeReturnFromLocation(pathname, search);
  if (!next) return "/login";
  return `/login?next=${encodeURIComponent(next)}`;
}

/**
 * Signed-in visits to `/` and `/login` use the chosen system home.
 * `next` is not applied here: the login form consumes it after a fresh sign-in.
 * Re-applying it for an existing session would loop when a profile is missing.
 */
export function authenticatedEntryRedirect(
  pathname: string,
  searchParams: { get(name: string): string | null },
  systemCookie: string | null | undefined,
): string | null {
  const pickingSystem = pathname === "/login" && searchParams.get("pick") === "1";
  if (!((pathname === "/login" || pathname === "/") && !pickingSystem)) return null;
  return osSystemHome(isOsSystem(systemCookie) ? systemCookie : "liba");
}

export function splitAppPath(target: string, origin: string): { pathname: string; search: string } {
  const parsed = new URL(target, origin);
  return { pathname: parsed.pathname, search: parsed.search };
}

export function isProtectedAppPath(pathname: string) {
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

function isLoginGatedPath(pathname: string) {
  return pathname === "/" || isProtectedAppPath(pathname);
}
