"use client";

import { useSearchParams } from "next/navigation";
import { WalletCards } from "lucide-react";
import { Glass, Pill, ScreenTitle } from "@/components/office/chrome";
import { CountUp } from "@/components/ui/count-up";
import { formatIls } from "@/lib/format/numbers";
import { maskId } from "@/lib/office/mask";
import { personaById } from "@/lib/office/roles";
import { ageDays, balanceBucket, isOpenBalance, REP_LABEL } from "@/lib/office/seed";
import { visibleBalances } from "@/lib/office/visibility";
import type { BalanceRow, Entity } from "@/lib/office/types";

function view(row: BalanceRow) {
  const age = ageDays(row.openedOn);
  const mismatch = row.markedPaid && row.collected !== row.amount;
  return { age, mismatch, closed: !isOpenBalance(row), bucket: balanceBucket(row.openedOn) };
}

export function CollectionsScreen() {
  const params = useSearchParams();
  const persona = personaById(params.get("as"));
  const entity: Entity = params.get("entity") === "shemesh" ? "shemesh" : "liba";
  const rows = visibleBalances(persona, entity);
  const open = rows.filter((row) => isOpenBalance(row));
  const over = open.filter((row) => balanceBucket(row.openedOn) === "over");
  const under = open.filter((row) => balanceBucket(row.openedOn) === "within");

  return (
    <>
      <header>
        <ScreenTitle icon={WalletCards} tone="coral" kicker="סעיף 5" title={`דוח יתרות ${entity === "liba" ? "ליבה" : "שמש"}`} />
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          שורה שסומנה שולם והסכום לא תואם נשארת לבדיקה ולא נסגרת. הייבוא כאן הוא דוגמה, בלי לגעת במפרשרי האקסל הקיימים.
        </p>
      </header>
      <div className="grid gap-3 sm:grid-cols-2">
        <Bucket title="מעל 90 יום" rows={over} tone="bad" />
        <Bucket title="עד 90 יום" rows={under} tone="sun" />
      </div>
    </>
  );
}

function Bucket({ title, rows, tone }: { title: string; rows: BalanceRow[]; tone: "bad" | "sun" }) {
  const total = rows.reduce((sum, row) => sum + (row.amount - row.collected), 0);
  return (
    <Glass>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{title}</h2>
        <Pill tone={tone}><CountUp value={total} text={formatIls} /> פתוח</Pill>
      </div>
      <ul className="mt-4 space-y-3">
        {rows.length === 0 ? <li className="text-sm text-muted-foreground">אין יתרה פתוחה.</li> : null}
        {rows.map((row) => {
          const item = view(row);
          return (
            <li key={row.id} className="rounded-2xl bg-white/70 p-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{row.customer}</p>
                  <p className="text-xs text-muted-foreground" dir="ltr">{maskId(row.idLast4)} · {REP_LABEL[row.repKey]}</p>
                </div>
                <p className="font-semibold">{formatIls(row.amount - row.collected)}</p>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                <Pill>{item.age} ימים</Pill>
                {item.mismatch ? <Pill tone="bad">סומן שולם והסכום לא תואם</Pill> : <Pill tone="warn">פתוח</Pill>}
              </div>
            </li>
          );
        })}
      </ul>
    </Glass>
  );
}
