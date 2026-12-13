"use client";

import { useEffect } from "react";
import { Glass } from "@/components/office/chrome";
import { officeLogLine } from "@/lib/office/log";

export default function OfficeError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(officeLogLine("error", "route", { message: error.message || "office route failed", digest: error.digest ?? "" }));
  }, [error]);

  return (
    <Glass className="mx-auto max-w-xl p-6">
      <h1 className="text-xl font-black">המסך לא נטען</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">התקלה נרשמה בלי פרטי גישה ובלי פרטי לקוח. אפשר לנסות שוב.</p>
      <button type="button" className="mt-4 rounded-full bg-foreground px-4 py-2 text-sm font-bold text-background" onClick={reset}>
        נסו שוב
      </button>
    </Glass>
  );
}
