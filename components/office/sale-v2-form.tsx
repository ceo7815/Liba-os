"use client";

import { fieldClass } from "@/components/office/chrome";
import {
  BANKS,
  COVER_GROUPS,
  LEAD_SOURCES,
  MAX_AGENTS,
  MAX_CHILDREN,
  SERVICE_LETTERS,
  V2_INSURERS,
  blankInsured,
  type SaleV2,
} from "@/lib/office/sale-v2";

function Star({ required }: { required?: boolean }) {
  return required ? <span className="text-[#c98600]"> *</span> : null;
}

function Box({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="font-medium">{label}<Star required={required} /></span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

export function SaleV2Form({
  page,
  form,
  onChange,
}: {
  page: 1 | 2 | 3 | 4;
  form: SaleV2;
  onChange: (next: SaleV2) => void;
}) {
  const set = (partial: Partial<SaleV2>) => onChange({ ...form, ...partial });
  const main = form.insureds.find((row) => row.role === "main");

  function patchMain(partial: Partial<SaleV2["insureds"][number]>) {
    set({
      insureds: form.insureds.map((row) => (row.role === "main" ? { ...row, ...partial } : row)),
    });
  }

  return (
    <div className="grid gap-4">
      {page === 1 ? (
        <>
          <section className="glass relative rounded-[20px] p-4">
            <h2 className="text-lg font-black">א. פרטי המכירה</h2>
            <p className="mt-1 text-xs text-muted-foreground">שדה עם <span className="text-[#c98600]">*</span> הוא שדה חובה.</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Box label="תאריך הגשת מכירה" required><input className={fieldClass} type="date" value={form.saleDate} onChange={(event) => set({ saleDate: event.target.value })} /></Box>
              <Box label="תאריך תחילת ביטוח" required><input className={fieldClass} type="date" value={form.startDate} onChange={(event) => set({ startDate: event.target.value })} /></Box>
              <Box label="מנהל תיק לקוח" required><input className={fieldClass} value={form.fileManager} onChange={(event) => set({ fileManager: event.target.value })} /></Box>
              <Box label="מקור הליד" required>
                <select className={fieldClass} value={form.leadSource} onChange={(event) => set({ leadSource: event.target.value })}>
                  <option value="">בחירה…</option>
                  {LEAD_SOURCES.map((item) => <option key={item}>{item}</option>)}
                </select>
              </Box>
              <Box label="מספר ליד / פנייה"><input className={fieldClass} value={form.leadRef} dir="ltr" onChange={(event) => set({ leadRef: event.target.value })} /></Box>
              <Box label="שם המוכר" required><input className={fieldClass} value={form.sellerName} onChange={(event) => set({ sellerName: event.target.value })} /></Box>
            </div>
            <h3 className="mt-4 text-sm font-bold">מספרי סוכן — עד 3 חברות באותה מכירה</h3>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr><th>#</th><th>חברת ביטוח *</th><th>מספר סוכן *</th><th>מוצרים שנמכרו בחברה</th></tr></thead>
                <tbody>
                  {form.agents.map((row, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td><input className={fieldClass} list="v2-insurers" value={row.company} onChange={(event) => {
                        const agents = form.agents.slice();
                        agents[index] = { ...row, company: event.target.value };
                        set({ agents });
                      }} /></td>
                      <td><input className={fieldClass} dir="ltr" inputMode="numeric" value={row.number} onChange={(event) => {
                        const agents = form.agents.slice();
                        agents[index] = { ...row, number: event.target.value };
                        set({ agents });
                      }} /></td>
                      <td><input className={fieldClass} value={row.products} placeholder="למשל: בריאות, ריסק" onChange={(event) => {
                        const agents = form.agents.slice();
                        agents[index] = { ...row, products: event.target.value };
                        set({ agents });
                      }} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button type="button" className="relative z-20 mt-2 inline-flex h-10 items-center rounded-full bg-white px-4 text-sm font-semibold" disabled={form.agents.length >= MAX_AGENTS} onClick={() => set({ agents: [...form.agents, { company: "", number: "", products: "" }] })}>+ הוספת חברה</button>
            <div className="mt-3">
              <span className="text-sm font-medium">ביטול תקופת אכשרה<Star required /></span>
              <div className="mt-1 flex gap-2">
                <button type="button" className="rounded-full bg-white px-3 py-1 text-sm" onClick={() => set({ waitingCancel: "yes" })}>כן — מבטלים אכשרה</button>
                <button type="button" className="rounded-full bg-white px-3 py-1 text-sm" onClick={() => set({ waitingCancel: "no" })}>לא</button>
              </div>
              {form.waitingCancel === "yes" ? (
                <Box label="מול איזו פוליסה קודמת (חברה ומספר פוליסה)" required>
                  <input className={fieldClass} value={form.waitingRef} onChange={(event) => set({ waitingRef: event.target.value })} />
                </Box>
              ) : null}
            </div>
          </section>
          <section className="glass relative rounded-[20px] p-4">
            <h2 className="text-lg font-black">ב. קוד הנחה ופירוט הנחות</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Box label="קוד הנחה" required><input className={fieldClass} dir="ltr" value={form.discountCode} onChange={(event) => set({ discountCode: event.target.value })} /></Box>
              <Box label="הסכם הנחה / קמפיין"><input className={fieldClass} value={form.discountAgreement} onChange={(event) => set({ discountAgreement: event.target.value })} /></Box>
            </div>
            <p className="mt-3 text-sm font-medium">פירוט הנחות לפי כיסוי וגיל</p>
            <p className="text-xs text-muted-foreground">כיסוי, מבוטח, גיל, % הנחה, שנים בהנחה, הנחה חריגה?, אישור חריג / קיזוז.</p>
            <p className="mt-2 text-xs">הנחה חריגה היא הנחה מעבר להסכם ההנחה. כשמסמנים «חריגה», חובה לרשום מי אישר אותה או מה קוזז (למשל מהעמלה).</p>
          </section>
          <section className="glass relative rounded-[20px] p-4">
            <h2 className="text-lg font-black">ג. פרטי המבוטחים — במלואם</h2>
            <p className="text-xs text-muted-foreground">ראשי חובה · בן/בת זוג ועד {MAX_CHILDREN} ילדים לפי הצורך</p>
            {main ? (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <Box label="שם מלא" required><input className={fieldClass} value={main.name} onChange={(event) => patchMain({ name: event.target.value })} /></Box>
                <Box label="ת.ז." required><input className={fieldClass} dir="ltr" value={main.id} onChange={(event) => patchMain({ id: event.target.value })} /></Box>
                <Box label="תאריך הנפקת ת.ז." required><input className={fieldClass} type="date" value={main.idIssued} onChange={(event) => patchMain({ idIssued: event.target.value })} /></Box>
                <Box label="תאריך לידה" required><input className={fieldClass} type="date" value={main.dob} onChange={(event) => patchMain({ dob: event.target.value })} /></Box>
                <Box label="מין" required>
                  <select className={fieldClass} value={main.sex} onChange={(event) => patchMain({ sex: event.target.value as "m" | "f" })}>
                    <option value="">בחירה…</option>
                    <option value="m">זכר</option>
                    <option value="f">נקבה</option>
                  </select>
                </Box>
                <Box label="מצב משפחתי" required><input className={fieldClass} value={main.marital} onChange={(event) => patchMain({ marital: event.target.value })} /></Box>
                <Box label="נייד" required><input className={fieldClass} dir="ltr" value={main.mobile} placeholder="05X-XXXXXXX" onChange={(event) => patchMain({ mobile: event.target.value })} /></Box>
                <Box label="דוא״ל"><input className={fieldClass} dir="ltr" value={main.email} onChange={(event) => patchMain({ email: event.target.value })} /></Box>
                <Box label="כתובת מגורים" required><input className={fieldClass} value={main.address} onChange={(event) => patchMain({ address: event.target.value })} /></Box>
                <Box label="עיסוק" required><input className={fieldClass} value={main.job} onChange={(event) => patchMain({ job: event.target.value })} /></Box>
                <Box label="קופת חולים" required>
                  <select className={fieldClass} value={main.hmo} onChange={(event) => patchMain({ hmo: event.target.value })}>
                    {["כללית", "מכבי", "מאוחדת", "לאומית"].map((item) => <option key={item}>{item}</option>)}
                  </select>
                </Box>
                <Box label="שב״ן" required>
                  <select className={fieldClass} value={main.shaban} onChange={(event) => patchMain({ shaban: event.target.value })}>
                    {["אין", "רמה בסיסית", "רמה גבוהה (פלטינום / זהב / שיא)"].map((item) => <option key={item}>{item}</option>)}
                  </select>
                </Box>
                <Box label="עישון" required>
                  <select className={fieldClass} value={main.smoke} onChange={(event) => patchMain({ smoke: event.target.value as "yes" | "no" })}>
                    <option value="no">לא</option>
                    <option value="yes">כן</option>
                  </select>
                </Box>
                <Box label="גובה (ס״מ)" required><input className={fieldClass} inputMode="numeric" value={main.height} onChange={(event) => patchMain({ height: event.target.value })} /></Box>
                <Box label="משקל (ק״ג)" required><input className={fieldClass} inputMode="numeric" value={main.weight} onChange={(event) => patchMain({ weight: event.target.value })} /></Box>
              </div>
            ) : null}
            <div className="mt-3 flex gap-2">
              <button type="button" className="text-sm font-semibold" disabled={form.insureds.some((row) => row.role === "spouse")} onClick={() => set({ insureds: [...form.insureds, blankInsured("spouse")] })}>+ בן/בת זוג</button>
              <button type="button" className="text-sm font-semibold" disabled={form.insureds.filter((row) => row.role === "child").length >= MAX_CHILDREN} onClick={() => set({ insureds: [...form.insureds, blankInsured("child")] })}>+ ילד/ה</button>
            </div>
            <Box label="מוטבים"><input className={fieldClass} defaultValue="יורשים חוקיים" /></Box>
          </section>
          <section className="glass relative rounded-[20px] p-4">
            <h2 className="text-lg font-black">ד. פרטי שעבוד</h2>
            <div className="mt-2 flex gap-2">
              <button type="button" className="rounded-full bg-white px-3 py-1 text-sm" onClick={() => set({ pledge: "no" })}>אין שעבוד</button>
              <button type="button" className="rounded-full bg-white px-3 py-1 text-sm" onClick={() => set({ pledge: "yes" })}>יש שעבוד</button>
            </div>
            {form.pledge === "yes" ? (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <p className="text-sm">לטובת בנק או לטובת חברה.</p>
                <Box label="שם הבנק / החברה המשעבדת" required><input className={fieldClass} /></Box>
                <Box label="ח.פ. הגורם המשעבד" required><input className={fieldClass} dir="ltr" /></Box>
                <Box label="סניף" required><input className={fieldClass} /></Box>
                <Box label="כתובת הסניף" required><input className={fieldClass} /></Box>
                <Box label="מספר הלוואה" required><input className={fieldClass} dir="ltr" /></Box>
                <Box label="סכום ההלוואה ₪" required><input className={fieldClass} inputMode="numeric" /></Box>
                <Box label="כמה שנים נשארו" required><input className={fieldClass} inputMode="numeric" /></Box>
              </div>
            ) : <p className="mt-2 text-sm">אין שעבוד.</p>}
          </section>
        </>
      ) : null}

      {page === 2 ? (
        <section className="glass relative rounded-[20px] p-4">
          <h2 className="text-lg font-black">מצב ישן — כל הביטוחים הקיימים של הלקוח</h2>
          <p className="mt-1 text-sm">ממלאים לפי הר הביטוח והפוליסות של הלקוח. כל כיסוי שמבוטל צריך להופיע גם בטבלת הביטולים בעמוד 4.</p>
          <h3 className="mt-3 text-sm font-bold">אופן קבלת מידע על ביטוחים קיימים</h3>
          <p className="text-sm">איך התקבל המידע (אפשר כמה): הר הביטוח, פוליסה מהלקוח, אתר חברת הביטוח, אחר.</p>
          <p className="mt-2 text-sm font-medium">תוצאת הבדיקה בהר הביטוח<Star required /></p>
          <div className="flex gap-2 text-sm">
            <button type="button" onClick={() => set({ harResult: "some" })}>יש כיסויים קיימים</button>
            <button type="button" onClick={() => set({ harResult: "none" })}>אין כיסויים קיימים</button>
          </div>
          <p className="mt-2 text-sm font-medium">בוצע שיווק יזום?<Star required /></p>
          <div className="flex gap-2 text-sm">
            <button type="button" onClick={() => set({ activeMarketing: "yes" })}>כן</button>
            <button type="button" onClick={() => set({ activeMarketing: "no" })}>לא</button>
          </div>
          <h3 className="mt-4 text-sm font-bold">כיסויים קיימים לפני התאמת צרכים</h3>
          <p className="text-xs text-muted-foreground">כיסוי, ראשי, בן/בת זוג, ילדים, חברה, מספר פוליסה, סכום ביטוח / פיצוי, החרגות, פרמיה ₪, מבטלים?</p>
          {COVER_GROUPS.map(([group, rows]) => (
            <div key={group} className="mt-2">
              <p className="text-sm font-semibold">{group}</p>
              <ul className="text-sm">{rows.map(([key, label]) => <li key={key}>{label}</li>)}</ul>
            </div>
          ))}
          <h3 className="mt-4 text-sm font-bold">סכומי פיצוי לכל מבוטח — מצב ישן: מחלות קשות וביטוח חיים (₪)</h3>
          <p className="text-xs">כיסוי, ראשי, בן/בת זוג, ילד/ה 1 עד ילד/ה 5. העמודות מופיעות לפי המבוטחים שהוזנו בעמוד 1.</p>
          <h3 className="mt-4 text-sm font-bold">כתבי שירות קיימים — סימון ופירוט</h3>
          <ul className="text-sm">{SERVICE_LETTERS.map(([key, label]) => <li key={key}>{label}</li>)}</ul>
          <h3 className="mt-4 text-sm font-bold">כפל ביטוחי — חברה ראשונה מול חברה שנייה</h3>
          <p className="text-sm">אין כפל ביטוחי / יש כפל ביטוחי. מבוטח, כיסוי / מספר פוליסה, חברה ראשונה, עלות חודשית, חברה שנייה, סכום פיצוי, מה עושים.</p>
          <h3 className="mt-4 text-sm font-bold">ביטול ללא הפקת כיסוי דומה</h3>
          <p className="text-sm">כל כיסוי שמבוטל מקבל כיסוי דומה, או שיש כיסוי שמבוטל בלי כיסוי דומה.</p>
          <p className="mt-2 text-sm">אישור המוכר: הסברתי ללקוח שהכיסוי לא יוחלף בכיסוי דומה, ומה המשמעות של זה עבורו.</p>
          <p className="text-sm">אישור הלקוח: הבנתי שהכיסוי מבוטל בלי כיסוי חלופי דומה, ואני מבקש לבטל אותו.</p>
          <Box label="סה״כ תשלום חודשי — מצב ישן ₪" required>
            <input className={fieldClass} inputMode="decimal" value={form.oldMonthly} onChange={(event) => set({ oldMonthly: event.target.value })} />
          </Box>
        </section>
      ) : null}

      {page === 3 ? (
        <section className="glass relative rounded-[20px] p-4">
          <h2 className="text-lg font-black">מצב חדש — השוואה מול המצב הישן</h2>
          <p className="mt-1 text-sm">כל טבלה כאן מקבילה לטבלה בעמוד 2. המחיר אחרי הנחה מחושב לבד ואפשר לתקן אותו.</p>
          <h3 className="mt-3 text-sm font-bold">כיסויים לאחר התאמת צרכים</h3>
          {COVER_GROUPS.map(([group, rows]) => (
            <div key={group}>
              <p className="mt-2 text-sm font-semibold">{group}</p>
              <ul className="text-sm">{rows.map(([key, label]) => <li key={key}>{label}</li>)}</ul>
            </div>
          ))}
          <h3 className="mt-4 text-sm font-bold">סכומי פיצוי לכל מבוטח — מצב חדש: מחלות קשות וביטוח חיים (₪)</h3>
          <h3 className="mt-4 text-sm font-bold">כתבי שירות בפוליסה החדשה — סימון ופירוט</h3>
          <ul className="text-sm">{SERVICE_LETTERS.map(([key, label]) => <li key={`n-${key}`}>{label}</li>)}</ul>
          <h3 className="mt-4 text-sm font-bold">מחירים לפני ואחרי הנחה</h3>
          <p className="text-xs">מוצר, חברה, מבוטח, לפני הנחה ₪, % הנחה, אחרי הנחה ₪, שנים, חריגה.</p>
          <h3 className="mt-4 text-sm font-bold">הנחה מדורגת לפי שנה — ריסק / משכנתא (% הנחה בכל שנה)</h3>
          <p className="text-xs">כיסוי, לפני ₪, אחרי ₪, שנה 1, 2, 3, 4, 5, 6, 7, 8.</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <Box label="סה״כ חודשי — מצב ישן ₪ (מעמוד 2)"><input className={fieldClass} readOnly value={form.oldMonthly} /></Box>
            <Box label="סה״כ חודשי — מצב חדש ₪" required><input className={fieldClass} inputMode="decimal" value={form.newMonthly} onChange={(event) => set({ newMonthly: event.target.value })} /></Box>
            <Box label="הפרש חודשי ₪"><input className={fieldClass} readOnly value={(Number(form.newMonthly) - Number(form.oldMonthly)).toFixed(2)} /></Box>
          </div>
        </section>
      ) : null}

      {page === 4 ? (
        <section className="glass relative rounded-[20px] p-4">
          <h2 className="text-lg font-black">תשלום, טבלאות ביטול והחלטה, וחתימה</h2>
          <p className="mt-1 text-sm">החתימה נפתחת רק אחרי שכל שדות החובה בכל ארבעת העמודים מולאו, כמו בטפסי SMS.</p>
          <h3 className="mt-3 text-sm font-bold">פרטי המשלם</h3>
          <p className="text-sm">{form.payer === "main" ? "המבוטח הראשי" : "משלם אחר (משלם חריג)"}</p>
          <h3 className="mt-3 text-sm font-bold">אמצעי תשלום</h3>
          <p className="text-sm">{form.payMethod === "card" ? "כרטיס אשראי" : "הוראת קבע"}</p>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            <Box label="שם בעל הכרטיס" required><input className={fieldClass} value={form.cardHolder} onChange={(event) => set({ cardHolder: event.target.value })} /></Box>
            <Box label="ת.ז. בעל הכרטיס" required><input className={fieldClass} dir="ltr" value={form.cardHolderId} onChange={(event) => set({ cardHolderId: event.target.value })} /></Box>
          </div>
          <p className="mt-2 text-sm">המספר המלא לא נשמר בטופס. ביציאה מהשדה הוא נבדק, מוחלף בטוקן ונמחק מהמסך. נשארות רק 4 הספרות האחרונות. אין שדות לתוקף ול־CVV.</p>
          <p className="text-sm font-semibold">•••• {form.cardLast4}</p>
          <p className="text-xs text-muted-foreground">בגרסה הזו הטוקן נוצר מקומית לצורך הדגמה. בגרסה המחוברת הוא יגיע ממערכת הסליקה.</p>
          <h3 className="mt-4 text-sm font-bold">הוראת קבע</h3>
          <Box label="בנק">
            <select className={fieldClass} value={form.bank} onChange={(event) => set({ bank: event.target.value })}>
              <option value="">בחירה…</option>
              {BANKS.map((item) => <option key={item}>{item}</option>)}
            </select>
          </Box>
          <p className="mt-2 text-xs">סניף, מספר חשבון, שם בעל החשבון, נפתחה הרשאה לחיוב חשבון.</p>
          <h3 className="mt-4 text-sm font-bold">טבלת ביטולים</h3>
          <p className="text-sm">{form.hasCancel === "yes" ? "יש ביטולים" : "אין ביטולים"}. חברת ביטוח, מספרי פוליסות, מוצר, מבוטח, מי מבטל, תאריך ביטול.</p>
          <p className="mt-2 text-xs">אם הביטול מתבצע באמצעות חברת הביטוח או הסוכן, מסמך הביטול יישלח לחברה הקודמת מיד לאחר כריתת החוזה החדש.</p>
          <h3 className="mt-4 text-sm font-bold">טבלת החלטה לביצוע — מה נעשה ולמה</h3>
          <p className="text-xs">מוצר / פוליסה, החלטה (לבטל, להחליף, להקטין, להשאיר, חדש), מה בוצע, למה — הנימוק.</p>
          <h3 className="mt-4 text-sm font-bold">סיכום פגישה והמלצות</h3>
          <p className="text-xs">מינוי סוכן על פוליסות קיימות, המשך הפוליסות ללא שינוי, החלפת כיסוי קיים בכיסוי חדש, פוליסה חדשה / הוספת כיסוי או כתב שירות.</p>
          <Box label="שיקולים עיקריים להמלצות" required>
            <textarea className={fieldClass} value={form.meetReasons} onChange={(event) => set({ meetReasons: event.target.value })} />
          </Box>
          <p className="mt-2 text-xs">יתרונות הפוליסה המוצעת מול הקיימת. חסרונות הפוליסה המוצעת מול הקיימת. הערות.</p>
          <h3 className="mt-4 text-sm font-bold">פרטי הסוכן וטופס הר הביטוח</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <Box label="שם הסוכן" required><input className={fieldClass} value={form.agentName} onChange={(event) => set({ agentName: event.target.value })} /></Box>
            <Box label="מספר רישיון" required><input className={fieldClass} dir="ltr" value={form.agentLicense} onChange={(event) => set({ agentLicense: event.target.value })} /></Box>
          </div>
          <p className="mt-2 text-sm">לנציגים: יש לצרף לטופס הזה את טופס ההרשאה להר הביטוח (נספח ה׳), חתום על ידי המבוטח הראשי, וגם על ידי בן/בת הזוג אם יש.</p>
          <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={form.harMainAttached} onChange={(event) => set({ harMainAttached: event.target.checked })} /> צורף טופס הר הביטוח חתום — מבוטח ראשי<Star required /></label>
          <label className="mt-1 flex items-center gap-2 text-sm"><input type="checkbox" /> צורף טופס הר הביטוח חתום — בן/בת הזוג</label>
          <h3 className="mt-4 text-sm font-bold">חתימה</h3>
          <label className="mt-1 flex items-center gap-2 text-sm"><input type="checkbox" checked={form.clientSigned} onChange={(event) => set({ clientSigned: event.target.checked })} /> חתימת הלקוח (מבוטח ראשי)</label>
          <p className="text-sm">חתימת בן/בת הזוג. ניקוי. חתימת הסוכן.</p>
          <label className="mt-1 flex items-center gap-2 text-sm"><input type="checkbox" checked={form.agentSigned} onChange={(event) => set({ agentSigned: event.target.checked })} /> חתימת הסוכן</label>
          <p className="mt-3 text-sm">חתימה אחת לכל הטופס: חתימת הלקוח ובן/בת הזוג כאן מאשרת את כל ארבעת העמודים. חתימת בן/בת הזוג נדרשת רק אם נוסף בן/בת זוג בעמוד 1.</p>
        </section>
      ) : null}
      <datalist id="v2-insurers">{V2_INSURERS.map((item) => <option key={item} value={item} />)}</datalist>
    </div>
  );
}
