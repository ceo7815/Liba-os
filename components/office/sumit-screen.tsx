"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Glass, Pill } from "@/components/office/chrome";
import { DataGate, PhaseTools, useDemoPhase } from "@/components/office/states";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatIls } from "@/lib/format/numbers";
import { maskId } from "@/lib/office/mask";
import { personaById } from "@/lib/office/roles";
import { monthCollection } from "@/lib/office/tieout";
import { canSeePackages, visibleFees } from "@/lib/office/visibility";
import { PACKAGES, approvePackage, preparePackage, type SumitPackage } from "@/lib/office/sumit";
import type { Entity } from "@/lib/office/types";

const STATUS = { draft: "טיוטה", approved: "אושר", ready: "מוכן לשליחה ידנית" };

export function SumitScreen() {
  const params = useSearchParams();
  const persona = personaById(params.get("as"));
  const entity: Entity = params.get("entity") === "shemesh" ? "shemesh" : "liba";
  const gate = useDemoPhase(`${persona.id}:${entity}:sumit`);
  const [packages, setPackages] = useState(PACKAGES);
  const [notice, setNotice] = useState("");
  const finance = canSeePackages(persona);
  const rows = useMemo(
    () => packages.filter((item) => item.entity === entity),
    [packages, entity],
  );
  const fees = visibleFees(persona, entity);
  const who = persona.id === "shai" ? "shai" : persona.id === "nadav" ? "nadav" : null;

  function approve(pkg: SumitPackage) {
    if (!who) return;
    setPackages((current) => current.map((item) => (item.id === pkg.id ? approvePackage(item, who) : item)));
  }

  function prepare(pkg: SumitPackage) {
    setPackages((current) => current.map((item) => (item.id === pkg.id ? preparePackage(item) : item)));
    setNotice("החבילה סומנה כמוכנה. לא נשלח מייל ל־SUMIT.");
  }

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground">ריווחית, Grow ו־SUMIT · מתאם מדומה</p>
          <h1 className="mt-1 text-2xl font-semibold">חבילות וגביית שכר טרחה</h1>
        </div>
        <PhaseTools onFail={gate.fail} />
      </header>
      <DataGate phase={gate.phase} onRetry={gate.retry} empty={!finance && fees.length === 0} emptyTitle="אין חבילות לתפקיד הזה">
        {finance ? (
          <div className="grid gap-3">
            <Glass>
              <h2 className="font-semibold">מה הרואה חשבון יקבל</h2>
              <p className="mt-2 text-sm text-muted-foreground">אותה גבייה שבבית ובדוח של יום ראשון. אין שליחה מכאן.</p>
              <p className="mt-2 text-sm">ליבה {formatIls(monthCollection("liba"))} · שמש {formatIls(monthCollection("shemesh"))}</p>
            </Glass>
            {rows.map((pkg) => (
              <Glass key={pkg.id}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-semibold">{pkg.title}</h2>
                  <Pill tone={pkg.status === "ready" ? "ok" : pkg.status === "approved" ? "sun" : "neutral"}>{STATUS[pkg.status]}</Pill>
                </div>
                <ul className="mt-3 space-y-2 text-sm">
                  {pkg.documents.map((doc) => (
                    <li key={doc.id} className="flex items-center justify-between gap-2">
                      <span>{doc.name}</span>
                      <span className="flex items-center gap-2">
                        {doc.amount > 0 ? formatIls(doc.amount) : "ללא סכום"}
                        <Pill tone={doc.matched ? "ok" : "warn"}>{doc.matched ? "שויך" : "לא שויך"}</Pill>
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-muted-foreground">שי {pkg.shai ? "אישר" : "טרם"} · נדב {pkg.nadav ? "אישר" : "טרם"}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {who ? (
                    <button type="button" disabled={pkg.status !== "draft" || pkg[who]} onClick={() => approve(pkg)} className="h-10 rounded-full bg-[#1d1d1f] px-4 text-sm font-semibold text-white disabled:opacity-40">
                      {who === "shai" ? "אישור שי" : "אישור נדב"}
                    </button>
                  ) : null}
                  <button type="button" disabled={pkg.status !== "approved"} onClick={() => prepare(pkg)} className="h-10 rounded-full bg-white px-4 text-sm font-semibold disabled:opacity-40">
                    סמן כמוכן
                  </button>
                </div>
              </Glass>
            ))}
          </div>
        ) : (
          <Glass>
            <h2 className="font-semibold">חבילות ההנהלה סגורות</h2>
            <p className="mt-2 text-sm text-muted-foreground">שי, נדב ורעות רואים את החבילות. כאן מוצגת רק גביית שכר הטרחה של התפקיד.</p>
          </Glass>
        )}
        <Glass>
          <h2 className="font-semibold">גביית שכר טרחה</h2>
          {fees.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">אין גביית שכר טרחה בישות הזו לתפקיד הזה.</p> : null}
          <ul className="mt-3 space-y-3">
            {fees.map((fee) => (
              <li key={fee.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/70 p-3">
                <div>
                  <p className="font-medium">{fee.customer}</p>
                  <p className="text-xs text-muted-foreground" dir="ltr">{maskId(fee.idLast4)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm">{formatIls(fee.collected)} מתוך {formatIls(fee.agreed)}</span>
                  <Pill tone={fee.collected >= fee.agreed ? "ok" : "warn"}>{fee.collected >= fee.agreed ? "נגבה" : "פתוח"}</Pill>
                </div>
              </li>
            ))}
          </ul>
        </Glass>
      </DataGate>
      <Dialog open={notice.length > 0} onOpenChange={(open) => !open && setNotice("")}>
        <DialogContent className="text-right">
          <DialogHeader>
            <DialogTitle>לא נשלח דבר</DialogTitle>
            <DialogDescription>{notice}</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  );
}
