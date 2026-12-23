"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Photo } from "@/app/components/Photo";
import type { StorySlide } from "@/lib/types";

const AUTOPLAY_MS = 7000;

export function StorySlides({ slides }: { slides: StorySlide[] }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const total = slides.length;

  const go = useCallback(
    (next: number) => {
      setIndex(((next % total) + total) % total);
      setProgress(0);
    },
    [total],
  );

  useEffect(() => {
    if (!playing) return;
    const started = Date.now();
    const timer = window.setInterval(() => {
      const elapsed = Date.now() - started;
      setProgress(Math.min(100, (elapsed / AUTOPLAY_MS) * 100));
      if (elapsed >= AUTOPLAY_MS) {
        go(index + 1);
      }
    }, 80);
    return () => window.clearInterval(timer);
  }, [index, playing, go]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "ArrowRight") go(index + 1);
      if (event.key === "ArrowLeft") go(index - 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, go]);

  const slide = slides[index];

  return (
    <div
      className="overflow-hidden rounded-[2.25rem] border border-espresso/10 bg-paper shadow-soft"
      onMouseEnter={() => setPlaying(false)}
      onMouseLeave={() => setPlaying(true)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
        if (Math.abs(delta) > 50) go(index + (delta < 0 ? 1 : -1));
        touchStartX.current = null;
      }}
    >
      <div className="grid lg:grid-cols-12">
        <div className="relative flex min-h-[420px] flex-col justify-between p-7 sm:p-10 lg:col-span-5 lg:min-h-[540px] lg:p-12">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-terracotta">
              {slide.eyebrow}
            </span>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pause slideshow" : "Play slideshow"}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-espresso/15 text-cocoa transition hover:bg-sand"
            >
              {playing ? (
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                  <rect x="6" y="5" width="4" height="14" rx="1" />
                  <rect x="14" y="5" width="4" height="14" rx="1" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                  <path d="M8 5l11 7-11 7V5Z" />
                </svg>
              )}
            </button>
          </div>

          <div key={index} className="animate-slide-in">
            <p className="font-display text-7xl font-semibold leading-none text-terracotta/20 sm:text-8xl">
              {slide.year}
            </p>
            <h2 className="mt-4 font-display text-3xl font-semibold leading-tight text-espresso sm:text-4xl">
              {slide.title}
            </h2>
            <p className="mt-5 text-base leading-relaxed text-cocoa/85">{slide.body}</p>
            {index === total - 1 && (
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/book"
                  className="rounded-full bg-espresso px-6 py-3 text-sm font-semibold text-cream transition hover:bg-cocoa"
                >
                  Book a table
                </Link>
                <Link
                  href="/menu"
                  className="rounded-full border border-espresso/20 px-6 py-3 text-sm font-semibold text-espresso transition hover:bg-sand"
                >
                  See the menu
                </Link>
              </div>
            )}
          </div>

          <p className="mt-8 text-xs font-medium uppercase tracking-[0.16em] text-sage">
            {slide.caption}
          </p>
        </div>

        <div className="relative min-h-[320px] lg:col-span-7 lg:min-h-[540px]">
          <Photo
            key={`photo-${index}`}
            src={slide.image}
            alt={slide.title}
            className="animate-slide-in absolute inset-0 h-full w-full"
            sizes="(max-width: 1024px) 100vw, 58vw"
          />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-espresso/45 to-transparent" />
          <div className="absolute bottom-5 right-5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Previous slide"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-paper/95 text-espresso shadow-soft transition hover:bg-white"
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Next slide"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-espresso text-cream shadow-soft transition hover:bg-cocoa"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </div>

      {/* Timeline controls */}
      <div className="border-t border-espresso/10 bg-cream/70 px-7 py-5 sm:px-10">
        <div className="flex items-center justify-between gap-4">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-cocoa/70">
            Chapter {index + 1} of {total}
          </span>
          <span className="hidden text-xs text-cocoa/60 sm:inline">
            Use ← → keys or swipe to explore
          </span>
        </div>
        <div className="mt-4 grid grid-cols-6 gap-2" role="tablist" aria-label="Story chapters">
          {slides.map((s, i) => (
            <button
              key={s.year}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Chapter ${i + 1}: ${s.year}`}
              onClick={() => go(i)}
              className="group text-left"
            >
              <div className="h-1.5 overflow-hidden rounded-full bg-espresso/12">
                <div
                  className="h-full rounded-full bg-terracotta transition-[width] duration-100"
                  style={{ width: i < index ? "100%" : i === index ? `${progress}%` : "0%" }}
                />
              </div>
              <span
                className={`mt-2 block text-[11px] font-semibold tracking-wide transition ${
                  i === index ? "text-espresso" : "text-cocoa/50 group-hover:text-cocoa"
                }`}
              >
                {s.year}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
