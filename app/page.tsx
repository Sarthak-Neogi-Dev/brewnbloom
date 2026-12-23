import { Suspense } from "react";
import Link from "next/link";
import { MenuCard } from "@/app/components/MenuCard";
import { OpenStatus } from "@/app/components/OpenStatus";
import { Photo } from "@/app/components/Photo";
import { discountLabel } from "@/lib/coupons";
import { getCoupons, getMenu } from "@/lib/data";
import { PHOTOS, STORY_SLIDES } from "@/lib/seed";

export default async function HomePage() {
  const [menu, coupons] = await Promise.all([getMenu(), getCoupons()]);
  const featured = menu.filter((m) => m.available).slice(0, 4);
  const activeCoupons = coupons.filter((c) => c.active).slice(0, 2);

  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden bg-grain">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 sm:px-8 lg:grid-cols-12 lg:py-20">
          <div className="animate-fade-up lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-sage/25 bg-sage-mist px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-sage-dark">
              Est. 2018 · FC Road, Pune
            </div>
            <h1 className="mt-6 font-display text-5xl font-semibold leading-[1.06] tracking-tight text-espresso sm:text-6xl xl:text-7xl">
              Where Pune slows down for a{" "}
              <span className="italic text-terracotta">good cup.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-cocoa sm:text-lg">
              Slow-brewed coffee, bakes straight from the oven and a courtyard that
              invites you to linger. Pull up a chair — your table is waiting.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/book"
                className="rounded-full bg-espresso px-7 py-3.5 text-sm font-semibold text-cream shadow-soft transition hover:-translate-y-0.5 hover:bg-cocoa"
              >
                Book a table
              </Link>
              <Link
                href="/menu"
                className="rounded-full border border-espresso/20 bg-paper px-7 py-3.5 text-sm font-semibold text-espresso transition hover:border-espresso/50 hover:bg-sand"
              >
                Explore the menu
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-6 text-sm text-cocoa">
              <Suspense fallback={<span className="text-cocoa/60">Checking hours…</span>}>
                <OpenStatus />
              </Suspense>
              <span className="hidden h-4 w-px bg-espresso/15 sm:block" />
              <Link href="/story" className="font-medium underline decoration-terracotta/50 underline-offset-4 hover:text-terracotta">
                8 years of neighbourhood stories
              </Link>
            </div>
          </div>

          <div className="relative lg:col-span-6">
            <div className="relative ml-auto w-full max-w-xl">
              <Photo
                src={PHOTOS.hero}
                alt="Warm sunlit interior of Brew and Bloom cafe"
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="aspect-[4/5] w-full rounded-[2.25rem] shadow-soft sm:aspect-[5/4]"
              />
              <div className="absolute -bottom-6 -left-4 hidden w-48 rounded-2xl border border-white/60 bg-paper/95 p-4 shadow-soft backdrop-blur sm:block lg:-left-10">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-sage">
                  Baked at dawn
                </p>
                <p className="mt-1.5 font-display text-lg font-semibold text-espresso">
                  Croissants &amp; filter kaapi
                </p>
                <p className="mt-1 text-xs text-cocoa/70">Every morning, 8 am onwards</p>
              </div>
              <div className="absolute -right-3 -top-4 hidden h-28 w-28 rotate-6 overflow-hidden rounded-2xl border-4 border-cream shadow-soft sm:block">
                <Photo
                  src={PHOTOS.latte}
                  alt="Signature latte with latte art"
                  className="h-full w-full"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="border-y border-espresso/8 bg-paper/70">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-10 gap-y-3 px-5 py-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-cocoa/75 sm:px-8">
            <span>Single-origin roasts</span>
            <span className="text-terracotta">✳</span>
            <span>House-baked sourdough</span>
            <span className="text-terracotta">✳</span>
            <span>Pune-bred since 2018</span>
            <span className="text-terracotta">✳</span>
            <span>Good books &amp; slow afternoons</span>
          </div>
        </div>
      </section>

      {/* Featured menu */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-terracotta">
              On the counter
            </p>
            <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight text-espresso sm:text-5xl">
              A taste of Brew &amp; Bloom
            </h2>
            <p className="mt-3 max-w-xl text-base text-cocoa/80">
              From our cardamom signature latte to dawn-baked butter croissants — made
              with care, served without hurry.
            </p>
          </div>
          <Link
            href="/menu"
            className="rounded-full border border-espresso/20 px-6 py-3 text-sm font-semibold text-espresso transition hover:bg-espresso hover:text-cream"
          >
            See full menu →
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((item) => (
            <MenuCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* Story teaser */}
      <section className="bg-sage-mist/60">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2">
          <div className="relative">
            <Photo
              src={STORY_SLIDES[3].image}
              alt="Brew and Bloom courtyard with plants and seating"
              className="aspect-[4/3] w-full rounded-[2rem] shadow-soft"
            />
            <div className="absolute -bottom-5 right-5 rounded-2xl bg-espresso px-5 py-3 text-cream shadow-soft">
              <span className="font-display text-2xl font-semibold">2018 → Today</span>
            </div>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-sage-dark">
              Our story
            </p>
            <h2 className="mt-3 font-display text-4xl font-semibold leading-tight tracking-tight text-espresso sm:text-5xl">
              One little cart on FC Road, and a lot of{" "}
              <span className="italic text-terracotta">neighbourly love.</span>
            </h2>
            <p className="mt-5 text-base leading-relaxed text-cocoa/85">
              What started with 27 cups on a rainy August day grew into a courtyard full
              of regulars, book swaps and slow Sunday brunches. Flip through our
              interactive timeline to see how we bloomed.
            </p>
            <Link
              href="/story"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-espresso px-7 py-3.5 text-sm font-semibold text-cream transition hover:bg-cocoa"
            >
              Explore our interactive story
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Hours + offers */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="rounded-[2rem] border border-espresso/8 bg-paper p-8 lg:col-span-3">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-sage">
              Come on in
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold text-espresso">
              Opening &amp; closing hours
            </h2>
            <div className="mt-5">
              <Suspense fallback={<span className="text-sm text-cocoa/60">Checking hours…</span>}>
                <OpenStatus />
              </Suspense>
            </div>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-cocoa/80">
              We&apos;re open seven days a week for coffee, breakfast and unhurried
              afternoons. Last table seating is 45 minutes before closing.
            </p>
            <Link
              href="/hours"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-terracotta transition hover:gap-2.5"
            >
              View the full week&apos;s hours <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="rounded-[2rem] bg-espresso p-8 text-cream lg:col-span-2">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-honey">
              Little thank-yous
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold">
              Offers worth staying for
            </h2>
            <div className="mt-6 space-y-4">
              {activeCoupons.map((coupon) => (
                <div
                  key={coupon.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-white/15 bg-white/5 px-4 py-3.5"
                >
                  <div>
                    <p className="font-mono text-sm font-bold tracking-wider text-honey">
                      {coupon.code}
                    </p>
                    <p className="mt-0.5 text-xs text-cream/75">
                      {discountLabel(coupon)}
                    </p>
                  </div>
                  <Link
                    href={`/book?coupon=${encodeURIComponent(coupon.code)}`}
                    className="shrink-0 rounded-full bg-cream px-3.5 py-1.5 text-xs font-semibold text-espresso transition hover:bg-honey"
                  >
                    Use
                  </Link>
                </div>
              ))}
            </div>
            <Link
              href="/coupons"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-honey transition hover:gap-2.5"
            >
              All coupons <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Booking CTA */}
      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
        <div className="relative overflow-hidden rounded-[2.5rem]">
          <Photo
            src={PHOTOS.table}
            alt="A welcoming table set at Brew and Bloom"
            className="absolute inset-0 h-full w-full"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-espresso/90 via-espresso/70 to-espresso/35" />
          <div className="relative flex flex-col items-start gap-6 px-8 py-16 sm:px-14 sm:py-20">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-honey">
              Save a seat
            </p>
            <h2 className="max-w-xl font-display text-4xl font-semibold leading-tight text-cream sm:text-5xl">
              The best tables are the ones you book ahead.
            </h2>
            <p className="max-w-lg text-base text-cream/80">
              Reserve a spot for morning coffee, a long lunch or an unhurried evening
              with friends — and apply an offer while you book.
            </p>
            <Link
              href="/book"
              className="rounded-full bg-honey px-8 py-3.5 text-sm font-bold text-espresso transition hover:-translate-y-0.5 hover:bg-cream"
            >
              Reserve your table
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
