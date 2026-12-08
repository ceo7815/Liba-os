import type { Metadata } from "next";
import { TouchpointsScreen } from "@/components/office/touchpoints-screen";

export const metadata: Metadata = { title: "נקודות מגע" };

export default function TouchpointsPage() {
  return <TouchpointsScreen />;
}
