import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * The one empty state for the app: a dashed, centered panel with an icon chip, a
 * heading, an optional line of guidance, and an optional action (usually the
 * primary "create" button). Replaces four hand-rolled variants that had drifted
 * apart on chip size, padding, and whether they had a heading at all.
 *
 * `accent` switches the chip to the brand tint and enlarges everything a touch —
 * used for the dashboard's first-run welcome, which is a warmer onboarding
 * moment than an ordinary "nothing here yet" list.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  accent = false,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  accent?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "border-border flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed py-16 text-center",
        className,
      )}
    >
      <span
        className={cn(
          "flex items-center justify-center rounded-full",
          accent
            ? "bg-primary/10 text-primary size-14"
            : "bg-muted text-muted-foreground size-11",
        )}
      >
        <Icon className={accent ? "size-7" : "size-5"} />
      </span>
      <div className="flex flex-col gap-1.5">
        <p className={accent ? "text-lg font-semibold tracking-tight" : "font-medium"}>
          {title}
        </p>
        {description ? (
          <p className="text-muted-foreground mx-auto max-w-sm text-sm">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="mt-1">{action}</div> : null}
    </div>
  );
}
