"use client";

import { useState } from "react";
import { FileSpreadsheet } from "lucide-react";
import { Glass, ScreenTitle } from "@/components/office/chrome";
import { previewOfficeCsv, type ImportPreview } from "@/lib/office/import-rows";

const SAMPLE_DEALS = `ישות,חודש,נציג,לקוח,תעודת זהות,סוג,תאריך,סכום כולל מע״מ,פרמיה חודשית,מקור,מערכת,סטטוס חשבונית
שמש,2026-12,שלו,נועה ברק,1234,פדיון,2026-12-03,11800,,מערכת,ייבוא,תואם`;

const SAMPLE_BALANCES = `ישות,נציג,לקוח,תעודת זהות,תאריך פתיחה,סכום,נגבה,סומן שולם
ליבה,שלו,יעל דהן,6060,2026-07-20,3200,2800,כן`;

export function ImportScreen() {
  const [deals, setDeals] = useState(SAMPLE_DEALS);
  const [balances, setBalances] = useState(SAMPLE_BALANCES);
  const [preview, setPreview] = useState<ImportPreview | null>(null);

  return (
    <div className="space-y-4">
      <ScreenTitle
        icon={FileSpreadsheet}
        tone="green"
        kicker="מערכת"
        title="ייבוא יבש"
        detail="בודק עסקאות ויתרות מקובץ מופרד בפסיקים. אין כתיבה למסד, ואין שימוש בפענוח האקסל של מדדי ה-KPI."
      />
      <Glass className="grid gap-3 p-4">
        <label className="text-sm font-bold" htmlFor="office-deals">
          עסקאות
        </label>
        <textarea id="office-deals" className="min-h-28 rounded-2xl border bg-background p-3 text-sm" value={deals} onChange={(event) => setDeals(event.target.value)} />
        <label className="text-sm font-bold" htmlFor="office-balances">
          יתרות
        </label>
        <textarea id="office-balances" className="min-h-28 rounded-2xl border bg-background p-3 text-sm" value={balances} onChange={(event) => setBalances(event.target.value)} />
        <button
          type="button"
          className="w-fit rounded-full bg-foreground px-4 py-2 text-sm font-bold text-background"
          onClick={() => setPreview(previewOfficeCsv(deals, balances))}
        >
          הרצה יבשה
        </button>
      </Glass>
      {preview ? (
        <Glass className="p-4 text-sm">
          <p>
            {preview.deals.length} עסקאות תקינות, {preview.balances.length} יתרות תקינות, {preview.duplicateDeals + preview.duplicateBalances} כפילויות.
          </p>
          {preview.deals.some((row) => row.idLast4.length !== 4) ? null : (
            <p className="mt-1 text-muted-foreground">נשמרות רק ארבע ספרות אחרונות. מספר מלא לא נשמר.</p>
          )}
          {preview.issues.length === 0 ? (
            <p className="mt-2">אין שגיאות.</p>
          ) : (
            <ul className="mt-2 space-y-1">
              {preview.issues.map((issue, index) => (
                <li key={`${issue.sheet}-${issue.row}-${index}`}>
                  {issue.sheet}, שורה {issue.row}: {issue.message}
                </li>
              ))}
            </ul>
          )}
        </Glass>
      ) : null}
    </div>
  );
}
