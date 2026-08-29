import type { DefaultSession } from "next-auth";

/**
 * Augment Auth.js types so `session.user.id` and the JWT `id` claim are
 * strongly typed. This is the id that every tenant-scoped data query relies on.
 */
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
  }
}
