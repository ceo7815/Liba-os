"use client";

import { useEffect, useState } from "react";
import { Inbox } from "lucide-react";
import { Glass, IconBadge } from "@/components/office/chrome";

export type Phase = "loading" | "ready" | "error";

export function useDemoPhase(key: string) {
  const [phase, setPhase] = useState<Phase>("loading");

  useEffect(() => {
    setPhase("loading");
    const timer = window.setTimeout(() => setPhase("ready"), 280);
    return () => window.clearTimeout(timer);
  }, [key]);

  return {
    phase,
    fail() {
      setPhase("error");
    },
    retry() {
      setPhase("loading");
      window.setTimeout(() => setPhase("ready"), 280);
    },
  };
}

export function DataGate({
  phase,
  empty,
  emptyTitle,
  emptyDetail,
  onRetry,
  children,
}: {
  phase: Phase;
  empty?: boolean;
  emptyTitle?: string;
  emptyDetail?: string;
  onRetry?: () => void;
  children: React.ReactNode;
}) {
  if (phase === "loading") {
    return (
      <Glass>
        <div className="space-y-3" role="status" aria-busy="true" aria-label="טוען">
          <div className="h-4 w-32 animate-pulse rounded-full bg-black/10" />
          <div className="h-16 animate-pulse rounded-2xl bg-black/5" />
          <div className="h-16 animate-pulse rounded-2xl bg-black/5" />
        </div>
      </Glass>
    );
  }
  if (phase === "error") {
    return (
      <Glass>
        <h2 className="text-lg font-semibold">המתאם לא זמין</h2>
        <p className="mt-2 text-sm text-muted-foreground">זו תקלה מדומה. לא יצאה קריאה החוצה.</p>
        {onRetry ? (
          <button type="button" onClick={onRetry} className="mt-4 h-10 rounded-full bg-[#1d1d1f] px-4 text-sm font-semibold text-white">
            נסה שוב
          </button>
        ) : null}
      </Glass>
    );
  }
  if (empty) {
    return (
      <Glass>
        <IconBadge icon={Inbox} tone="sun" />
        <h2 className="mt-4 text-lg font-semibold">{emptyTitle || "אין נתונים"}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{emptyDetail || "אין שורות להצגה בתפקיד ובישות האלה."}</p>
      </Glass>
    );
  }
  return children;
}

export function PhaseTools({ onFail }: { onFail: () => void }) {
  return (
    <button type="button" onClick={onFail} className="relative z-20 inline-flex h-10 items-center rounded-full bg-white/80 px-3 text-[11px] font-semibold text-muted-foreground">
      הדמה תקלת מתאם
    </button>
  );
}
