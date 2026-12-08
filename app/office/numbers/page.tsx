import type { Metadata } from "next";
import { NumbersScreen } from "@/components/office/ops-screens";
import { readOfficeLiveSlice } from "@/lib/office/live";

export const metadata: Metadata = { title: "מספרים עסקיים" };

export default async function NumbersPage() {
  const live = await readOfficeLiveSlice();
  return <NumbersScreen live={live} />;
}
