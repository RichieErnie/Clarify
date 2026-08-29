"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2, Trash2 } from "lucide-react";

import { deleteTaskAction } from "@/lib/actions/tasks";
import { Button } from "@/components/ui/button";

/** Submit button for the delete form — shows a spinner while the action runs. */
function ConfirmButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="destructive" size="sm" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : <Trash2 />}
      {pending ? "Deleting…" : "Delete"}
    </Button>
  );
}

/**
 * Two-step task delete, compact for a list row. The first click swaps the trash
 * icon for an inline confirm, so a destructive action always needs a second,
 * deliberate click. The action is bound to all three ids and revalidates the
 * project page in place (no redirect — we stay on the list).
 */
export function DeleteTaskButton({
  clientId,
  projectId,
  taskId,
}: {
  clientId: string;
  projectId: string;
  taskId: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const deleteWithIds = deleteTaskAction.bind(null, clientId, projectId, taskId);

  if (!confirming) {
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="text-muted-foreground hover:text-destructive size-8"
        onClick={() => setConfirming(true)}
        aria-label="Delete task"
      >
        <Trash2 />
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-muted-foreground hidden text-sm sm:inline">
        Are you sure?
      </span>
      <form action={deleteWithIds}>
        <ConfirmButton />
      </form>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => setConfirming(false)}
      >
        Cancel
      </Button>
    </div>
  );
}
