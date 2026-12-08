import type { Metadata } from "next";
import { CommissionsScreen } from "@/components/office/commissions-screen";

export const metadata: Metadata = { title: "אימות עמלות" };

export default function CommissionsPage() {
  return <CommissionsScreen />;
}
