/** Ground truth: טופס תפעול מכירה ליבה v2, approved by Shai on 1.12 and uploaded to SMS2010. */

export const V2_PAGES = [
  "1. פרטי לקוח",
  "2. מצב ישן",
  "3. מצב חדש (השוואה)",
  "4. תשלום, טבלאות וחתימה",
] as const;

export const LEAD_SOURCES = ["פייסבוק / אינסטגרם", "גוגל", "אתר ליבה", "הפניה מלקוח", "לקוח קיים", "שיחה נכנסת", "שיווק יזום", "אחר"] as const;

export const V2_INSURERS = ["הראל", "הפניקס", "מגדל", "כלל", "מנורה", "איילון", "הכשרה", "ליברה", "AIG"] as const;

export const BANKS = ["10 לאומי", "12 הפועלים", "11 דיסקונט", "20 מזרחי טפחות", "31 הבינלאומי", "17 מרכנתיל", "14 אוצר החייל", "46 מסד", "54 ירושלים", "18 וואן זירו", "09 בנק הדואר", "אחר"] as const;

export const COVER_GROUPS: Array<[string, Array<[string, string]>]> = [
  ["בריאות", [
    ["surg_il", "ניתוחים ומחליפי ניתוח בישראל"],
    ["surg_shaban", "ניתוחים — משלים שב״ן"],
    ["surg_abr", "ניתוחים בחו״ל"],
    ["transplant", "השתלות וטיפולים מיוחדים בחו״ל"],
    ["drugs", "תרופות שלא בסל"],
    ["amb", "אמבולטורי"],
    ["fast", "אבחון מהיר"],
    ["other_h", "אחר — בריאות"],
  ]],
  ["כיסויים נוספים", [
    ["ci", "מחלות קשות"],
    ["cancer", "סרטן"],
    ["life", "ריסק / חיים"],
    ["risk_release", "ריסק — שחרור מריסק"],
    ["risk_hosen", "ריסק — חוסן למחר"],
    ["risk_magen", "ריסק — מגן חודשי"],
    ["mort", "ריסק למשכנתא"],
    ["pa", "תאונות אישיות"],
    ["dis", "נכות מתאונה"],
    ["ltc", "סיעוד"],
    ["lwc", "אובדן כושר עבודה"],
    ["o1", "אחר"],
  ]],
];

export const SERVICE_LETTERS: Array<[string, string]> = [
  ["tech", "טכנולוגיות מתקדמות"],
  ["basket", "סל טיפולים / אמבולטורי"],
  ["expert", "רופא מומחה / חוות דעת שנייה"],
  ["diag", "בדיקות אבחנתיות / אבחון מהיר"],
  ["comp", "רפואה משלימה"],
  ["child", "התפתחות הילד"],
  ["escort", "ליווי וייעוץ רפואי"],
  ["other", "אחר"],
];

export const MAX_AGENTS = 3;
export const MAX_CHILDREN = 5;

export type AgentRow = { company: string; number: string; products: string };
export type Insured = {
  role: "main" | "spouse" | "child";
  name: string;
  id: string;
  idIssued: string;
  dob: string;
  sex: "" | "m" | "f";
  marital: string;
  mobile: string;
  email: string;
  address: string;
  job: string;
  hmo: string;
  shaban: string;
  smoke: "" | "yes" | "no";
  height: string;
  weight: string;
};

export type SaleV2 = {
  saleDate: string;
  startDate: string;
  fileManager: string;
  leadSource: string;
  leadRef: string;
  sellerName: string;
  agents: AgentRow[];
  waitingCancel: "" | "yes" | "no";
  waitingRef: string;
  discountCode: string;
  discountAgreement: string;
  pledge: "" | "yes" | "no";
  infoHar: boolean;
  harResult: "" | "some" | "none";
  activeMarketing: "" | "yes" | "no";
  oldMonthly: string;
  newMonthly: string;
  insureds: Insured[];
  payer: "main" | "other";
  payMethod: "card" | "so";
  cardLast4: string;
  cardHolder: string;
  cardHolderId: string;
  bank: string;
  branch: string;
  account: string;
  accountHolder: string;
  hasCancel: "" | "yes" | "no";
  meetReasons: string;
  agentName: string;
  agentLicense: string;
  harMainAttached: boolean;
  clientSigned: boolean;
  agentSigned: boolean;
};

export function blankInsured(role: Insured["role"]): Insured {
  return {
    role, name: "", id: "", idIssued: "", dob: "", sex: "", marital: "", mobile: "", email: "", address: "", job: "", hmo: "", shaban: "", smoke: "", height: "", weight: "",
  };
}

export function demoSaleV2(seller: string): SaleV2 {
  return {
    saleDate: "2026-12-08",
    startDate: "2027-01-01",
    fileManager: "רעות",
    leadSource: "פייסבוק / אינסטגרם",
    leadRef: "L-100",
    sellerName: seller,
    agents: [{ company: "מגדל", number: "1001", products: "ריסק" }],
    waitingCancel: "no",
    waitingRef: "",
    discountCode: "DEMO",
    discountAgreement: "הסכם הדגמה",
    pledge: "no",
    infoHar: true,
    harResult: "some",
    activeMarketing: "no",
    oldMonthly: "180",
    newMonthly: "54",
    insureds: [{
      ...blankInsured("main"),
      name: "לקוח לדוגמה",
      id: "010041234",
      idIssued: "2010-01-01",
      dob: "1991-06-15",
      sex: "m",
      marital: "נשוי/אה",
      mobile: "052-1234567",
      email: "demo@example.invalid",
      address: "רחוב הדוגמה 1, תל אביב",
      job: "עובד משרד",
      hmo: "כללית",
      shaban: "רמה בסיסית",
      smoke: "no",
      height: "180",
      weight: "80",
    }],
    payer: "main",
    payMethod: "card",
    cardLast4: "1111",
    cardHolder: "לקוח לדוגמה",
    cardHolderId: "010041234",
    bank: "",
    branch: "",
    account: "",
    accountHolder: "",
    hasCancel: "no",
    meetReasons: "התאמת סכום הריסק לפער שנשאר.",
    agentName: seller,
    agentLicense: "12345",
    harMainAttached: true,
    clientSigned: true,
    agentSigned: true,
  };
}

export function v2Missing(form: SaleV2): string[] {
  const missing: string[] = [];
  const need = (ok: boolean, label: string) => {
    if (!ok) missing.push(label);
  };
  need(/^\d{4}-\d{2}-\d{2}$/.test(form.saleDate), "תאריך הגשת מכירה");
  need(/^\d{4}-\d{2}-\d{2}$/.test(form.startDate), "תאריך תחילת ביטוח");
  need(form.fileManager.trim().length > 1, "מנהל תיק לקוח");
  need(form.leadSource.trim().length > 0, "מקור הליד");
  need(form.sellerName.trim().length > 1, "שם המוכר");
  need(form.agents.length > 0 && form.agents.length <= MAX_AGENTS && form.agents.every((row) => row.company && row.number), "מספר סוכן, עד 3 חברות");
  need(form.waitingCancel === "yes" || form.waitingCancel === "no", "ביטול תקופת אכשרה");
  if (form.waitingCancel === "yes") need(form.waitingRef.trim().length > 0, "מול איזו פוליסה קודמת (חברה ומספר פוליסה)");
  need(form.discountCode.trim().length > 0, "קוד הנחה");
  need(form.pledge === "yes" || form.pledge === "no", "פרטי שעבוד");
  const main = form.insureds.find((row) => row.role === "main");
  need(Boolean(main?.name && main.id && main.dob && main.sex && main.hmo && main.shaban && main.smoke && main.height && main.weight), "פרטי המבוטח הראשי");
  need(form.harResult === "some" || form.harResult === "none", "תוצאת הבדיקה בהר הביטוח");
  need(form.activeMarketing === "yes" || form.activeMarketing === "no", "בוצע שיווק יזום?");
  need(form.oldMonthly.trim() !== "", "סה״כ תשלום חודשי — מצב ישן");
  need(form.newMonthly.trim() !== "", "סה״כ חודשי — מצב חדש");
  if (form.payMethod === "card") need(form.cardLast4.length === 4 && form.cardHolder.trim().length > 0, "כרטיס אשראי, ארבע ספרות בלבד");
  need(form.meetReasons.trim().length > 0, "שיקולים עיקריים להמלצות");
  need(form.agentName.trim().length > 0 && form.agentLicense.trim().length > 0, "שם הסוכן ומספר רישיון");
  need(form.harMainAttached, "צורף טופס הר הביטוח חתום — מבוטח ראשי");
  need(form.clientSigned && form.agentSigned, "חתימת הלקוח וחתימת הסוכן");
  return missing;
}

function esc(value: string): string {
  return value.replace(/[&<>]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[char] ?? char));
}

/** Printable twin of v2. Styling follows the HTML source: RTL paper, yellow required mark, four pages. */
export function saleV2Html(form: SaleV2): string {
  const agentRows = form.agents.map((row, index) => `<tr><td>${index + 1}</td><td>${esc(row.company)}</td><td dir="ltr">${esc(row.number)}</td><td>${esc(row.products)}</td></tr>`).join("");
  const people = form.insureds.map((row) => `<tr><td>${row.role === "main" ? "מבוטח ראשי" : row.role === "spouse" ? "בן/בת זוג" : "ילד/ה"}</td><td>${esc(row.name)}</td><td dir="ltr">${esc(row.id.slice(-4))}</td><td>${esc(row.hmo)} / ${esc(row.shaban)}</td></tr>`).join("");
  return `<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>טופס תפעול מכירה — ליבה · v2</title>
<style>
body{margin:0;background:#f4f1ea;color:#1d1d1f;font-family:Rubik,Arial,sans-serif}
.page{width:190mm;margin:12px auto;background:#fff;padding:16mm 14mm;box-shadow:0 8px 30px rgba(0,0,0,.06)}
h1{margin:0;font-size:22px} h2{margin:18px 0 8px;font-size:16px;border-bottom:2px solid #f0c14b;padding-bottom:4px}
.req{color:#c98600} table{width:100%;border-collapse:collapse;font-size:12px} th,td{border:1px solid #eadfbf;padding:4px 6px;text-align:right}
th{background:#fff8e4} .muted{color:#6b6458;font-size:12px}
</style></head><body>
<section class="page"><p class="muted">ליבה ג.א. סוכנות לביטוח · טיוטה v2 · לפי הערות שי 1.12</p><h1>טופס תפעול מכירה</h1><h2>עמוד 1 מתוך 4 · פרטי לקוח ופרטי המכירה</h2>
<p>שדה עם <span class="req">*</span> הוא שדה חובה.</p>
<p><b>א. פרטי המכירה.</b> תאריך הגשת מכירה <span class="req">*</span> ${esc(form.saleDate)}. תאריך תחילת ביטוח <span class="req">*</span> ${esc(form.startDate)}. מנהל תיק לקוח <span class="req">*</span> ${esc(form.fileManager)}. מקור הליד <span class="req">*</span> ${esc(form.leadSource)}. מספר ליד / פנייה ${esc(form.leadRef)}. שם המוכר <span class="req">*</span> ${esc(form.sellerName)}.</p>
<p>מספרי סוכן — עד 3 חברות באותה מכירה</p><table><tr><th>#</th><th>חברת ביטוח <span class="req">*</span></th><th>מספר סוכן <span class="req">*</span></th><th>מוצרים שנמכרו בחברה</th></tr>${agentRows}</table>
<p>ביטול תקופת אכשרה <span class="req">*</span> ${form.waitingCancel === "yes" ? "כן" : "לא"}.</p>
<p><b>ב. קוד הנחה ופירוט הנחות.</b> קוד הנחה <span class="req">*</span> ${esc(form.discountCode)}. הסכם הנחה / קמפיין ${esc(form.discountAgreement)}.</p>
<p><b>ג. פרטי המבוטחים.</b></p><table><tr><th>תפקיד</th><th>שם מלא</th><th>ת.ז. ארבע ספרות</th><th>קופת חולים / שב״ן</th></tr>${people}</table>
<p>מוטבים. ברירת מחדל: יורשים חוקיים.</p>
<p><b>ד. פרטי שעבוד.</b> ${form.pledge === "yes" ? "יש שעבוד" : "אין שעבוד"}.</p></section>
<section class="page"><h2>עמוד 2 מתוך 4 · מצב ישן</h2>
<p>אופן קבלת מידע על ביטוחים קיימים: ${form.infoHar ? "הר הביטוח" : ""}. תוצאת הבדיקה בהר הביטוח: ${form.harResult === "none" ? "אין כיסויים קיימים" : "יש כיסויים קיימים"}. בוצע שיווק יזום? ${form.activeMarketing === "yes" ? "כן" : "לא"}.</p>
<p>כיסויים קיימים לפני התאמת צרכים. עמודות: כיסוי, ראשי, בן/בת זוג, ילדים, חברה, מספר פוליסה, סכום ביטוח / פיצוי, החרגות, פרמיה, מבטלים?</p>
<p>סכומי פיצוי לכל מבוטח — מצב ישן: מחלות קשות וביטוח חיים. כתבי שירות קיימים. כפל ביטוחי. ביטול ללא הפקת כיסוי דומה.</p>
<p>סה״כ תשלום חודשי — מצב ישן <span class="req">*</span> ${esc(form.oldMonthly)} ₪.</p></section>
<section class="page"><h2>עמוד 3 מתוך 4 · מצב חדש — השוואה מול המצב הישן</h2>
<p>כיסויים לאחר התאמת צרכים, כולל בריאות, תאונות אישיות, סיעוד, ריסק — חוסן למחר, ריסק — מגן חודשי.</p>
<p>סכומי פיצוי — מצב חדש. כתבי שירות בפוליסה החדשה. מחירים לפני ואחרי הנחה. הנחה מדורגת לפי שנה — שנים 1 עד 8.</p>
<p>סה״כ חודשי — מצב ישן ${esc(form.oldMonthly)} ₪. סה״כ חודשי — מצב חדש <span class="req">*</span> ${esc(form.newMonthly)} ₪. הפרש חודשי ${(Number(form.newMonthly) - Number(form.oldMonthly)).toFixed(2)} ₪.</p></section>
<section class="page"><h2>עמוד 4 מתוך 4 · תשלום, טבלאות ביטול והחלטה, וחתימה</h2>
<p>פרטי המשלם: ${form.payer === "main" ? "המבוטח הראשי" : "משלם אחר"}. אמצעי תשלום: ${form.payMethod === "card" ? "כרטיס אשראי" : "הוראת קבע"}.</p>
<p>המספר המלא לא נשמר. נשארות רק 4 הספרות האחרונות ${esc(form.cardLast4)}. אין שדות לתוקף ול־CVV.</p>
<p>טבלת ביטולים: ${form.hasCancel === "yes" ? "יש ביטולים" : "אין ביטולים"}. טבלת החלטה לביצוע. סיכום פגישה והמלצות: ${esc(form.meetReasons)}</p>
<p>פרטי הסוכן: ${esc(form.agentName)}, רישיון ${esc(form.agentLicense)}. צורף טופס הר הביטוח חתום — מבוטח ראשי: ${form.harMainAttached ? "כן" : "לא"}.</p>
<p>חתימה אחת לכל הטופס: חתימת הלקוח ובן/בת הזוג כאן מאשרת את כל ארבעת העמודים. חתימת הלקוח ${form.clientSigned ? "נחתמה" : "חסרה"}. חתימת הסוכן ${form.agentSigned ? "נחתמה" : "חסרה"}.</p>
<p class="muted">הדפסה / PDF. אין שליחה.</p></section></body></html>`;
}
