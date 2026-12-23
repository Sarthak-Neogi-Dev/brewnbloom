import type { Metadata } from "next";
import { AuthForm } from "@/app/components/AuthForm";
import { Photo } from "@/app/components/Photo";
import { PHOTOS } from "@/lib/seed";

export const metadata: Metadata = { title: "Create Account" };

export default function SignupPage() {
  return (
    <main className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2">
      <div className="order-2 lg:order-1">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-sage">
          Join the neighbourhood
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-espresso sm:text-5xl">
          Let&apos;s get you a{" "}
          <span className="italic text-terracotta">favourite table.</span>
        </h1>
        <p className="mt-3 text-base text-cocoa/80">
          Create an account in a minute to book tables and redeem Brew and Bloom
          coupons.
        </p>
        <div className="mt-8 rounded-3xl border border-espresso/10 bg-paper p-7 shadow-soft">
          <AuthForm mode="signup" />
        </div>
      </div>
      <div className="order-1 lg:order-2">
        <Photo
          src={PHOTOS.table}
          alt="Sunlit cafe table ready for guests"
          className="aspect-[4/5] w-full rounded-[2.25rem] shadow-soft"
          priority
        />
      </div>
    </main>
  );
}
