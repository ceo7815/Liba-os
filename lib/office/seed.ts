import type { BalanceRow, Entity, SourceRow } from "@/lib/office/types";
import { DEMO_TODAY } from "@/lib/office/types";

export const DEMO_MONTH = "2026-12";

export const SOURCE_ROWS: SourceRow[] = [
  {
    id: "sh-doron-a",
    entity: "shemesh",
    month: "2026-12",
    repKey: "doron",
    customer: "אורי מזרחי",
    idLast4: "4400",
    kind: "redemption",
    occurredOn: "2026-12-02",
    grossInclVat: 50_000,
    monthlyPremium: null,
    sourceRef: "דוח פדיונות דוגמה, שורה 4",
    sourceSystem: "אקסל פדיונות",
    invoiceStatus: "matched",
    invoiceNote: "חשבונית דוגמה תואמת",
    excelCommission: 5508.47,
    clawbackApproved: false,
  },
  {
    id: "sh-doron-b",
    entity: "shemesh",
    month: "2026-12",
    repKey: "doron",
    customer: "דנה לוי",
    idLast4: "4401",
    kind: "redemption",
    occurredOn: "2026-12-06",
    grossInclVat: 9_000,
    monthlyPremium: null,
    sourceRef: "דוח פדיונות דוגמה, שורה 9",
    sourceSystem: "אקסל פדיונות",
    invoiceStatus: "matched",
    invoiceNote: "חשבונית דוגמה תואמת",
    excelCommission: 1067.8,
    clawbackApproved: false,
  },
  {
    id: "sh-shalev",
    entity: "shemesh",
    month: "2026-12",
    repKey: "shalev",
    customer: "נועה ברק",
    idLast4: "1234",
    kind: "redemption",
    occurredOn: "2026-12-03",
    grossInclVat: 11_800,
    monthlyPremium: null,
    sourceRef: "דוח פדיונות דוגמה, שורה 12",
    sourceSystem: "אקסל פדיונות",
    invoiceStatus: "matched",
    invoiceNote: "11,800 ÷ 1.18 = 10,000",
    excelCommission: 1200,
    clawbackApproved: false,
  },
  {
    id: "sh-yoed",
    entity: "shemesh",
    month: "2026-12",
    repKey: "yoed",
    customer: "יוסי חדד",
    idLast4: "5678",
    kind: "redemption",
    occurredOn: "2026-12-04",
    grossInclVat: 35_400,
    monthlyPremium: null,
    sourceRef: "דוח פדיונות דוגמה, שורה 18",
    sourceSystem: "אקסל פדיונות",
    invoiceStatus: "matched",
    invoiceNote: "משלים עם שלו לגבייה משותפת של 47,200",
    excelCommission: 7500,
    clawbackApproved: false,
  },
  {
    id: "sh-doron-nov",
    entity: "shemesh",
    month: "2026-11",
    repKey: "doron",
    customer: "רן אביב",
    idLast4: "2200",
    kind: "redemption",
    occurredOn: "2026-11-20",
    grossInclVat: 10_000,
    monthlyPremium: null,
    sourceRef: "דוח פדיונות דוגמה, שורה 2",
    sourceSystem: "אקסל פדיונות",
    invoiceStatus: "none",
    invoiceNote: "לפני 1.12. אין שיעור חדש",
    excelCommission: null,
    clawbackApproved: false,
  },
  {
    id: "lb-shalev",
    entity: "liba",
    month: "2026-12",
    repKey: "shalev",
    customer: "מיכל אברהם",
    idLast4: "7781",
    kind: "insurance",
    occurredOn: "2026-12-05",
    grossInclVat: 0,
    monthlyPremium: 2000,
    sourceRef: "דוח ביטוח דוגמה, שורה 3",
    sourceSystem: "אקסל ביטוח",
    invoiceStatus: "mismatch",
    invoiceNote: "סומן שולם, אבל חשבונית Grow נמוכה ב־200 ₪ מהפרמיה",
    excelCommission: 4000,
    clawbackApproved: false,
  },
  {
    id: "lb-yoed",
    entity: "liba",
    month: "2026-12",
    repKey: "yoed",
    customer: "רועי שמש",
    idLast4: "3344",
    kind: "insurance",
    occurredOn: "2026-12-05",
    grossInclVat: 0,
    monthlyPremium: 1200,
    sourceRef: "דוח ביטוח דוגמה, שורה 6",
    sourceSystem: "אקסל ביטוח",
    invoiceStatus: "matched",
    invoiceNote: "האקסל הישן רשם 1,900. המנוע מחשב 1,800",
    excelCommission: 1900,
    clawbackApproved: false,
  },
  {
    id: "lb-doron",
    entity: "liba",
    month: "2026-12",
    repKey: "doron",
    customer: "תמר כהן",
    idLast4: "9090",
    kind: "insurance",
    occurredOn: "2026-12-07",
    grossInclVat: 0,
    monthlyPremium: 4000,
    sourceRef: "דוח ביטוח דוגמה, שורה 8",
    sourceSystem: "אקסל ביטוח",
    invoiceStatus: "matched",
    invoiceNote: "פרמיה מעל 3,501, מכפיל 3",
    excelCommission: 12000,
    clawbackApproved: false,
  },
  {
    id: "lb-appoint",
    entity: "liba",
    month: "2026-12",
    repKey: "yoed",
    customer: "איתי נחום",
    idLast4: "1010",
    kind: "appointment",
    occurredOn: "2026-12-07",
    grossInclVat: 0,
    monthlyPremium: 900,
    sourceRef: "דוח ביטוח דוגמה, שורה 11",
    sourceSystem: "אקסל ביטוח",
    invoiceStatus: "none",
    invoiceNote: "מינוי סוכן",
    excelCommission: 0,
    clawbackApproved: false,
  },
  {
    id: "lb-claw",
    entity: "liba",
    month: "2026-12",
    repKey: "shalev",
    customer: "יעל דהן",
    idLast4: "6060",
    kind: "clawback",
    occurredOn: "2026-12-08",
    grossInclVat: 500,
    monthlyPremium: null,
    sourceRef: "ביטול בריאות לדוגמה, בתוך 12 תשלומים",
    sourceSystem: "אקסל ביטוח",
    invoiceStatus: "none",
    invoiceNote: "ממתין לשי. לא יורד אוטומטית",
    excelCommission: null,
    clawbackApproved: false,
  },
];

export const BALANCES: BalanceRow[] = [
  { id: "b1", entity: "liba", repKey: "shalev", customer: "מיכל אברהם", idLast4: "7781", openedOn: "2026-12-05", amount: 2000, collected: 2000, markedPaid: true },
  { id: "b2", entity: "liba", repKey: "yoed", customer: "רועי שמש", idLast4: "3344", openedOn: "2026-12-05", amount: 1200, collected: 1200, markedPaid: true },
  { id: "b3", entity: "liba", repKey: "doron", customer: "תמר כהן", idLast4: "9090", openedOn: "2026-12-07", amount: 4000, collected: 4000, markedPaid: true },
  { id: "b4", entity: "liba", repKey: "shalev", customer: "יעל דהן", idLast4: "6060", openedOn: "2026-07-20", amount: 3200, collected: 2800, markedPaid: true },
  { id: "b8", entity: "liba", repKey: "doron", customer: "עמית פרץ", idLast4: "8181", openedOn: "2026-08-01", amount: 7600, collected: 1000, markedPaid: false },
  { id: "b5", entity: "shemesh", repKey: "shalev", customer: "נועה ברק", idLast4: "1234", openedOn: "2026-12-03", amount: 11800, collected: 11800, markedPaid: true },
  { id: "b6", entity: "shemesh", repKey: "yoed", customer: "יוסי חדד", idLast4: "5678", openedOn: "2026-12-04", amount: 35400, collected: 35400, markedPaid: true },
  { id: "b7", entity: "shemesh", repKey: "doron", customer: "אורי מזרחי", idLast4: "4400", openedOn: "2026-12-02", amount: 50000, collected: 50000, markedPaid: true },
  { id: "b9", entity: "shemesh", repKey: "doron", customer: "דנה לוי", idLast4: "4401", openedOn: "2026-12-06", amount: 9000, collected: 9000, markedPaid: true },
  { id: "b10", entity: "shemesh", repKey: "yoed", customer: "רן אביב", idLast4: "2200", openedOn: "2026-06-15", amount: 15000, collected: 5000, markedPaid: false },
];

export const TARGETS: Record<Entity, { target: number; profit: number }> = {
  liba: { target: 150000, profit: 31240 },
  shemesh: { target: 180000, profit: 42800 },
};

export function ageDays(openedOn: string, today = DEMO_TODAY): number {
  const opened = Date.parse(`${openedOn}T00:00:00Z`);
  const now = Date.parse(`${today}T00:00:00Z`);
  if (!Number.isFinite(opened) || !Number.isFinite(now)) return 0;
  return Math.max(0, Math.round((now - opened) / 86_400_000));
}

/** Above 90 days is the late bucket. Exactly 90 stays in «עד 90 יום». */
export function balanceBucket(openedOn: string, today = DEMO_TODAY): "over" | "within" {
  return ageDays(openedOn, today) > 90 ? "over" : "within";
}

export function isOpenBalance(row: BalanceRow): boolean {
  const mismatch = row.markedPaid && row.collected !== row.amount;
  return !(row.markedPaid && !mismatch);
}

/** Open amount shown on a balance row and in that row's bucket total. */
export function balanceDue(row: Pick<BalanceRow, "amount" | "collected">): number {
  return row.amount - row.collected;
}

export type AuditEvent = {
  id: string;
  at: string;
  actor: string;
  role: string;
  entity: Entity;
  screen: string;
  subject: string;
  retentionUntil: string;
};

export const SEED_AUDIT: AuditEvent[] = [
  {
    id: "a1",
    at: "2026-12-08T06:10:00.000Z",
    actor: "שי בר־און",
    role: "מנהל ראשי",
    entity: "shemesh",
    screen: "אימות עמלות",
    subject: "דצמבר 2026",
    retentionUntil: "2033-12-08",
  },
  {
    id: "a2",
    at: "2026-12-08T06:22:00.000Z",
    actor: "רעות",
    role: "בקרת הבוס",
    entity: "liba",
    screen: "יתרות",
    subject: "חוב מעל 90 יום",
    retentionUntil: "2033-12-08",
  },
  {
    id: "a3",
    at: "2026-12-08T06:40:00.000Z",
    actor: "שלו צפניה",
    role: "נציג",
    entity: "shemesh",
    screen: "העמלות שלי",
    subject: "****1234",
    retentionUntil: "2033-12-08",
  },
];

export const REP_LABEL: Record<SourceRow["repKey"], string> = {
  doron: "דורון שושני",
  shalev: "שלו צפניה",
  yoed: "יועד",
};
