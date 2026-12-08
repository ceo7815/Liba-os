"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Glass, Pill } from "@/components/office/chrome";
import { loadLock, loadMonth, saveLock, saveMonth } from "@/components/office/session";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CountUp } from "@/components/ui/count-up";
import { formatIls } from "@/lib/format/numbers";
import {
  applyApproval,
  buildMonthReport,
  presentReport,
  withdrawApproval,
  progressFor,
  type LockState,
} from "@/lib/office/commission";
import { maskId } from "@/lib/office/mask";
import { personaById, can } from "@/lib/office/roles";
import { REP_LABEL, SOURCE_ROWS } from "@/lib/office/seed";
import { bookedFromLines, monthCollection } from "@/lib/office/tieout";
import type { Entity } from "@/lib/office/types";

const MONTHS = ["2026-12", "2026-11"];

export function CommissionsScreen() {
  const params = useSearchParams();
  const persona = personaById(params.get("as"));
  const entity: Entity = params.get("entity") === "shemesh" ? "shemesh" : "liba";
  const [month, setMonth] = useState("2026-12");
  const [lock, setLock] = useState<LockState>({ shai: false, nadav: false, locked: false });
  const [confirm, setConfirm] = useState<"shai" | "nadav" | null>(null);

  const report = useMemo(
    () => presentReport(buildMonthReport(SOURCE_ROWS, entity, month), persona),
    [entity, month, persona],
  );
  const progress = progressFor(report.lines, persona);

  function openMonth(next: string) {
    setMonth(next);
    saveMonth(next);
    setLock(loadLock(entity, next));
  }

  function approve(who: "shai" | "nadav") {
    const next = applyApproval(lock, who);
    setLock(next);
    saveLock(entity, month, next);
    setConfirm(null);
  }

  const who = persona.id === "nadav" ? "nadav" : persona.id === "shai" ? "shai" : null;

  useEffect(() => {
    const saved = loadMonth();
    setMonth(saved);
    setLock(loadLock(entity, saved));
  }, [entity]);

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground">אימות מול שורות מקור</p>
          <h1 className="mt-1 text-2xl font-semibold">
            {can(persona, "see_all_rows") ? "מסך אימות" : "מסך עמלות"} · עמלות {entity === "liba" ? "ליבה" : "שמש"}
          </h1>
        </div>
        <div className="flex gap-2">
          {MONTHS.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={month === item}
              onClick={() => openMonth(item)}
              className={`rounded-full px-3 py-1.5 text-sm font-semibold ${month === item ? "bg-[#1d1d1f] text-white" : "bg-white/80"}`}
            >
              {item === "2026-12" ? "דצמבר 2026" : "נובמבר 2026"}
            </button>
          ))}
        </div>
      </header>

      {report.showOverride && report.specPersonalMatch && report.specOverrideMatch ? (
        <Glass className="flex flex-wrap items-center gap-2">
          <Pill tone="ok">תואם לדוגמה באפיון</Pill>
          <span className="text-sm">דורון 6,576.27 ₪. עמלת העל 1,661.01 ₪.</span>
        </Glass>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-3">
        <Glass>
          <p className="text-[11px] text-muted-foreground">{can(persona, "see_all_rows") ? "עמלות הנציגים" : "העמלה שלי"}</p>
          <p className="mt-2 text-3xl"><CountUp value={report.personalTotal} text={formatIls} /></p>
          {!can(persona, "see_all_rows") && report.personalTotal > 0 ? <p className="mt-2 text-sm font-semibold">כל הכבוד</p> : null}
        </Glass>
        {report.showOverride && report.override ? (
          <Glass>
            <p className="text-[11px] text-muted-foreground">עמלת על · החברה משלמת</p>
            <p className="mt-2 text-3xl"><CountUp value={report.override.total} text={formatIls} /></p>
            <p className="mt-1 text-xs text-muted-foreground">בסיס {formatIls(report.override.baseGross)}</p>
          </Glass>
        ) : persona.repKey ? (
          <Glass>
            <p className="text-[11px] text-muted-foreground">גבייה שנכנסה לחישוב</p>
            <p className="mt-2 text-3xl"><CountUp value={progress?.gross ?? 0} text={formatIls} /></p>
          </Glass>
        ) : (
          <Glass>
            <p className="text-[11px] text-muted-foreground">שורות עם פער מול האקסל</p>
            <p className="mt-2 text-3xl">{report.lines.filter((line) => line.gap).length}</p>
          </Glass>
        )}
        <Glass>
          <p className="text-[11px] text-muted-foreground">נעילת החודש</p>
          <p className="mt-2 text-lg font-semibold">{lock.locked ? "נעול" : "פתוח"}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            שי {lock.shai ? "אישר" : "טרם"} · נדב {lock.nadav ? "אישר" : "טרם"}
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            גבייה בחודש {formatIls(can(persona, "see_all_rows") ? monthCollection(entity, month) : bookedFromLines(report.lines))}
          </p>
        </Glass>
      </div>

      {progress ? (
        <Glass>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">ההתקדמות שלך</h2>
            {progress.flatLabel ? <Pill tone="sun">{progress.flatLabel}</Pill> : null}
          </div>
          {progress.nextAt ? (
            <>
              <div
                className="mt-3 h-2 overflow-hidden rounded-full bg-[#f2f2f4]"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={progress.nextAt}
                aria-valuenow={Math.min(progress.gross, progress.nextAt)}
                aria-label="התקדמות למדרגה הבאה"
              >
                <div className="h-full rounded-full bg-[#ffb000]" style={{ width: `${Math.min(100, (progress.gross / progress.nextAt) * 100)}%` }} />
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                עוד {formatIls(progress.remaining ?? 0)} לגבייה של {formatIls(progress.nextAt)} ואז {progress.nextRateLabel}
              </p>
            </>
          ) : null}
        </Glass>
      ) : null}

      <Glass className="overflow-x-auto">
        <table className="w-full min-w-[52rem] text-right text-sm" aria-label="עסקאות העמלה">
          <thead className="text-[11px] text-muted-foreground">
            <tr>
              <th className="px-2 py-2 font-medium">שם הלקוח</th>
              {can(persona, "see_all_rows") ? <th className="px-2 py-2 font-medium">נציג</th> : null}
              <th className="px-2 py-2 font-medium">תעודת זהות</th>
              <th className="px-2 py-2 font-medium">סכום שנגבה כולל מע״מ</th>
              <th className="px-2 py-2 font-medium">סכום לפני מע״מ</th>
              <th className="px-2 py-2 font-medium">המדרגה</th>
              <th className="px-2 py-2 font-medium">האחוז</th>
              <th className="px-2 py-2 font-medium">העמלה על העסקה</th>
              {can(persona, "see_all_rows") ? <th className="px-2 py-2 font-medium">שורת מקור</th> : null}
            </tr>
          </thead>
          <tbody>
            {report.lines.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-2 py-8 text-center text-muted-foreground">אין שורות בישות ובחודש האלה.</td>
              </tr>
            ) : null}
            {report.lines.map((line) => (
              <tr key={line.rowId} className="border-t border-black/5 align-top" style={{ contentVisibility: "auto", containIntrinsicSize: "auto 64px" }}>
                <td className="px-2 py-3 font-medium">{line.customer}</td>
                {can(persona, "see_all_rows") ? <td className="px-2 py-3">{REP_LABEL[line.repKey]}</td> : null}
                <td className="px-2 py-3" dir="ltr">{maskId(line.idLast4)}</td>
                <td className="px-2 py-3">{line.kind === "insurance" ? "—" : formatIls(line.grossInclVat)}</td>
                <td className="px-2 py-3">{formatIls(line.netExVat)}</td>
                <td className="px-2 py-3">{line.reason.includes("מדרגה") ? "שולית" : "קבועה"}</td>
                <td className="px-2 py-3">{line.rateLabel}</td>
                <td className="px-2 py-3 font-semibold">{formatIls(line.commission)}</td>
                {can(persona, "see_all_rows") ? <td className="px-2 py-3">
                  <p>{line.sourceRef}</p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    <Pill tone={line.invoiceStatus === "matched" ? "ok" : line.invoiceStatus === "mismatch" ? "bad" : "neutral"}>
                      {line.invoiceStatus === "matched" ? "תואם" : line.invoiceStatus === "mismatch" ? "פער" : "בלי חשבונית"}
                    </Pill>
                    {line.gap ? <Pill tone="warn">פער מול האקסל {formatIls(line.gap)}</Pill> : null}
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">{line.reason}</p>
                </td> : null}
              </tr>
            ))}
          </tbody>
        </table>
      </Glass>

      {report.showOverride && report.override ? (
        <Glass>
          <h2 className="font-semibold">פירוט עמלת העל</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {report.override.slices.map((slice) => (
              <li key={slice.rate} className="flex justify-between gap-3">
                <span>{formatIls(slice.gross)} ב־{Math.round(slice.rate * 100)}%</span>
                <span className="font-semibold">{formatIls(slice.commission)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">{report.override.note}</p>
        </Glass>
      ) : null}

      {report.canApprove && who ? (
        <button
          type="button"
          disabled={lock.locked || lock[who]}
          onClick={() => setConfirm(who)}
          className="h-11 scroll-mb-28 rounded-full bg-[#1d1d1f] px-5 text-sm font-semibold text-white disabled:opacity-40"
        >
          {lock.locked ? "החודש נעול" : who === "shai" ? "אישור שי" : "אישור נדב"}
        </button>
      ) : persona.role === "controller" ? (
        <p className="text-sm text-muted-foreground">רעות רואה את החודש ומבקרת. הנעילה עצמה היא של שי ושל נדב.</p>
      ) : null}
      {who && lock[who] && !lock.locked ? (
        <button
          type="button"
          className="h-11 rounded-full bg-white px-5 text-sm font-semibold"
          onClick={() => {
            const next = withdrawApproval(lock, who);
            setLock(next);
            saveLock(entity, month, next);
          }}
        >
          בטל את האישור שלי
        </button>
      ) : null}

      <Dialog open={confirm != null} onOpenChange={(open) => !open && setConfirm(null)}>
        <DialogContent className="text-right">
          <DialogHeader>
            <DialogTitle>לאשר את דוח {month}?</DialogTitle>
            <DialogDescription>
              אחרי ששי ונדב מאשרים שניהם, אי אפשר לפתוח את החודש. עד אז כל אחד יכול לבטל רק את האישור שלו. בהדגמה זה נשמר בדפדפן הזה בלבד.
            </DialogDescription>
          </DialogHeader>
          <button type="button" onClick={() => confirm && approve(confirm)} className="h-11 rounded-full bg-[#1d1d1f] text-sm font-semibold text-white">
            אשר ונעל אם שניהם אישרו
          </button>
        </DialogContent>
      </Dialog>
    </>
  );
}
