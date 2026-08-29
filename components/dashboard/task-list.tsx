import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import type { TaskStatus } from "@prisma/client";

import type { TaskWithContext } from "@/lib/data/tasks";
import { formatShortDate } from "@/lib/format";
import { TASK_STATUS_HEX } from "@/lib/status";
import { Card } from "@/components/ui/card";

// Same status palette as the chart and badges (see lib/status.ts), as a small
// leading dot.
const STATUS_DOT: Record<TaskStatus, { color: string; label: string }> = {
  TODO: { color: TASK_STATUS_HEX.TODO, label: "To do" },
  IN_PROGRESS: { color: TASK_STATUS_HEX.IN_PROGRESS, label: "In progress" },
  DONE: { color: TASK_STATUS_HEX.DONE, label: "Done" },
};

/**
 * A titled card listing tasks from across every project. `dateMode` picks which
 * date to show on the right — the due date (Upcoming) or the created date
 * (Recent) — and each row links through to its project. Presentational: the
 * page passes in the already scoped, already ordered tasks.
 */
export function TaskList({
  title,
  tasks,
  dateMode,
  emptyIcon: EmptyIcon,
  emptyText,
}: {
  title: string;
  tasks: TaskWithContext[];
  dateMode: "due" | "created";
  emptyIcon: LucideIcon;
  emptyText: string;
}) {
  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="flex items-center justify-between border-b px-5 py-3.5">
        <h3 className="text-sm font-semibold">{title}</h3>
        {tasks.length > 0 ? (
          <span className="text-muted-foreground text-xs tabular-nums">
            {tasks.length}
          </span>
        ) : null}
      </div>

      {tasks.length === 0 ? (
        <div className="text-muted-foreground flex flex-col items-center gap-2 px-5 py-10 text-center">
          <EmptyIcon className="size-5 opacity-60" />
          <p className="text-sm">{emptyText}</p>
        </div>
      ) : (
        <ul className="divide-border divide-y">
          {tasks.map((task) => {
            const dot = STATUS_DOT[task.status];
            const date = dateMode === "due" ? task.dueDate : task.createdAt;
            return (
              <li key={task.id}>
                <Link
                  href={`/clients/${task.project.clientId}/projects/${task.project.id}`}
                  className="hover:bg-muted/50 flex items-center gap-3 px-5 py-3 transition-colors"
                >
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: dot.color }}
                    title={dot.label}
                    aria-label={dot.label}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">
                      {task.title}
                    </div>
                    <div className="text-muted-foreground truncate text-xs">
                      {task.project.name} · {task.project.client.name}
                    </div>
                  </div>
                  {date ? (
                    <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
                      {dateMode === "due" ? "Due " : ""}
                      {formatShortDate(date)}
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
