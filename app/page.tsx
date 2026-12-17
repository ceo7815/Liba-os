import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isOsSystem, OS_SYSTEM_COOKIE, osSystemHome } from "@/lib/systems";

export default function HomePage() {
  const system = cookies().get(OS_SYSTEM_COOKIE)?.value;
  redirect(osSystemHome(isOsSystem(system) ? system : "liba"));
}
