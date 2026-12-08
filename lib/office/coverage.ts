export type CoveragePolicy = {
  id: string;
  company: string;
  kind: string;
  sum: number;
  monthlyPremium: number;
};

export type CoveragePortfolio = {
  authorized: boolean;
  source: "har_habituah" | "customer";
  customer: string;
  idLast4: string;
  policies: CoveragePolicy[];
  gaps: string[];
  duplicates: string[];
  message: string;
};

const SAMPLE: CoveragePolicy[] = [
  { id: "p1", company: "הפניקס", kind: "ריסק", sum: 500_000, monthlyPremium: 180 },
  { id: "p2", company: "מגדל", kind: "מחלות קשות", sum: 100_000, monthlyPremium: 73 },
  { id: "p3", company: "כלל", kind: "תאונות", sum: 50_000, monthlyPremium: 22 },
  { id: "p4", company: "הפניקס", kind: "תאונות", sum: 50_000, monthlyPremium: 19 },
];

/** One fictional portfolio. The sales comparison and the coverage screen both read this. */
export function coveragePortfolio(authorized: boolean): CoveragePortfolio {
  if (!authorized) {
    return {
      authorized: false,
      source: "customer",
      customer: "לקוח לדוגמה",
      idLast4: "1234",
      policies: [],
      gaps: [],
      duplicates: [],
      message: "אין מידע מהר הביטוח. ההשוואה לפי דיווח הלקוח בלבד",
    };
  }
  return {
    authorized: true,
    source: "har_habituah",
    customer: "לקוח לדוגמה",
    idLast4: "1234",
    policies: SAMPLE,
    gaps: ["ריסק מבוקש 1,000,000 ₪. קיים 500,000 ₪. הפער 500,000 ₪."],
    duplicates: ["תאונות מופיעות בשתי פוליסות, בכלל ובהפניקס."],
    message: "תיק דוגמה מהמתאם. לא נשלפה הרשאה חיה",
  };
}
