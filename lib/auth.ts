import "server-only";

import { io } from "next/cache";
import { cookies } from "next/headers";
import type { PublicUser, SessionPayload, User } from "@/lib/types";
import { readStore } from "@/lib/store";
import {
  createSessionToken,
  hashPassword,
  parseSessionToken,
  verifyPassword,
} from "@/lib/crypto";

export const SESSION_COOKIE = "bb_session";
const SESSION_DAYS = 7;

export { hashPassword, verifyPassword };

function getSecret(): string {
  return process.env.SESSION_SECRET || "brewnbloom-local-dev-secret-change-me";
}

export async function setSessionCookie(payload: SessionPayload): Promise<void> {
  const token = createSessionToken(payload, getSecret());
  const expiresAt = new Date(payload.expiresAt);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    expires: expiresAt,
    path: "/",
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const payload = parseSessionToken<SessionPayload>(
    store.get(SESSION_COOKIE)?.value,
    getSecret(),
  );
  if (!payload?.userId || !payload.role || !payload.expiresAt) return null;
  await io();
  if (payload.expiresAt < Date.now()) return null;
  return payload;
}

export async function getCurrentUser(): Promise<PublicUser | null> {
  const session = await getSession();
  if (!session) return null;
  const store = await readStore();
  const user = store.users.find((u) => u.id === session.userId);
  if (!user) return null;
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export async function requireUser(): Promise<PublicUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Please sign in to continue.");
  return user;
}

export async function requireAdmin(): Promise<PublicUser> {
  const user = await requireUser();
  if (user.role !== "admin") throw new Error("Admin access required.");
  return user;
}

export function sessionExpiry(): number {
  return Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
}

export function toPublicUser(user: User): PublicUser {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}
