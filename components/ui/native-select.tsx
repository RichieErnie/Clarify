import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * A native <select> styled to match `Input` (same height, radius, border, focus
 * ring, and text sizing), so status pickers line up with the text fields beside
 * them. The browser's own arrow is kept — no extra dependency, fully accessible.
 * Previously this class string was duplicated verbatim in two forms and had
 * drifted from `Input`; this is the single source.
 */
function NativeSelect({
  className,
  ...props
}: React.ComponentProps<"select">) {
  return (
    <select
      data-slot="native-select"
      className={cn(
        "border-input flex h-9 w-full min-w-0 rounded-lg border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
        "aria-invalid:ring-destructive/20 aria-invalid:border-destructive",
        className,
      )}
      {...props}
    />
  );
}

export { NativeSelect };
