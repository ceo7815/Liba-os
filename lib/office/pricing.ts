import { agorot } from "@/lib/office/money";
import type { CompanyId } from "@/lib/office/types";
import { COMPANY_LABEL } from "@/lib/office/types";

export const TARIFF_OBSERVED_ON = "2026-12-07";
export const TARIFF_VALID_UNTIL = "2026-12-31";

/** Life risk, male, ₪1,000,000. Only cells captured from the SMS2010 quick tariff on 7.12.2026. */
const LIFE_NONSMOKER: Record<35 | 45, Record<CompanyId, number>> = {
  35: { ayalon: 60, hachshara: 68, harel: 73, clal: 64, phoenix: 70, migdal: 60, menora: 69, shlomo: 60 },
  45: { ayalon: 111, hachshara: 121, harel: 108, clal: 132, phoenix: 122, migdal: 111, menora: 128, shlomo: 111 },
};

const LIFE_SMOKER_35: Record<CompanyId, number> = {
  ayalon: 93,
  hachshara: 110,
  harel: 93,
  clal: 96,
  phoenix: 115,
  migdal: 103,
  menora: 91,
  shlomo: 93,
};

export const LIFE_OBSERVED = { nonsmoker: LIFE_NONSMOKER, smoker35: LIFE_SMOKER_35 };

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

function observedLifeBase(input: QuoteInput, company: CompanyId): { base: number; estimate: boolean; note: string } | null {
  if (input.product !== "life") return null;
  const sexNote = input.sex === "female" ? " אין תצפית לאישה. מוצג אומדן של 90% מתעריף הגבר." : "";
  const exact =
    !input.smoker && (input.age === 35 || input.age === 45)
      ? LIFE_NONSMOKER[input.age][company]
      : input.smoker && input.age === 35
        ? LIFE_SMOKER_35[company]
        : null;
  if (exact != null) {
    const scaled = exact * (input.sum / 1_000_000) * (input.sex === "female" ? 0.9 : 1);
    const estimate = input.sum !== 1_000_000 || input.sex === "female";
    return {
      base: agorot(scaled),
      estimate,
      note: estimate
        ? `נגזר מתא שנצפה.${sexNote}`
        : "תעריפון מהיר SMS2010, 7.12.2026, ריסק, גבר, מיליון ₪",
    };
  }
  const low = LIFE_NONSMOKER[35][company];
  const high = LIFE_NONSMOKER[45][company];
  const smoker35 = LIFE_SMOKER_35[company];
  const span = (high - low) / 10;
  const ageBase = low + span * (input.age - 35);
  const withSmoke = input.smoker ? ageBase * (smoker35 / low) : ageBase;
  const scaled = withSmoke * (input.sum / 1_000_000) * (input.sex === "female" ? 0.9 : 1);
  return {
    base: agorot(Math.max(0, scaled)),
    estimate: true,
    note: `אומדן בין תאים שנצפו, לא מחיר חברה.${sexNote}`,
  };
}

export function marketQuotes(input: QuoteInput, blocked: readonly string[]): Quote[] {
  if (input.age <= 0 || input.sum <= 0) return [];
  const occupation = OCCUPATIONS.find((item) => item.id === input.occupationId) ?? OCCUPATIONS[5];
  const underwriting = occupation.surcharge == null;
  const surcharge = occupation.surcharge ?? 0;
  const special =
    input.specialDiscount > 0 && input.specialApprover.trim() && input.specialUntil.trim()
      ? Math.min(0.5, input.specialDiscount)
      : 0;
  const companies = Object.keys(COMPANY_LABEL) as CompanyId[];
  const quotes: Quote[] = [];

  for (const companyId of companies) {
    const observed = observedLifeBase(input, companyId);
    if (!observed) continue;
    const discount = scheduleDiscount(companyId, input.age, input.sum);
    const finalMonthly = agorot(
      observed.base * (1 + surcharge) * (1 - discount.rate) * (1 - special),
    );
    quotes.push({
      id: `${input.product}-${companyId}`,
      companyId,
      company: COMPANY_LABEL[companyId],
      product: "ריסק",
      base: observed.base,
      occupationSurcharge: surcharge,
      discountRate: discount.rate,
      discountLabel: discount.label,
      specialDiscount: special,
      finalMonthly,
      source: "SMS2010 · תעריפון מהיר · 7.12.2026",
      validUntil: TARIFF_VALID_UNTIL,
      estimate: observed.estimate || underwriting,
      underwriting,
      repCanSell: !blocked.includes(companyId),
      note: underwriting ? `${observed.note} עיסוק טעון בירור חיתום, זה לא מחיר סופי.` : observed.note,
    });
  }

  return quotes.sort((a, b) => {
    if (a.underwriting !== b.underwriting) return a.underwriting ? 1 : -1;
    return a.finalMonthly - b.finalMonthly;
  });
}

export function recommend(quotes: Quote[]): { forCustomer: Quote | null; toExecute: Quote | null } {
  const priced = quotes.filter((quote) => !quote.underwriting);
  const forCustomer = priced[0] ?? null;
  const toExecute = priced.find((quote) => quote.repCanSell) ?? null;
  return { forCustomer, toExecute };
}
