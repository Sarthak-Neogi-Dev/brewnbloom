"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { ChatPanel } from "@/app/components/ChatPanel";

export function ChatWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Keep the admin screens clean.
  if (pathname?.startsWith("/admin")) return null;

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-espresso/40 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close chat" : "Open chat"}
        className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-espresso text-cream shadow-soft transition hover:bg-cocoa"
      >
        {open ? (
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        )}
      </button>

      {open && (
        <div className="fixed bottom-24 right-5 z-50 w-[min(420px,calc(100vw-2rem))] lg:w-[420px]">
          <ChatPanel />
        </div>
      )}
    </>
  );
}
