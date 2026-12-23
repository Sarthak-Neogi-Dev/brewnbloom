"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { deleteCouponAction, saveCouponAction } from "@/app/actions/admin";
import { discountLabel } from "@/lib/coupons";
import { formatDateShort } from "@/lib/format";
import type { ActionState, Coupon } from "@/lib/types";

function CouponEditor({
  coupon,
  onClose,
}: {
  coupon: Coupon | null;
  onClose: () => void;
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    saveCouponAction,
    {},
  );
  const [type, setType] = useState<"percent" | "flat">(coupon?.type ?? "percent");
  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      onClose();
      router.refresh();
    }
  }, [state.success, onClose, router]);

  return (
    <form
      action={action}
      className="rounded-3xl border border-terracotta/30 bg-paper p-6 shadow-soft"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-display text-2xl font-semibold text-espresso">
          {coupon ? "Edit coupon" : "Create a coupon"}
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="text-sm font-medium text-cocoa hover:text-terracotta"
        >
          Close
        </button>
      </div>

      {coupon && <input type="hidden" name="id" value={coupon.id} />}

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-semibold text-espresso">Code</label>
          <input
            name="code"
            required
            defaultValue={coupon?.code}
            placeholder="e.g. BLOOM10"
            className="mt-1.5 w-full rounded-2xl border border-espresso/15 bg-cream px-4 py-2.5 font-mono text-sm uppercase tracking-wider focus:border-terracotta focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-espresso">Offer title</label>
          <input
            name="title"
            required
            defaultValue={coupon?.title}
            placeholder="10% off your bill"
            className="mt-1.5 w-full rounded-2xl border border-espresso/15 bg-cream px-4 py-2.5 text-sm focus:border-terracotta focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-4">
        <label className="block text-sm font-semibold text-espresso">Description</label>
        <textarea
          name="description"
          rows={2}
          defaultValue={coupon?.description}
          placeholder="Tell customers when and how to use it…"
          className="mt-1.5 w-full rounded-2xl border border-espresso/15 bg-cream px-4 py-2.5 text-sm focus:border-terracotta focus:outline-none"
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-sm font-semibold text-espresso">Discount type</label>
          <select
            name="type"
            value={type}
            onChange={(e) => setType(e.target.value as "percent" | "flat")}
            className="mt-1.5 w-full rounded-2xl border border-espresso/15 bg-cream px-4 py-2.5 text-sm focus:border-terracotta focus:outline-none"
          >
            <option value="percent">Percentage (%)</option>
            <option value="flat">Flat ₹ off</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-espresso">
            {type === "percent" ? "Percent off" : "Rupees off"}
          </label>
          <input
            name="value"
            type="number"
            min="1"
            max={type === "percent" ? 100 : undefined}
            required
            defaultValue={coupon?.value}
            className="mt-1.5 w-full rounded-2xl border border-espresso/15 bg-cream px-4 py-2.5 text-sm focus:border-terracotta focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-espresso">
            Max discount (₹, optional)
          </label>
          <input
            name="maxDiscount"
            type="number"
            min="1"
            disabled={type !== "percent"}
            defaultValue={coupon?.maxDiscount ?? ""}
            placeholder="200"
            className="mt-1.5 w-full rounded-2xl border border-espresso/15 bg-cream px-4 py-2.5 text-sm focus:border-terracotta focus:outline-none disabled:opacity-50"
          />
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-4">
        <div>
          <label className="block text-sm font-semibold text-espresso">Min guests</label>
          <input
            name="minGuests"
            type="number"
            min="1"
            max="12"
            required
            defaultValue={coupon?.minGuests ?? 1}
            className="mt-1.5 w-full rounded-2xl border border-espresso/15 bg-cream px-4 py-2.5 text-sm focus:border-terracotta focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-espresso">Start date</label>
          <input
            name="startDate"
            type="date"
            required
            defaultValue={coupon?.startDate}
            className="mt-1.5 w-full rounded-2xl border border-espresso/15 bg-cream px-4 py-2.5 text-sm focus:border-terracotta focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-espresso">End date</label>
          <input
            name="endDate"
            type="date"
            required
            defaultValue={coupon?.endDate}
            className="mt-1.5 w-full rounded-2xl border border-espresso/15 bg-cream px-4 py-2.5 text-sm focus:border-terracotta focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-espresso">
            Max uses <span className="font-normal text-cocoa/55">(blank = ∞)</span>
          </label>
          <input
            name="maxUses"
            type="number"
            min="1"
            defaultValue={coupon?.maxUses ?? ""}
            placeholder="Unlimited"
            className="mt-1.5 w-full rounded-2xl border border-espresso/15 bg-cream px-4 py-2.5 text-sm focus:border-terracotta focus:outline-none"
          />
        </div>
      </div>

      <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm font-medium text-espresso">
        <input
          type="checkbox"
          name="active"
          defaultChecked={coupon?.active ?? true}
          className="h-4 w-4 accent-sage"
        />
        Active (visible to customers)
      </label>

      {state.error && (
        <p className="mt-4 rounded-2xl bg-terracotta/10 px-4 py-2.5 text-sm text-terracotta-dark">
          {state.error}
        </p>
      )}

      <div className="mt-6 flex gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-espresso px-7 py-3 text-sm font-semibold text-cream transition hover:bg-cocoa disabled:opacity-50"
        >
          {pending ? "Saving…" : coupon ? "Save coupon" : "Create coupon"}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-espresso/20 px-6 py-3 text-sm font-semibold text-espresso"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export function AdminCouponsManager({ coupons }: { coupons: Coupon[] }) {
  const [editor, setEditor] = useState<Coupon | "new" | null>(null);
  const close = () => setEditor(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-espresso">
            Discounts &amp; coupons ({coupons.length})
          </h2>
          <p className="mt-1 text-sm text-cocoa/70">
            Create offers customers can apply while booking a table.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditor("new")}
          className="rounded-full bg-espresso px-6 py-3 text-sm font-semibold text-cream transition hover:bg-cocoa"
        >
          + Add coupon
        </button>
      </div>

      {editor !== null && (
        <CouponEditor
          key={editor === "new" ? "new" : editor.id}
          coupon={editor === "new" ? null : editor}
          onClose={close}
        />
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {coupons.map((coupon) => (
          <div
            key={coupon.id}
            className="rounded-3xl border border-espresso/10 bg-paper p-6 shadow-soft"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-mono text-lg font-bold tracking-[0.14em] text-terracotta">
                  {coupon.code}
                </span>
                <span
                  className={`ml-2 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    coupon.active
                      ? "bg-sage-mist text-sage-dark"
                      : "bg-espresso/10 text-cocoa/55"
                  }`}
                >
                  {coupon.active ? "Active" : "Paused"}
                </span>
              </div>
              <span className="text-xs text-cocoa/60">
                {coupon.usedCount}
                {coupon.maxUses !== null ? ` / ${coupon.maxUses}` : ""} used
              </span>
            </div>

            <h3 className="mt-3 font-display text-xl font-semibold text-espresso">
              {coupon.title}
            </h3>
            <p className="mt-1 text-sm text-cocoa/75">{discountLabel(coupon)}</p>
            <p className="mt-2 text-xs text-cocoa/60">
              {formatDateShort(coupon.startDate)} – {formatDateShort(coupon.endDate)} ·{" "}
              {coupon.minGuests}+ guests
            </p>

            <div className="mt-5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditor(coupon)}
                className="rounded-full border border-espresso/15 px-4 py-2 text-xs font-semibold text-espresso transition hover:bg-sand"
              >
                Edit
              </button>
              <form
                action={deleteCouponAction}
                onSubmit={(e) => {
                  if (!window.confirm(`Delete coupon "${coupon.code}"?`)) {
                    e.preventDefault();
                  }
                }}
              >
                <input type="hidden" name="id" value={coupon.id} />
                <button
                  type="submit"
                  className="rounded-full px-3 py-2 text-xs font-semibold text-terracotta transition hover:bg-terracotta/10"
                >
                  Delete
                </button>
              </form>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
