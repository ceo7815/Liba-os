import type { Metadata } from "next";
import { TeamScreen } from "@/components/office/ops-screens";

export const metadata: Metadata = { title: "צוות" };

export default function TeamPage() {
  return <TeamScreen />;
}
