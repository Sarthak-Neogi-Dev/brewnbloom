import type { Metadata } from "next";
import { MenuBrowser } from "@/app/components/MenuBrowser";
import { Photo } from "@/app/components/Photo";
import { getMenu } from "@/lib/data";
import { PHOTOS } from "@/lib/seed";

export const metadata: Metadata = {
  title: "Menu",
  description: "Signature coffee, filter kaapi, all-day breakfast, bakes and savoury bites at Brew and Bloom, Pune.",
};

export default async function MenuPage() {
  const items = await getMenu();

  return (
    <main>
      <section className="relative overflow-hidden bg-espresso text-cream">
        <Photo
          src={PHOTOS.coffeeBeans}
          alt="Freshly roasted coffee beans"
          className="absolute inset-0 h-full w-full opacity-25"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-espresso via-espresso/85 to-espresso/40" />
        <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-honey">
            The menu
          </p>
          <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight sm:text-6xl">
            Something warm, something{" "}
            <span className="italic text-honey">delicious.</span>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-cream/80">
            Everything is made in-house, with seasonal ingredients and plenty of Pune
            flavour. Prices are in Indian Rupees.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <MenuBrowser items={items} />
      </section>
    </main>
  );
}
