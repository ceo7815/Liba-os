"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Glass, Pill } from "@/components/office/chrome";
import { DataGate, PhaseTools, useDemoPhase } from "@/components/office/states";
import { maskId } from "@/lib/office/mask";
import { personaById } from "@/lib/office/roles";
import {
  TOUCHPOINTS,
  isShabbat,
  sendDecision,
  touchKindLabel,
  visibleTouchpoints,
  type Touchpoint,
} from "@/lib/office/touchpoints";
import type { Entity } from "@/lib/office/types";

export function TouchpointsScreen() {
  const params = useSearchParams();
  const persona = personaById(params.get("as"));
  const entity: Entity = params.get("entity") === "shemesh" ? "shemesh" : "liba";
  const gate = useDemoPhase(`${persona.id}:${entity}:touch`);
  const [items, setItems] = useState(TOUCHPOINTS);
  const [customer, setCustomer] = useState<string | null>(null);
  const rows = useMemo(() => visibleTouchpoints(items, persona, entity), [items, persona, entity]);
  const people = Array.from(new Set(rows.map((row) => row.idLast4)));
  const selected = customer ?? people[0] ?? null;
  const timeline = rows.filter((row) => row.idLast4 === selected);

  function approve(item: Touchpoint) {
    const decision = sendDecision(item, persona);
    if (!decision.ok) return;
    setItems((current) => current.map((row) => (row.id === item.id ? { ...row, state: "approved" } : row)));
  }

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground">טיוטה בלבד · אין וואטסאפ ואין SMS</p>
          <h1 className="mt-1 text-2xl font-semibold">נקודות מגע</h1>
        </div>
        <PhaseTools onFail={gate.fail} />
      </header>
      <DataGate phase={gate.phase} onRetry={gate.retry} empty={rows.length === 0} emptyTitle="אין נקודות מגע להצגה">
        <div className="flex flex-wrap gap-2">
          {people.map((id) => (
            <button key={id} type="button" onClick={() => setCustomer(id)} className={`rounded-full px-3 py-1.5 text-sm font-semibold ${selected === id ? "bg-[#1d1d1f] text-white" : "bg-white/80"}`}>
              {maskId(id)}
            </button>
          ))}
        </div>
        <ol className="grid gap-3">
          {timeline.map((item, index) => {
            const decision = sendDecision(item, persona);
            return (
              <Glass key={item.id} index={index}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-semibold">{touchKindLabel(item.kind)} · {item.customer}</h2>
                  <div className="flex flex-wrap gap-1">
                    <Pill>{item.on}</Pill>
                    {isShabbat(item.on) ? <Pill tone="bad">שבת</Pill> : null}
                    {!item.consent ? <Pill tone="warn">בלי הסכמה</Pill> : null}
                    <Pill tone={item.state === "approved" ? "ok" : item.state === "blocked" ? "bad" : "sun"}>
                      {item.state === "approved" ? "אושר" : item.state === "blocked" ? "חסום" : "טיוטה"}
                    </Pill>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-6">{item.draft}</p>
                <p className="mt-2 text-xs text-muted-foreground">{decision.reason}</p>
                {decision.ok && item.state === "draft" ? (
                  <button type="button" onClick={() => approve(item)} className="mt-3 h-10 rounded-full bg-[#1d1d1f] px-4 text-sm font-semibold text-white">
                    אשר טיוטה
                  </button>
                ) : null}
              </Glass>
            );
          })}
        </ol>
      </DataGate>
    </>
  );
}
