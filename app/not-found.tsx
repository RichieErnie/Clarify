import Link from "next/link";
import { Compass } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * App-wide 404. Catches every `notFound()` (a stale or forged client/project id,
 * a mistyped URL) that doesn't have a closer boundary, replacing Next's bare
 * default with something on-brand. Renders standalone (outside the app chrome),
 * so it paints its own background and centers itself.
 */
export default function NotFound() {
  return (
    <main className="bg-background flex min-h-svh flex-col items-center justify-center px-6 text-center">
      <span className="bg-muted text-muted-foreground flex size-14 items-center justify-center rounded-full">
        <Compass className="size-7" />
      </span>
      <h1 className="mt-6 text-2xl font-semibold tracking-tight">
        Page not found
      </h1>
      <p className="text-muted-foreground mt-2 max-w-sm text-sm">
        The page you&rsquo;re looking for doesn&rsquo;t exist, or may have been
        moved or deleted.
      </p>
      <Button asChild className="mt-6">
        <Link href="/dashboard">Back to dashboard</Link>
      </Button>
    </main>
  );
}
