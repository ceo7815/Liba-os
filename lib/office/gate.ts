import type { Profile } from "@/lib/types";
import { PERMISSION_KEYS } from "@/lib/permissions/catalog";
import { canViewOffice, officeLocalDemo } from "@/lib/office/access";

export const OFFICE_DEMO_PROFILE: Profile = {
  id: "office-demo",
  email: "demo@liba.invalid",
  full_name: "הדגמת משרד",
  role: "admin",
  is_active: true,
  created_at: "2026-12-08T00:00:00.000Z",
  permissionKeys: PERMISSION_KEYS.filter((key) => key.startsWith("office.")),
};

export type OfficeGate =
  | { kind: "ok"; profile: Profile; demo: boolean }
  | { kind: "login" }
  | { kind: "denied" };

export async function officeGate(): Promise<OfficeGate> {
  const demo = officeLocalDemo();
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    try {
      const { getCurrentProfile } = await import("@/lib/auth");
      const profile = await getCurrentProfile();
      if (profile) {
        if (canViewOffice(profile)) return { kind: "ok", profile, demo };
        if (demo) return { kind: "ok", profile: OFFICE_DEMO_PROFILE, demo };
        return { kind: "denied" };
      }
    } catch {
      // A local demo has no session.
    }
  }
  if (demo) return { kind: "ok", profile: OFFICE_DEMO_PROFILE, demo: true };
  return { kind: "login" };
}
