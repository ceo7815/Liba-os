import type { SaleDraft } from "@/lib/office/completeness";
import { isIsraeliId } from "@/lib/office/mask";

export type InsuredRole = "spouse" | "child";

export type InsuredRow = {
  role: InsuredRole;
  name: string;
  idNumber: string;
  idIssued: string;
  dob: string;
  sex: "" | "male" | "female";
  marital: string;
  mobile: string;
  email: string;
  address: string;
  occupationId: string;
  healthFund: string;
  shaban: string;
  smoker: boolean;
  heightCm: string;
  weightKg: string;
};

export type BeneficiaryRow = { name: string; relation: string; percent: string };
export type LienRow = {
  inFavor: string;
  company: string;
  companyNumber: string;
  branch: string;
  branchAddress: string;
  loanNumber: string;
  amount: string;
  yearsLeft: string;
  policy: string;
};
export type AgentSlot = { insurer: string; agentNumber: string; products: string };
export type OldCoverRow = {
  coverage: string;
  who: string;
  company: string;
  policy: string;
  sum: string;
  premium: string;
  cancel: boolean;
};
export type PriceRow = {
  product: string;
  company: string;
  insured: string;
  before: string;
  discountPct: string;
  years: string;
};
export type CancelRow = {
  company: string;
  policies: string;
  product: string;
  insured: string;
  who: string;
  date: string;
};

export type SaleFormExtras = {
  leadNumber: string;
  waitingWaiver: "" | "yes" | "no";
  waiverPolicy: string;
  agents: AgentSlot[];
  insureds: InsuredRow[];
  beneficiaries: BeneficiaryRow[];
  hasLien: boolean;
  liens: LienRow[];
  decisions: string[];
  infoSource: string;
  harResult: "" | "yes" | "no";
  proactive: "" | "yes" | "no";
  oldCovers: OldCoverRow[];
  prices: PriceRow[];
  gradedYears: string[];
  newMonthly: string;
  payer: "primary" | "other";
  payerName: string;
  payerId: string;
  payerRelation: string;
  cardExpiry: string;
  standingBank: string;
  standingBranch: string;
  standingHolder: string;
  authorizationOpened: boolean;
  cancels: CancelRow[];
  meetingNotes: string;
  agentLicense: string;
  harSignedPrimary: boolean;
  harSignedSpouse: boolean;
};

export type FullSale = SaleDraft & SaleFormExtras;

export const MAX_CHILDREN = 5;
export const MAX_AGENTS = 3;
export const DECISION_SLOTS = 6;
export const GRADED_YEARS = 8;

export function blankInsured(role: InsuredRole): InsuredRow {
  return {
    role,
    name: "",
    idNumber: "",
    idIssued: "",
    dob: "",
    sex: "",
    marital: "",
    mobile: "",
    email: "",
    address: "",
    occupationId: "",
    healthFund: "",
    shaban: "",
    smoker: false,
    heightCm: "",
    weightKg: "",
  };
}

export function blankLien(): LienRow {
  return {
    inFavor: "",
    company: "",
    companyNumber: "",
    branch: "",
    branchAddress: "",
    loanNumber: "",
    amount: "",
    yearsLeft: "",
    policy: "",
  };
}

export function priceAfter(before: string, discountPct: string): number | null {
  const base = Number(before);
  const pct = Number(discountPct);
  if (!Number.isFinite(base) || !Number.isFinite(pct)) return null;
  return Math.round(base * (1 - pct / 100) * 100) / 100;
}

function filled(row: { name?: string; inFavor?: string; coverage?: string; product?: string }): boolean {
  return Boolean(row.name?.trim() || row.inFavor?.trim() || row.coverage?.trim() || row.product?.trim());
}

export function childCount(rows: InsuredRow[]): number {
  return rows.filter((row) => row.role === "child" && filled(row)).length;
}

export type FormIssue = { id: string; label: string };

export function formIssues(form: Partial<SaleFormExtras> | undefined): FormIssue[] {
  if (!form?.insureds) return [];
  const issues: FormIssue[] = [];
  const children = form.insureds.filter((row) => row.role === "child");
  if (children.length > MAX_CHILDREN) {
    issues.push({ id: "child-cap", label: "עד חמישה ילדים" });
  }
  form.insureds.forEach((row, index) => {
    if (!filled(row)) return;
    if (row.name.trim().length < 2) issues.push({ id: `ins-${index}-name`, label: "שם מבוטח נוסף" });
    if (row.role === "spouse") {
      if (!isIsraeliId(row.idNumber)) issues.push({ id: `ins-${index}-id`, label: "תעודת זהות של בן או בת הזוג" });
      if (!/^\d{4}-\d{2}-\d{2}$/.test(row.dob)) issues.push({ id: `ins-${index}-dob`, label: "תאריך לידה של בן או בת הזוג" });
    }
    if (row.role === "child" && row.idNumber.trim() && !isIsraeliId(row.idNumber)) {
      issues.push({ id: `ins-${index}-id`, label: "תעודת זהות של ילד, אם הוזנה" });
    }
    const height = Number(row.heightCm);
    const weight = Number(row.weightKg);
    if (row.heightCm.trim() && (height < 40 || height > 230)) issues.push({ id: `ins-${index}-h`, label: "גובה מבוטח נוסף" });
    if (row.weightKg.trim() && (weight < 2 || weight > 300)) issues.push({ id: `ins-${index}-w`, label: "משקל מבוטח נוסף" });
  });

  const beneficiaries = form.beneficiaries ?? [];
  const activeBenefits = beneficiaries.filter((row) => row.name.trim());
  if (activeBenefits.length > 0) {
    const sum = activeBenefits.reduce((total, row) => total + Number(row.percent || 0), 0);
    if (Math.round(sum) !== 100) issues.push({ id: "benefit-sum", label: "אחוזי המוטבים מסתכמים ל־100" });
  }

  if (form.hasLien) {
    const liens = (form.liens ?? []).filter((row) => filled(row));
    if (liens.length === 0) issues.push({ id: "lien", label: "לפחות שעבוד אחד כשסומן שיש שעבוד" });
    liens.forEach((row, index) => {
      if (!row.inFavor.trim() || !(Number(row.amount) > 0)) {
        issues.push({ id: `lien-${index}`, label: "שעבוד: לטובת וסכום" });
      }
    });
  }

  const decisions = (form.decisions ?? []).map((row) => row.trim()).filter(Boolean);
  if (form.decisions && decisions.length === 0) issues.push({ id: "decisions", label: "לפחות שורת החלטה אחת מתוך שש" });

  const covers = form.oldCovers ?? [];
  covers.filter((row) => row.cancel).forEach((row, index) => {
    const matched = (form.cancels ?? []).some(
      (cancel) => cancel.company.trim() === row.company.trim() && cancel.policies.trim() === row.policy.trim(),
    );
    if (!matched) issues.push({ id: `cancel-link-${index}`, label: "כיסוי שמבוטל מופיע גם בטבלת הביטולים" });
  });

  (form.prices ?? []).forEach((row, index) => {
    if (!row.product.trim() && !row.company.trim()) return;
    if (priceAfter(row.before, row.discountPct) == null) {
      issues.push({ id: `price-${index}`, label: "מחיר לפני הנחה ואחוז הנחה" });
    }
  });

  if (form.agents && form.agents.length > MAX_AGENTS) issues.push({ id: "agents", label: "עד שלוש חברות סוכן" });
  if (form.payer === "other" && !isIsraeliId(form.payerId ?? "")) {
    issues.push({ id: "payer", label: "תעודת זהות של משלם אחר" });
  }
  if (form.cardExpiry && form.cardExpiry.trim() && !/^\d{2}\/\d{2}$/.test(form.cardExpiry.trim())) {
    issues.push({ id: "expiry", label: "תוקף בפורמט MM/YY, בלי מספר כרטיס" });
  }
  return issues;
}

export function demoExtras(): SaleFormExtras {
  return {
    leadNumber: "LD-100",
    waitingWaiver: "no",
    waiverPolicy: "",
    agents: [{ insurer: "מגדל", agentNumber: "1001", products: "ריסק" }],
    insureds: [
      { ...blankInsured("spouse"), name: "בת זוג לדוגמה", idNumber: "010041234", dob: "1992-03-03", sex: "female" },
      { ...blankInsured("child"), name: "ילד לדוגמה", dob: "2016-01-01", sex: "male" },
    ],
    beneficiaries: [{ name: "בת זוג לדוגמה", relation: "בת זוג", percent: "100" }],
    hasLien: true,
    liens: [{ ...blankLien(), inFavor: "בנק לדוגמה", company: "בנק לדוגמה", amount: "250000", policy: "ריסק" }],
    decisions: ["פוליסה חדשה לכיסוי הפער", "", "", "", "", ""],
    infoSource: "הר הביטוח",
    harResult: "yes",
    proactive: "no",
    oldCovers: [
      { coverage: "ריסק", who: "ראשי", company: "הפניקס", policy: "500", sum: "500000", premium: "180", cancel: false },
    ],
    prices: [{ product: "ריסק", company: "מגדל", insured: "ראשי", before: "60", discountPct: "10", years: "1" }],
    gradedYears: ["10", "10", "8", "8", "5", "5", "0", "0"],
    newMonthly: "54",
    payer: "primary",
    payerName: "",
    payerId: "",
    payerRelation: "",
    cardExpiry: "12/28",
    standingBank: "",
    standingBranch: "",
    standingHolder: "",
    authorizationOpened: false,
    cancels: [],
    meetingNotes: "הלקוח ביקש להשלים את הפער בריסק. המחיר הוא אומדן.",
    agentLicense: "000000",
    harSignedPrimary: true,
    harSignedSpouse: false,
  };
}
