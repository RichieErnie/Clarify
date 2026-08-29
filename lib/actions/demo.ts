"use server";

import { AuthError } from "next-auth";

import { signIn } from "@/auth";
import { prisma } from "@/lib/prisma";
import { DEMO_USER } from "@/lib/demo/sample-data";
import { ensureDemoUser, resetDemoData } from "@/lib/demo/reset";

export type DemoLoginState = { error?: string };

/**
 * One-click demo login, using a **reset-on-login** strategy: before signing in
 * we ensure the demo user exists and rebuild its sample data from scratch, so
 * every visitor starts from the same pristine, realistic workspace — while
 * keeping full write access (they can create, edit, and delete freely).
 *
 * Tradeoff: one extra delete+reseed per demo login (a few hundred ms), and if
 * two people share the demo account at once, the later login resets the
 * earlier one's view. Both are fine for a portfolio demo, and the whole policy
 * lives in this one function if it ever needs to change.
 *
 * The reset and the sign-in are separated so a redirect (thrown by `signIn` on
 * success) is never swallowed by the DB-error handler.
 */
export async function demoLogin(
  _prevState: DemoLoginState,
  _formData: FormData,
): Promise<DemoLoginState> {
  try {
    const userId = await ensureDemoUser(prisma);
    await resetDemoData(prisma, userId);
  } catch {
    // Most likely the database is unreachable (e.g. a paused free-tier project).
    return {
      error: "Couldn't start the demo just now. Please try again in a moment.",
    };
  }

  try {
    await signIn("credentials", {
      email: DEMO_USER.email,
      password: DEMO_USER.password,
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Couldn't start the demo. Please try again." };
    }
    throw error; // NEXT_REDIRECT — must propagate to complete the login.
  }

  return {};
}
