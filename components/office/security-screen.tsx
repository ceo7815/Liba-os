"use client";

import { useEffect, useState } from "react";
import { Glass, Pill } from "@/components/office/chrome";
import { loadMfaOk, saveMfaOk } from "@/components/office/session";
import { DEMO_TOTP_SECRET, totp, totpMatches } from "@/lib/office/mfa";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function SecurityScreen() {
  const [code, setCode] = useState("");
  const [live, setLive] = useState("------");
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    setOk(loadMfaOk());
    let stop = false;
    const tick = () => {
      void totp(DEMO_TOTP_SECRET).then((next) => {
        if (!stop) setLive(next);
      });
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => {
      stop = true;
      window.clearInterval(timer);
    };
  }, []);

  async function verify() {
    const match = await totpMatches(code, DEMO_TOTP_SECRET);
    if (!match) {
      setError("הקוד לא תואם לחלון של 30 שניות.");
      return;
    }
    saveMfaOk();
    setOk(true);
    setError("");
    setOpen(true);
  }

  return (
    <>
      <header>
        <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground">סעיף 3 באפיון</p>
        <h1 className="mt-1 text-2xl font-semibold">כניסה דו־שלבית</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          האלגוריתם כאן הוא TOTP אמיתי. ערוץ ה־SMS הקיים לא נקרא, וההתחברות הרגילה של ליבה OS לא נחסמה.
        </p>
      </header>
      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Glass>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">מאמת ההדגמה</h2>
            {ok ? <Pill tone="ok">אומת במכשיר הזה</Pill> : <Pill tone="warn">טרם אומת</Pill>}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">הקוד מתחלף כל 30 שניות. בהפעלה אמיתית הוא יופיע באפליקציית מאמת או ב־SMS, לא על המסך.</p>
          <p className="mt-6 text-center text-5xl font-semibold tracking-[0.3em]" dir="ltr">
            {live}
          </p>
        </Glass>
        <Glass>
          <h2 className="text-lg font-semibold">אישור הקוד</h2>
          <input
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
            className="mt-4 h-14 w-full rounded-2xl border border-black/10 bg-white/80 text-center text-2xl tracking-[0.4em] outline-none focus:border-[#e0a000]"
            dir="ltr"
            aria-label="קוד אימות"
          />
          {error ? <p className="mt-2 text-sm text-[#c2263d]">{error}</p> : null}
          <button type="button" onClick={() => void verify()} className="mt-4 h-11 w-full rounded-full bg-[#1d1d1f] text-sm font-semibold text-white">
            אמת והמשך
          </button>
        </Glass>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="text-right">
          <DialogHeader>
            <DialogTitle>האימות עבר</DialogTitle>
            <DialogDescription>
              זה אימות מקומי להדגמה. חשבונות אמיתיים ימשיכו להיכנס כמו היום עד שתחליטו לחבר את הערוץ.
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  );
}
