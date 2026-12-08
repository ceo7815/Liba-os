import type { Metadata } from "next";
import { AuditScreen } from "@/components/office/audit-screen";

export const metadata: Metadata = { title: "יומן ביקורת" };

export default function AuditPage() {
  return <AuditScreen />;
}
