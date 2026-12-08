"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Scale } from "lucide-react";
import { fieldClass, Glass, ScreenTitle } from "@/components/office/chrome";
import { formatIls } from "@/lib/format/numbers";
import { personaById } from "@/lib/office/roles";
import {
  loadTariffBook,
  NEEDS_TARIFF,
  saveTariffBook,
  TARIFF_COLUMNS,
  type TariffBook,
  type TariffColumn,
  type TariffRow,
} from "@/lib/office/tariff";

const FAMILIES: { id: TariffRow["family"]; title: string }[] = [
  { id: "life", title: "ביטוח חיים, ריסק, סכום 1,000,000 ₪, גבר" },
  { id: "critical", title: "מחלות קשות, סכום 200,000 ₪, גבר" },
  { id: "disability", title: "נכות" },
  { id: "accident", title: "מוות מתאונה" },
];

export function TariffScreen() {
  const params = useSearchParams();
  const persona = personaById(params.get("as"));
  const editable = persona.role === "principal" || persona.role === "partner";
  const [book, setBook] = useState<TariffBook>(() => loadTariffBook());

  function setCell(rowId: string, column: TariffColumn, raw: string) {
    const next: TariffBook = {
      ...book,
      edited: true,
      rows: book.rows.map((row) => {
        if (row.id !== rowId) return row;
        const parsed = Number(raw);
        const cells = { ...row.cells, [column]: raw.trim() === "" || !Number.isFinite(parsed) ? null : parsed };
        return { ...row, cells };
      }),
    };
    setBook(next);
    saveTariffBook(next);
  }

  return (
    <>
      <header>
        <ScreenTitle icon={Scale} kicker="תעריפון מהיר" title="השוואת חברות" />
        <p className="mt-2 text-sm text-muted-foreground">
          גרסה {book.version}, בתוקף עד {book.validUntil}. {book.source}.
          {book.edited ? " הטיוטה נשמרת רק בדפדפן הזה." : " תא ריק הוא תא שלא נקרא."}
        </p>
      </header>
      {FAMILIES.map((family) => (
        <Glass key={family.id}>
          <h2 className="font-semibold">{family.title}</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[40rem] text-right text-sm" aria-label={family.title}>
              <thead className="text-[11px] text-muted-foreground">
                <tr>
                  <th className="px-2 py-2 font-medium">חברה</th>
                  <th className="px-2 py-2 font-medium">מוצר</th>
                  {TARIFF_COLUMNS.map((column) => (
                    <th key={column.id} className="px-2 py-2 font-medium">{column.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {book.rows.filter((row) => row.family === family.id).map((row) => (
                  <tr key={row.id} className="border-t border-black/5" style={{ contentVisibility: "auto", containIntrinsicSize: "auto 72px" }}>
                    <td className="px-2 py-2">{row.company}</td>
                    <td className="px-2 py-2">{row.product}</td>
                    {TARIFF_COLUMNS.map((column) => {
                      const value = row.cells[column.id];
                      return (
                        <td key={column.id} className="px-2 py-2">
                          {editable ? (
                            <input
                              className={fieldClass}
                              dir="ltr"
                              inputMode="decimal"
                              aria-label={`${row.company} ${row.product} ${column.label}`}
                              value={value ?? ""}
                              placeholder={NEEDS_TARIFF}
                              onChange={(event) => setCell(row.id, column.id, event.target.value)}
                            />
                          ) : (
                            <span>{value == null ? NEEDS_TARIFF : formatIls(value)}</span>
                          )}
                          {value == null ? <span className="mt-1 block text-[11px] text-muted-foreground">{NEEDS_TARIFF}</span> : <span className="sr-only">{formatIls(value)}</span>}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Glass>
      ))}
    </>
  );
}
