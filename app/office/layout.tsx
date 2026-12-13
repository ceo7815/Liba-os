import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Toaster } from "@/components/ui/sonner";
import { OfficeFrame } from "@/components/office/frame";
import { officeGate } from "@/lib/office/gate";

export const dynamic = "force-dynamic";

export default async function OfficeLayout({ children }: { children: React.ReactNode }) {
  const gate = await officeGate();
  if (gate.kind === "login") redirect("/login");
  if (gate.kind === "denied") redirect("/dashboard");

  return (
    <>
      <Suspense fallback={<div className="p-8 text-sm">טוען את משרד ההדגמה…</div>}>
        <OfficeFrame profile={gate.profile} demo={gate.demo}>
          {children}
        </OfficeFrame>
      </Suspense>
      <Toaster dir="rtl" position="top-center" />
    </>
  );
}
