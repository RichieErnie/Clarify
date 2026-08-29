import "server-only";

import { redirect } from "next/navigation";

import { auth } from "@/auth";

/**
 * Resolve the current user's id for server-side data access.
 *
 * Every Client/Project/Task query is scoped by this id (through lib/data/*), so
 * Server Actions and server components call this to get the tenant boundary.
 * The app route group is already gated by middleware; this is the authoritative
 * defensive check at the data layer, and it narrows the type to a plain string.
 */
export async function getCurrentUserId(): Promise<string> {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }
  return session.user.id;
}
