import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminMenuManager } from "@/app/components/AdminMenuManager";
import { getCurrentUser } from "@/lib/auth";
import { getMenu } from "@/lib/data";

export const metadata: Metadata = { title: "Manage Menu" };

export default async function AdminMenuPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") redirect("/login");
  const menu = await getMenu();
  return <AdminMenuManager items={menu} />;
}
