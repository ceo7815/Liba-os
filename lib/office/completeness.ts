import { documentKit, type KitDocument } from "@/lib/office/documents";
import { isIsraeliId, isMobile } from "@/lib/office/mask";
import { formIssues, type SaleFormExtras } from "@/lib/office/sale-form";
import type { CompanyId } from "@/lib/office/types";

export type SaleDraft = {
  saleDate: string;
  startDate: string;
  portfolioManager: string;
  leadSource: string;
  sellerName: string;
  insurer: CompanyId | "";
  agentNumber: string;
  primaryName: string;
  primaryId: string;
  dob: string;
  sex: "male" | "female" | "";
  smoker: boolean;
  occupationId: string;
  heightCm: string;
  weightKg: string;
  mobile: string;
  email: string;
  address: string;
  marital: string;
  healthFund: string;
  shaban: string;
  product: "life" | "critical";
  sum: string;
  oldMonthly: string;
  cancelling: boolean;
  appointing: boolean;
  paymentMethod: "card" | "standing" | "";
  cardLast4: string;
  cardValid: boolean;
  accountLast4: string;
  selectedQuoteId: string;
  selectedPremium: number | null;
  healthAnswers: Array<"yes" | "no" | "">;
  decision: string;
  /** Repeating rows from Shai's paper form. Absent on older drafts. */
  extras?: SaleFormExtras;
};

export type Check = { id: string; label: string; ok: boolean };

export function completeness(draft: SaleDraft, docs: KitDocument[]): Check[] {
  const height = Number(draft.heightCm);
  const weight = Number(draft.weightKg);
  const checks: Check[] = [
    { id: "sale-date", label: "תאריך הגשת מכירה", ok: /^\d{4}-\d{2}-\d{2}$/.test(draft.saleDate) },
    { id: "start", label: "תאריך תחילת ביטוח", ok: /^\d{4}-\d{2}-\d{2}$/.test(draft.startDate) },
    { id: "manager", label: "מנהל תיק", ok: draft.portfolioManager.trim().length > 1 },
    { id: "seller", label: "שם המוכר", ok: draft.sellerName.trim().length > 1 },
    { id: "name", label: "שם המבוטח הראשי", ok: draft.primaryName.trim().length > 1 },
    { id: "id", label: "תעודת זהות תקינה", ok: isIsraeliId(draft.primaryId) },
    { id: "dob", label: "תאריך לידה", ok: /^\d{4}-\d{2}-\d{2}$/.test(draft.dob) },
    { id: "sex", label: "מין", ok: draft.sex === "male" || draft.sex === "female" },
    { id: "smoke", label: "עישון סומן", ok: draft.smoker === true || draft.smoker === false },
    { id: "job", label: "עיסוק", ok: draft.occupationId.trim().length > 0 },
    { id: "height", label: "גובה בין 40 ל־230", ok: height >= 40 && height <= 230 },
    { id: "weight", label: "משקל בין 2 ל־300", ok: weight >= 2 && weight <= 300 },
    { id: "mobile", label: "נייד בפורמט 05X", ok: isMobile(draft.mobile) },
    { id: "email", label: "אימייל", ok: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email) },
    { id: "address", label: "כתובת", ok: draft.address.trim().length > 2 },
    { id: "fund", label: "קופת חולים ושב״ן", ok: draft.healthFund.trim().length > 0 && draft.shaban.trim().length > 0 },
    { id: "sum", label: "סכום ביטוח", ok: Number(draft.sum) > 0 },
    { id: "decision", label: "לפחות החלטה אחת לביצוע", ok: draft.decision.trim().length > 1 },
    { id: "quote", label: "החברה והמוצר תואמים להצעה שנבחרה", ok: Boolean(draft.selectedQuoteId) && draft.selectedPremium != null },
    { id: "old", label: "סה״כ תשלום חודשי במצב הישן", ok: draft.oldMonthly.trim() !== "" && Number(draft.oldMonthly) >= 0 },
    {
      id: "payment",
      label: "אמצעי תשלום, בלי שמירת מספר מלא",
      ok:
        (draft.paymentMethod === "card" && draft.cardValid && /^\d{4}$/.test(draft.cardLast4)) ||
        (draft.paymentMethod === "standing" && /^\d{4}$/.test(draft.accountLast4)),
    },
    { id: "contact", label: "טלפון או אימייל לחתימה", ok: isMobile(draft.mobile) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email) },
    {
      id: "health",
      label: "שאלון הסינון הושלם",
      ok: draft.healthAnswers.length === 5 && draft.healthAnswers.every((answer) => answer === "yes" || answer === "no"),
    },
    {
      id: "kit",
      label: "כל הטפסים הנדרשים בערכה, בלי הצהרת בריאות",
      ok: docs.every((doc) => (doc.id === "health-declaration" ? !doc.included : !doc.required || doc.included)),
    },
  ];

  if (draft.cancelling) {
    checks.push({ id: "cancel-doc", label: "טופס ביטול כשיש ביטול", ok: docs.some((doc) => doc.id === "cancel" && doc.included) });
  }
  if (draft.appointing) {
    checks.push({ id: "appoint-doc", label: "טופס מינוי כשיש מינוי", ok: docs.some((doc) => doc.id === "appointment" && doc.included) });
  }
  if (draft.extras) {
    const issues = formIssues(draft.extras);
    if (issues.length === 0) {
      checks.push({ id: "paper-form", label: "שורות חוזרות בטופס: מבוטחים, מוטבים, שעבוד ומחירים", ok: true });
    } else {
      for (const issue of issues) checks.push({ id: issue.id, label: issue.label, ok: false });
    }
  }
  return checks;
}

export function checksFor(draft: SaleDraft): Check[] {
  const docs = documentKit({
    companyId: draft.insurer || null,
    product: draft.product,
    cancelling: draft.cancelling,
    appointing: draft.appointing,
  });
  return completeness(draft, docs);
}

export function healthLight(answers: Array<"yes" | "no" | "">): "empty" | "green" | "yellow" | "red" {
  if (answers.some((answer) => answer === "")) return "empty";
  if (answers[2] === "yes" || answers[3] === "yes") return "red";
  if (answers.slice(0, 4).some((answer) => answer === "yes")) return "yellow";
  return "green";
}

export function surenseNote(draft: SaleDraft): string {
  return [
    "הערה להדבקה ידנית בסורנס. אין כתיבה אוטומטית.",
    `חברה: ${draft.insurer || "טרם נבחרה"}`,
    `מוצר: ${draft.product === "life" ? "ריסק" : "מחלות קשות"}`,
    `פרמיה חודשית אחרי הנחה: ${draft.selectedPremium ?? "טרם נבחרה"}`,
    "תאריך שליחה: טרם נשלח",
    "תאריך חתימה: טרם נחתם",
    "מצב: טיוטה במערכת",
  ].join("\n");
}
