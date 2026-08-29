import type { ProjectStatus } from "@prisma/client";

import { Badge } from "@/components/ui/badge";

const STATUS_CONFIG: Record<
  ProjectStatus,
  { label: string; variant: "neutral" | "warning" | "success" }
> = {
  NOT_STARTED: { label: "Not started", variant: "neutral" },
  IN_PROGRESS: { label: "In progress", variant: "warning" },
  DONE: { label: "Done", variant: "success" },
};

/** Renders a project's status as a colored badge. Single source of truth for
 * status label + color across the app. */
export function StatusBadge({ status }: { status: ProjectStatus }) {
  const { label, variant } = STATUS_CONFIG[status];
  return <Badge variant={variant}>{label}</Badge>;
}
