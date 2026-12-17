import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Toaster } from "@/components/ui/sonner";
import { OfficeFrame } from "@/components/office/frame";
import { safeOfficeReturn } from "@/lib/auth-return";
import { officeGate } from "@/lib/office/gate";

function loginWithReturn(): never {
  const next = safeOfficeReturn(headers().get("x-liba-path"));
  redirect(next ? `/login?next=${encodeURIComponent(next)}` : "/login");
}

export const dynamic = "force-dynamic";

export default async function OfficeLayout({ children }: { children: React.ReactNode }) {
  const gate = await officeGate();
  if (gate.kind === "login") loginWithReturn();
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
