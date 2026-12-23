import { io } from "next/cache";
import { getHours } from "@/lib/data";
import { getOpenStatus } from "@/lib/hours";

export async function OpenStatus({ compact = false }: { compact?: boolean }) {
  const hours = await getHours();
  await io();
  const status = getOpenStatus(hours);

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold tracking-wide ${
        status.isOpen
          ? "border-sage/30 bg-sage-mist text-sage-dark"
          : "border-terracotta/25 bg-terracotta/10 text-terracotta-dark"
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${status.isOpen ? "bg-sage" : "bg-terracotta"}`}
        aria-hidden="true"
      />
      {status.label}
      {!compact && status.today && !status.today.closed ? (
        <span className="font-normal opacity-80">
          · {status.today.open}–{status.today.close}
        </span>
      ) : null}
    </span>
  );
}
