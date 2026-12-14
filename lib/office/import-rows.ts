import type { Entity, RepKey, SourceKind } from "@/lib/office/types";

export type ImportIssue = {
  sheet: "עסקאות" | "יתרות";
  row: number;
  message: string;
};

export type DealDraft = {
  entity: Entity;
  month: string;
  repKey: RepKey;
  customer: string;
  idLast4: string;
  kind: SourceKind;
  occurredOn: string;
  grossInclVat: number;
  monthlyPremium: number | null;
  sourceRef: string;
  sourceSystem: string;
  invoiceStatus: "matched" | "mismatch" | "none";
};

export type BalanceDraft = {
  entity: Entity;
  repKey: RepKey;
  customer: string;
  idLast4: string;
  openedOn: string;
  amount: number;
  collected: number;
  markedPaid: boolean;
};

export type ImportPreview = {
  deals: DealDraft[];
  balances: BalanceDraft[];
  issues: ImportIssue[];
  duplicateDeals: number;
  duplicateBalances: number;
};

const ENTITIES: Record<string, Entity> = { ליבה: "liba", liba: "liba", שמש: "shemesh", shemesh: "shemesh" };
const REPS: Record<string, RepKey> = { דורון: "doron", doron: "doron", שלו: "shalev", shalev: "shalev", יועד: "yoed", yoed: "yoed" };
const KINDS: Record<string, SourceKind> = {
  פדיון: "redemption",
  redemption: "redemption",
  ביטוח: "insurance",
  insurance: "insurance",
  מינוי: "appointment",
  appointment: "appointment",
  החזר: "clawback",
  clawback: "clawback",
};
const INVOICE: Record<string, DealDraft["invoiceStatus"]> = {
  תואם: "matched",
  matched: "matched",
  "לא תואם": "mismatch",
  mismatch: "mismatch",
  אין: "none",
  none: "none",
};

function cell(value: unknown): string {
  return String(value ?? "").trim();
}

function last4(raw: string, sheet: ImportIssue["sheet"], row: number, issues: ImportIssue[]): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.length >= 13) {
    issues.push({ sheet, row, message: "אין לשמור מספר כרטיס. הייבוא נעצר בשורה הזו." });
    return null;
  }
  if (digits.length < 4) {
    issues.push({ sheet, row, message: "תעודת הזהות צריכה לפחות ארבע ספרות. נשמרות רק ארבע האחרונות." });
    return null;
  }
  return digits.slice(-4);
}

function money(raw: string, sheet: ImportIssue["sheet"], row: number, label: string, issues: ImportIssue[]): number | null {
  if (!raw) return 0;
  const normalized = raw.replace(/[₪,\s]/g, "").replace(",", ".");
  const value = Number(normalized);
  if (!Number.isFinite(value)) {
    issues.push({ sheet, row, message: `${label} אינו מספר.` });
    return null;
  }
  return Math.round(value * 100) / 100;
}

function day(raw: string, sheet: ImportIssue["sheet"], row: number, issues: ImportIssue[]): string | null {
  const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/) ?? raw.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) {
    issues.push({ sheet, row, message: "התאריך צריך להיות בצורת שנה-חודש-יום." });
    return null;
  }
  const iso = match[1].length === 4 ? `${match[1]}-${match[2]}-${match[3]}` : `${match[3]}-${match[2]}-${match[1]}`;
  const parsed = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== iso) {
    issues.push({ sheet, row, message: "התאריך אינו תאריך אמיתי." });
    return null;
  }
  return iso;
}

function headerIndex(headers: string[]): Map<string, number> {
  const map = new Map<string, number>();
  headers.forEach((header, index) => map.set(header.trim().toLowerCase(), index));
  return map;
}

function pick(row: unknown[], headers: Map<string, number>, names: string[]): string {
  for (const name of names) {
    const index = headers.get(name.toLowerCase());
    if (index === undefined) continue;
    return cell(row[index]);
  }
  return "";
}

function parseCsv(text: string): string[][] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith("#"))
    .map((line) => line.split(",").map((part) => part.trim().replace(/^"|"$/g, "")));
}

function dealsFromRows(rows: string[][], issues: ImportIssue[]): { deals: DealDraft[]; duplicateDeals: number } {
  if (rows.length === 0) return { deals: [], duplicateDeals: 0 };
  const headers = headerIndex(rows[0]);
  const deals: DealDraft[] = [];
  const seen = new Set<string>();
  let duplicateDeals = 0;
  rows.slice(1).forEach((row, offset) => {
    const line = offset + 2;
    const entity = ENTITIES[pick(row, headers, ["ישות", "entity"])];
    const repKey = REPS[pick(row, headers, ["נציג", "rep"])];
    const kind = KINDS[pick(row, headers, ["סוג", "kind"])];
    const month = pick(row, headers, ["חודש", "month"]);
    const customer = pick(row, headers, ["לקוח", "customer"]);
    const idLast4 = last4(pick(row, headers, ["תעודת זהות", "id"]), "עסקאות", line, issues);
    const occurredOn = day(pick(row, headers, ["תאריך", "date"]), "עסקאות", line, issues);
    const gross = money(pick(row, headers, ["סכום כולל מע״מ", "סכום כולל מע\"מ", "gross"]), "עסקאות", line, "הסכום כולל מע״מ", issues);
    const premiumRaw = pick(row, headers, ["פרמיה חודשית", "premium"]);
    const premium = premiumRaw ? money(premiumRaw, "עסקאות", line, "הפרמיה", issues) : null;
    const sourceRef = pick(row, headers, ["מקור", "source"]) || "ייבוא";
    const sourceSystem = pick(row, headers, ["מערכת", "system"]) || "ייבוא";
    const invoiceStatus = INVOICE[pick(row, headers, ["סטטוס חשבונית", "invoice"]) || "אין"] ?? null;
    if (!entity) issues.push({ sheet: "עסקאות", row: line, message: "חסרה ישות. כתבו ליבה או שמש." });
    if (!repKey) issues.push({ sheet: "עסקאות", row: line, message: "חסר נציג. דורון, שלו או יועד." });
    if (!kind) issues.push({ sheet: "עסקאות", row: line, message: "חסר סוג. פדיון, ביטוח, מינוי או החזר." });
    if (!/^\d{4}-\d{2}$/.test(month)) issues.push({ sheet: "עסקאות", row: line, message: "החודש צריך להיות בצורת שנה-חודש." });
    if (!customer) issues.push({ sheet: "עסקאות", row: line, message: "חסר שם לקוח." });
    if (!invoiceStatus) issues.push({ sheet: "עסקאות", row: line, message: "סטטוס החשבונית צריך להיות תואם, לא תואם, או אין." });
    if (!entity || !repKey || !kind || !idLast4 || !occurredOn || gross === null || !invoiceStatus || !customer) return;
    const key = [entity, month, repKey, idLast4, kind, occurredOn, sourceRef].join("|");
    if (seen.has(key)) {
      duplicateDeals += 1;
      issues.push({ sheet: "עסקאות", row: line, message: "שורה כפולה. היא לא תיכנס פעם שנייה." });
      return;
    }
    seen.add(key);
    deals.push({
      entity,
      month,
      repKey,
      customer,
      idLast4,
      kind,
      occurredOn,
      grossInclVat: gross,
      monthlyPremium: premium,
      sourceRef,
      sourceSystem,
      invoiceStatus,
    });
  });
  return { deals, duplicateDeals };
}

function balancesFromRows(rows: string[][], issues: ImportIssue[]): { balances: BalanceDraft[]; duplicateBalances: number } {
  if (rows.length === 0) return { balances: [], duplicateBalances: 0 };
  const headers = headerIndex(rows[0]);
  const balances: BalanceDraft[] = [];
  const seen = new Set<string>();
  let duplicateBalances = 0;
  rows.slice(1).forEach((row, offset) => {
    const line = offset + 2;
    const entity = ENTITIES[pick(row, headers, ["ישות", "entity"])];
    const repKey = REPS[pick(row, headers, ["נציג", "rep"])];
    const customer = pick(row, headers, ["לקוח", "customer"]);
    const idLast4 = last4(pick(row, headers, ["תעודת זהות", "id"]), "יתרות", line, issues);
    const openedOn = day(pick(row, headers, ["תאריך פתיחה", "opened"]), "יתרות", line, issues);
    const amount = money(pick(row, headers, ["סכום", "amount"]), "יתרות", line, "הסכום", issues);
    const collected = money(pick(row, headers, ["נגבה", "collected"]), "יתרות", line, "הסכום שנגבה", issues);
    const paidRaw = pick(row, headers, ["סומן שולם", "paid"]);
    const markedPaid = paidRaw === "כן" || paidRaw.toLowerCase() === "true" || paidRaw === "1";
    if (!entity) issues.push({ sheet: "יתרות", row: line, message: "חסרה ישות. כתבו ליבה או שמש." });
    if (!repKey) issues.push({ sheet: "יתרות", row: line, message: "חסר נציג. דורון, שלו או יועד." });
    if (!customer) issues.push({ sheet: "יתרות", row: line, message: "חסר שם לקוח." });
    if (!entity || !repKey || !customer || !idLast4 || !openedOn || amount === null || collected === null) return;
    const key = [entity, repKey, idLast4, openedOn, String(amount)].join("|");
    if (seen.has(key)) {
      duplicateBalances += 1;
      issues.push({ sheet: "יתרות", row: line, message: "יתרה כפולה. היא לא תיכנס פעם שנייה." });
      return;
    }
    seen.add(key);
    balances.push({ entity, repKey, customer, idLast4, openedOn, amount, collected, markedPaid });
  });
  return { balances, duplicateBalances };
}

const LIBA_DEALS = `ישות,חודש,נציג,לקוח,תעודת זהות,סוג,תאריך,סכום כולל מע״מ,פרמיה חודשית,מקור,מערכת,סטטוס חשבונית
ליבה,2026-12,שלו,מיכל אברהם,7781,ביטוח,2026-12-05,0,2000,מערכת,ייבוא,לא תואם`;

const LIBA_BALANCES = `ישות,נציג,לקוח,תעודת זהות,תאריך פתיחה,סכום,נגבה,סומן שולם
ליבה,שלו,יעל דהן,6060,2026-07-20,3200,2800,כן`;

const SHEMESH_DEALS = `ישות,חודש,נציג,לקוח,תעודת זהות,סוג,תאריך,סכום כולל מע״מ,פרמיה חודשית,מקור,מערכת,סטטוס חשבונית
שמש,2026-12,שלו,נועה ברק,1234,פדיון,2026-12-03,11800,,מערכת,ייבוא,תואם`;

const SHEMESH_BALANCES = `ישות,נציג,לקוח,תעודת זהות,תאריך פתיחה,סכום,נגבה,סומן שולם
שמש,דורון,דנה לוי,4401,2026-12-06,9000,9000,כן`;

/** Sample file for the entity on screen. The other entity is not in the text. */
export function sampleOfficeCsv(entity: Entity): { deals: string; balances: string } {
  return entity === "shemesh"
    ? { deals: SHEMESH_DEALS, balances: SHEMESH_BALANCES }
    : { deals: LIBA_DEALS, balances: LIBA_BALANCES };
}

function csvLines(csv: string): string[] {
  return csv
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith("#"));
}

function issueMatchesEntity(csv: string, row: number, entity: Entity): boolean {
  const line = csvLines(csv)[row - 1];
  if (!line) return true;
  const first = line.split(",")[0]?.trim() ?? "";
  if (first === "ליבה" || first === "liba") return entity === "liba";
  if (first === "שמש" || first === "shemesh") return entity === "shemesh";
  return true;
}

/** Keeps the dry-run, then drops rows that belong to the other entity. */
export function previewForEntity(dealsCsv: string, balancesCsv: string, entity: Entity): ImportPreview {
  const preview = previewOfficeCsv(dealsCsv, balancesCsv);
  const issues = preview.issues.filter((issue) =>
    issueMatchesEntity(issue.sheet === "עסקאות" ? dealsCsv : balancesCsv, issue.row, entity),
  );
  return {
    deals: preview.deals.filter((row) => row.entity === entity),
    balances: preview.balances.filter((row) => row.entity === entity),
    issues,
    duplicateDeals: issues.filter((issue) => issue.sheet === "עסקאות" && issue.message.includes("כפולה")).length,
    duplicateBalances: issues.filter((issue) => issue.sheet === "יתרות" && issue.message.includes("כפולה")).length,
  };
}

/** Dry-run only. Nothing here writes to a database. */
export function previewOfficeCsv(dealsCsv: string, balancesCsv: string): ImportPreview {
  const issues: ImportIssue[] = [];
  const deals = dealsFromRows(dealsCsv.trim() ? parseCsv(dealsCsv) : [], issues);
  const balances = balancesFromRows(balancesCsv.trim() ? parseCsv(balancesCsv) : [], issues);
  return { issues, ...deals, ...balances };
}

type SheetRows = { name: string; rows: string[][] };

/** Reads workbook cells itself. It does not call the KPI or Shemesh workbook parsers. */
export async function previewOfficeWorkbook(data: ArrayBuffer): Promise<ImportPreview> {
  const XLSX = await import("xlsx");
  const book = XLSX.read(data, { type: "array" });
  const sheets: SheetRows[] = book.SheetNames.map((name) => ({
    name,
    rows: XLSX.utils.sheet_to_json(book.Sheets[name], { header: 1, raw: false }) as string[][],
  }));
  const issues: ImportIssue[] = [];
  const dealSheet = sheets.find((sheet) => /עסק|deal/i.test(sheet.name)) ?? sheets[0];
  const balanceSheet = sheets.find((sheet) => /יתר|balance/i.test(sheet.name));
  const deals = dealsFromRows(dealSheet?.rows ?? [], issues);
  const balances = balancesFromRows(balanceSheet?.rows ?? [], issues);
  return { issues, ...deals, ...balances };
}
