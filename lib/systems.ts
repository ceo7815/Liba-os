export const OS_SYSTEM_COOKIE = "os_system";

export const OS_SYSTEMS = ["liba", "shemesh"] as const;

export type OsSystem = (typeof OS_SYSTEMS)[number];

export function isOsSystem(value: string | undefined | null): value is OsSystem {
  return value === "liba" || value === "shemesh";
}

/** Shemesh opens the office system with the Shemesh view already selected. */
export const SHEMESH_OFFICE_HOME = "/office?entity=shemesh";

export function osSystemHome(system: OsSystem | null | undefined) {
  return system === "shemesh" ? SHEMESH_OFFICE_HOME : "/dashboard";
}
