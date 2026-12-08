"use client";

import { useState } from "react";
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
import { remoteSigning, sms2010 } from "@/lib/office/adapters";
import { personaById } from "@/lib/office/roles";
import {
  REDEMPTION_KIT,
  redemptionChecks,
  SIGN_FLOW,
  type RedemptionDraft,
  type SignStep,
} from "@/lib/office/redemptions";
import { DEMO_TODAY, type Entity } from "@/lib/office/types";

function demo(repName: string): RedemptionDraft {
  return {
    date: DEMO_TODAY,
    repName,
    firstName: "לקוח",
    lastName: "לדוגמה",
    idNumber: "010041234",
    dob: "1984-02-02",
    mobile: "052-1234567",
    email: "demo@example.invalid",
    city: "חיפה",
    totalAmount: "40000",
    fundKind: "גמל להשקעה",
    fundNumber: "100200",
    insurer: "מגדל",
    idFront: true,
    idBack: true,
    bankProof: true,
    feeAgreement: true,
    taxNeeded: false,
    taxForm: false,
    bituahDebt: "no",
    bituahSequence: "no",
  };
}

const ORDER: SignStep[] = ["draft", "sent", "opened", "signed", "tracking", "released", "fee", "closed"];

export function RedemptionsScreen() {
  const params = useSearchParams();
  const persona = personaById(params.get("as"));
  const entity: Entity = params.get("entity") === "shemesh" ? "shemesh" : "liba";
  const [draft, setDraft] = useState<RedemptionDraft>(() => demo(persona.name));
  const [step, setStep] = useState<SignStep>("draft");
  const [ask, setAsk] = useState(false);
  const [collected, setCollected] = useState("");
  const [method, setMethod] = useState("");
  const checks = redemptionChecks(draft);
  const ready = checks.every((check) => check.ok);
  const card = sms2010.fillCustomerCard(["שם", "תעודת זהות", "טלפון", "עיר"]);
  const index = ORDER.indexOf(step);

  if (entity !== "shemesh") {
    return (
      <Glass>
        <h1 className="text-xl font-semibold">פדיונות שייכים לשמש</h1>
        <p className="mt-2 text-sm text-muted-foreground">הסכומים של ליבה לא מעורבים כאן. עוברים לשמש מהבורר למעלה.</p>
      </Glass>
    );
  }

  return (
    <>
      <header>
        <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground">מסלול בלי הצעת מחיר</p>
        <h1 className="mt-1 text-2xl font-semibold">טופס תפעול חדש שמש</h1>
        <p className="mt-2 text-sm text-muted-foreground">{card.message}. בחתימה אין אמצעי תשלום.</p>
      </header>
      <Glass className="flex flex-wrap gap-2">
        {SIGN_FLOW.map((item) => (
          <Pill key={item.id} tone={ORDER.indexOf(item.id) <= index && step !== "draft" ? "ok" : "neutral"}>
            {item.label}
          </Pill>
        ))}
      </Glass>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Glass>
          <h2 className="font-semibold">כותרת, לקוח ופעולה</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Field label="שם פרטי" required>
              <input className={fieldClass} value={draft.firstName} onChange={(event) => setDraft({ ...draft, firstName: event.target.value })} />
            </Field>
            <Field label="שם משפחה" required>
              <input className={fieldClass} value={draft.lastName} onChange={(event) => setDraft({ ...draft, lastName: event.target.value })} />
            </Field>
            <Field label="תעודת זהות" required>
              <input className={fieldClass} value={draft.idNumber} onChange={(event) => setDraft({ ...draft, idNumber: event.target.value })} dir="ltr" />
            </Field>
            <Field label="תאריך לידה" required>
              <input className={fieldClass} type="date" value={draft.dob} onChange={(event) => setDraft({ ...draft, dob: event.target.value })} />
            </Field>
            <Field label="נייד" required>
              <input className={fieldClass} value={draft.mobile} onChange={(event) => setDraft({ ...draft, mobile: event.target.value })} dir="ltr" />
            </Field>
            <Field label="עיר" required>
              <input className={fieldClass} value={draft.city} onChange={(event) => setDraft({ ...draft, city: event.target.value })} />
            </Field>
            <Field label="סכום כולל" required>
              <input className={fieldClass} inputMode="numeric" value={draft.totalAmount} onChange={(event) => setDraft({ ...draft, totalAmount: event.target.value })} />
            </Field>
            <Field label="סוג קופה" required>
              <input className={fieldClass} value={draft.fundKind} onChange={(event) => setDraft({ ...draft, fundKind: event.target.value })} />
            </Field>
            <Field label="מספר קופה" required>
              <input className={fieldClass} value={draft.fundNumber} onChange={(event) => setDraft({ ...draft, fundNumber: event.target.value })} dir="ltr" />
            </Field>
            <Field label="גוף" required>
              <input className={fieldClass} value={draft.insurer} onChange={(event) => setDraft({ ...draft, insurer: event.target.value })} />
            </Field>
          </div>
          <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
            <Toggle label="תעודת זהות קדמית" on={draft.idFront} set={(idFront) => setDraft({ ...draft, idFront })} />
            <Toggle label="תעודת זהות אחורית" on={draft.idBack} set={(idBack) => setDraft({ ...draft, idBack })} />
            <Toggle label="אישור ניהול חשבון" on={draft.bankProof} set={(bankProof) => setDraft({ ...draft, bankProof })} />
            <Toggle label="הסכם שכר טרחה" on={draft.feeAgreement} set={(feeAgreement) => setDraft({ ...draft, feeAgreement })} />
          </div>
        </Glass>
        <div className="grid gap-4">
          <Glass>
            <h2 className="font-semibold">שלמות</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {checks.map((check) => (
                <li key={check.id} className="flex items-center justify-between gap-2">
                  <span>{check.label}</span>
                  <Pill tone={check.ok ? "ok" : "bad"}>{check.ok ? "תקין" : "חסר"}</Pill>
                </li>
              ))}
            </ul>
            <button type="button" disabled={!ready || step !== "draft"} onClick={() => setAsk(true)} className="mt-4 h-11 w-full rounded-full bg-[#1d1d1f] text-sm font-semibold text-white disabled:opacity-40">
              שלח לחתימה
            </button>
            {step === "sent" || step === "opened" ? (
              <button type="button" className="mt-2 h-10 w-full rounded-full bg-white text-sm font-semibold" onClick={() => setStep(step === "sent" ? "opened" : "signed")}>
                {step === "sent" ? "הדמה שהלקוח פתח" : "הדמה שהלקוח חתם"}
              </button>
            ) : null}
            {step === "signed" ? (
              <button type="button" className="mt-2 h-10 w-full rounded-full bg-white text-sm font-semibold" onClick={() => setStep("tracking")}>
                עבור למעקב
              </button>
            ) : null}
            {step === "tracking" ? (
              <button type="button" className="mt-2 h-10 w-full rounded-full bg-white text-sm font-semibold" onClick={() => setStep("released")}>
                הכסף שוחרר
              </button>
            ) : null}
          </Glass>
          <Glass>
            <h2 className="font-semibold">ערכת הקופה</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {REDEMPTION_KIT.map((item) => (
                <li key={item.title} className="flex items-center justify-between gap-2">
                  <span>{item.title}</span>
                  <Pill tone="warn">{item.state}</Pill>
                </li>
              ))}
            </ul>
          </Glass>
        </div>
      </div>
      {step === "released" || step === "fee" || step === "closed" ? (
        <Glass>
          <h2 className="font-semibold">גביית שכר טרחה</h2>
          <p className="mt-1 text-sm text-muted-foreground">נפתח רק אחרי שחרור הכסף. בחתימה לא נדרש תשלום.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Field label="סכום שנגבה">
              <input className={fieldClass} inputMode="numeric" value={collected} onChange={(event) => setCollected(event.target.value)} disabled={step === "closed"} />
            </Field>
            <Field label="איך שולם">
              <select className={fieldClass} value={method} onChange={(event) => setMethod(event.target.value)} disabled={step === "closed"}>
                <option value="">בחירה</option>
                <option value="transfer">העברה</option>
                <option value="card">אשראי</option>
                <option value="bit">ביט</option>
                <option value="cash">מזומן</option>
              </select>
            </Field>
          </div>
          <button
            type="button"
            disabled={step === "closed" || !(Number(collected) > 0 && method)}
            onClick={() => setStep("closed")}
            className="mt-4 h-11 rounded-full bg-[#1d1d1f] px-5 text-sm font-semibold text-white disabled:opacity-40"
          >
            {step === "closed" ? `נסגר · ${formatIls(Number(collected))}` : "סגור את הגבייה"}
          </button>
        </Glass>
      ) : null}
      <Dialog open={ask} onOpenChange={setAsk}>
        <DialogContent className="text-right">
          <DialogHeader>
            <DialogTitle>לשלוח את ערכת הפדיון?</DialogTitle>
            <DialogDescription>
              {formatIls(Number(draft.totalAmount))} מ{draft.insurer}, {draft.fundKind}. אין דרישת תשלום בחתימה. זו הדמיה, לא שליחה.
            </DialogDescription>
          </DialogHeader>
          <button
            type="button"
            className="h-11 rounded-full bg-[#1d1d1f] text-sm font-semibold text-white"
            onClick={() => {
              remoteSigning.sendKit({ customerLast4: draft.idNumber.slice(-4), channel: "remote-sign" });
              setStep("sent");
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

function Toggle({ label, on, set }: { label: string; on: boolean; set: (value: boolean) => void }) {
  return (
    <button type="button" onClick={() => set(!on)} className="flex items-center justify-between rounded-2xl bg-white/70 px-3 py-2 text-right">
      <span>{label}</span>
      <Pill tone={on ? "ok" : "neutral"}>{on ? "צורף" : "חסר"}</Pill>
    </button>
  );
}
