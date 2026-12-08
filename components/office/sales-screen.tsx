"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { fieldClass, Field, Glass, Pill } from "@/components/office/chrome";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatIls } from "@/lib/format/numbers";
import { remoteSigning, sms2010, VSIGN_LIMIT, VSIGN_USED } from "@/lib/office/adapters";
import { coveragePortfolio } from "@/lib/office/coverage";
import { checksFor, healthLight, surenseNote, type SaleDraft } from "@/lib/office/completeness";
import { documentKit } from "@/lib/office/documents";
import { last4, retainCardLast4 } from "@/lib/office/mask";
import { ageOn, marketQuotes, OCCUPATIONS, recommend } from "@/lib/office/pricing";
import { loadTariffBook, NEEDS_TARIFF, type TariffBook } from "@/lib/office/tariff";
import { personaById } from "@/lib/office/roles";
import { demoExtras } from "@/lib/office/sale-form";
import { DEMO_TODAY, type Entity } from "@/lib/office/types";
import { SalePaper } from "@/components/office/sale-paper";
import { comparisonHtml, downloadHtml } from "@/lib/office/comparison-doc";

const QUESTIONS = [
  "יש מחלה כרונית או תרופה קבועה?",
  "היה אשפוז או ניתוח בחמש השנים האחרונות?",
  "הייתה אבחנה של סרטן, לב, סוכרת, לחץ דם, שבץ או מחלה קשה?",
  "יש בדיקה, אבחון או בירור בהמתנה?",
  "עישון, כולל סיגריה אלקטרונית, כבר סומן בטופס. לאשר שהגובה והמשקל נכונים?",
];

function emptyDraft(seller: string): SaleDraft {
  return {
    saleDate: DEMO_TODAY,
    startDate: "2027-01-01",
    portfolioManager: "רעות",
    leadSource: "קמפיין פייסבוק/אינסטגרם",
    sellerName: seller,
    insurer: "migdal",
    agentNumber: "1001",
    primaryName: "לקוח לדוגמה",
    primaryId: "010041234",
    dob: "1991-06-15",
    sex: "male",
    smoker: false,
    occupationId: "office",
    heightCm: "180",
    weightKg: "80",
    mobile: "052-1234567",
    email: "demo@example.invalid",
    address: "רחוב הדוגמה 1, תל אביב",
    marital: "נשוי",
    healthFund: "כללית",
    shaban: "מושלם",
    product: "life",
    sum: "1000000",
    oldMonthly: "180",
    cancelling: false,
    appointing: false,
    paymentMethod: "card",
    cardLast4: "1111",
    cardValid: true,
    accountLast4: "",
    selectedQuoteId: "life-migdal",
    selectedPremium: 54,
    healthAnswers: ["no", "no", "no", "no", "no"],
    decision: "פוליסה חדשה מול הפער בכיסוי הקיים",
    extras: demoExtras(),
  };
}

export function SalesScreen() {
  const params = useSearchParams();
  const persona = personaById(params.get("as"));
  const entity: Entity = params.get("entity") === "shemesh" ? "shemesh" : "liba";
  const [draft, setDraft] = useState<SaleDraft>(() => emptyDraft(persona.name));
  const [authorized, setAuthorized] = useState(true);
  const [cardInput, setCardInput] = useState("");
  const [sign, setSign] = useState<"idle" | "sent" | "opened" | "signed">("idle");
  const [ask, setAsk] = useState(false);
  const [copied, setCopied] = useState(false);
  const [page, setPage] = useState<1 | 2 | 3 | 4>(1);
  const [tariff, setTariff] = useState<TariffBook | null>(null);
  useEffect(() => {
    setTariff(loadTariffBook());
  }, []);

  const age = ageOn(draft.dob, DEMO_TODAY);
  const quotes = useMemo(
    () =>
      marketQuotes(
        {
          age,
          sex: draft.sex || "male",
          smoker: draft.smoker,
          occupationId: draft.occupationId,
          product: draft.product,
          sum: Number(draft.sum) || 0,
          specialDiscount: 0,
          specialApprover: "",
          specialUntil: "",
        },
        persona.blockedInsurers,
        tariff ?? undefined,
      ),
    [age, draft.sex, draft.smoker, draft.occupationId, draft.product, draft.sum, persona.blockedInsurers, tariff],
  );
  const pick = recommend(quotes);
  const docs = documentKit({
    companyId: draft.insurer || null,
    product: draft.product,
    cancelling: draft.cancelling,
    appointing: draft.appointing,
  });
  const checks = checksFor(draft);
  const missing = checks.filter((check) => !check.ok);
  const ready = missing.length === 0 && entity === "liba";
  const light = healthLight(draft.healthAnswers);
  const portfolio = coveragePortfolio(authorized);
  const coverageHref = `/office/coverage${params.toString() ? `?${params.toString()}` : ""}`;
  const card = sms2010.fillCustomerCard(["שם", "תעודת זהות", "טלפון", "כתובת", "עיסוק", "אמצעי תשלום"]);

  function patch(partial: Partial<SaleDraft>) {
    setDraft((current) => ({ ...current, ...partial }));
  }

  function choose(id: string) {
    const quote = quotes.find((item) => item.id === id);
    if (!quote || quote.missing) return;
    patch({
      selectedQuoteId: quote.id,
      selectedPremium: quote.finalMonthly,
      insurer: quote.companyId,
    });
  }

  function checkCard() {
    const result = retainCardLast4(cardInput);
    setCardInput("");
    patch({ paymentMethod: "card", cardValid: result.ok, cardLast4: result.last4 });
  }

  if (entity !== "liba") {
    return (
      <Glass>
        <h1 className="text-xl font-semibold">מכירת ביטוח שייכת לליבה</h1>
        <p className="mt-2 text-sm text-muted-foreground">המסך הזה לא מציג נתוני שמש. עוברים לליבה מהבורר למעלה.</p>
      </Glass>
    );
  }

  return (
    <>
      <header>
        <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground">טופס תפעול בשיחה</p>
        <h1 className="mt-1 text-2xl font-semibold">דף המכירה</h1>
        <p className="mt-2 text-sm text-muted-foreground">{card.message}</p>
        <div className="mt-3 flex flex-wrap gap-2" role="tablist" aria-label="עמודי הטופס">
          {([
            [1, "1. פרטי לקוח"],
            [2, "2. מצב ישן"],
            [3, "3. מצב חדש"],
            [4, "4. תשלום וחתימה"],
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={page === id}
              className={`h-10 rounded-full px-4 text-sm font-semibold ${page === id ? "bg-[#1d1d1f] text-white" : "bg-white"}`}
              onClick={() => {
                if (id > page && checks.some((item) => !item.ok)) return;
                setPage(id);
              }}
              onKeyDown={(event) => {
                const missing = checks.some((item) => !item.ok);
                if (event.key === "ArrowLeft" && !missing) setPage((current) => (current < 4 ? ((current + 1) as 1 | 2 | 3 | 4) : current));
                if (event.key === "ArrowRight") setPage((current) => (current > 1 ? ((current - 1) as 1 | 2 | 3 | 4) : current));
              }}
            >
              {label}
            </button>
          ))}
        </div>
        {checks.some((item) => !item.ok) ? (
          <p className="mt-3 text-sm text-rose-700" role="alert">
            אי אפשר להתקדם לעמוד הבא. חסר: {checks.filter((item) => !item.ok).map((item) => item.label).join(", ")}
          </p>
        ) : (
          <p className="mt-3 text-sm text-emerald-800">כל שדות החובה מולאו. חתימה אחת מאשרת את כל העמודים.</p>
        )}
      </header>
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid gap-4">
          {page === 1 ? <Glass>
            <h2 className="font-semibold">1. פרטי לקוח</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label="תאריך הגשת מכירה" required>
                <input className={fieldClass} type="date" value={draft.saleDate} onChange={(event) => patch({ saleDate: event.target.value })} />
              </Field>
              <Field label="מקור ליד" required>
                <select className={fieldClass} value={draft.leadSource} onChange={(event) => patch({ leadSource: event.target.value })}>
                  {["קמפיין פייסבוק/אינסטגרם", "וואטסאפ", "הפניה מלקוח", "הזנה ידנית", "שיחה נכנסת מגוגל"].map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </Field>
              <Field label="שם מלא" required>
                <input className={fieldClass} value={draft.primaryName} onChange={(event) => patch({ primaryName: event.target.value })} />
              </Field>
              <Field label="ת.ז." required hint="נשמרות ומוצגות ארבע ספרות בלבד אחרי הבדיקה">
                <input className={fieldClass} value={draft.primaryId} onChange={(event) => patch({ primaryId: event.target.value })} dir="ltr" />
              </Field>
              <Field label="תאריך לידה" required hint={`גיל להצעה: ${age}`}>
                <input className={fieldClass} type="date" value={draft.dob} onChange={(event) => patch({ dob: event.target.value })} />
              </Field>
              <Field label="מין" required>
                <select className={fieldClass} value={draft.sex} onChange={(event) => patch({ sex: event.target.value as SaleDraft["sex"] })}>
                  <option value="male">גבר</option>
                  <option value="female">אישה</option>
                </select>
              </Field>
              <Field label="עישון" required>
                <select className={fieldClass} value={draft.smoker ? "yes" : "no"} onChange={(event) => patch({ smoker: event.target.value === "yes" })}>
                  <option value="no">לא</option>
                  <option value="yes">כן, כולל אלקטרונית</option>
                </select>
              </Field>
              <Field label="עיסוק" required>
                <select className={fieldClass} value={draft.occupationId} onChange={(event) => patch({ occupationId: event.target.value })}>
                  {OCCUPATIONS.map((item) => (
                    <option key={item.id} value={item.id}>{item.label}</option>
                  ))}
                </select>
              </Field>
              <Field label="גובה" required>
                <input className={fieldClass} inputMode="numeric" value={draft.heightCm} onChange={(event) => patch({ heightCm: event.target.value })} />
              </Field>
              <Field label="משקל" required>
                <input className={fieldClass} inputMode="numeric" value={draft.weightKg} onChange={(event) => patch({ weightKg: event.target.value })} />
              </Field>
              <Field label="נייד" required>
                <input className={fieldClass} value={draft.mobile} onChange={(event) => patch({ mobile: event.target.value })} dir="ltr" />
              </Field>
              <Field label="דוא״ל" required>
                <input className={fieldClass} value={draft.email} onChange={(event) => patch({ email: event.target.value })} dir="ltr" />
              </Field>
              <Field label="סכום ביטוח" required>
                <input className={fieldClass} inputMode="numeric" value={draft.sum} onChange={(event) => patch({ sum: event.target.value })} />
              </Field>
              <Field label="תשלום חודשי במצב הישן" required>
                <input className={fieldClass} inputMode="numeric" value={draft.oldMonthly} onChange={(event) => patch({ oldMonthly: event.target.value })} />
              </Field>
              <Field label="כתובת מגורים" required>
                <input className={fieldClass} value={draft.address} onChange={(event) => patch({ address: event.target.value })} />
              </Field>
              <Field label="מצב משפחתי" required>
                <input className={fieldClass} value={draft.marital} onChange={(event) => patch({ marital: event.target.value })} />
              </Field>
              <Field label="קופת חולים" required>
                <input className={fieldClass} value={draft.healthFund} onChange={(event) => patch({ healthFund: event.target.value })} />
              </Field>
              <Field label="שב״ן" required>
                <input className={fieldClass} value={draft.shaban} onChange={(event) => patch({ shaban: event.target.value })} />
              </Field>
              <Field label="תאריך תחילת ביטוח" required>
                <input className={fieldClass} type="date" value={draft.startDate} onChange={(event) => patch({ startDate: event.target.value })} />
              </Field>
              <Field label="מנהל תיק לקוח" required>
                <input className={fieldClass} value={draft.portfolioManager} onChange={(event) => patch({ portfolioManager: event.target.value })} />
              </Field>
            </div>
          </Glass> : null}

          {page === 1 ? <Glass>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-semibold">שאלון סינון, בנפרד מהטופס</h2>
              <Pill tone={light === "green" ? "ok" : light === "yellow" ? "warn" : light === "red" ? "bad" : "neutral"}>
                {light === "green" ? "ירוק" : light === "yellow" ? "צהוב" : light === "red" ? "אדום" : "חסר"}
              </Pill>
            </div>
            <ul className="mt-3 space-y-2">
              {QUESTIONS.map((question, index) => (
                <li key={question} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span>{question}</span>
                  <select
                    className="h-9 rounded-full border border-black/10 bg-white px-3"
                    value={draft.healthAnswers[index]}
                    onChange={(event) => {
                      const healthAnswers = [...draft.healthAnswers] as SaleDraft["healthAnswers"];
                      healthAnswers[index] = event.target.value as "yes" | "no";
                      patch({ healthAnswers });
                    }}
                  >
                    <option value="no">לא</option>
                    <option value="yes">כן</option>
                  </select>
                </li>
              ))}
            </ul>
          </Glass> : null}

          {page === 4 ? <Glass>
            <h2 className="font-semibold">תשלום לחתימה</h2>
            <p className="mt-1 text-xs text-muted-foreground">מספר מלא לא נשמר. אחרי בדיקה נשארות ארבע ספרות.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <input
                className={`${fieldClass} max-w-xs`}
                placeholder="כרטיס לבדיקה"
                value={cardInput}
                autoComplete="off"
                onChange={(event) => setCardInput(event.target.value)}
                dir="ltr"
              />
              <button type="button" onClick={checkCard} className="h-11 rounded-full bg-white px-4 text-sm font-semibold">
                בדוק והסתר
              </button>
            </div>
            <p className="mt-2 text-sm">מוצג: {draft.cardValid ? last4(draft.cardLast4) : "אין כרטיס תקין"}</p>
            <p className="mt-2 text-sm">חתימה אחת מאשרת את כל העמודים.</p>
          </Glass> : null}
          <SalePaper
            extras={draft.extras}
            onChange={(extras) => patch({ extras })}
            page={page}
          />
          {page === 3 ? <Glass>
            <h2 className="font-semibold">השוואה להדפסה</h2>
            <p className="mt-1 text-xs text-muted-foreground">תצוגה והורדה בלבד. אין שליחה ללקוח.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className="h-10 rounded-full bg-[#1d1d1f] px-4 text-sm font-semibold text-white" onClick={() => downloadHtml("hadas-comparison.html", comparisonHtml(draft))}>
                הורדת המסמך
              </button>
              <button
                type="button"
                className="h-10 rounded-full bg-white px-4 text-sm font-semibold"
                onClick={() => {
                  const frame = document.getElementById("comparison-frame") as HTMLIFrameElement | null;
                  frame?.contentWindow?.print();
                }}
              >
                שמירה כ־PDF
              </button>
            </div>
            <iframe id="comparison-frame" title="תצוגת דוח השוואה" className="mt-3 h-72 w-full rounded-2xl bg-white" srcDoc={comparisonHtml(draft)} />
          </Glass> : null}
        </div>

        <div className="grid gap-4 xl:sticky xl:top-0">
          <Glass>
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">השוואת חברות – ביטוח חיים (חדש), ריסק 1</h2>
              <button type="button" className="text-xs font-semibold text-[#8a5a00]" onClick={() => setAuthorized((value) => !value)}>
                {authorized ? "עם הר הביטוח" : "דיווח לקוח בלבד"}
              </button>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{portfolio.message}</p>
            {portfolio.policies.slice(0, 2).map((cover) => (
              <p key={cover.id} className="mt-2 text-sm">קיים: {cover.company}, {cover.kind}, {formatIls(cover.sum)}, {formatIls(cover.monthlyPremium)} בחודש.</p>
            ))}
            {portfolio.gaps.map((gap) => (
              <p key={gap} className="mt-2 text-sm">{gap}</p>
            ))}
            <Link href={coverageHref} className="mt-2 inline-block text-xs font-semibold text-[#8a5a00]">
              לתיק הר הביטוח המלא
            </Link>
            <ol className="mt-3 max-h-[28rem] space-y-2 overflow-auto">
              {quotes.map((quote, index) => {
                const selected = quote.id === draft.selectedQuoteId;
                const best = quote.id === pick.forCustomer?.id;
                const execute = quote.id === pick.toExecute?.id;
                return (
                  <li key={quote.id}>
                    <button type="button" disabled={quote.missing} onClick={() => choose(quote.id)} className={`w-full rounded-2xl border p-3 text-right disabled:opacity-80 ${selected ? "border-[#e0a000] bg-[#fff8dc]" : "border-black/5 bg-white/70"}`}>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold">{index + 1}. {quote.company}</span>
                        <span className="font-semibold">{quote.missing ? NEEDS_TARIFF : formatIls(quote.finalMonthly)}</span>
                      </div>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {quote.missing
                          ? "אין תא שנצפה למגדר, לגיל או לסכום האלה. המחיר לא הומצא."
                          : `בסיס ${formatIls(quote.base)} · הנחה ${Math.round(quote.discountRate * 100)}% · תוספת עיסוק ${Math.round(quote.occupationSurcharge * 100)}% · מקור ${quote.source}`}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {best ? <Pill tone="ok">נכון ללקוח</Pill> : null}
                        {execute ? <Pill tone="sun">לביצוע</Pill> : null}
                        {!quote.repCanSell ? <Pill tone="warn">מחוץ להרשאת הנציג</Pill> : null}
                        {quote.underwriting ? <Pill tone="bad">טעון בירור חיתום</Pill> : null}
                        {quote.missing ? <Pill tone="warn">{NEEDS_TARIFF}</Pill> : quote.estimate ? <Pill>אומדן</Pill> : <Pill tone="ok">נצפה</Pill>}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>
          </Glass>
          <Glass>
            <h2 className="font-semibold">שלמות הערכה</h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {checks.map((check) => (
                <li key={check.id} className="flex items-center justify-between gap-2">
                  <span>{check.label}</span>
                  <Pill tone={check.ok ? "ok" : "bad"}>{check.ok ? "תקין" : "חסר"}</Pill>
                </li>
              ))}
            </ul>
            <h3 className="mt-4 text-sm font-semibold">מסמכים</h3>
            <ul className="mt-2 space-y-1 text-sm">
              {docs.map((doc) => (
                <li key={doc.id} className="flex items-center justify-between gap-2">
                  <span>{doc.title}</span>
                  <Pill tone={doc.included ? "ok" : "neutral"}>{doc.included ? "בערכה" : "בחוץ"}</Pill>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[11px] text-muted-foreground">VSign {VSIGN_USED}/{VSIGN_LIMIT}. ערכת המכירה לא יוצאת דרכו.</p>
            <button type="button" disabled={!ready} onClick={() => setAsk(true)} className="mt-4 h-11 w-full rounded-full bg-[#1d1d1f] text-sm font-semibold text-white disabled:opacity-40">
              {ready ? "אישור הנציג ושליחה לחתימה" : "הערכה חסומה עד שהשלמות מלאה"}
            </button>
            {sign !== "idle" ? (
              <div className="mt-3 flex flex-wrap gap-2">
                <Pill tone="sun">{sign === "sent" ? "נשלח" : sign === "opened" ? "נפתח" : "נחתם"}</Pill>
                {sign === "sent" ? <button type="button" className="text-xs font-semibold" onClick={() => setSign("opened")}>הדמה פתיחה</button> : null}
                {sign === "opened" ? <button type="button" className="text-xs font-semibold" onClick={() => setSign("signed")}>הדמה חתימה</button> : null}
              </div>
            ) : null}
          </Glass>
        </div>
      </div>
      <Glass>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">טיוטה לסורנס, להדבקה ידנית</h2>
          <button
            type="button"
            className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold"
            onClick={() => {
              void navigator.clipboard?.writeText(surenseNote(draft));
              setCopied(true);
            }}
          >
            {copied ? "הועתק" : "העתק"}
          </button>
        </div>
        <pre className="mt-3 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{surenseNote(draft)}</pre>
      </Glass>
      <Dialog open={ask} onOpenChange={setAsk}>
        <DialogContent className="text-right">
          <DialogHeader>
            <DialogTitle>לאשר את הערכה?</DialogTitle>
            <DialogDescription>
              {draft.sellerName} מאשר את {draft.insurer || "החברה"} ב־{formatIls(draft.selectedPremium ?? 0)} לחודש. השליחה היא הדמיה של החתמה מרחוק.
            </DialogDescription>
          </DialogHeader>
          <button
            type="button"
            className="h-11 rounded-full bg-[#1d1d1f] text-sm font-semibold text-white"
            onClick={() => {
              remoteSigning.sendKit({ customerLast4: draft.primaryId.slice(-4), channel: "remote-sign" });
              setSign("sent");
              setAsk(false);
            }}
          >
            שלח לחתימה
          </button>
        </DialogContent>
      </Dialog>
    </>
  );
}
