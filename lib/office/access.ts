import { hasPermission, type AccessProfile } from "@/lib/permissions/access";

export function canViewOffice(profile: AccessProfile | null | undefined): boolean {
  return hasPermission(profile, "office.home");
}

export function officeLocalDemo(): boolean {
  return process.env.OFFICE_LOCAL_DEMO === "1";
}
