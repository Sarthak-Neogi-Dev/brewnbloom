import Link from "next/link";
import { BrandMark } from "@/app/components/BrandMark";
import { CAFE } from "@/lib/cafe-info";
import { NAV_LINKS } from "@/lib/nav";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-espresso/10 bg-espresso text-cream">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3">
            <BrandMark className="h-10 w-10" />
            <span className="font-display text-2xl font-semibold">Brew &amp; Bloom</span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/70">
            A neighbourhood cafe for slow mornings, good coffee and something warm from
            the oven. Rooted in Pune since 2018.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-honey">
            Explore
          </h3>
          <ul className="mt-4 grid grid-cols-2 gap-2 text-sm text-cream/75">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-honey">
            Find us
          </h3>
          <p className="mt-4 text-sm leading-relaxed text-cream/75">
            Shop 4, Tulsi Corner, FC Road,<br />
            Shivajinagar, Pune 411004
          </p>
          <p className="mt-3 text-sm text-cream/75">
            <a href={CAFE.phoneHref} className="transition hover:text-white">
              {CAFE.phone}
            </a>
            <br />
            <a href={`mailto:${CAFE.email}`} className="transition hover:text-white">
              {CAFE.email}
            </a>
          </p>
          <Link
            href="/admin"
            className="mt-4 inline-block text-xs text-cream/45 underline underline-offset-4 transition hover:text-cream/80"
          >
            Cafe admin
          </Link>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-xs text-cream/50 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <span>© Brew and Bloom. Brewed with warmth in Pune.</span>
          <span>Coffee · Bakes · Conversation</span>
        </div>
      </div>
    </footer>
  );
}
