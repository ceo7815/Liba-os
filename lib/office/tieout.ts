import { buildMonthReport } from "@/lib/office/commission";
import type { CommissionLine } from "@/lib/office/commission";
import { agorot } from "@/lib/office/money";
import { BALANCES, SOURCE_ROWS, TARGETS } from "@/lib/office/seed";
import type { Entity, SourceRow } from "@/lib/office/types";

export const TIE_MONTH = "2026-12";

/** Booked collection for the month: redemption gross, plus insurance premium. Appointments and clawbacks are not collection. */
export function monthCollection(entity: Entity, month = TIE_MONTH, rows: SourceRow[] = SOURCE_ROWS): number {
  let sum = 0;
  for (const row of rows) {
    if (row.entity !== entity || row.month !== month) continue;
    if (row.kind === "redemption" && row.grossInclVat > 0) sum += row.grossInclVat;
    if (row.kind === "insurance" && (row.monthlyPremium ?? 0) > 0) sum += row.monthlyPremium ?? 0;
  }
  return agorot(sum);
}

/** Cash marked collected on balance rows opened in that month. */
export function collectedInMonth(entity: Entity, month = TIE_MONTH): number {
  return agorot(
    BALANCES.filter((row) => row.entity === entity && row.openedOn.startsWith(month)).reduce(
      (sum, row) => sum + row.collected,
      0,
    ),
  );
}

export function bookedFromLines(lines: CommissionLine[]): number {
  return agorot(
    lines.reduce((sum, line) => {
      if (line.kind === "redemption" && line.countsInTotal) return sum + line.grossInclVat;
      if (line.kind === "insurance" && line.countsInTotal) return sum + line.netExVat;
      return sum;
    }, 0),
  );
}

export function managerBooked(entity: Entity, month = TIE_MONTH): number {
  return bookedFromLines(buildMonthReport(SOURCE_ROWS, entity, month).lines);
}

export function collectionTarget(entity: Entity): number {
  return TARGETS[entity].target;
}
