"use client";

import { Glass, Pill } from "@/components/office/chrome";
import { formatIls } from "@/lib/format/numbers";
import { costFromPayrollRow, SAMPLE_PAYROLL_ROWS } from "@/lib/office/employer-cost";
import { HOLIDAYS, HOLIDAY_APPROVAL } from "@/lib/office/holidays";
import { weeklyHtml } from "@/lib/office/weekly";

export function WeeklyScreen() {
  const html = weeklyHtml();
  return (
    <>
      <header>
        <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground">יום ראשון 08:00 · אין שליחה</p>
        <h1 className="mt-1 text-2xl font-semibold">דוח שבועי</h1>
      </header>
      <Glass>
        <Pill tone="warn">הכפתור לא קיים. המייל לא יוצא.</Pill>
        <iframe title="תצוגת מייל שבועי" className="mt-3 h-96 w-full rounded-2xl bg-white" srcDoc={html} />
      </Glass>
    </>
  );
}

export function CostsScreen() {
  const lines = SAMPLE_PAYROLL_ROWS.map(costFromPayrollRow);
  return (
    <>
      <header>
        <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground">קריאה מפלט שכר · המנוע לא רץ ולא השתנה</p>
        <h1 className="mt-1 text-2xl font-semibold">עלות מעביד</h1>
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
  const upcoming = HOLIDAYS.filter((row) => row.date >= "2026-12-08").slice(0, 12);
  return (
    <>
      <header>
        <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground">{HOLIDAY_APPROVAL}</p>
        <h1 className="mt-1 text-2xl font-semibold">לוח חגים</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">ימים טובים בישראל לשנים 2026 ו־2027, מלוח עברי. החסימה בחייגן ובנקודות המגע פעילה, ומסומנת כממתינה לאישור שי.</p>
      </header>
      <ul className="grid gap-2">
        {upcoming.map((row) => (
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
