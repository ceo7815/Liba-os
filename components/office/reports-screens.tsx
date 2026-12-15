"use client";

import { CalendarDays, Send, WalletCards } from "lucide-react";
import { Glass, IconBadge, Pill, ScreenTitle } from "@/components/office/chrome";
import { formatIls } from "@/lib/format/numbers";
import { costFromPayrollRow, SAMPLE_PAYROLL_ROWS } from "@/lib/office/employer-cost";
import { HOLIDAYS } from "@/lib/office/holidays";
import { buildWeeklyReport } from "@/lib/office/weekly";

export function WeeklyScreen() {
  const report = buildWeeklyReport();
  return (
    <>
      <header>
        <ScreenTitle icon={Send} kicker="יום ראשון 08:00" title="דוח שבועי" detail="תצוגה בלבד. אין שליחה." />
      </header>
      <Glass>
        <IconBadge icon={Send} tone="sun" />
        <h2 className="mt-4 text-lg font-semibold">אין שליחה</h2>
        <p className="mt-2 text-sm text-muted-foreground">הכפתור לא קיים. המייל לא יוצא.</p>
        <p className="mt-1 text-sm text-muted-foreground">{report.when}</p>
      </Glass>
      <Glass>
        <h2 className="font-semibold">{report.title}</h2>
        <ul className="mt-3 space-y-2 text-sm leading-6">
          {report.lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </Glass>
    </>
  );
}

export function CostsScreen() {
  const lines = SAMPLE_PAYROLL_ROWS.map(costFromPayrollRow);
  return (
    <>
      <header>
        <ScreenTitle icon={WalletCards} tone="green" kicker="קריאה מפלט שכר · המנוע לא רץ ולא השתנה" title="עלות מעביד" />
      </header>
      <div className="grid gap-3">
        {lines.map((line) => (
          <Glass key={line.name}>
            <h2 className="font-semibold">{line.name}</h2>
            <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              <div><dt className="text-muted-foreground">שכר מהפלט</dt><dd>{formatIls(line.wage)}</dd></div>
              <div><dt className="text-muted-foreground">פנסיה מהפלט</dt><dd>{formatIls(line.pension)}</dd></div>
              <div><dt className="text-muted-foreground">עלויות ידועות נוספות</dt><dd>{formatIls(line.otherKnown)}</dd></div>
              <div><dt className="text-muted-foreground">סה״כ בפלט השכר</dt><dd>{formatIls(line.payrollTotal)}</dd></div>
              <div><dt className="text-muted-foreground">מה שאפשר להסביר</dt><dd>{formatIls(line.explained)}</dd></div>
              <div><dt className="text-muted-foreground">פער שלא ניתן לגזור</dt><dd>{formatIls(line.unexplained)}</dd></div>
            </dl>
            <ul className="mt-3 space-y-1">
              {line.flags.map((flag) => <li key={flag}><Pill tone="warn">{flag}</Pill></li>)}
            </ul>
          </Glass>
        ))}
      </div>
    </>
  );
}

export function HolidayScreen() {
  const rows = HOLIDAYS.slice().sort((a, b) => a.date.localeCompare(b.date) || a.name.localeCompare(b.name, "he"));
  return (
    <>
      <header>
        <ScreenTitle icon={CalendarDays} tone="coral" kicker="ממתין לאישור שי" title="לוח חגים" />
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">ימים טובים בישראל לשנים 2026 ו־2027, מלוח עברי. החסימה בחייגן ובנקודות המגע פעילה, ומסומנת כממתינה לאישור שי.</p>
      </header>
      <ul className="grid gap-2">
        {rows.map((row) => (
          <Glass key={`${row.date}-${row.name}`}>
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-semibold">{row.name}</h2>
              <time dateTime={row.date}>{row.date}</time>
            </div>
          </Glass>
        ))}
      </ul>
    </>
  );
}
