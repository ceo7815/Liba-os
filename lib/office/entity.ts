import type { Entity } from "@/lib/office/types";

/**
 * Office view selection.
 * An explicit `entity` query wins, so the Liba/Shemesh switch inside `/office`
 * stays on the URL. Otherwise the last view for this persona is used.
 * Team leads default to Shemesh; every other role defaults to Liba.
 */
export function resolveOfficeEntity(
  explicit: string | null | undefined,
  remembered: Entity | null | undefined,
  role: string,
): Entity {
  if (explicit === "shemesh" || explicit === "liba") return explicit;
  if (remembered === "shemesh" || remembered === "liba") return remembered;
  return role === "team_lead" ? "shemesh" : "liba";
}
