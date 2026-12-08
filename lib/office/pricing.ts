import { agorot } from "@/lib/office/money";
import { lookupCell, NEEDS_TARIFF, observedBook, TARIFF_SOURCE, TARIFF_VALID_UNTIL, TARIFF_VERSION, type TariffBook } from "@/lib/office/tariff";
import type { CompanyId } from "@/lib/office/types";
import { COMPANY_LABEL } from "@/lib/office/types";

export const TARIFF_OBSERVED_ON = TARIFF_VERSION;
export { TARIFF_VALID_UNTIL };

export type Occupation = {
  id: string;
  label: string;
  /** Null means the occupation is not on the demo list and needs underwriting. */
  surcharge: number | null;
};

export const OCCUPATIONS: Occupation[] = [
  { id: "office", label: "עבודה משרדית", surcharge: 0 },
  { id: "education", label: "הוראה", surcharge: 0 },
  { id: "sales", label: "מכירות", surcharge: 0 },
  { id: "driver", label: "נהג", surcharge: 0.12 },
  { id: "height", label: "עבודה בגובה", surcharge: null },
  { id: "unknown", label: "עיסוק שלא ברשימה", surcharge: null },
];

export type QuoteInput = {
  age: number;
  sex: "male" | "female";
  smoker: boolean;
  occupationId: string;
  product: "life" | "critical";
  sum: number;
  specialDiscount: number;
  specialApprover: string;
  specialUntil: string;
};

export type Quote = {
  id: string;
  companyId: CompanyId;
  company: string;
  product: string;
  base: number;
  occupationSurcharge: number;
  discountRate: number;
  discountLabel: string;
  specialDiscount: number;
  finalMonthly: number;
  source: string;
  validUntil: string;
  estimate: boolean;
  /** True when this cell was not in the observed tariff. The price is not invented. */
  missing: boolean;
  underwriting: boolean;
  repCanSell: boolean;
  note: string;
};

export function ageOn(dob: string, today: string): number {
  const [year, month, day] = dob.split("-").map(Number);
  const [ty, tm, td] = today.split("-").map(Number);
  if (!year || !month || !day) return 0;
  let age = ty - year;
  if (tm < month || (tm === month && td < day)) age -= 1;
  return age;
}

export function scheduleDiscount(company: CompanyId, age: number, sum: number): { rate: number; label: string } {
  if (sum >= 1_000_000 && age > 0 && age < 40) {
    if (company === "migdal") {
      return { rate: 0.1, label: "לוח הדגמה, מגדל, מתחת לגיל 40 וסכום ממיליון. לא אומת מול החברה" };
    }
    return { rate: 0.05, label: "לוח הדגמה, מתחת לגיל 40 וסכום ממיליון. לא אומת מול החברה" };
  }
  return { rate: 0, label: "אין הנחת לוח בנתוני הדוגמה" };
}

export function marketQuotes(input: QuoteInput, blocked: readonly string[], book: TariffBook = observedBook()): Quote[] {
  if (input.age <= 0 || input.sum <= 0) return [];
  const occupation = OCCUPATIONS.find((item) => item.id === input.occupationId) ?? OCCUPATIONS[5];
  const underwriting = occupation.surcharge == null;
  const surcharge = occupation.surcharge ?? 0;
  const special =
    input.specialDiscount > 0 && input.specialApprover.trim() && input.specialUntil.trim()
      ? Math.min(0.5, input.specialDiscount)
      : 0;
  const family = input.product === "critical" ? "critical" : "life";
  const rows = book.rows.filter((row) => row.family === family && (family === "life" ? row.product === "ריסק" : true));
  const byCompany = new Map<CompanyId, (typeof rows)[number]>();
  for (const row of rows) {
    if (!byCompany.has(row.companyId)) byCompany.set(row.companyId, row);
  }
  const quotes: Quote[] = [];

  for (const companyId of Object.keys(COMPANY_LABEL) as CompanyId[]) {
    const row = byCompany.get(companyId);
    const premium = row ? lookupCell(book, row, input) : null;
    const missing = premium == null;
    const discount = scheduleDiscount(companyId, input.age, input.sum);
    const finalMonthly = missing
      ? 0
      : agorot(premium * (1 + surcharge) * (1 - discount.rate) * (1 - special));
    const note = missing
      ? NEEDS_TARIFF
      : "תעריפון מהיר SMS2010, 7.12.2026, ריסק, גבר, מיליון ₪";
    quotes.push({
      id: `${input.product}-${companyId}`,
      companyId,
      company: COMPANY_LABEL[companyId],
      product: family === "life" ? "ריסק" : (row?.product ?? "מחלות קשות"),
      base: premium ?? 0,
      occupationSurcharge: missing ? 0 : surcharge,
      discountRate: missing ? 0 : discount.rate,
      discountLabel: missing ? NEEDS_TARIFF : discount.label,
      specialDiscount: missing ? 0 : special,
      finalMonthly,
      source: TARIFF_SOURCE,
      validUntil: TARIFF_VALID_UNTIL,
      estimate: missing || underwriting,
      missing,
      underwriting: missing ? false : underwriting,
      repCanSell: !blocked.includes(companyId),
      note: !missing && underwriting ? `${note} עיסוק טעון בירור חיתום, זה לא מחיר סופי.` : note,
    });
  }

  return quotes.sort((a, b) => {
    if (a.underwriting !== b.underwriting) return a.underwriting ? 1 : -1;
    return a.finalMonthly - b.finalMonthly;
  });
}

export function recommend(quotes: Quote[]): { forCustomer: Quote | null; toExecute: Quote | null } {
  const priced = quotes.filter((quote) => !quote.underwriting && !quote.missing);
  const forCustomer = priced[0] ?? null;
  const toExecute = priced.find((quote) => quote.repCanSell) ?? null;
  return { forCustomer, toExecute };
}
