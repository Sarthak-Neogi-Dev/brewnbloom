import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminCouponsManager } from "@/app/components/AdminCouponsManager";
import { getCurrentUser } from "@/lib/auth";
import { getCoupons } from "@/lib/data";

export const metadata: Metadata = { title: "Discounts & Coupons" };

export default async function AdminCouponsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") redirect("/login");
  const coupons = await getCoupons();
  return <AdminCouponsManager coupons={coupons} />;
}
