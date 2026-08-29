import NextAuth from "next-auth";

import { authConfig } from "@/auth.config";

/**
 * Build an Edge-compatible Auth.js instance from the base config only (no
 * Credentials provider → no Prisma/bcrypt pulled into the middleware bundle).
 * The `authorized` callback in `authConfig` does the actual route protection.
 */
export const { auth: middleware } = NextAuth(authConfig);

export const config = {
  // Run middleware on every route except Next internals, static assets, and the
  // Auth.js API routes (which must stay publicly reachable for sign-in/out).
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
