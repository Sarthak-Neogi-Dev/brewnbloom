"use client";

import { useMemo, useState } from "react";
import { MenuCard } from "@/app/components/MenuCard";
import type { MenuCategory, MenuItem } from "@/lib/types";

const CATEGORIES: ("All" | MenuCategory)[] = [
  "All",
  "Signature Coffee",
  "Filter & Chai",
  "All-Day Breakfast",
  "Bakes & Desserts",
  "Savoury Bites",
];

export function MenuBrowser({ items }: { items: MenuItem[] }) {
  const [category, setCategory] = useState<"All" | MenuCategory>("All");
  const [query, setQuery] = useState("");
  const [vegOnly, setVegOnly] = useState(false);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (!item.available) return false;
      if (category !== "All" && item.category !== category) return false;
      if (vegOnly && !item.tags.includes("Veg")) return false;
      if (q && !`${item.name} ${item.description} ${item.category}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [items, category, query, vegOnly]);

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Menu categories">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                category === cat
                  ? "bg-espresso text-cream shadow-soft"
                  : "border border-espresso/12 bg-paper text-cocoa hover:border-espresso/35"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <label className="relative flex-1 lg:w-60 lg:flex-none">
            <span className="sr-only">Search menu</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search coffee, bakes…"
              className="w-full rounded-full border border-espresso/15 bg-paper py-2.5 pl-4 pr-4 text-sm text-espresso placeholder:text-cocoa/50 focus:border-terracotta focus:outline-none"
            />
          </label>
          <label className="flex shrink-0 cursor-pointer items-center gap-2 text-sm font-medium text-cocoa">
            <input
              type="checkbox"
              checked={vegOnly}
              onChange={(e) => setVegOnly(e.target.checked)}
              className="h-4 w-4 accent-sage"
            />
            Veg
          </label>
        </div>
      </div>

      <p className="mt-6 text-sm text-cocoa/70">
        Showing {visible.length} {visible.length === 1 ? "item" : "items"}
      </p>

      {visible.length ? (
        <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item) => (
            <MenuCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-3xl border border-dashed border-espresso/20 bg-paper p-12 text-center">
          <p className="font-display text-2xl text-espresso">Nothing on the board matches</p>
          <p className="mt-2 text-sm text-cocoa/75">
            Try another category or clear your search.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory("All");
              setQuery("");
              setVegOnly(false);
            }}
            className="mt-5 rounded-full bg-espresso px-6 py-2.5 text-sm font-semibold text-cream"
          >
            Reset filters
          </button>
        </div>
      )}
    </div>
  );
}
