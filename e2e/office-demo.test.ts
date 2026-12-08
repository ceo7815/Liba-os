import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import test from "node:test";
import { chromium, type Browser, type Page } from "playwright-core";

const PORT = 3317;
const BASE = `http://127.0.0.1:${PORT}`;
const CHROME = process.env.CHROME_PATH || "/usr/local/bin/google-chrome";

async function waitForServer(child: ChildProcess): Promise<void> {
  const started = Date.now();
  while (Date.now() - started < 90_000) {
    if (child.exitCode != null) throw new Error("dev server exited");
    try {
      const response = await fetch(`${BASE}/office`);
      if (response.ok) return;
    } catch {
      // still booting
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error("dev server did not answer");
}

async function text(page: Page): Promise<string> {
  return page.locator("body").innerText();
}

test("the demo walk keeps override and entities apart", async () => {
  const child = spawn(
    "npm",
    ["run", "dev", "--", "--port", String(PORT)],
    {
      env: { ...process.env, OFFICE_LOCAL_DEMO: "1", NEXT_TELEMETRY_DISABLED: "1" },
      stdio: "ignore",
    },
  );
  let browser: Browser | null = null;
  try {
    await waitForServer(child);
    browser = await chromium.launch({
      executablePath: CHROME,
      headless: true,
      args: ["--no-sandbox", "--disable-dev-shm-usage"],
    });
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

    await page.goto(`${BASE}/office`, { waitUntil: "networkidle" });
    assert.match(await text(page), /שי בר־און/);
    assert.match(await text(page), /גבייה החודש/);

    await page.goto(`${BASE}/office/commissions?as=shai&entity=shemesh`, { waitUntil: "networkidle" });
    const manager = await text(page);
    assert.match(manager, /1,661/);
    assert.match(manager, /עמלת על/);
    assert.match(manager, /שם הלקוח/);
    assert.match(manager, /סכום שנגבה כולל מע״מ/);
    assert.match(manager, /6,576\.27/);
    assert.doesNotMatch(manager, /דוח ביטוח דוגמה/);

    await page.goto(`${BASE}/office/commissions?as=shalev&entity=shemesh`, { waitUntil: "networkidle" });
    const rep = await text(page);
    assert.match(rep, /1,200/);
    assert.match(rep, /מסך עמלות/);
    assert.match(rep, /כל הכבוד/);
    assert.doesNotMatch(rep, /עמלת על/);
    assert.doesNotMatch(rep, /1,661/);
    assert.doesNotMatch(rep, /7,500/);

    await page.goto(`${BASE}/office/commissions?as=shai&entity=liba`, { waitUntil: "networkidle" });
    const liba = await text(page);
    assert.match(liba, /עמלות ליבה/);
    assert.doesNotMatch(liba, /דוח פדיונות דוגמה/);
    assert.doesNotMatch(liba, /1,661/);

    await page.goto(`${BASE}/office/sales?as=shalev&entity=liba`, { waitUntil: "networkidle" });
    const sale = await text(page);
    assert.match(sale, /דף המכירה/);
    assert.match(sale, /תאריך הגשת מכירה/);
    assert.match(sale, /פייסבוק \/ אינסטגרם/);
    assert.match(sale, /מספרי סוכן — עד 3 חברות/);
    await page.getByRole("tab", { name: "2. מצב ישן" }).click();
    const oldPage = await text(page);
    assert.match(oldPage, /החרגות/);
    assert.match(oldPage, /כתבי שירות קיימים/);
    assert.match(oldPage, /כפל ביטוחי/);
    await page.getByRole("tab", { name: "3. מצב חדש" }).click();
    const newPage = await text(page);
    assert.match(newPage, /בריאות/);
    assert.match(newPage, /תאונות/);
    assert.match(newPage, /סיעוד/);
    assert.match(newPage, /חוסן למחר/);
    assert.match(newPage, /מגן חודשי/);
    assert.match(newPage, /מצב חדש — השוואה מול המצב הישן/);
    await page.getByRole("tab", { name: "4. תשלום, טבלאות וחתימה" }).click();
    const pay = await text(page);
    assert.match(pay, /חתימה אחת לכל הטופס/);
    assert.match(pay, /מאשרת את כל ארבעת העמודים/);
    assert.match(pay, /הדפסה \/ PDF/);
    assert.doesNotMatch(pay, /4111/);

    await page.goto(`${BASE}/office/dialer?as=shalev`, { waitUntil: "networkidle" });
    assert.match(await text(page), /מסך תור החיוג/);

    await page.goto(`${BASE}/office/tariffs?as=shai`, { waitUntil: "networkidle" });
    const tariff = await text(page);
    assert.match(tariff, /איילון/);
    assert.match(tariff, /הכשרה/);
    assert.match(tariff, /הראל/);
    assert.match(tariff, /כלל/);
    assert.match(tariff, /הפניקס/);
    assert.match(tariff, /מגדל/);
    assert.match(tariff, /מנורה/);
    assert.match(tariff, /שלמה/);
    assert.match(tariff, /בשביל החוסן/);
    assert.match(tariff, /צריך תעריף משי/);

    await page.goto(`${BASE}/office/redemptions?as=shalev&entity=shemesh`, { waitUntil: "networkidle" });
    const redemption = await text(page);
    assert.match(redemption, /טופס תפעול חדש שמש/);
    assert.match(redemption, /פרטי פעולה 6/);
    assert.match(redemption, /מעסיק 7/);
    assert.match(redemption, /לבדיקה/);

    await page.goto(`${BASE}/office/sales?as=shalev&entity=shemesh`, { waitUntil: "networkidle" });
    assert.match(await text(page), /שייכת לליבה/);

    await page.goto(`${BASE}/office/redemptions?as=shalev&entity=liba`, { waitUntil: "networkidle" });
    assert.match(await text(page), /שייכים לשמש/);

    await page.goto(`${BASE}/office/collections?as=shalev&entity=liba`, { waitUntil: "networkidle" });
    const balances = await text(page);
    assert.match(balances, /דוח יתרות ליבה/);
    assert.doesNotMatch(balances, /רועי שמש/);
    assert.doesNotMatch(balances, /יוסי חדד/);

    await page.goto(`${BASE}/office/sumit?as=shalev&entity=liba`, { waitUntil: "networkidle" });
    assert.doesNotMatch(await text(page), /חבילת הכנסות/);

    await page.goto(`${BASE}/office/audit?as=shalev`, { waitUntil: "networkidle" });
    assert.match(await text(page), /סגור/);

    await page.goto(`${BASE}/office?as=not-a-person`, { waitUntil: "networkidle" });
    const unknown = await text(page);
    assert.match(unknown, /לא קיים/);
    assert.match(unknown, /שלו צפניה/);
    assert.match(unknown, /רווח החברה לא מוצג/);
  } finally {
    await browser?.close();
    child.kill("SIGTERM");
  }
});
