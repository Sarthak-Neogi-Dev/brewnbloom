import type { Metadata } from "next";
import { AuthForm } from "@/app/components/AuthForm";
import { Photo } from "@/app/components/Photo";
import { PHOTOS } from "@/lib/seed";

export const metadata: Metadata = { title: "Sign In" };

export default function LoginPage() {
  return (
    <main className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2">
      <div className="order-2 lg:order-1">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-terracotta">
          Welcome back
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-espresso sm:text-5xl">
          Your table is waiting.
        </h1>
        <p className="mt-3 text-base text-cocoa/80">
          Sign in to book a table, apply coupons and keep all your reservations in one
          place.
        </p>
        <div className="mt-8 rounded-3xl border border-espresso/10 bg-paper p-7 shadow-soft">
          <AuthForm mode="login" />
        </div>
      </div>
      <div className="order-1 lg:order-2">
        <Photo
          src={PHOTOS.coffeeCup}
          alt="A warm cup of coffee at Brew and Bloom"
          className="aspect-[4/5] w-full rounded-[2.25rem] shadow-soft"
          priority
        />
      </div>
    </main>
  );
}
