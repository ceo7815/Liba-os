export type HarPolicy = {
  company: string;
  policyNumber: string;
  kind: string;
  domain: string;
  premium: number;
  premiumPeriod: "חודשי" | "שנתי";
  monthlyPremium: number;
};

export type HarImport = {
  policies: HarPolicy[];
  issues: string[];
  duplicates: string[];
};

const HEADERS = ["חברה", "מספר פוליסה", "סוג מוצר", "תחום", "פרמיה", "סוג פרמיה"];

function splitLine(line: string): string[] {
  return line.split(/,|\t/).map((part) => part.trim().replace(/^"|"$/g, ""));
}

function monthly(premium: number, period: "חודשי" | "שנתי"): number {
  const value = period === "שנתי" ? premium / 12 : premium;
  return Math.round(value * 100) / 100;
}

/** Parses the Excel/CSV export the client downloads from הר הביטוח. A binary PDF is refused. */
export function parseHarHabituah(text: string): HarImport {
  const issues: string[] = [];
  if (text.trimStart().startsWith("%PDF")) {
    return {
      policies: [],
      issues: ["קובץ ה־PDF הבינארי לא נקרא. ייצאו לאקסל מהמסך «כל הביטוחים» והדביקו את השורות."],
      duplicates: [],
    };
  }
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (lines.length === 0) return { policies: [], issues: ["הקובץ ריק."], duplicates: [] };
  const header = splitLine(lines[0]);
  const missing = HEADERS.filter((name) => !header.includes(name));
  if (missing.length > 0) issues.push(`חסרות עמודות: ${missing.join(", ")}.`);
  const index = new Map(header.map((name, position) => [name, position]));
  const policies: HarPolicy[] = [];
  const seen = new Set<string>();
  const duplicates: string[] = [];
  lines.slice(1).forEach((line, offset) => {
    const cells = splitLine(line);
    const row = offset + 2;
    const company = cells[index.get("חברה") ?? -1] ?? "";
    const policyNumber = cells[index.get("מספר פוליסה") ?? -1] ?? "";
    const kind = cells[index.get("סוג מוצר") ?? -1] ?? "";
    const domain = cells[index.get("תחום") ?? -1] ?? "";
    const premiumRaw = cells[index.get("פרמיה") ?? -1] ?? "";
    const periodRaw = cells[index.get("סוג פרמיה") ?? -1] ?? "";
    if (!company || !kind) {
      issues.push(`שורה ${row}: חסרים חברה או סוג מוצר.`);
      return;
    }
    if (periodRaw !== "חודשי" && periodRaw !== "שנתי") {
      issues.push(`שורה ${row}: סוג הפרמיה צריך להיות חודשי או שנתי.`);
      return;
    }
    const premium = Number(premiumRaw.replace(/[₪,\s]/g, ""));
    if (!Number.isFinite(premium)) {
      issues.push(`שורה ${row}: הפרמיה אינה מספר.`);
      return;
    }
    const key = `${company}|${kind}|${policyNumber}`;
    if (seen.has(key)) {
      duplicates.push(`${kind} מופיע פעמיים אצל ${company}.`);
      return;
    }
    seen.add(key);
    policies.push({
      company,
      policyNumber,
      kind,
      domain,
      premium,
      premiumPeriod: periodRaw,
      monthlyPremium: monthly(premium, periodRaw),
    });
  });
  return { policies, issues, duplicates };
}
