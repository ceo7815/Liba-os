import type { Metadata } from "next";
import { SumitScreen } from "@/components/office/sumit-screen";

export const metadata: Metadata = { title: "חבילות חשבון" };

export default function SumitPage() {
  return <SumitScreen />;
}
