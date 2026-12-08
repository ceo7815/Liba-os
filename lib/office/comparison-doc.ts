import type { SaleDraft } from "@/lib/office/completeness";
import { priceAfter, type SaleFormExtras } from "@/lib/office/sale-form";

export function comparisonHtml(draft: SaleDraft): string {
  const extras: Partial<SaleFormExtras> = draft.extras ?? {};
  const prices = (extras.prices ?? [])
    .map((row) => {
      const after = priceAfter(row.before, row.discountPct);
      return `<tr><td>${esc(row.product)}</td><td>${esc(row.company)}</td><td>${esc(row.before)}</td><td>${esc(row.discountPct)}%</td><td>${after ?? "—"}</td></tr>`;
    })
    .join("");
  const oldRows = (extras.oldCovers ?? [])
    .map((row) => `<tr><td>${esc(row.coverage)}</td><td>${esc(row.company)}</td><td>${esc(row.sum)}</td><td>${esc(row.premium)}</td></tr>`)
    .join("");
  return `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>השוואה</title>
<style>
body{font-family:Rubik,Arial,sans-serif;margin:0;background:#f6f4ef;color:#1a1204}
main{max-width:800px;margin:24px auto;background:#fff;border-radius:28px;padding:28px}
h1{margin:0 0 8px;font-size:28px}
.note{background:#fff4cc;border-radius:16px;padding:12px;font-size:13px}
table{width:100%;border-collapse:collapse;margin-top:12px}
th,td{border-bottom:1px solid #eee;padding:8px;text-align:right}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:16px}
@media(max-width:700px){.cols{grid-template-columns:1fr}}
</style></head><body><main>
<p class="note">מבנה משוער של דוח השוואה. אין קובץ דוגמה של הדס. לא נשלח ללקוח.</p>
<h1>השוואת כיסוי</h1>
<p>${esc(draft.primaryName)} · המלצה: ${esc(draft.decision)}</p>
<div class="cols">
<section><h2>קיים</h2><table><thead><tr><th>כיסוי</th><th>חברה</th><th>סכום</th><th>פרמיה</th></tr></thead><tbody>${oldRows}</tbody></table>
<p>סה״כ ישן: ${esc(draft.oldMonthly)}</p></section>
<section><h2>מוצע</h2><table><thead><tr><th>מוצר</th><th>חברה</th><th>לפני</th><th>הנחה</th><th>אחרי</th></tr></thead><tbody>${prices}</tbody></table>
<p>סה״כ חדש: ${esc(extras.newMonthly || String(draft.selectedPremium ?? ""))}</p>
<p>${esc(extras.meetingNotes || "")}</p></section>
</div>
<p>המחיר הוא אומדן עד אישור החברה. אין הבטחת קבלה.</p>
</main></body></html>`;
}

function esc(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function downloadHtml(filename: string, html: string) {
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
