import type { Metadata } from "next";
import { ChatPanel } from "@/app/components/ChatPanel";

export const metadata: Metadata = {
  title: "Chat with us",
  description: "Ask the Brew and Bloom assistant about the menu, opening hours, coupons and table bookings.",
};

export default function ChatPage() {
  return (
    <main className="mx-auto max-w-7xl px-5 pt-14 pb-20 sm:px-8">
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-terracotta">
        Brew and Bloom assistant
      </p>
      <h1 className="mt-3 max-w-2xl font-display text-5xl font-semibold tracking-tight text-espresso sm:text-6xl">
        Ask us anything about{" "}
        <span className="italic text-sage">the cafe.</span>
      </h1>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-cocoa/85">
        Get instant answers about our menu, prices, opening hours, coupons and how to book
        a table. If I can&apos;t answer, I&apos;ll point you to our phone number.
      </p>
      <div className="mt-10">
        <ChatPanel fullPage />
      </div>
    </main>
  );
}
