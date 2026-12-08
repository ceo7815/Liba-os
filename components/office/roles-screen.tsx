"use client";

import { Glass, Pill } from "@/components/office/chrome";
import { can, PERSONAS, type OfficeCapability, type OfficePersona } from "@/lib/office/roles";

const ROWS: { id: OfficeCapability; label: string }[] = [
  { id: "see_all_rows", label: "כל הנציגים" },
  { id: "see_override", label: "עמלת על" },
  { id: "approve_lock", label: "אישור נעילת חודש" },
  { id: "audit", label: "יומן ביקורת" },
  { id: "see_company_profit", label: "רווח החברה" },
  { id: "collections", label: "יתרות" },
  { id: "sales", label: "טופס מכירה" },
  { id: "redemptions", label: "פדיונות" },
];

function mark(persona: OfficePersona, capability: OfficeCapability) {
  return can(persona, capability);
}

export function RolesScreen() {
  return (
    <>
      <header>
        <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground">סעיף 2 באפיון</p>
        <h1 className="mt-1 text-2xl font-semibold">משתמשים והרשאות</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          שי, נדב ורעות רואים את שתי הישויות. דורון רואה את עמלת העל שלו. נציג רואה רק את השורות שלו, ועמלת העל לא מגיעה למסך שלו.
        </p>
      </header>
      <Glass className="overflow-x-auto">
        <table className="w-full min-w-[40rem] text-right text-sm">
          <thead>
            <tr className="text-[11px] text-muted-foreground">
              <th className="px-2 py-2 font-medium">יכולת</th>
              {PERSONAS.map((persona) => (
                <th key={persona.id} className="px-2 py-2 font-medium">
                  {persona.name}
                  <span className="mt-1 block font-normal">{persona.roleLabel}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => (
              <tr key={row.id} className="border-t border-black/5">
                <th className="px-2 py-3 text-right font-medium">{row.label}</th>
                {PERSONAS.map((persona) => (
                  <td key={persona.id} className="px-2 py-3 text-center">
                    {mark(persona, row.id) ? <Pill tone="ok">כן</Pill> : <Pill>לא</Pill>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Glass>
      <Glass>
        <h2 className="text-base font-semibold">איך זה יישב על המשתמשים האמיתיים</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          אחרי החלת המיגרציה, כל אדם מקבל שורת <span dir="ltr">mgmt_memberships</span> עם ישות ותפקיד. בורר התפקיד כאן הוא רק להדגמה, והוא לא נכנס לחשבון של אדם אחר.
        </p>
      </Glass>
    </>
  );
}
