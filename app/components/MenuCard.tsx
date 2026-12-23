import { Photo } from "@/app/components/Photo";
import { formatINR } from "@/lib/format";
import type { MenuItem } from "@/lib/types";

export function MenuCard({ item }: { item: MenuItem }) {
  return (
    <article className="group overflow-hidden rounded-3xl border border-espresso/8 bg-paper transition duration-300 hover:-translate-y-1 hover:shadow-soft">
      <div className="relative">
        <Photo
          src={item.image}
          alt={item.name}
          className="h-52 w-full transition duration-500 group-hover:scale-[1.03]"
        />
        {item.tags.length > 0 && (
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {item.tags.slice(0, 2).map((tag) => (
              <span
                key={tag}
                className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                  tag === "Bestseller"
                    ? "bg-espresso text-cream"
                    : tag === "Seasonal"
                      ? "bg-terracotta text-white"
                      : "bg-sage-mist text-sage-dark"
                }`}
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg font-semibold leading-snug text-espresso">
            {item.name}
          </h3>
          <span className="shrink-0 font-display text-lg font-semibold text-terracotta">
            {formatINR(item.price)}
          </span>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-cocoa/80">{item.description}</p>
        <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-sage">
          {item.category}
        </p>
      </div>
    </article>
  );
}
