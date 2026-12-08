"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Shield } from "lucide-react";
import { Glass, Pill, ScreenTitle } from "@/components/office/chrome";
import { DataGate, PhaseTools, useDemoPhase } from "@/components/office/states";
import { formatIls } from "@/lib/format/numbers";
import { harHabituah } from "@/lib/office/adapters";
import { coveragePortfolio } from "@/lib/office/coverage";
import { parseHarHabituah, type HarPolicy } from "@/lib/office/har-habituah-import";
import { maskId } from "@/lib/office/mask";
import type { Entity } from "@/lib/office/types";

export function CoverageScreen() {
  const params = useSearchParams();
  const entity: Entity = params.get("entity") === "shemesh" ? "shemesh" : "liba";
  const query = params.toString();
  const salesHref = query ? `/office/sales?${query}` : "/office/sales";
  const gate = useDemoPhase(entity);
  const [authorized, setAuthorized] = useState(true);
  const [imported, setImported] = useState<HarPolicy[] | null>(null);
  const [importNotes, setImportNotes] = useState<string[]>([]);
  const [exportText, setExportText] = useState("");
  const book = coveragePortfolio(authorized);
  const viaAdapter = harHabituah.existingCovers(authorized);

  if (entity !== "liba") {
    return (
      <Glass>
        <h1 className="text-xl font-semibold">הר הביטוח שייך לתיק הביטוח של ליבה</h1>
        <p className="mt-2 text-sm text-muted-foreground">פדיונות של שמש לא נכנסים לתיק הזה. עוברים לליבה מהבורר.</p>
      </Glass>
    );
  }

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <ScreenTitle icon={Shield} tone="violet" kicker={viaAdapter.message} title={`כיסוי קיים · ${maskId(book.idLast4)}`} />
        <div className="flex items-center gap-3">
          <PhaseTools onFail={gate.fail} />
          <button type="button" className="rounded-full bg-white/80 px-3 py-1.5 text-xs font-semibold" onClick={() => setAuthorized((value) => !value)}>
            {authorized ? "עם הרשאה" : "בלי הרשאה"}
          </button>
        </div>
      </header>
      <Glass className="grid gap-2 p-4">
        <label className="text-sm font-bold" htmlFor="har-export">ייצוא הר הביטוח</label>
        <textarea id="har-export" className="min-h-24 rounded-2xl border bg-background p-3 text-sm" placeholder="חברה,מספר פוליסה,סוג מוצר,תחום,פרמיה,סוג פרמיה" value={exportText} onChange={(event) => setExportText(event.target.value)} />
        <button
          type="button"
          className="w-fit rounded-full bg-foreground px-4 py-2 text-sm font-bold text-background"
          onClick={() => {
            const parsed = parseHarHabituah(exportText);
            setImported(parsed.policies);
            setImportNotes([...parsed.issues, ...parsed.duplicates]);
          }}
        >
          קרא את הייצוא
        </button>
        {importNotes.map((note) => <p key={note} className="text-sm">{note}</p>)}
        {imported?.map((policy) => (
          <p key={`${policy.company}-${policy.policyNumber}`} className="text-sm">
            {policy.company} · {policy.kind} · {formatIls(policy.monthlyPremium)} בחודש
          </p>
        ))}
      </Glass>
      <DataGate phase={gate.phase} onRetry={gate.retry} empty={!authorized && !imported} emptyTitle="אין תיק מהר הביטוח" emptyDetail={book.message}>
        <section className="kpi-hero kpi-cube p-5">
          <p className="text-[11px] font-semibold">{book.customer}</p>
          <p className="mt-2 text-3xl">{book.policies.length} פוליסות לדוגמה</p>
          <p className="mt-2 text-sm">אותו תיק מזין את ההשוואה במסך המכירה.</p>
        </section>
        <div className="grid gap-3 lg:grid-cols-2">
          {book.policies.map((policy) => (
            <Glass key={policy.id}>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-semibold">{policy.company}</h2>
                <Pill>{policy.kind}</Pill>
              </div>
              <p className="mt-3 text-2xl font-semibold">{formatIls(policy.sum)}</p>
              <p className="mt-1 text-sm text-muted-foreground">{formatIls(policy.monthlyPremium)} בחודש</p>
            </Glass>
          ))}
        </div>
        <Glass>
          <h2 className="font-semibold">פערים וכפילויות</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {book.gaps.map((gap) => <li key={gap}><Pill tone="warn">פער</Pill> {gap}</li>)}
            {book.duplicates.map((item) => <li key={item}><Pill tone="bad">כפל</Pill> {item}</li>)}
          </ul>
          <Link href={salesHref} className="mt-4 inline-flex h-10 items-center rounded-full bg-[#1d1d1f] px-4 text-sm font-semibold text-white">
            פתח בהשוואת המכירה
          </Link>
        </Glass>
      </DataGate>
    </>
  );
}
