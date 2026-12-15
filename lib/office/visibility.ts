import { can, canSeeRep, type OfficePersona } from "@/lib/office/roles";
import { BALANCES } from "@/lib/office/seed";
import { FEES, type FeeItem } from "@/lib/office/sumit";
import type { BalanceRow, Entity, RepKey } from "@/lib/office/types";

/** Rows that belong to the entity currently selected in the office shell. */
export function forEntity<T extends { entity: Entity }>(rows: T[], entity: Entity): T[] {
  return rows.filter((row) => row.entity === entity);
}

function ownBook<T extends { entity: Entity; repKey: RepKey }>(rows: T[], persona: OfficePersona, entity: Entity): T[] {
  return rows.filter((row) => {
    if (row.entity !== entity) return false;
    if (can(persona, "see_all_rows")) return true;
    return persona.repKey != null && row.repKey === persona.repKey;
  });
}

/** Open balances a person may see. Reps and Doron do not see another rep's customers. */
export function visibleBalances(persona: OfficePersona, entity: Entity): BalanceRow[] {
  return ownBook(BALANCES, persona, entity);
}

/** Fee rows follow the same book split. Packages stay with people who see company profit. */
export function visibleFees(persona: OfficePersona, entity: Entity): FeeItem[] {
  return ownBook(FEES, persona, entity);
}

export function canSeePackages(persona: OfficePersona): boolean {
  return can(persona, "see_company_profit");
}

export function canSeeDialTarget(persona: OfficePersona, repKey: RepKey): boolean {
  return canSeeRep(persona, repKey);
}
