import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { AdminNav } from "@/app/components/AdminNav";
import { getCurrentUser } from "@/lib/auth";

async function AdminGuard({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") redirect("/login");
  return <>{children}</>;
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <main className="bg-grain">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:px-8 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <div className="sticky top-24 rounded-3xl border border-espresso/10 bg-paper p-5 shadow-soft">
            <p className="px-4 pb-3 text-[11px] font-bold uppercase tracking-[0.2em] text-terracotta">
              Cafe Admin
            </p>
            <AdminNav />
            <div className="mt-5 border-t border-espresso/10 px-4 pt-4 text-xs text-cocoa/60">
              Brew &amp; Bloom · FC Road
            </div>
          </div>
        </aside>
        <div className="min-w-0 lg:col-span-9">
          <Suspense
            fallback={
              <div className="h-96 animate-pulse rounded-3xl border border-espresso/10 bg-paper" />
            }
          >
            <AdminGuard>{children}</AdminGuard>
          </Suspense>
        </div>
      </div>
    </main>
  );
}
