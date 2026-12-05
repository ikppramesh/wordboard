import { redirect } from "next/navigation";
import { todayIST } from "@/lib/dates";

export const dynamic = "force-dynamic";
export default function Home() {
  redirect(`/day/${todayIST()}`);
}
