import type { Metadata } from "next";
import { CollectionsScreen } from "@/components/office/collections-screen";

export const metadata: Metadata = { title: "יתרות" };

export default function CollectionsPage() {
  return <CollectionsScreen />;
}
