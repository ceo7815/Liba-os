"use client";

import { ShieldCheck } from "lucide-react";
import { Glass, Pill, ScreenTitle } from "@/components/office/chrome";
import type { FlagReadiness } from "@/lib/office/readiness";

export function ReadinessScreen({ checks, demoOn }: { checks: FlagReadiness[]; demoOn: boolean }) {
  return (
    <div className="space-y-4">
      <ScreenTitle
        icon={ShieldCheck}
        tone="violet"
        kicker="מערכת"
        title="מוכנות דגלים"
        detail="לכל דגל מופיע רק אם המשתנה קיים. הערך עצמו לא מוצג ולא נרשם."
      />
      {demoOn ? (
        <Glass className="p-4 text-sm">
          <Pill tone="gold">הדגמה מקומית</Pill>
          <p className="mt-2">OFFICE_LOCAL_DEMO דולק. זה לא מצב עלייה לאוויר.</p>
        </Glass>
      ) : null}
      <div className="grid gap-3">
        {checks.map((item) => (
          <Glass key={item.id} className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-black">{item.label}</h2>
              <Pill tone={item.ready ? "green" : "coral"}>{item.ready ? "מוכן" : "לא מוכן"}</Pill>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {item.flag}: {item.flagOn ? "דולק" : "כבוי"}. {item.note}
            </p>
            <ul className="mt-3 space-y-1 text-sm">
              {item.credentials.map((credential) => (
                <li key={credential.name} className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs">{credential.name}</span>
                  <Pill tone={credential.present ? "green" : "coral"}>{credential.present ? "קיים" : "חסר"}</Pill>
                </li>
              ))}
            </ul>
          </Glass>
        ))}
      </div>
    </div>
  );
}
