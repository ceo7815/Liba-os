import { Glass } from "@/components/office/chrome";
import { ImportScreen } from "@/components/office/import-screen";
import { officeGate } from "@/lib/office/gate";

export const dynamic = "force-dynamic";

export const metadata = { title: "ייבוא יבש" };

export default async function ImportPage({ searchParams }: { searchParams: { as?: string } }) {
  const gate = await officeGate();
  const persona = searchParams.as ?? "";
  const admin = gate.kind === "ok" && gate.profile.role === "admin" && (!gate.demo || persona === "" || persona === "shai");
  if (!admin) {
    return (
      <Glass className="p-6">
        <h1 className="text-xl font-black">הייבוא פתוח רק למנהל</h1>
        <p className="mt-2 text-sm text-muted-foreground">זו הרצה יבשה. אין כתיבה למסד.</p>
      </Glass>
    );
  }
  return <ImportScreen />;
}
