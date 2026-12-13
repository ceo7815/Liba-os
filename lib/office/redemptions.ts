import { isIsraeliId, isMobile } from "@/lib/office/mask";

export const ACTION_COUNT = 6;
export const EMPLOYER_COUNT = 7;
export const FUND_LINE_COUNT = 4;
export const PRODUCT_KINDS = ["קרן פנסיה", "קופת גמל", "פוליסה", "קרן השתלמות", "חסכון לילד"] as const;
export const BENEFIT_TAX = ["מס מלא", "מס חלקי", "פטור ממס"] as const;

export type FundLine = { number: string; seniority: string };
export type EmployerRow = {
  name: string;
  benefitsAmount: string;
  benefitsTax: "" | "מס מלא" | "מס חלקי";
  severanceExempt: string;
  notes: string;
};
export type RedemptionAction = {
  insurer: string;
  product: string;
  funds: FundLine[];
  benefitsTax: "" | "מס מלא" | "מס חלקי" | "פטור ממס";
  severance: string;
  notes: string;
  employers: EmployerRow[];
};

export function blankEmployer(): EmployerRow {
  return { name: "", benefitsAmount: "", benefitsTax: "", severanceExempt: "", notes: "" };
}

export function blankAction(): RedemptionAction {
  return {
    insurer: "",
    product: "",
    funds: Array.from({ length: FUND_LINE_COUNT }, () => ({ number: "", seniority: "" })),
    benefitsTax: "",
    severance: "",
    notes: "",
    employers: Array.from({ length: EMPLOYER_COUNT }, () => blankEmployer()),
  };
}

export function redemptionActions(filledFirst?: Partial<RedemptionAction>): RedemptionAction[] {
  const actions = Array.from({ length: ACTION_COUNT }, () => blankAction());
  if (filledFirst) actions[0] = { ...actions[0], ...filledFirst, funds: filledFirst.funds ?? actions[0].funds, employers: filledFirst.employers ?? actions[0].employers };
  return actions;
}

export type RedemptionDraft = {
  date: string;
  repName: string;
  firstName: string;
  lastName: string;
  idNumber: string;
  dob: string;
  mobile: string;
  email: string;
  city: string;
  totalAmount: string;
  fundKind: string;
  fundNumber: string;
  insurer: string;
  idFront: boolean;
  idBack: boolean;
  bankProof: boolean;
  feeAgreement: boolean;
  taxNeeded: boolean;
  taxForm: boolean;
  bituahDebt: "yes" | "no" | "";
  bituahSequence: "yes" | "no" | "";
  notes: string;
  actions: RedemptionAction[];
};

export type RedemptionCheck = { id: string; label: string; ok: boolean };

export function redemptionChecks(draft: RedemptionDraft): RedemptionCheck[] {
  const checks: RedemptionCheck[] = [
    { id: "date", label: "תאריך", ok: /^\d{4}-\d{2}-\d{2}$/.test(draft.date) },
    { id: "rep", label: "שם נציג", ok: draft.repName.trim().length > 1 },
    { id: "name", label: "שם פרטי ושם משפחה", ok: draft.firstName.trim().length > 0 && draft.lastName.trim().length > 0 },
    { id: "id", label: "תעודת זהות תקינה", ok: isIsraeliId(draft.idNumber) },
    { id: "dob", label: "תאריך לידה", ok: /^\d{4}-\d{2}-\d{2}$/.test(draft.dob) },
    { id: "mobile", label: "טלפון או אימייל לחתימה", ok: isMobile(draft.mobile) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email) },
    { id: "city", label: "עיר מגורים", ok: draft.city.trim().length > 1 },
    { id: "amount", label: "סכום כולל שסוכם", ok: Number(draft.totalAmount) > 0 },
    { id: "fund", label: "סוג קופה ומספר קופה", ok: draft.fundKind.trim().length > 0 && draft.fundNumber.trim().length > 0 },
    { id: "insurer", label: "גוף או חברה", ok: draft.insurer.trim().length > 1 },
    { id: "id-photo", label: "צילום תעודת זהות, קדמי ואחורי", ok: draft.idFront && draft.idBack },
    { id: "bank", label: "אישור ניהול חשבון", ok: draft.bankProof },
    { id: "fee", label: "הסכם שכר טרחה בערכה", ok: draft.feeAgreement },
    { id: "bituah", label: "שאלות ביטוח לאומי", ok: draft.bituahDebt !== "" && draft.bituahSequence !== "" },
  ];
  if (draft.taxNeeded) {
    checks.push({ id: "tax", label: "טופס מס, כי סומן היבט מס", ok: draft.taxForm });
  }
  const actions = draft.actions ?? [];
  if (actions.length > 0) {
    const first = actions[0];
    checks.push({
      id: "action-1",
      label: "פעולה 1: חברת ביטוח וסוג מוצר",
      ok: first.insurer.trim().length > 1 && PRODUCT_KINDS.includes(first.product as (typeof PRODUCT_KINDS)[number]),
    });
    if (actions.length !== ACTION_COUNT) {
      checks.push({ id: "action-count", label: "שש פעולות", ok: false });
    }
    actions.forEach((action, index) => {
      if (action.employers.length !== EMPLOYER_COUNT) {
        checks.push({ id: `employers-${index}`, label: `פעולה ${index + 1}: שבעה מעסיקים`, ok: false });
      }
    });
  }
  return checks;
}

export const REDEMPTION_KIT = [
  { title: "בקשת משיכה לפי סוג הקופה: פנסיה, גמל, קרן השתלמות, גמל להשקעה", state: "לבדיקה" },
  { title: "מינוי סוכן או ייפוי כוח והרשאה למידע", state: "לבדיקה" },
  { title: "אישור ניהול חשבון בנק", state: "לבדיקה" },
  { title: "צילום תעודת זהות", state: "לבדיקה" },
  { title: "הסכם שכר טרחה", state: "לבדיקה" },
  { title: "טפסי מס לפי הצורך", state: "לבדיקה" },
] as const;

export type SignStep = "draft" | "sent" | "opened" | "signed" | "tracking" | "released" | "fee" | "closed";

export const SIGN_FLOW: { id: SignStep; label: string }[] = [
  { id: "sent", label: "נשלח" },
  { id: "opened", label: "נפתח" },
  { id: "signed", label: "נחתם" },
  { id: "tracking", label: "במעקב" },
  { id: "released", label: "הכסף שוחרר" },
  { id: "fee", label: "גביית שכר טרחה" },
  { id: "closed", label: "נסגר" },
];
