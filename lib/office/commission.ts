import { agorot, exVat } from "@/lib/office/money";
import { can, seesOwnRowsOnly, type OfficePersona } from "@/lib/office/roles";
import type { Entity, RepKey, SourceRow } from "@/lib/office/types";

export const DORON_TERMS_FROM = "2026-12-01";

export const SPEC_DORON_PERSONAL = 6576.27;
export const SPEC_OVERRIDE = 1661.01;

type Tier = { upTo: number | null; rate: number };

const DORON_TIERS: Tier[] = [
  { upTo: 50_000, rate: 0.13 },
  { upTo: 60_000, rate: 0.14 },
  { upTo: null, rate: 0.15 },
];

const OVERRIDE_TIERS: Tier[] = [
  { upTo: 40_000, rate: 0.04 },
  { upTo: 55_000, rate: 0.05 },
  { upTo: null, rate: 0.06 },
];

const FLAT_REDEMPTION: Partial<Record<RepKey, number>> = {
  shalev: 0.12,
  yoed: 0.25,
};

export type CommissionSlice = {
  gross: number;
  rate: number;
  commission: number;
};

export type CommissionLine = {
  rowId: string;
  repKey: RepKey;
  customer: string;
  idLast4: string;
  kind: SourceRow["kind"];
  occurredOn: string;
  grossInclVat: number;
  netExVat: number;
  rateLabel: string;
  commission: number;
  countsInTotal: boolean;
  reason: string;
  slices: CommissionSlice[];
  sourceRef: string;
  sourceSystem: string;
  invoiceStatus: SourceRow["invoiceStatus"];
  invoiceNote: string;
  excelCommission: number | null;
  gap: number | null;
};

export type OverrideBlock = {
  baseGross: number;
  total: number;
  slices: CommissionSlice[];
  note: string;
};

export type RepProgress = {
  gross: number;
  flatLabel: string | null;
  nextAt: number | null;
  nextRateLabel: string | null;
  remaining: number | null;
};

export type MonthReport = {
  entity: Entity;
  month: string;
  lines: CommissionLine[];
  override: OverrideBlock | null;
  personalTotal: number;
  companyCost: number;
  specPersonalMatch: boolean;
  specOverrideMatch: boolean;
};

export type PresentedReport = MonthReport & {
  showOverride: boolean;
  showCompanyCost: boolean;
  canApprove: boolean;
};

export function marginal(grossInclVat: number, tiers: Tier[]): { slices: CommissionSlice[]; total: number } {
  const slices: CommissionSlice[] = [];
  let cursor = 0;
  for (const tier of tiers) {
    const cap = tier.upTo ?? Number.POSITIVE_INFINITY;
    const sliceGross = Math.max(0, Math.min(grossInclVat, cap) - cursor);
    if (sliceGross <= 0) continue;
    const commission = agorot(exVat(sliceGross) * tier.rate);
    slices.push({ gross: agorot(sliceGross), rate: tier.rate, commission });
    cursor += sliceGross;
    if (cursor >= grossInclVat) break;
  }
  return { slices, total: agorot(slices.reduce((sum, slice) => sum + slice.commission, 0)) };
}

export function insuranceMultiplier(monthlyPremium: number): number {
  if (monthlyPremium <= 1500) return 1.5;
  if (monthlyPremium <= 3500) return 2;
  return 3;
}

export function insuranceCommission(monthlyPremium: number): number {
  return agorot(monthlyPremium * insuranceMultiplier(monthlyPremium));
}

function rateLabel(rate: number): string {
  return `${Math.round(rate * 1000) / 10}%`.replace(".0%", "%");
}

function lineGap(commission: number, excel: number | null): number | null {
  if (excel == null) return null;
  const gap = agorot(commission - excel);
  return gap === 0 ? 0 : gap;
}

function blankLine(row: SourceRow, patch: Partial<CommissionLine>): CommissionLine {
  return {
    rowId: row.id,
    repKey: row.repKey,
    customer: row.customer,
    idLast4: row.idLast4,
    kind: row.kind,
    occurredOn: row.occurredOn,
    grossInclVat: row.grossInclVat,
    netExVat: agorot(exVat(row.grossInclVat)),
    rateLabel: "—",
    commission: 0,
    countsInTotal: false,
    reason: "",
    slices: [],
    sourceRef: row.sourceRef,
    sourceSystem: row.sourceSystem,
    invoiceStatus: row.invoiceStatus,
    invoiceNote: row.invoiceNote,
    excelCommission: row.excelCommission,
    gap: lineGap(0, row.excelCommission),
    ...patch,
  };
}

function redemptionSlices(gross: number, fromGross: number, tiers: Tier[] | null, flat: number | null): CommissionSlice[] {
  if (flat != null) {
    return [{ gross: agorot(gross), rate: flat, commission: agorot(exVat(gross) * flat) }];
  }
  const before = marginal(fromGross, tiers ?? []);
  const after = marginal(fromGross + gross, tiers ?? []);
  const slices: CommissionSlice[] = [];
  const used = new Map<number, number>();
  for (const slice of before.slices) used.set(slice.rate, (used.get(slice.rate) ?? 0) + slice.gross);
  for (const slice of after.slices) {
    const already = used.get(slice.rate) ?? 0;
    const added = agorot(slice.gross - already);
    if (added > 0) {
      slices.push({
        gross: added,
        rate: slice.rate,
        commission: agorot(exVat(added) * slice.rate),
      });
    }
  }
  return slices;
}

export function buildMonthReport(rows: SourceRow[], entity: Entity, month: string): MonthReport {
  const scoped = rows
    .filter((row) => row.entity === entity && row.month === month)
    .slice()
    .sort((a, b) => a.occurredOn.localeCompare(b.occurredOn) || a.id.localeCompare(b.id));

  const cursor = new Map<RepKey, number>();
  const lines: CommissionLine[] = [];

  for (const row of scoped) {
    if (row.kind === "appointment") {
      lines.push(
        blankLine(row, {
          rateLabel: "0",
          countsInTotal: true,
          reason: "מינוי סוכן בלי עמלה",
          gap: lineGap(0, row.excelCommission),
        }),
      );
      continue;
    }

    if (row.kind === "clawback") {
      lines.push(
        blankLine(row, {
          rateLabel: "ממתין",
          reason: row.clawbackApproved
            ? "אושר על ידי שי"
            : "החזר אפשרי. לא יורד בלי אישור של שי",
          commission: 0,
          countsInTotal: false,
        }),
      );
      continue;
    }

    if (row.kind === "insurance") {
      const premium = row.monthlyPremium ?? 0;
      if (!Number.isFinite(premium) || premium < 0) {
        lines.push(blankLine(row, { reason: "פרמיה חודשית חסרה. אין מכפיל ואין עמלה" }));
        continue;
      }
      const multiplier = insuranceMultiplier(premium);
      const commission = insuranceCommission(premium);
      lines.push(
        blankLine(row, {
          netExVat: premium,
          rateLabel: `×${multiplier}`,
          commission,
          countsInTotal: true,
          reason: "מכפיל על פרמיה חודשית פעילה, פעם אחת. בלי חלוקה ב־1.18",
          slices: [{ gross: premium, rate: multiplier, commission }],
          gap: lineGap(commission, row.excelCommission),
        }),
      );
      continue;
    }

    if (!Number.isFinite(row.grossInclVat) || row.grossInclVat <= 0) {
      lines.push(
        blankLine(row, {
          reason: "סכום גבייה לא חיובי. לא נכנס למדרגה ולא לעמלה",
        }),
      );
      continue;
    }

    const termsApply = row.repKey !== "doron" || row.occurredOn >= DORON_TERMS_FROM;
    if (!termsApply) {
      lines.push(
        blankLine(row, {
          reason: "התנאים החדשים של דורון חלים מ־1.12.2026. שיעור קודם לא הוגדר",
        }),
      );
      continue;
    }

    const flat = FLAT_REDEMPTION[row.repKey] ?? null;
    const tiers = row.repKey === "doron" ? DORON_TIERS : null;
    const from = cursor.get(row.repKey) ?? 0;
    const slices = redemptionSlices(row.grossInclVat, from, tiers, flat);
    cursor.set(row.repKey, from + row.grossInclVat);
    const commission = agorot(slices.reduce((sum, slice) => sum + slice.commission, 0));
    const label = slices.map((slice) => rateLabel(slice.rate)).join(" + ") || "—";
    lines.push(
      blankLine(row, {
        rateLabel: label,
        commission,
        countsInTotal: true,
        reason: flat != null ? `שיעור קבוע ${rateLabel(flat)}` : "מדרגה שולית על הגבייה החודשית כולל מע״מ",
        slices,
        gap: lineGap(commission, row.excelCommission),
      }),
    );
  }

  let override: OverrideBlock | null = null;
  if (entity === "shemesh") {
    const baseGross = scoped
      .filter(
        (row) =>
          row.kind === "redemption" &&
          (row.repKey === "shalev" || row.repKey === "yoed") &&
          row.occurredOn >= DORON_TERMS_FROM,
      )
      .reduce((sum, row) => sum + row.grossInclVat, 0);
    const calculated = marginal(baseGross, OVERRIDE_TIERS);
    override = {
      baseGross: agorot(baseGross),
      total: calculated.total,
      slices: calculated.slices,
      note: "החברה משלמת. הנציגים לא רואים את השורה הזו",
    };
  }

  const personalTotal = agorot(
    lines.filter((line) => line.countsInTotal).reduce((sum, line) => sum + line.commission, 0),
  );
  const companyCost = agorot(personalTotal + (override?.total ?? 0));
  const doronPersonal = agorot(
    lines
      .filter((line) => line.repKey === "doron" && line.kind === "redemption" && line.countsInTotal)
      .reduce((sum, line) => sum + line.commission, 0),
  );

  return {
    entity,
    month,
    lines,
    override,
    personalTotal,
    companyCost,
    specPersonalMatch: entity === "shemesh" && month === "2026-12" && doronPersonal === SPEC_DORON_PERSONAL,
    specOverrideMatch: entity === "shemesh" && month === "2026-12" && override?.total === SPEC_OVERRIDE,
  };
}

export function progressFor(lines: CommissionLine[], persona: OfficePersona): RepProgress | null {
  if (!persona.repKey) return null;
  const own = lines.filter((line) => line.repKey === persona.repKey && line.kind === "redemption" && line.countsInTotal);
  if (own.length === 0) {
    return { gross: 0, flatLabel: persona.repKey === "doron" ? null : "אין פדיונות בישות הזו", nextAt: null, nextRateLabel: null, remaining: null };
  }
  const gross = agorot(own.reduce((sum, line) => sum + line.grossInclVat, 0));
  if (persona.repKey === "shalev") {
    return { gross, flatLabel: "שיעור קבוע 12%", nextAt: null, nextRateLabel: null, remaining: null };
  }
  if (persona.repKey === "yoed") {
    return { gross, flatLabel: "שיעור קבוע 25%", nextAt: null, nextRateLabel: null, remaining: null };
  }
  const next = DORON_TIERS.find((tier) => tier.upTo != null && gross < (tier.upTo as number));
  const following = DORON_TIERS[DORON_TIERS.findIndex((tier) => tier === next) + 1];
  return {
    gross,
    flatLabel: null,
    nextAt: next?.upTo ?? null,
    nextRateLabel: following ? rateLabel(following.rate) : null,
    remaining: next?.upTo != null ? agorot(next.upTo - gross) : null,
  };
}

export function presentReport(report: MonthReport, persona: OfficePersona): PresentedReport {
  const ownOnly = seesOwnRowsOnly(persona);
  const lines = ownOnly && persona.repKey
    ? report.lines.filter((line) => line.repKey === persona.repKey)
    : report.lines;
  const showOverride = can(persona, "see_override") && report.override != null;
  return {
    ...report,
    lines,
    override: showOverride ? report.override : null,
    showOverride,
    showCompanyCost: can(persona, "see_company_profit"),
    canApprove: can(persona, "approve_lock"),
    personalTotal: ownOnly
      ? agorot(lines.filter((line) => line.countsInTotal).reduce((sum, line) => sum + line.commission, 0))
      : report.personalTotal,
    companyCost: can(persona, "see_company_profit") ? report.companyCost : 0,
    specOverrideMatch: showOverride ? report.specOverrideMatch : false,
  };
}

export type LockState = { shai: boolean; nadav: boolean; locked: boolean };

export function applyApproval(state: LockState, who: "shai" | "nadav"): LockState {
  if (state.locked) return state;
  const next = { ...state, [who]: true };
  return { ...next, locked: next.shai && next.nadav };
}

/** One approver can take back their own approval until the month is locked. */
export function withdrawApproval(state: LockState, who: "shai" | "nadav"): LockState {
  if (state.locked) return state;
  return { ...state, [who]: false, locked: false };
}
