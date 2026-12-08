"use client";

import { fieldClass, Field, Glass } from "@/components/office/chrome";
import {
  DECISION_SLOTS,
  GRADED_YEARS,
  MAX_AGENTS,
  MAX_CHILDREN,
  blankInsured,
  blankLien,
  childCount,
  priceAfter,
  type InsuredRow,
  type SaleFormExtras,
} from "@/lib/office/sale-form";

export function SalePaper({
  extras,
  onChange,
  page,
}: {
  extras: SaleFormExtras | undefined;
  onChange: (next: SaleFormExtras) => void;
  page: 1 | 2 | 3 | 4;
}) {
  if (!extras) return null;
  const set = (partial: Partial<SaleFormExtras>) => onChange({ ...extras, ...partial });

  function updateInsured(index: number, partial: Partial<InsuredRow>) {
    const insureds = extras!.insureds.map((row, i) => (i === index ? { ...row, ...partial } : row));
    set({ insureds });
  }

  return (
    <>
      {page === 1 ? <Glass>
        <h2 className="font-semibold">1א. מספרי סוכן, עד 3 חברות</h2>
        <div className="mt-3 grid gap-3">
          {extras.agents.map((row, index) => (
            <div key={index} className="grid gap-2 sm:grid-cols-3">
              <Field label="חברה"><input className={fieldClass} value={row.insurer} onChange={(event) => {
                const agents = extras.agents.slice();
                agents[index] = { ...row, insurer: event.target.value };
                set({ agents });
              }} /></Field>
              <Field label="מספר סוכן"><input className={fieldClass} value={row.agentNumber} dir="ltr" onChange={(event) => {
                const agents = extras.agents.slice();
                agents[index] = { ...row, agentNumber: event.target.value };
                set({ agents });
              }} /></Field>
              <Field label="מוצרים"><input className={fieldClass} value={row.products} onChange={(event) => {
                const agents = extras.agents.slice();
                agents[index] = { ...row, products: event.target.value };
                set({ agents });
              }} /></Field>
            </div>
          ))}
        </div>
        <button type="button" className="mt-3 text-sm font-semibold" disabled={extras.agents.length >= MAX_AGENTS} onClick={() => set({ agents: [...extras.agents, { insurer: "", agentNumber: "", products: "" }] })}>
          הוסף חברה
        </button>
      </Glass> : null}
      {page === 1 ? <Glass>
        <h2 className="font-semibold">1ג. בן/בת זוג, ילדים ומוטבים</h2>
        <p className="mt-1 text-xs text-muted-foreground">עד {MAX_CHILDREN} ילדים. לילד אין חובת נייד, מצב משפחתי או עיסוק.</p>
        <ul className="mt-3 space-y-3">
          {extras.insureds.map((row, index) => (
            <li key={`${row.role}-${index}`} className="grid gap-2 rounded-2xl bg-white/70 p-3 sm:grid-cols-2">
              <Field label={row.role === "spouse" ? "בן או בת זוג" : "ילד"}>
                <input className={fieldClass} value={row.name} onChange={(event) => updateInsured(index, { name: event.target.value })} />
              </Field>
              <Field label="תאריך לידה">
                <input className={fieldClass} type="date" value={row.dob} onChange={(event) => updateInsured(index, { dob: event.target.value })} />
              </Field>
              <Field label="תעודת זהות">
                <input className={fieldClass} dir="ltr" value={row.idNumber} onChange={(event) => updateInsured(index, { idNumber: event.target.value })} />
              </Field>
              <button type="button" className="text-sm font-semibold" onClick={() => set({ insureds: extras.insureds.filter((_, i) => i !== index) })}>הסר</button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="mt-3 text-sm font-semibold"
          disabled={childCount(extras.insureds) >= MAX_CHILDREN}
          onClick={() => set({ insureds: [...extras.insureds, blankInsured("child")] })}
        >
          הוסף ילד
        </button>
        <h3 className="mt-4 text-sm font-semibold">מוטבים</h3>
        {extras.beneficiaries.map((row, index) => (
          <div key={index} className="mt-2 grid gap-2 sm:grid-cols-3">
            <input className={fieldClass} aria-label="שם מוטב" value={row.name} onChange={(event) => {
              const beneficiaries = extras.beneficiaries.slice();
              beneficiaries[index] = { ...row, name: event.target.value };
              set({ beneficiaries });
            }} />
            <input className={fieldClass} aria-label="קרבה" value={row.relation} onChange={(event) => {
              const beneficiaries = extras.beneficiaries.slice();
              beneficiaries[index] = { ...row, relation: event.target.value };
              set({ beneficiaries });
            }} />
            <input className={fieldClass} aria-label="אחוז" dir="ltr" value={row.percent} onChange={(event) => {
              const beneficiaries = extras.beneficiaries.slice();
              beneficiaries[index] = { ...row, percent: event.target.value };
              set({ beneficiaries });
            }} />
          </div>
        ))}
      </Glass> : null}
      {page === 1 ? <Glass>
        <h2 className="font-semibold">1ד. פרטי שעבוד</h2>
        <label className="mt-2 flex items-center gap-2 text-sm">
          <input type="checkbox" checked={extras.hasLien} onChange={(event) => set({ hasLien: event.target.checked })} />
          יש שעבוד
        </label>
        {extras.liens.map((row, index) => (
          <div key={index} className="mt-3 grid gap-2 sm:grid-cols-2">
            <Field label="לטובת"><input className={fieldClass} value={row.inFavor} onChange={(event) => {
              const liens = extras.liens.slice();
              liens[index] = { ...row, inFavor: event.target.value };
              set({ liens });
            }} /></Field>
            <Field label="סכום"><input className={fieldClass} dir="ltr" value={row.amount} onChange={(event) => {
              const liens = extras.liens.slice();
              liens[index] = { ...row, amount: event.target.value };
              set({ liens });
            }} /></Field>
          </div>
        ))}
        <button type="button" className="mt-3 text-sm font-semibold" onClick={() => set({ liens: [...extras.liens, blankLien()] })}>שעבוד נוסף</button>
      </Glass> : null}
      {page === 1 ? <Glass>
        <h2 className="font-semibold">1ה. החלטות לביצוע</h2>
        <div className="mt-3 grid gap-2">
          {Array.from({ length: DECISION_SLOTS }, (_, index) => (
            <input
              key={index}
              className={fieldClass}
              aria-label={`החלטה ${index + 1}`}
              value={extras.decisions[index] ?? ""}
              onChange={(event) => {
                const decisions = extras.decisions.slice();
                decisions[index] = event.target.value;
                set({ decisions });
              }}
            />
          ))}
        </div>
      </Glass> : null}
      {page === 2 ? <Glass>
        <h2 className="font-semibold">2. מצב ישן</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Field label="איך התקבל המידע" required>
            <select className={fieldClass} value={extras.infoSource} onChange={(event) => set({ infoSource: event.target.value })}>
              {["הר הביטוח", "פוליסה מהלקוח", "אתר חברת הביטוח", "אחר"].map((item) => <option key={item}>{item}</option>)}
            </select>
          </Field>
          <Field label="תוצאת הר הביטוח" required>
            <select className={fieldClass} value={extras.harResult} onChange={(event) => set({ harResult: event.target.value as "" | "yes" | "no" })}>
              <option value="">בחירה</option>
              <option value="yes">יש כיסוי</option>
              <option value="no">אין כיסוי</option>
            </select>
          </Field>
          <Field label="שיווק יזום" required>
            <select className={fieldClass} value={extras.proactive} onChange={(event) => set({ proactive: event.target.value as "" | "yes" | "no" })}>
              <option value="">בחירה</option>
              <option value="yes">כן</option>
              <option value="no">לא</option>
            </select>
          </Field>
          <Field label="ביטול תקופת אכשרה" required>
            <select className={fieldClass} value={extras.waitingWaiver} onChange={(event) => set({ waitingWaiver: event.target.value as "" | "yes" | "no" })}>
              <option value="">בחירה</option>
              <option value="yes">כן</option>
              <option value="no">לא</option>
            </select>
          </Field>
        </div>
        <h3 className="mt-4 text-sm font-semibold">כיסויים קיימים לפני התאמת צרכים</h3>
        {extras.oldCovers.map((row, index) => (
          <label key={index} className="mt-2 flex items-center justify-between gap-2 text-sm">
            <span>{row.company} · {row.coverage} · {row.policy}</span>
            <span className="flex items-center gap-2">
              מבטלים
              <input type="checkbox" checked={row.cancel} onChange={(event) => {
                const oldCovers = extras.oldCovers.slice();
                oldCovers[index] = { ...row, cancel: event.target.checked };
                set({ oldCovers });
              }} />
            </span>
          </label>
        ))}
      </Glass> : null}
      {page === 3 ? <Glass>
        <h2 className="font-semibold">3. מצב חדש (השוואה)</h2>
        <Field label="תשלום חודשי חדש">
          <input className={fieldClass} dir="ltr" value={extras.newMonthly} onChange={(event) => set({ newMonthly: event.target.value })} />
        </Field>
        <h3 className="mt-4 text-sm font-semibold">מחירים לפני ואחרי הנחה. האחרי מחושב.</h3>
        {extras.prices.map((row, index) => (
          <p key={index} className="mt-2 text-sm">
            {row.company} {row.product}: {row.before} פחות {row.discountPct}% = {priceAfter(row.before, row.discountPct)}
          </p>
        ))}
        <h3 className="mt-4 text-sm font-semibold">הנחה מדורגת, שנים 1 עד {GRADED_YEARS}</h3>
        <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-8">
          {extras.gradedYears.map((year, index) => (
            <input key={index} className={fieldClass} aria-label={`שנה ${index + 1}`} dir="ltr" value={year} onChange={(event) => {
              const gradedYears = extras.gradedYears.slice();
              gradedYears[index] = event.target.value;
              set({ gradedYears });
            }} />
          ))}
        </div>
      </Glass> : null}
      {page === 4 ? <Glass>
        <h2 className="font-semibold">4. משלם, הוראת קבע וחתימה</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Field label="שם בעל הכרטיס"><input className={fieldClass} value={extras.payerName} onChange={(event) => set({ payerName: event.target.value })} /></Field>
          <Field label="תוקף"><input className={fieldClass} dir="ltr" placeholder="MM/YY" value={extras.cardExpiry} onChange={(event) => set({ cardExpiry: event.target.value })} /></Field>
          <Field label="בנק"><input className={fieldClass} value={extras.standingBank} onChange={(event) => set({ standingBank: event.target.value })} /></Field>
          <Field label="סניף"><input className={fieldClass} value={extras.standingBranch} onChange={(event) => set({ standingBranch: event.target.value })} /></Field>
          <Field label="שם בעל החשבון"><input className={fieldClass} value={extras.standingHolder} onChange={(event) => set({ standingHolder: event.target.value })} /></Field>
          <Field label="רישיון סוכן"><input className={fieldClass} value={extras.agentLicense} onChange={(event) => set({ agentLicense: event.target.value })} /></Field>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">CVV לא נשמר. חתימה אחת מאשרת את כל העמודים.</p>
      </Glass> : null}
    </>
  );
}
