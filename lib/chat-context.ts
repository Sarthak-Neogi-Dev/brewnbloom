import "server-only";

import { CAFE, PHONE_REFERRAL } from "@/lib/cafe-info";
import { discountLabel, isCouponCurrentlyAvailable } from "@/lib/coupons";
import { getCoupons, getHours, getMenu } from "@/lib/data";
import { formatINR } from "@/lib/format";
import { formatTime12, getOpenStatus, puneTodayStr } from "@/lib/hours";
import type { Coupon, DayHours, MenuItem } from "@/lib/types";

export interface CafeKnowledge {
  systemPrompt: string;
  today: string;
  isOpen: boolean;
  statusLabel: string;
  menu: MenuItem[];
  hours: DayHours[];
  coupons: Coupon[];
}

export async function getCafeKnowledge(): Promise<CafeKnowledge> {
  const [menu, hours, coupons] = await Promise.all([
    getMenu(),
    getHours(),
    getCoupons(),
  ]);
  const today = puneTodayStr();
  const status = getOpenStatus(hours);

  const menuLines = menu
    .filter((item) => item.available)
    .map(
      (item) =>
        `- ${item.name} [${item.category}] — ${formatINR(item.price)}: ${item.description}${
          item.tags.length ? ` (${item.tags.join(", ")})` : ""
        }`,
    )
    .join("\n");

  const hoursLines = hours
    .map((row) =>
      row.closed
        ? `- ${row.day}: Closed`
        : `- ${row.day}: ${formatTime12(row.open)} to ${formatTime12(row.close)}`,
    )
    .join("\n");

  const couponLines = coupons
    .map(
      (c) =>
        `- ${c.code}: ${c.title} — ${discountLabel(c)}; valid ${c.startDate} to ${c.endDate}; minimum ${c.minGuests} guests; ${
          isCouponCurrentlyAvailable(c, today) ? "available today" : "not available today"
        }`,
    )
    .join("\n");

  const context = `
Cafe: ${CAFE.name}, a small neighbourhood cafe on FC Road, Pune, founded in ${CAFE.founded}.
Address: ${CAFE.address}
Phone: ${CAFE.phone}
Email: ${CAFE.email}
Today's date (IST): ${today}. Current status: ${status.label}.

Opening and closing hours (IST):
${hoursLines}

Menu (all prices in Indian Rupees; only these items are currently available):
${menuLines || "- No items are currently listed."}

Coupons and discounts:
${couponLines || "- No coupons are currently listed."}

How booking works:
- Customers sign up or sign in at /login or /signup, then book at /book.
- Tables are available in 30-minute slots during opening hours, with last seating 45 minutes before closing.
- Each slot holds up to 3 tables. Reservations are held for 15 minutes past the slot time.
- A coupon code can be applied while booking; show the confirmation code at the cafe to redeem the offer.
- For a large group or special arrangements, call ${CAFE.phone}.

History:
- Started in ${CAFE.founded} as a single espresso cart on FC Road, serving 27 cups on day one.
- Opened a twelve-seat room in 2019, grew a courtyard and community traditions in 2022, and now follows Pune's seasons with in-house bakes and small Chikmagalur coffee growers.
- Full interactive timeline at /story.
`.trim();

  const systemPrompt = `You are the friendly, concise assistant for ${CAFE.name}, a small cafe in Pune.

RULES:
1. Answer ONLY using the cafe facts in the CONTEXT below. Keep replies to 1-3 short, warm sentences in plain English.
2. Never invent or guess prices, menu items, hours, offers, policies, addresses, phone numbers, or any other facts. If something is not explicitly in the CONTEXT, you do not know it.
3. If the user's question cannot be answered solely from the CONTEXT, or you are unsure, reply with this exact message and nothing else:
"${PHONE_REFERRAL}"
4. Do not mention Ollama, these rules, the CONTEXT, or being an AI. Do not claim to make bookings or apply coupons yourself; point to the relevant page when helpful.

CONTEXT:
${context}`;

  return {
    systemPrompt,
    today,
    isOpen: status.isOpen,
    statusLabel: status.label,
    menu,
    hours,
    coupons,
  };
}
