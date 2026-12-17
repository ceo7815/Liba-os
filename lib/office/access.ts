import { canViewShemesh, hasPermission, type AccessProfile } from "@/lib/permissions/access";

/**
 * Office is the shared Liba/Shemesh desk. Admins and anyone already allowed
 * into Shemesh can open it, as can anyone granted `office.home` directly.
 */
export function canViewOffice(profile: AccessProfile | null | undefined): boolean {
  return hasPermission(profile, "office.home") || canViewShemesh(profile);
}

export function officeLocalDemo(): boolean {
  return process.env.OFFICE_LOCAL_DEMO === "1";
}
