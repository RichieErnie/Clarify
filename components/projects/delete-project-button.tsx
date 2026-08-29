"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2, Trash2 } from "lucide-react";

import { deleteProjectAction } from "@/lib/actions/projects";
import { Button } from "@/components/ui/button";

/** Submit button for the delete form — shows a spinner while the action runs. */
function ConfirmButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="destructive" size="sm" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : <Trash2 />}
      {pending ? "Deleting…" : "Delete project"}
    </Button>
  );
}

/**
 * Two-step delete, mirroring the client delete button. The first click reveals
 * an inline confirm so a destructive action always needs a second, deliberate
 * click. The action is bound to both ids and redirects to the client on success
 * (the project's tasks are removed by the cascade FK).
 */
export function DeleteProjectButton({
  clientId,
  projectId,
}: {
  clientId: string;
  projectId: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const deleteWithIds = deleteProjectAction.bind(null, clientId, projectId);

  if (!confirming) {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setConfirming(true)}
      >
        <Trash2 /> Delete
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
