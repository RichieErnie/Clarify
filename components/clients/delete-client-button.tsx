"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2, Trash2 } from "lucide-react";

import { deleteClientAction } from "@/lib/actions/clients";
import { Button } from "@/components/ui/button";

/** Submit button for the delete form — shows a spinner while the action runs. */
function ConfirmButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="destructive" size="sm" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : <Trash2 />}
      {pending ? "Deleting…" : "Delete client"}
    </Button>
  );
}

/**
 * Two-step delete. The first click reveals an inline "Are you sure?" confirm
 * rather than a native dialog, so a destructive action always needs a second,
 * deliberate click. The action is bound to the client id and redirects to the
 * list on success.
 */
export function DeleteClientButton({ clientId }: { clientId: string }) {
  const [confirming, setConfirming] = useState(false);
  const deleteWithId = deleteClientAction.bind(null, clientId);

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
      <form action={deleteWithId}>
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
