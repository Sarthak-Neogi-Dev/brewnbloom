import type { Metadata } from "next";
import { StorySlides } from "@/app/components/StorySlides";
import { STORY_SLIDES } from "@/lib/seed";

export const metadata: Metadata = {
  title: "Our Story",
  description: "From a single espresso cart on FC Road in 2018 to a neighbourhood favourite — flip through the interactive history of Brew and Bloom.",
};

export default function StoryPage() {
  return (
    <main>
      <section className="mx-auto max-w-7xl px-5 pt-14 sm:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-terracotta">
          Our history · Interactive timeline
        </p>
        <h1 className="mt-3 max-w-3xl font-display text-5xl font-semibold leading-[1.08] tracking-tight text-espresso sm:text-6xl">
          Eight years, a thousand cups, and{" "}
          <span className="italic text-sage">one neighbourhood.</span>
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-cocoa/85">
          Every chapter of Brew and Bloom was written by the people who walked through
          our door. Flip through the slides to travel with us from our very first pour.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <StorySlides slides={STORY_SLIDES} />
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { number: "2018", label: "First cup poured on FC Road" },
            { number: "27", label: "Cups served on opening day" },
            { number: "∞", label: "Slow mornings still ahead" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-3xl border border-espresso/8 bg-paper p-7 text-center"
            >
              <p className="font-display text-4xl font-semibold text-terracotta">
                {stat.number}
              </p>
              <p className="mt-2 text-sm text-cocoa/80">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
