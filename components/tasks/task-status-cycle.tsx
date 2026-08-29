"use client";

import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import type { TaskStatus } from "@prisma/client";

import { cycleTaskStatusAction } from "@/lib/actions/tasks";
import { badgeVariants } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const STATUS_CONFIG: Record<
  TaskStatus,
  { label: string; variant: "neutral" | "warning" | "success" }
> = {
  TODO: { label: "To do", variant: "neutral" },
  IN_PROGRESS: { label: "In progress", variant: "warning" },
  DONE: { label: "Done", variant: "success" },
};

/** The badge is the submit button, styled with the shared badge variants so it
 * matches the read-only badges elsewhere. Shows a spinner while cycling. */
function CycleButton({ status }: { status: TaskStatus }) {
  const { pending } = useFormStatus();
  const { label, variant } = STATUS_CONFIG[status];
  return (
    <button
      type="submit"
      disabled={pending}
      title="Click to advance status"
      aria-label={`Status: ${label}. Click to advance.`}
      className={cn(
        badgeVariants({ variant }),
        "cursor-pointer outline-none transition hover:brightness-95 focus-visible:ring-ring/50 focus-visible:ring-[3px] disabled:cursor-progress disabled:opacity-70",
      )}
    >
      {pending ? <Loader2 className="animate-spin" /> : null}
      {label}
    </button>
  );
}

/**
 * Click-to-cycle task status control. Each click submits a form whose Server
 * Action advances the status one step (To do → In progress → Done → wrap). It's
 * a real form + Server Action — works without JS and revalidates the page in
 * place, so there's no navigation.
 */
export function TaskStatusCycle({
  clientId,
  projectId,
  taskId,
  status,
}: {
  clientId: string;
  projectId: string;
  taskId: string;
  status: TaskStatus;
}) {
  const cycleWithIds = cycleTaskStatusAction.bind(
    null,
    clientId,
    projectId,
    taskId,
  );

  return (
    <form action={cycleWithIds} className="shrink-0">
      <CycleButton status={status} />
    </form>
  );
}
