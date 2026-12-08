import { TARGETS } from "@/lib/office/seed";
import { FUNNEL } from "@/lib/office/ops";
import { monthCollection } from "@/lib/office/tieout";

export type WeeklyReport = {
  title: string;
  when: string;
  lines: string[];
};

export function buildWeeklyReport(): WeeklyReport {
  const lines = [
    `ליבה: גבייה ${nis(monthCollection("liba"))} מתוך יעד ${nis(TARGETS.liba.target)}.`,
    `שמש: גבייה ${nis(monthCollection("shemesh"))} מתוך יעד ${nis(TARGETS.shemesh.target)}.`,
    ...FUNNEL.map((row) => `${row.name}: ${row.dials} חיוגים, ${row.answers} מענים, ${row.sales} מכירות. ${row.stuck}`),
    "הגבייה כאן היא אותה גבייה שבמסך הבית ובמסך האימות.",
  ];
  return {
    title: "דוח שבועי לשי, לנדב ולדורון",
    when: "יום ראשון 08:00 · תצוגה בלבד",
    lines,
  };
}

export function weeklyHtml(report: WeeklyReport = buildWeeklyReport()): string {
  const items = report.lines.map((line) => `<li>${escapeHtml(line)}</li>`).join("");
  return `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>${escapeHtml(report.title)}</title>
<style>body{font-family:Rubik,Arial,sans-serif;background:#f6f4ef;color:#1d1d1f;margin:0;padding:24px}article{max-width:640px;margin:auto;background:#fff;border-radius:24px;padding:24px}h1{font-size:22px} .banner{background:#fff4cc;border-radius:16px;padding:12px;font-size:13px}</style></head>
<body><article><p class="banner">זהו מייל לדוגמה. המערכת לא שולחת אותו.</p><h1>${escapeHtml(report.title)}</h1><p>${escapeHtml(report.when)}</p><ul>${items}</ul></article></body></html>`;
}

function nis(value: number): string {
  return value.toLocaleString("he-IL");
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
