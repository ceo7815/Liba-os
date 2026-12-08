"use client";

import { useSearchParams } from "next/navigation";
import { Glass, Pill } from "@/components/office/chrome";
import { maskId } from "@/lib/office/mask";
import {
  BACKUPS,
  LEAD_SOURCES,
  LEAVER_CHECKS,
  NUMBERS,
  canRestore,
  distribute,
  morningBrief,
  visibleActions,
  visibleFunnel,
} from "@/lib/office/ops";
import { personaById } from "@/lib/office/roles";
import type { Entity } from "@/lib/office/types";
import type { LiveOfficeSlice } from "@/lib/office/live";

function usePersonaEntity() {
  const params = useSearchParams();
  const persona = personaById(params.get("as"));
  const entity: Entity = params.get("entity") === "shemesh" ? "shemesh" : "liba";
  return { persona, entity };
}

export function TeamScreen() {
  const { persona } = usePersonaEntity();
  const rows = visibleFunnel(persona);
  const brief = morningBrief(persona);
  return (
    <>
      <header>
        <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground">תדריך בוקר · בלי עמלת על</p>
        <h1 className="mt-1 text-2xl font-semibold">הצוות היום</h1>
      </header>
      <Glass>
        <h2 className="font-semibold">מה לעשות היום</h2>
        <ul className="mt-3 space-y-2 text-sm leading-6">
          {brief.map((line) => <li key={line}>{line}</li>)}
        </ul>
      </Glass>
      <div className="grid gap-3 lg:grid-cols-3">
        {rows.map((row) => (
          <Glass key={row.repKey}>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-semibold">{row.name}</h2>
              {row.badge ? <Pill tone="sun">{row.badge}</Pill> : null}
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div><dt className="text-muted-foreground">חיוגים</dt><dd>{row.dials}</dd></div>
              <div><dt className="text-muted-foreground">מענים</dt><dd>{row.answers}</dd></div>
              <div><dt className="text-muted-foreground">פגישות</dt><dd>{row.meetings}</dd></div>
              <div><dt className="text-muted-foreground">מכירות</dt><dd>{row.sales}</dd></div>
            </dl>
            <p className="mt-3 text-sm text-muted-foreground">{row.stuck}</p>
          </Glass>
        ))}
      </div>
    </>
  );
}

export function NumbersScreen({ live }: { live: LiveOfficeSlice | null }) {
  const { persona } = usePersonaEntity();
  const rows = NUMBERS.filter((row) => persona.repKey == null || persona.role !== "rep" || row.repKey === persona.repKey);
  return (
    <>
      <header>
        <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground">המספר שייך לחברה</p>
        <h1 className="mt-1 text-2xl font-semibold">מספרים עסקיים</h1>
      </header>
      {live ? (
        <Glass>
          <p className="text-sm">קריאת אמת: {live.calls} שיחות שמורות, {live.cdrReceipts} קבלות CDR. {live.note}</p>
        </Glass>
      ) : (
        <Glass><p className="text-sm text-muted-foreground">קריאת אמת כבויה. המספרים כאן הם דוגמה.</p></Glass>
      )}
      <div className="grid gap-3 md:grid-cols-3">
        {rows.map((row) => (
          <Glass key={row.repKey}>
            <h2 className="font-semibold">{row.name}</h2>
            <p className="mt-2 text-lg" dir="ltr">{row.phone}</p>
            <p className="mt-2 text-sm text-muted-foreground">{row.recordings} הקלטות לדוגמה · {row.whatsapp ? "וואטסאפ עסקי" : "בלי וואטסאפ"}</p>
          </Glass>
        ))}
      </div>
      <Glass>
        <h2 className="font-semibold">כשנציג עוזב</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {LEAVER_CHECKS.map((item) => <li key={item}><Pill>{item}</Pill></li>)}
        </ul>
      </Glass>
    </>
  );
}

export function ActionsScreen() {
  const { persona, entity } = usePersonaEntity();
  const rows = visibleActions(persona, entity);
  return (
    <>
      <header>
        <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground">הפעולה הבאה · טיוטת השוואה, לא קובץ של הדס</p>
        <h1 className="mt-1 text-2xl font-semibold">תור פעולה</h1>
      </header>
      {rows.length === 0 ? (
        <Glass><h2 className="font-semibold">אין פעולות בישות הזו</h2></Glass>
      ) : (
        <ol className="grid gap-3">
          {rows.map((row, index) => (
            <Glass key={row.id}>
              <p className="text-[11px] text-muted-foreground">פעולה {index + 1} · {row.due}</p>
              <h2 className="mt-1 font-semibold">{row.customer} {maskId(row.idLast4)}</h2>
              <p className="mt-2 text-sm">{row.action}</p>
            </Glass>
          ))}
        </ol>
      )}
    </>
  );
}

export function LeadsScreen() {
  const { entity } = usePersonaEntity();
  const sources = LEAD_SOURCES.filter((source) => source.entity === entity);
  const total = sources.reduce((sum, source) => sum + source.leads, 0);
  const split = distribute(total, [3, 2, 2]);
  const names = ["שלו", "יועד", "דורון"];
  return (
    <>
      <header>
        <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground">מקור על כל ליד · חלוקה לפי קיבולת</p>
        <h1 className="mt-1 text-2xl font-semibold">מקורות ליד</h1>
      </header>
      {sources.length === 0 ? <Glass><p>אין מקורות בישות הזו.</p></Glass> : null}
      <div className="grid gap-3 sm:grid-cols-2">
        {sources.map((source) => (
          <Glass key={source.id}>
            <h2 className="font-semibold">{source.label}</h2>
            <p className="mt-2 text-3xl">{source.leads}</p>
          </Glass>
        ))}
      </div>
      <Glass>
        <h2 className="font-semibold">חלוקה לדוגמה, קיבולת 3 / 2 / 2</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {names.map((name, index) => <li key={name}>{name}: {split[index]} לידים</li>)}
        </ul>
      </Glass>
    </>
  );
}

export function BackupScreen() {
  const { persona } = usePersonaEntity();
  const allowed = canRestore(persona);
  return (
    <>
      <header>
        <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground">שמירה לשבע שנים · אין מחיקה מהמסך</p>
        <h1 className="mt-1 text-2xl font-semibold">גיבוי</h1>
      </header>
      <ul className="grid gap-3">
        {BACKUPS.map((point) => (
          <Glass key={point.id}>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-semibold">{point.kind === "daily" ? "עותק יומי" : "גיבוי רציף"}</h2>
              <time dateTime={point.at}>{point.at.slice(0, 16).replace("T", " ")}</time>
            </div>
          </Glass>
        ))}
      </ul>
      <button type="button" disabled={!allowed} className="h-11 rounded-full bg-[#1d1d1f] px-5 text-sm font-semibold text-white disabled:opacity-40">
        {allowed ? "שחזור חסום עד אישור תפעול" : "שחזור למנהל הראשי בלבד"}
      </button>
    </>
  );
}
