import { Suspense } from "react";
import Link from "next/link";
import { BrandMark } from "@/app/components/BrandMark";
import { HeaderAuth } from "@/app/components/HeaderAuth";
import { MobileMenu } from "@/app/components/MobileMenu";
import { NAV_LINKS } from "@/lib/nav";

function AuthFallback() {
  return <div className="h-9 w-32 animate-pulse rounded-full bg-sand" aria-hidden="true" />;
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-espresso/10 bg-cream/90 backdrop-blur-md">
      <div className="relative mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-3">
          <BrandMark className="h-10 w-10 shrink-0" />
          <span className="flex flex-col leading-none">
            <span className="font-display text-xl font-semibold tracking-tight text-espresso">
              Brew &amp; Bloom
            </span>
            <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-sage">
              FC Road · Pune
            </span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-3.5 py-2 text-sm font-medium text-cocoa transition hover:bg-sand hover:text-espresso"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:block">
          <Suspense fallback={<AuthFallback />}>
            <HeaderAuth />
          </Suspense>
        </div>

        <MobileMenu>
          <Suspense fallback={<AuthFallback />}>
            <HeaderAuth />
          </Suspense>
        </MobileMenu>
      </div>
    </header>
  );
}
