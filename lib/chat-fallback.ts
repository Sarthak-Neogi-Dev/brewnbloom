import "server-only";

import { CAFE, PHONE_REFERRAL } from "@/lib/cafe-info";
import { getCafeKnowledge } from "@/lib/chat-context";
import { formatINR } from "@/lib/format";

export type ChatIntent =
  | "greeting"
  | "hours"
  | "menu"
  | "coupons"
  | "booking"
  | "location"
  | "contact"
  | "story";

export interface LocalAnswer {
  intent: ChatIntent | null;
  text: string;
}

const GENERIC_NOISE = new Set([
  "parking",
  "wifi",
  "dog",
  "pets",
  "delivery",
  "swiggy",
  "zomato",
  "card",
  "upi",
  "atm",
  "restroom",
  "washroom",
  "happy hour",
  "music",
  "jobs",
  "hiring",
  "careers",
  "catering",
  "workshop",
  "franchise",
]);

const INTENT_WORDS: Record<ChatIntent, string[]> = {
  greeting: [
    "hello",
    "hi",
    "hey",
    "namaste",
    "good morning",
    "good afternoon",
    "good evening",
    "thanks",
    "thank you",
  ],
  hours: [
    "hour",
    "hours",
    "open",
    "opening",
    "close",
    "closing",
    "timing",
    "when do you",
    "today",
    "weekend",
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
  ],
  menu: [
    "menu",
    "coffee",
    "chai",
    "latte",
    "espresso",
    "cappuccino",
    "cold brew",
    "coldbrew",
    "filter",
    "breakfast",
    "toast",
    "croissant",
    "cake",
    "brownie",
    "cookie",
    "salad",
    "dessert",
    "veg",
    "price",
    "costs",
    "rate",
    "recommend",
    "bestseller",
    "popular",
    "food",
    "drink",
    "beverage",
    "jaggery",
    "cardamom",
  ],
  coupons: ["coupon", "discount", "offer", "promo", "deal", "code", "redeem"],
  booking: [
    "book",
    "booking",
    "reserve",
    "reservation",
    "table",
    "slot",
    "seat",
    "appointment",
    "hold",
  ],
  location: ["where", "address", "locate", "direction", "fc road", "shivajinagar"],
  contact: ["phone", "number", "call", "contact", "email", "reach"],
  story: ["story", "history", "founded", "since", "started", "cart", "origin", "2018"],
};

const ESCAPED_WORDS = {} as Record<ChatIntent, string[]>;
for (const intent of Object.keys(INTENT_WORDS) as ChatIntent[]) {
  ESCAPED_WORDS[intent] = (INTENT_WORDS[intent] as string[]).map((w) =>
    w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
  );
}

export interface DynamicHit {
  keyword: string;
  intent: ChatIntent;
}

export function classifyIntent(
  question: string,
  dynamicHits: DynamicHit[] = [],
): ChatIntent | null {
  const normalized = question.trim().toLowerCase();
  if (!normalized) return null;
  if ([...GENERIC_NOISE].some((n) => normalized.includes(n))) return null;

  const scores: Record<ChatIntent, number> = {
    greeting: 0,
    hours: 0,
    menu: 0,
    coupons: 0,
    booking: 0,
    location: 0,
    contact: 0,
    story: 0,
  };

  for (const intent of Object.keys(ESCAPED_WORDS) as ChatIntent[]) {
    for (const word of ESCAPED_WORDS[intent]) {
      if (/\s/.test(word)) {
        // multi-word phrase: match as a substring
        if (normalized.includes(word)) {
          scores[intent] += word.length > 4 ? 2 : 1;
        }
        continue;
      }
      if (new RegExp(`\\b${word}\\b`).test(normalized)) {
        scores[intent] += word.length > 4 ? 2 : 1;
      } else if (new RegExp(`\\b${word}s\\b`).test(normalized)) {
        scores[intent] += word.length > 4 ? 2 : 1;
      }
    }
  }

  for (const hit of dynamicHits) {
    if (normalized.includes(hit.keyword)) scores[hit.intent] += 2;
  }

  let best: ChatIntent | null = null;
  let bestScore = 0;
  for (const intent of Object.keys(scores) as ChatIntent[]) {
    if (scores[intent] > bestScore) {
      bestScore = scores[intent];
      best = intent;
    }
  }
  if (best && bestScore > 0) return best;
  return null;
}

export async function getLocalAnswer(
  question: string,
  knowledgeOverride?: Awaited<ReturnType<typeof getCafeKnowledge>>,
): Promise<LocalAnswer> {
  const knowledge =
    knowledgeOverride ?? (await getCafeKnowledge());
  const dynamicHits = collectDynamicHits(question, knowledge);
  const intent = classifyIntent(question, dynamicHits);

  if (!intent) {
    return { intent: null, text: PHONE_REFERRAL };
  }

  return { intent, text: buildAnswer(intent, knowledge, question) };
}

function collectDynamicHits(
  question: string,
  knowledge: Awaited<ReturnType<typeof getCafeKnowledge>>,
): DynamicHit[] {
  const lower = question.toLowerCase();
  const hits: DynamicHit[] = [];

  for (const item of knowledge.menu) {
    if (item.available && lower.includes(item.name.toLowerCase())) {
      hits.push({ keyword: item.name, intent: "menu" });
    }
  }
  for (const coupon of knowledge.coupons) {
    if (lower.includes(coupon.code.toLowerCase())) {
      hits.push({ keyword: coupon.code, intent: "coupons" });
    }
  }

  return hits;
}

function buildAnswer(
  intent: ChatIntent,
  knowledge: Awaited<ReturnType<typeof getCafeKnowledge>>,
  question: string,
): string {
  switch (intent) {
    case "greeting": {
      const lower = question.toLowerCase();
      if (/^(thanks|thank you)/.test(lower.trim())) {
        return "You're welcome! Enjoy your time at Brew and Bloom. Ask me anything about the menu, hours or offers.";
      }
      return "Hi there! I can help with our menu, opening hours, coupons and table bookings. What would you like to know?";
    }
    case "hours": {
      const lines = knowledge.hours
        .map((row) => (row.closed ? `- ${row.day}: Closed` : `- ${row.day}: ${row.open} to ${row.close}`))
        .join(" ");
      return `We're currently ${knowledge.statusLabel}. Hours (IST): ${lines}. You can see the full schedule at /hours and book at /book.`;
    }
    case "location": {
      return `We're at ${CAFE.address}. Call ${CAFE.phone} if you need directions.`;
    }
    case "contact": {
      return `Call us at ${CAFE.phone} or email ${CAFE.email}.`;
    }
    case "story": {
      return `Brew and Bloom started in ${CAFE.founded} as a single espresso cart on FC Road. Explore all six chapters at /story.`;
    }
    case "menu": {
      const lower = question.toLowerCase();
      const exact = knowledge.menu.find(
        (item) =>
          item.available &&
          (lower.includes(item.name.toLowerCase()) ||
            item.name.toLowerCase().split(/\s+/).some((w) => lower.includes(w))),
      );
      if (exact) {
        return `${exact.name} is ${formatINR(exact.price)} — ${exact.description} (Category: ${exact.category}).`;
      }
      const picks = knowledge.menu
        .filter((i) => i.available)
        .slice(0, 5)
        .map((i) => `- ${i.name} — ${formatINR(i.price)}`);
      return `Here's a few things on the menu: ${picks.join(" ")}. See everything at /menu.`;
    }
    case "coupons": {
      const today = knowledge.today;
      const active = knowledge.coupons.filter(
        (c) => c.active && today >= c.startDate && today <= c.endDate,
      );
      if (active.length === 0) {
        return "No coupons are available right now. Check /coupons for future offers, or call " + CAFE.phone + " for current details.";
      }
      return `Available now: ${active
        .map((c) => `${c.code} — ${c.title}.`)
        .join(" ")} Apply one when booking at /book.`;
    }
    case "booking": {
      return `Sign in at /login or /signup, then book a table at /book. We take 30-minute slots during opening hours, with last seating 45 minutes before closing; each slot holds up to 3 tables. You can apply a coupon code while booking. For a larger group or special arrangements, call ${CAFE.phone}.`;
    }
  }
}
