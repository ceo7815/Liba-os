"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ClipboardCheck } from "lucide-react";
import { Glass, Pill, ScreenTitle } from "@/components/office/chrome";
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
import { ageOn, marketQuotes, recommend } from "@/lib/office/pricing";
import { loadTariffBook, NEEDS_TARIFF, type TariffBook } from "@/lib/office/tariff";
import { personaById } from "@/lib/office/roles";
import { demoExtras } from "@/lib/office/sale-form";
import { demoSaleV2, saleV2Html, V2_PAGES, v2Missing, type SaleV2 } from "@/lib/office/sale-v2";
import { DEMO_TODAY, type Entity } from "@/lib/office/types";
import { SaleV2Form } from "@/components/office/sale-v2-form";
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
  const [v2, setV2] = useState<SaleV2>(() => demoSaleV2(persona.name));
  const [authorized, setAuthorized] = useState(true);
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
  const v2Gaps = v2Missing(v2);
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
      <header className="relative z-20">
        <ScreenTitle icon={ClipboardCheck} kicker="טופס תפעול בשיחה" title="דף המכירה" detail={card.message} />
        <div className="mt-3 flex flex-wrap gap-2" role="tablist" aria-label="עמודי הטופס">
          {V2_PAGES.map((label, index) => {
            const id = (index + 1) as 1 | 2 | 3 | 4;
            return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={page === id}
              className={`relative z-20 h-10 rounded-full px-4 text-sm font-semibold ${page === id ? "bg-[#1d1d1f] text-white" : "bg-white"}`}
              onClick={() => {
                if (id > page && (checks.some((item) => !item.ok) || v2Gaps.length > 0)) return;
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
            );
          })}
        </div>
        {v2Gaps.length > 0 || checks.some((item) => !item.ok) ? (
          <p className="mt-3 text-sm text-rose-700" role="alert">
            אי אפשר להתקדם לעמוד הבא. חסר: {[...v2Gaps, ...checks.filter((item) => !item.ok).map((item) => item.label)].join(", ")}
          </p>
        ) : (
          <p className="mt-3 text-sm text-emerald-800">כל שדות החובה מולאו. חתימה אחת לכל הטופס: חתימת הלקוח ובן/בת הזוג כאן מאשרת את כל ארבעת העמודים.</p>
        )}
      </header>
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div key={page} className="grid gap-4">
          <SaleV2Form page={page} form={v2} onChange={setV2} />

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
            <h2 className="font-semibold">הדפסה / PDF</h2>
            <p className="mt-1 text-xs text-muted-foreground">המסמך משחזר את פריסת v2. אין שליחה.</p>
            <button type="button" className="mt-3 h-10 rounded-full bg-[#1d1d1f] px-4 text-sm font-semibold text-white" onClick={() => downloadHtml("sale-v2.html", saleV2Html(v2))}>הדפסה / PDF</button>
          </Glass> : null}
          {page === 3 ? <Glass>
            <h2 className="font-semibold">תצוגה משוערת, אין קובץ של הדס</h2>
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
