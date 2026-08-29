"use client";

import { useActionState } from "react";
import { Loader2, Play } from "lucide-react";

import { demoLogin, type DemoLoginState } from "@/lib/actions/demo";
import { Button } from "@/components/ui/button";

const initialState: DemoLoginState = {};

/**
 * "Explore the live demo" button. Submits the demo-login action, which reseeds
 * the demo workspace and signs in — no credentials to type. Shows a pending
 * state (the reseed takes a beat) and surfaces a friendly error if it fails.
 */
export function DemoLoginButton() {
  const [state, formAction, isPending] = useActionState(
    demoLogin,
    initialState,
  );

  return (
    <div className="flex flex-col gap-2">
      {state.error ? (
        <p
          role="alert"
          className="border-destructive/30 bg-destructive/10 text-destructive rounded-lg border px-3 py-2 text-sm"
        >
          {state.error}
        </p>
      ) : null}

      <form action={formAction}>
        <Button
          type="submit"
          variant="outline"
          className="w-full"
          disabled={isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="animate-spin" />
              Preparing your demo…
            </>
          ) : (
            <>
              <Play />
              Explore the live demo
            </>
          )}
        </Button>
      </form>

      <p className="text-muted-foreground text-center text-xs">
        No sign-up needed — a sample workspace, reset for each visit.
      </p>
    </div>
  );
}
