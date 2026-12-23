"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction, signupAction } from "@/app/actions/auth";
import type { ActionState } from "@/lib/types";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const isSignup = mode === "signup";
  const [state, action, pending] = useActionState<ActionState, FormData>(
    isSignup ? signupAction : loginAction,
    {},
  );

  return (
    <form action={action} className="space-y-4">
      {isSignup && (
        <div>
          <label htmlFor="name" className="block text-sm font-semibold text-espresso">
            Your name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            required
            placeholder="Aarav Deshmukh"
            className="mt-1.5 w-full rounded-2xl border border-espresso/15 bg-cream px-4 py-3 text-sm text-espresso placeholder:text-cocoa/40 focus:border-terracotta focus:outline-none"
          />
          {state.errors?.name && (
            <p className="mt-1.5 text-xs text-terracotta">{state.errors.name}</p>
          )}
        </div>
      )}

      <div>
        <label htmlFor="email" className="block text-sm font-semibold text-espresso">
          Email address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          className="mt-1.5 w-full rounded-2xl border border-espresso/15 bg-cream px-4 py-3 text-sm text-espresso placeholder:text-cocoa/40 focus:border-terracotta focus:outline-none"
        />
        {state.errors?.email && (
          <p className="mt-1.5 text-xs text-terracotta">{state.errors.email}</p>
        )}
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-semibold text-espresso">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={isSignup ? "new-password" : "current-password"}
          required
          minLength={isSignup ? 8 : undefined}
          placeholder={isSignup ? "At least 8 characters" : "Your password"}
          className="mt-1.5 w-full rounded-2xl border border-espresso/15 bg-cream px-4 py-3 text-sm text-espresso placeholder:text-cocoa/40 focus:border-terracotta focus:outline-none"
        />
        {state.errors?.password && (
          <p className="mt-1.5 text-xs text-terracotta">{state.errors.password}</p>
        )}
      </div>

      {state.error && (
        <p
          role="alert"
          className="rounded-2xl border border-terracotta/30 bg-terracotta/10 px-4 py-3 text-sm text-terracotta-dark"
        >
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-espresso py-3.5 text-sm font-semibold text-cream transition hover:bg-cocoa disabled:opacity-60"
      >
        {pending
          ? "One moment…"
          : isSignup
            ? "Create my account"
            : "Sign in"}
      </button>

      <p className="pt-2 text-center text-sm text-cocoa/75">
        {isSignup ? "Already have an account?" : "New to Brew and Bloom?"}{" "}
        <Link
          href={isSignup ? "/login" : "/signup"}
          className="font-semibold text-terracotta underline underline-offset-4"
        >
          {isSignup ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </form>
  );
}
