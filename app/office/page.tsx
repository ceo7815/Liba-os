import type { Metadata } from "next";
import { HomeScreen } from "@/components/office/home-screen";

export const metadata: Metadata = { title: "ניהול ועמלות" };

export default function OfficeHomePage() {
  return <HomeScreen />;
}
