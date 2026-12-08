"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Glass, Pill } from "@/components/office/chrome";
import { loadExtraAudit } from "@/components/office/session";
import { can, personaById } from "@/lib/office/roles";
import { SEED_AUDIT, type AuditEvent } from "@/lib/office/seed";

function stamp(iso: string) {
  return new Intl.DateTimeFormat("he-IL", {
    timeZone: "Asia/Jerusalem",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function AuditScreen() {
  const params = useSearchParams();
  const persona = personaById(params.get("as"));
  const [extra, setExtra] = useState<AuditEvent[]>([]);

  useEffect(() => {
    const read = () => setExtra(loadExtraAudit());
    read();
    window.addEventListener("office-audit", read);
    return () => window.removeEventListener("office-audit", read);
  }, []);

  if (!can(persona, "audit")) {
    return (
      <Glass>
        <h1 className="text-xl font-semibold">יומן הביקורת סגור</h1>
        <p className="mt-2 text-sm text-muted-foreground">היומן גלוי לשי, לנדב ולרעות. הצפייה עצמה נרשמת גם כשנציג נכנס למסך.</p>
      </Glass>
    );
  }

  const events = [...extra, ...SEED_AUDIT];

  return (
    <>
      <header>
        <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground">נשמר שבע שנים</p>
        <h1 className="mt-1 text-2xl font-semibold">יומן ביקורת</h1>
        <p className="mt-2 text-sm text-muted-foreground">כל כניסה למסך במודול נרשמת. בהדגמה זה נשמר בדפדפן, לא במסד.</p>
      </header>
      <div className="grid gap-3">
        {events.map((event, index) => (
          <Glass key={event.id} index={index} className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold">{event.actor}</p>
              <p className="text-sm text-muted-foreground">
                {event.screen} · {event.subject}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Pill tone={event.entity === "liba" ? "sun" : "ok"}>{event.entity === "liba" ? "ליבה" : "שמש"}</Pill>
              <Pill>{event.role}</Pill>
              <time className="text-xs text-muted-foreground" dateTime={event.at}>
                {stamp(event.at)}
              </time>
            </div>
          </Glass>
        ))}
      </div>
    </>
  );
}
