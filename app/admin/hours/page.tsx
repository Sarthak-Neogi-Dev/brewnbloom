import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminHoursManager } from "@/app/components/AdminHoursManager";
import { getCurrentUser } from "@/lib/auth";
import { getHours } from "@/lib/data";

export const metadata: Metadata = { title: "Manage Opening Hours" };

export default async function AdminHoursPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") redirect("/login");
  const hours = await getHours();
  return <AdminHoursManager hours={hours} />;
}
