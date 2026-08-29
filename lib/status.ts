import type { TaskStatus } from "@prisma/client";

/**
 * The single home for status colors used as **solid fills** — the dashboard
 * status donut and the task-list leading dots. Kept as fixed hex (not the oklch
 * theme tokens) so the slices and dots read identically in light and dark, where
 * the near-invisible `muted` token could not. Badges render the same three
 * states as soft Tailwind tints (see `components/ui/badge.tsx`); this is the
 * saturated palette those tints echo: slate → amber → emerald.
 */
export const STATUS_HEX = {
  notStarted: "#94a3b8", // slate-400
  inProgress: "#f59e0b", // amber-500
  done: "#10b981", // emerald-500
} as const;

/** Task status → fill color. TODO shares the "not started" slate. */
export const TASK_STATUS_HEX: Record<TaskStatus, string> = {
  TODO: STATUS_HEX.notStarted,
  IN_PROGRESS: STATUS_HEX.inProgress,
  DONE: STATUS_HEX.done,
};
