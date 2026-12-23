"use server";

import { redirect } from "next/navigation";
import {
  clearSessionCookie,
  hashPassword,
  sessionExpiry,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { readStore, writeStore } from "@/lib/store";
import type { ActionState } from "@/lib/types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function signupAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const name = text(formData, "name");
  const email = text(formData, "email").toLowerCase();
  const password = text(formData, "password");
  const errors: Record<string, string> = {};

  if (name.length < 2) errors.name = "Please enter your name (at least 2 characters).";
  if (!EMAIL_RE.test(email)) errors.email = "Please enter a valid email address.";
  if (password.length < 8) errors.password = "Password must be at least 8 characters.";
  if (Object.keys(errors).length) return { errors };

  const result = await writeStore((store) => {
    if (store.users.some((u) => u.email === email)) {
      return { error: "An account with this email already exists. Try signing in." };
    }
    const user = {
      id: `u-${crypto.randomUUID()}`,
      name,
      email,
      passwordHash: hashPassword(password),
      role: "customer" as const,
      createdAt: new Date().toISOString(),
    };
    store.users.push(user);
    return { userId: user.id };
  });

  if ("error" in result) return { error: result.error };

  await setSessionCookie({ userId: result.userId, role: "customer", expiresAt: sessionExpiry() });
  redirect("/account");
}

export async function loginAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const email = text(formData, "email").toLowerCase();
  const password = text(formData, "password");

  if (!EMAIL_RE.test(email) || !password) {
    return { error: "Please enter your email and password." };
  }

  const store = await readStore();
  const user = store.users.find((u) => u.email === email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return { error: "Incorrect email or password." };
  }

  await setSessionCookie({ userId: user.id, role: user.role, expiresAt: sessionExpiry() });
  redirect(user.role === "admin" ? "/admin" : "/account");
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  redirect("/");
}
