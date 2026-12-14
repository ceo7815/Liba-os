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
      {FAMILIES.map((family) => {
        const rows = book.rows.filter((row) => row.family === family.id);
        return (
          <Glass key={family.id}>
            <h2 className="font-semibold">{family.title}</h2>
            <ul className="mt-3 grid gap-3" aria-label={family.title}>
              {rows.map((row) => (
                <li key={row.id} className="rounded-2xl bg-white/70 p-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <p className="font-medium">{row.company}</p>
                    <p className="text-sm text-muted-foreground">{row.product}</p>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    {TARIFF_COLUMNS.map((column) => {
                      const value = row.cells[column.id];
                      return (
                        <label key={column.id} className="block min-w-0 text-sm">
                          <span className="text-[11px] font-medium text-muted-foreground">{column.label}</span>
                          {editable ? (
                            <input
                              className={`${fieldClass} mt-1`}
                              dir="ltr"
                              inputMode="decimal"
                              aria-label={`${row.company} ${row.product} ${column.label}`}
                              value={value ?? ""}
                              placeholder={NEEDS_TARIFF}
                              onChange={(event) => setCell(row.id, column.id, event.target.value)}
                            />
                          ) : (
                            <p className="mt-1 font-medium">{value == null ? NEEDS_TARIFF : formatIls(value)}</p>
                          )}
                          {value == null ? <span className="mt-1 block text-[11px] text-muted-foreground">{NEEDS_TARIFF}</span> : null}
                        </label>
                      );
                    })}
                  </div>
                </li>
              ))}
            </ul>
          </Glass>
        );
      })}
    </>
  );
}
