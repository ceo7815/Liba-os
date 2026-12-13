import type { Metadata } from "next";
import { ActionsScreen } from "@/components/office/ops-screens";

export const metadata: Metadata = { title: "תור פעולה" };

export default function ActionsPage() {
  return <ActionsScreen />;
}
