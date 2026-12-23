import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/auth";

export async function HeaderAuth() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          className="rounded-full px-4 py-2 text-sm font-medium text-espresso transition hover:bg-sand"
        >
          Sign in
        </Link>
        <Link
          href="/signup"
          className="rounded-full bg-espresso px-4 py-2 text-sm font-medium text-cream transition hover:bg-cocoa"
        >
          Join us
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href={user.role === "admin" ? "/admin" : "/account"}
        className="rounded-full border border-espresso/15 bg-paper px-4 py-2 text-sm font-medium text-espresso transition hover:border-espresso/40"
      >
        {user.role === "admin" ? "Admin" : "My Bookings"}
      </Link>
      <form action={logoutAction}>
        <button
          type="submit"
          className="rounded-full px-3 py-2 text-sm text-cocoa transition hover:text-terracotta"
        >
          Log out
        </button>
      </form>
    </div>
  );
}
