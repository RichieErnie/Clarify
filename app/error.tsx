"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * App-wide error boundary. Catches unexpected runtime errors in nested pages
 * and layouts, rendering a styled dashboard-fallback state instead of a white screen.
 */
export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error for tracking/debugging
    console.error("ErrorBoundary caught an error:", error);
  }, [error]);

  return (
    <main className="bg-background flex min-h-svh flex-col items-center justify-center px-6 text-center">
      <span className="bg-destructive/10 text-destructive flex size-14 items-center justify-center rounded-full">
        <AlertTriangle className="size-7" />
      </span>
      <h1 className="mt-6 text-2xl font-semibold tracking-tight">
        Something went wrong!
      </h1>
      <p className="text-muted-foreground mt-2 max-w-sm text-sm">
        An unexpected error occurred. Please try resetting the page or return to the dashboard if the issue persists.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Button onClick={() => reset()} variant="outline">
          Try again
        </Button>
        <Button asChild>
          <Link href="/dashboard">Back to dashboard</Link>
        </Button>
      </div>
    </main>
  );
}
