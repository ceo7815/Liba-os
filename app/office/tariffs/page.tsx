import type { Metadata } from "next";
import { TariffScreen } from "@/components/office/tariff-screen";

export const metadata: Metadata = { title: "השוואת חברות" };

export default function TariffsPage() {
  return <TariffScreen />;
}
