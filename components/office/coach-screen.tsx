"use client";

import { useState } from "react";
import { Glass, Pill } from "@/components/office/chrome";
import { DataGate, PhaseTools, useDemoPhase } from "@/components/office/states";
import { coachProvider, listCoachProviders, type CoachNote } from "@/lib/office/coach";
import { personaById } from "@/lib/office/roles";
import { useSearchParams } from "next/navigation";

export function CoachScreen() {
  const params = useSearchParams();
  const persona = personaById(params.get("as"));
  const gate = useDemoPhase(persona.id);
  const providers = listCoachProviders();
  const [providerId, setProviderId] = useState(providers[0]?.id ?? "mock");
  const [note, setNote] = useState<CoachNote | null>(null);
  const provider = coachProvider(providerId);

  function ask(moment: "during" | "after") {
    if (!provider) return;
    setNote(provider.advise({ customerLast4: "1234", moment, outcome: moment === "after" ? "אין מענה" : undefined }));
  }

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground">ספק מתחלף · בלי מפתח ובלי רשת</p>
          <h1 className="mt-1 text-2xl font-semibold">מאמן ועוזר</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            {persona.name} רואה טיוטת אימון על לקוח לדוגמה. אין הקלטה ואין תמלול אמיתי.
          </p>
        </div>
        <PhaseTools onFail={gate.fail} />
      </header>
      <DataGate phase={gate.phase} onRetry={gate.retry} empty={!provider} emptyTitle="אין ספק מחובר">
        <Glass>
          <label className="text-sm font-medium">
            ספק
            <select className="mt-2 h-11 w-full rounded-2xl border border-black/10 bg-white/80 px-3" value={providerId} onChange={(event) => setProviderId(event.target.value)}>
              {providers.map((item) => (
                <option key={item.id} value={item.id}>{item.label}</option>
              ))}
            </select>
          </label>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => ask("during")} className="h-10 rounded-full bg-[#1d1d1f] px-4 text-sm font-semibold text-white">טיפ בשיחה</button>
            <button type="button" onClick={() => ask("after")} className="h-10 rounded-full bg-white px-4 text-sm font-semibold">סיכום אחרי השיחה</button>
          </div>
        </Glass>
        {note ? (
          <Glass className="enter">
            <Pill tone="sun">{note.provider}</Pill>
            <h2 className="mt-3 text-lg font-semibold">{note.title}</h2>
            <p className="mt-2 text-sm leading-6">{note.body}</p>
          </Glass>
        ) : (
          <Glass>
            <h2 className="font-semibold">מחכים לבקשה</h2>
            <p className="mt-2 text-sm text-muted-foreground">בחרו טיפ בשיחה או סיכום אחריה. התשובה נוצרת במכשיר הזה.</p>
          </Glass>
        )}
      </DataGate>
    </>
  );
}
