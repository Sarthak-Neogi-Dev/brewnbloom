import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminBookingsManager } from "@/app/components/AdminBookingsManager";
import { getCurrentUser } from "@/lib/auth";
import { getBookings } from "@/lib/data";

export const metadata: Metadata = { title: "Table Bookings" };

export default async function AdminBookingsPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") redirect("/login");
  const bookings = await getBookings();
  return <AdminBookingsManager bookings={bookings} />;
}
