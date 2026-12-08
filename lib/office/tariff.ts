import type { CompanyId } from "@/lib/office/types";
import { COMPANY_LABEL } from "@/lib/office/types";

/** Quick tariff captured from SMS2010 on 7.12.2026. Null means the cell was not read. */
export const TARIFF_VERSION = "2026-12-07";
export const TARIFF_VALID_UNTIL = "2026-12-31";
export const TARIFF_SOURCE = "SMS2010 · תעריפון מהיר · 7.12.2026";
export const NEEDS_TARIFF = "צריך תעריף משי";
export const LIFE_SUM = 1_000_000;
export const CRITICAL_SUM = 200_000;

export type TariffColumn = "age35Nonsmoker" | "age35Smoker" | "age45Nonsmoker";
export type TariffFamily = "life" | "critical" | "disability" | "accident";

export const TARIFF_COLUMNS: { id: TariffColumn; label: string }[] = [
  { id: "age35Nonsmoker", label: "גיל 35, לא מעשן" },
  { id: "age35Smoker", label: "גיל 35, מעשן" },
  { id: "age45Nonsmoker", label: "גיל 45, לא מעשן" },
];

export const COMPANY_ORDER: CompanyId[] = [
  "ayalon",
  "hachshara",
  "harel",
  "clal",
  "phoenix",
  "migdal",
  "menora",
  "shlomo",
];

export type TariffRow = {
  id: string;
  companyId: CompanyId;
  company: string;
  product: string;
  family: TariffFamily;
  /** Sum the observed premium belongs to. Null when no premium was read. */
  sum: number | null;
  cells: Record<TariffColumn, number | null>;
};

export type TariffBook = {
  version: string;
  validUntil: string;
  source: string;
  edited: boolean;
  rows: TariffRow[];
};

const EMPTY: Record<TariffColumn, number | null> = {
  age35Nonsmoker: null,
  age35Smoker: null,
  age45Nonsmoker: null,
};

/** Life, male, ₪1,000,000. The three columns in Shai's table, nothing else. */
const LIFE: Record<CompanyId, Record<TariffColumn, number>> = {
  ayalon: { age35Nonsmoker: 60, age35Smoker: 93, age45Nonsmoker: 111 },
  hachshara: { age35Nonsmoker: 68, age35Smoker: 110, age45Nonsmoker: 121 },
  harel: { age35Nonsmoker: 73, age35Smoker: 93, age45Nonsmoker: 108 },
  clal: { age35Nonsmoker: 64, age35Smoker: 96, age45Nonsmoker: 132 },
  phoenix: { age35Nonsmoker: 70, age35Smoker: 115, age45Nonsmoker: 122 },
  migdal: { age35Nonsmoker: 60, age35Smoker: 103, age45Nonsmoker: 111 },
  menora: { age35Nonsmoker: 69, age35Smoker: 91, age45Nonsmoker: 128 },
  shlomo: { age35Nonsmoker: 60, age35Smoker: 93, age45Nonsmoker: 111 },
};

/** Named in the critical-illness table. The digits were glued together, so no price is stored. */
const CRITICAL_PRODUCTS: { companyId: CompanyId; product: string }[] = [
  { companyId: "ayalon", product: "בשביל החוסן" },
  { companyId: "ayalon", product: "סרטן" },
  { companyId: "hachshara", product: "מחלות קשות" },
  { companyId: "phoenix", product: "מרפא" },
  { companyId: "phoenix", product: "מרפא סרטן" },
  { companyId: "harel", product: "מענקית זהב" },
  { companyId: "harel", product: "סרטן" },
  { companyId: "clal", product: "מדיכלל" },
  { companyId: "clal", product: "סרטן" },
  { companyId: "migdal", product: "מזור לסרטן" },
  { companyId: "migdal", product: "מזור מחלות קשות" },
  { companyId: "menora", product: "קרן אור טופ" },
  { companyId: "menora", product: "קרן לחיים" },
  { companyId: "shlomo", product: "מחלות קשות" },
];

function lifeRows(): TariffRow[] {
  return COMPANY_ORDER.map((companyId) => ({
    id: `life-${companyId}`,
    companyId,
    company: COMPANY_LABEL[companyId],
    product: "ריסק",
    family: "life",
    sum: LIFE_SUM,
    cells: { ...LIFE[companyId] },
  }));
}

function namedRows(family: TariffFamily, product: string, sum: number | null): TariffRow[] {
  return COMPANY_ORDER.map((companyId) => ({
    id: `${family}-${companyId}`,
    companyId,
    company: COMPANY_LABEL[companyId],
    product,
    family,
    sum,
    cells: { ...EMPTY },
  }));
}

export function observedBook(): TariffBook {
  return {
    version: TARIFF_VERSION,
    validUntil: TARIFF_VALID_UNTIL,
    source: TARIFF_SOURCE,
    edited: false,
    rows: [
      ...lifeRows(),
      ...CRITICAL_PRODUCTS.map((item) => ({
        id: `critical-${item.companyId}-${item.product}`,
        companyId: item.companyId,
        company: COMPANY_LABEL[item.companyId],
        product: item.product,
        family: "critical" as const,
        sum: CRITICAL_SUM,
        cells: { ...EMPTY },
      })),
      ...namedRows("disability", "נכות", null),
      ...namedRows("accident", "מוות מתאונה", null),
    ],
  };
}

export function columnFor(input: { age: number; sex: "male" | "female"; smoker: boolean }): TariffColumn | null {
  if (input.sex !== "male") return null;
  if (input.age === 35 && !input.smoker) return "age35Nonsmoker";
  if (input.age === 35 && input.smoker) return "age35Smoker";
  if (input.age === 45 && !input.smoker) return "age45Nonsmoker";
  return null;
}

export function lookupCell(
  book: TariffBook,
  row: TariffRow,
  input: { age: number; sex: "male" | "female"; smoker: boolean; sum: number },
): number | null {
  const column = columnFor(input);
  if (!column) return null;
  if (row.sum != null && input.sum !== row.sum) return null;
  const value = row.cells[column];
  return typeof value === "number" ? value : null;
}

export function missingTariffLines(book: TariffBook = observedBook()): string[] {
  const lines: string[] = [];
  for (const row of book.rows) {
    for (const column of TARIFF_COLUMNS) {
      if (row.cells[column.id] == null) {
        lines.push(`${row.company} · ${row.product} · ${column.label}`);
      }
    }
  }
  lines.push("אישה, כל חברה וכל מוצר");
  lines.push("גיל שאינו 35 או 45 לא מעשן, וגיל 45 מעשן");
  lines.push("סכום שאינו מיליון ₪ לריסק, או שאינו 200,000 ₪ למחלות קשות");
  return lines;
}

const STORAGE_KEY = "office-tariff:v1";

export function loadTariffBook(): TariffBook {
  if (typeof window === "undefined") return observedBook();
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return observedBook();
    const parsed = JSON.parse(raw) as TariffBook;
    if (parsed.version !== TARIFF_VERSION || !Array.isArray(parsed.rows)) return observedBook();
    return parsed;
  } catch {
    return observedBook();
  }
}

export function saveTariffBook(book: TariffBook): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...book, edited: true }));
}
