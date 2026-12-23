import type { Metadata } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import { SiteFooter } from "@/app/components/SiteFooter";
import { ChatWidget } from "@/app/components/ChatWidget";
import { SiteHeader } from "@/app/components/SiteHeader";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Brew and Bloom · Neighbourhood Cafe on FC Road, Pune",
    template: "%s · Brew and Bloom",
  },
  description:
    "Slow mornings, signature coffee, fresh bakes and warm conversations on FC Road, Pune. Explore our menu, book a table and unlock café offers.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fraunces.variable} ${dmSans.variable}`}>
      <body className="flex min-h-full flex-col bg-cream text-espresso antialiased">
        <SiteHeader />
        {children}
        <SiteFooter />
        <ChatWidget />
      </body>
    </html>
  );
}
