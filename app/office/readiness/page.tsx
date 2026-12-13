import { ReadinessScreen } from "@/components/office/readiness-screen";
import { Glass } from "@/components/office/chrome";
import { officeGate } from "@/lib/office/gate";
import { localDemoOn, officeReadiness } from "@/lib/office/readiness";

export const dynamic = "force-dynamic";

export const metadata = { title: "מוכנות דגלים" };

export default async function ReadinessPage({ searchParams }: { searchParams: { as?: string } }) {
  const gate = await officeGate();
  const persona = searchParams.as ?? "";
  const admin = gate.kind === "ok" && gate.profile.role === "admin" && (!gate.demo || persona === "" || persona === "shai");
  if (!admin) {
    return (
      <Glass className="p-6">
        <h1 className="text-xl font-black">המסך פתוח רק למנהל</h1>
        <p className="mt-2 text-sm text-muted-foreground">שי רואה אילו משתנים חסרים. הערכים עצמם לא מוצגים.</p>
      </Glass>
    );
  }
  return <ReadinessScreen checks={officeReadiness()} demoOn={localDemoOn()} />;
}
