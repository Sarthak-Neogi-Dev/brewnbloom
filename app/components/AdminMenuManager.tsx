"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { deleteMenuItemAction, saveMenuItemAction } from "@/app/actions/admin";
import { Photo } from "@/app/components/Photo";
import { formatINR } from "@/lib/format";
import type { ActionState, MenuCategory, MenuItem } from "@/lib/types";

const CATEGORIES: MenuCategory[] = [
  "Signature Coffee",
  "Filter & Chai",
  "All-Day Breakfast",
  "Bakes & Desserts",
  "Savoury Bites",
];

function ItemEditor({
  item,
  onClose,
}: {
  item: MenuItem | null;
  onClose: () => void;
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    saveMenuItemAction,
    {},
  );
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
          {item ? "Edit menu item" : "Add a new menu item"}
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="text-sm font-medium text-cocoa hover:text-terracotta"
        >
          Close
        </button>
      </div>

      {item && <input type="hidden" name="id" value={item.id} />}

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-semibold text-espresso">Item name</label>
          <input
            name="name"
            required
            defaultValue={item?.name}
            placeholder="e.g. Bloom Signature Latte"
            className="mt-1.5 w-full rounded-2xl border border-espresso/15 bg-cream px-4 py-2.5 text-sm focus:border-terracotta focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-espresso">Category</label>
          <select
            name="category"
            defaultValue={item?.category ?? CATEGORIES[0]}
            className="mt-1.5 w-full rounded-2xl border border-espresso/15 bg-cream px-4 py-2.5 text-sm focus:border-terracotta focus:outline-none"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-semibold text-espresso">Price (₹)</label>
          <input
            name="price"
            type="number"
            min="1"
            required
            defaultValue={item?.price}
            placeholder="220"
            className="mt-1.5 w-full rounded-2xl border border-espresso/15 bg-cream px-4 py-2.5 text-sm focus:border-terracotta focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-espresso">
            Tags <span className="font-normal text-cocoa/60">(comma separated)</span>
          </label>
          <input
            name="tags"
            defaultValue={item?.tags.join(", ")}
            placeholder="Bestseller, Veg, Seasonal"
            className="mt-1.5 w-full rounded-2xl border border-espresso/15 bg-cream px-4 py-2.5 text-sm focus:border-terracotta focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-4">
        <label className="block text-sm font-semibold text-espresso">Description</label>
        <textarea
          name="description"
          rows={2}
          required
          defaultValue={item?.description}
          className="mt-1.5 w-full rounded-2xl border border-espresso/15 bg-cream px-4 py-2.5 text-sm focus:border-terracotta focus:outline-none"
        />
      </div>

      <div className="mt-4">
        <label className="block text-sm font-semibold text-espresso">
          Photo URL <span className="font-normal text-cocoa/60">(optional)</span>
        </label>
        <input
          name="image"
          type="url"
          defaultValue={item?.image}
          placeholder="https://images.unsplash.com/…"
          className="mt-1.5 w-full rounded-2xl border border-espresso/15 bg-cream px-4 py-2.5 text-sm focus:border-terracotta focus:outline-none"
        />
      </div>

      <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm font-medium text-espresso">
        <input
          type="checkbox"
          name="available"
          defaultChecked={item?.available ?? true}
          className="h-4 w-4 accent-sage"
        />
        Available on the customer menu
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
          {pending ? "Saving…" : item ? "Save changes" : "Add to menu"}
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

export function AdminMenuManager({ items }: { items: MenuItem[] }) {
  const [editor, setEditor] = useState<MenuItem | "new" | null>(null);
  const close = () => setEditor(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-espresso">
            Menu items ({items.length})
          </h2>
          <p className="mt-1 text-sm text-cocoa/70">
            Set prices, descriptions, tags and availability. Changes appear on the
            customer menu right away.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditor("new")}
          className="rounded-full bg-espresso px-6 py-3 text-sm font-semibold text-cream transition hover:bg-cocoa"
        >
          + Add item
        </button>
      </div>

      {editor !== null && (
        <ItemEditor
          key={editor === "new" ? "new" : editor.id}
          item={editor === "new" ? null : editor}
          onClose={close}
        />
      )}

      <div className="overflow-hidden rounded-3xl border border-espresso/10 bg-paper shadow-soft">
        <div className="divide-y divide-espresso/8">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center gap-4 p-4 sm:p-5"
            >
              <Photo
                src={item.image}
                alt={item.name}
                className="h-16 w-16 shrink-0 rounded-2xl"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-lg font-semibold text-espresso">
                    {item.name}
                  </h3>
                  {!item.available && (
                    <span className="rounded-full bg-espresso/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-cocoa/60">
                      Hidden
                    </span>
                  )}
                </div>
                <p className="text-xs text-cocoa/65">{item.category}</p>
              </div>
              <span className="font-display text-lg font-semibold text-terracotta">
                {formatINR(item.price)}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditor(item)}
                  className="rounded-full border border-espresso/15 px-4 py-2 text-xs font-semibold text-espresso transition hover:bg-sand"
                >
                  Edit
                </button>
                <form
                  action={deleteMenuItemAction}
                  onSubmit={(e) => {
                    if (!window.confirm(`Remove "${item.name}" from the menu?`)) {
                      e.preventDefault();
                    }
                  }}
                >
                  <input type="hidden" name="id" value={item.id} />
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
    </div>
  );
}
