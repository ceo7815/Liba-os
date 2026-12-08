import type { Metadata } from "next";
import { RolesScreen } from "@/components/office/roles-screen";

export const metadata: Metadata = { title: "תפקידים" };

export default function RolesPage() {
  return <RolesScreen />;
}
