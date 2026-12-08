import type { Metadata } from "next";
import { CoverageScreen } from "@/components/office/coverage-screen";

export const metadata: Metadata = { title: "הר הביטוח" };

export default function CoveragePage() {
  return <CoverageScreen />;
}
