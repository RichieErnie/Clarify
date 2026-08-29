import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe Auth.js configuration.
 *
 * This file is imported by `middleware.ts`, which runs on the Edge runtime, so
 * it must NOT import Prisma, bcrypt, or any other Node-only code. The
 * Credentials provider (which needs both) is layered on top of this in
 * `auth.ts`, which only runs on the Node runtime.
 */
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  // Credentials-based auth can only use JWT sessions (no DB session strategy).
  session: {
    strategy: "jwt",
  },
  // Providers are added in `auth.ts`. Kept empty here so the middleware bundle
  // stays Edge-compatible.
  providers: [],
  callbacks: {
    /**
     * Route protection. Auth.js runs this in middleware for every matched
     * request. Returning `false` redirects to `pages.signIn`.
     */
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const { pathname } = nextUrl;
      const isAuthRoute = pathname === "/login" || pathname === "/signup";

      if (isAuthRoute) {
        // Already signed in? Don't show login/signup — go to the app.
        if (isLoggedIn) {
          return Response.redirect(new URL("/dashboard", nextUrl));
        }
        return true;
      }

      // Everything else is protected.
      return isLoggedIn;
    },
    // Persist the user id on the token at sign-in.
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    // Expose the user id on the session — the foundation for the app-layer
    // tenant isolation used by every data query in later milestones.
    session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
