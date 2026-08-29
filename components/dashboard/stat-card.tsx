import type { ReactNode } from "react";

/**
 * A single headline metric for the dashboard: a label, a big number, and a
 * tinted icon chip. Purely presentational — the page passes in the already
 * aggregated count, so this component never touches data.
 */
export function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: ReactNode;
}) {
  return (
    <div className="bg-card rounded-lg border p-5 shadow-xs">
      <div className="flex items-center justify-between gap-3">
        <span className="text-muted-foreground text-sm font-medium">
          {label}
        </span>
        <span className="bg-primary/10 text-primary flex size-9 items-center justify-center rounded-lg">
          {icon}
        </span>
      </div>
      <div className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
        {value}
      </div>
    </div>
  );
}
