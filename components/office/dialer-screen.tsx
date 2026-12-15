"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Phone } from "lucide-react";
import { Glass, IconBadge, Pill, ScreenTitle } from "@/components/office/chrome";
import { DataGate, PhaseTools, useDemoPhase } from "@/components/office/states";
import { CountUp } from "@/components/ui/count-up";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { officePlaceCall } from "@/app/office/dial-action";
import { voicenter } from "@/lib/office/adapters";
import { meckano } from "@/lib/office/meckano";
import { holidayOn } from "@/lib/office/holidays";
import { DEMO_TODAY } from "@/lib/office/types";
import {
  DEMO_NOW_MINUTES,
  dialStatusLabel,
  PRESENCE,
  QUEUE,
  STATUS_LABEL,
  afterAttempt,
  breakAlert,
  queueAction,
  visiblePresence,
  visibleQueue,
  type DialOutcome,
  type QueueItem,
} from "@/lib/office/dialer";
import { maskId } from "@/lib/office/mask";
import { can, personaById } from "@/lib/office/roles";
import type { Entity } from "@/lib/office/types";

function clock(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

export function DialerScreen() {
  const params = useSearchParams();
  const persona = personaById(params.get("as"));
  const entity: Entity = params.get("entity") === "shemesh" ? "shemesh" : "liba";
  const gate = useDemoPhase(`${persona.id}:${entity}`);
  const [now, setNow] = useState(DEMO_NOW_MINUTES);
  const [day, setDay] = useState(DEMO_TODAY);
  const [items, setItems] = useState(QUEUE);
  const [card, setCard] = useState<QueueItem | null>(null);
  const [vendor, setVendor] = useState(`${dialStatusLabel("sandbox")} · ${dialStatusLabel("NOTCALLED")}`);
  const queue = useMemo(() => visibleQueue(items, persona, entity), [items, persona, entity]);
  const people = visiblePresence(PRESENCE, persona);
  const alerts = people.filter((person) => person.status === "break" && breakAlert(person.minutes));
  const showAlert = alerts.length > 0 && (can(persona, "see_all_rows") || persona.role === "team_lead");

  function dial(item: QueueItem, outcome: DialOutcome) {
    void officePlaceCall(item.id).then((result) =>
      setVendor(`${dialStatusLabel(result.mode)} · ${dialStatusLabel(result.dialStatus)}${result.recording ? " · יש הקלטה" : ""}`),
    );
    const result = voicenter.simulate(outcome);
    const next = afterAttempt(item, outcome, now);
    setItems((current) => current.map((row) => (row.id === item.id ? next : row)));
    if (outcome === "answered" && result.connected === false) setCard(item);
  }

  return (
    <>
      <header className="relative z-20 flex flex-wrap items-end justify-between gap-3">
        <ScreenTitle icon={Phone} tone="teal" kicker={`${voicenter.status().message} · ${vendor}`} title="מסך תור החיוג" />
        <div className="flex items-center gap-3">
          <PhaseTools onFail={gate.fail} />
          <button type="button" className="relative z-20 h-10 rounded-full bg-white/80 px-3 text-xs font-semibold" onClick={() => setNow(now === DEMO_NOW_MINUTES ? 19 * 60 : DEMO_NOW_MINUTES)}>
            השעה {clock(now)}
          </button>
          <button type="button" className="relative z-20 h-10 rounded-full bg-white/80 px-3 text-xs font-semibold" onClick={() => setDay(day === DEMO_TODAY ? "2026-04-02" : DEMO_TODAY)}>
            {holidayOn(day) ? "חג, ממתין לאישור" : day}
          </button>
        </div>
      </header>
      <DataGate phase={gate.phase} onRetry={gate.retry} empty={queue.length === 0 && people.length === 0} emptyTitle="אין תור בתפקיד הזה">
        <section className="kpi-hero kpi-cube grid gap-4 p-5 sm:grid-cols-3">
          <div>
            <p className="text-[11px] font-semibold">בתור עכשיו</p>
            <p className="mt-2 text-4xl"><CountUp value={queue.length} text={(value) => String(Math.round(value))} /></p>
          </div>
          <div>
            <p className="text-[11px] font-semibold">אפשר לחייג</p>
            <p className="mt-2 text-4xl"><CountUp value={queue.filter((item) => queueAction(item, now, day).action === "dial").length} text={(value) => String(Math.round(value))} /></p>
          </div>
          <div>
            <p className="text-[11px] font-semibold">התראות הפסקה</p>
            <p className="mt-2 text-4xl"><CountUp value={showAlert ? alerts.length : 0} text={(value) => String(Math.round(value))} /></p>
          </div>
        </section>
        {showAlert ? (
          <Glass>
            <Pill tone="bad">הפסקה מעל שעה ועשרים</Pill>
            <p className="mt-2 text-sm">{alerts.map((person) => person.name).join(", ")}. ההתראה מיועדת לשי, לנדב ולדורון.</p>
          </Glass>
        ) : null}
        <div className="grid gap-3 sm:grid-cols-3">
          {people.map((person, index) => (
            <Glass key={person.repKey} index={index}>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-semibold">{person.name}</h2>
                <Pill tone={person.status === "break" ? "bad" : person.status === "call" ? "ok" : "sun"}>{STATUS_LABEL[person.status]}</Pill>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{person.minutes} דקות במצב · {person.answers} מענים מתוך {person.calls}</p>
              <p className="mt-1 text-xs text-muted-foreground">Meckano: {meckano.attendance(person.repKey).hours} שעות · {meckano.attendance(person.repKey).note}</p>
            </Glass>
          ))}
        </div>
        <div className="grid gap-3">
          {queue.map((item) => {
            const action = queueAction(item, now, day);
            return (
              <Glass key={item.id} className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <IconBadge icon={Phone} tone="teal" />
                  <div>
                    <p className="font-semibold">{item.customer}</p>
                    <p className="text-xs text-muted-foreground">{maskId(item.idLast4)} · ניסיונות היום {item.attemptsToday} מתוך 3</p>
                    <p className="mt-1 text-sm text-muted-foreground">{action.reason}. {item.note}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" disabled={action.action !== "dial"} onClick={() => dial(item, "answered")} className="h-10 rounded-full bg-[#1d1d1f] px-4 text-sm font-semibold text-white disabled:opacity-40">ענה</button>
                  <button type="button" disabled={action.action !== "dial"} onClick={() => dial(item, "no_answer")} className="h-10 rounded-full bg-white px-4 text-sm font-semibold disabled:opacity-40">אין מענה</button>
                </div>
              </Glass>
            );
          })}
        </div>
      </DataGate>
      <Dialog open={card != null} onOpenChange={(open) => !open && setCard(null)}>
        <DialogContent className="text-right">
          <DialogHeader>
            <DialogTitle>כרטיס לקוח</DialogTitle>
            <DialogDescription>
              {card ? `${card.customer}, ${maskId(card.idLast4)}. הכרטיס נפתח כי סומנה תשובה. אין שיחה אמיתית, ואין כתיבה לסורנס.` : ""}
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  );
}
