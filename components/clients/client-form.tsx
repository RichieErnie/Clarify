"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";

import {
  createClientAction,
  updateClientAction,
  type ClientFormState,
} from "@/lib/actions/clients";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type ClientFormValues = {
  id?: string;
  name?: string;
  contactEmail?: string;
  contactPhone?: string | null;
  notes?: string;
};

/**
 * Shared client form for both create and edit.
 *
 * In "edit" mode the update action is bound to the client id, so the same
 * fields, validation, and error rendering serve both flows. Validation errors
 * come back from the Server Action as inline field messages.
 */
export function ClientForm({
  mode,
  client,
}: {
  mode: "create" | "edit";
  client?: ClientFormValues;
}) {
  const action =
    mode === "edit" && client?.id
      ? updateClientAction.bind(null, client.id)
      : createClientAction;

  const [state, formAction, isPending] = useActionState<
    ClientFormState,
    FormData
  >(action, {});

  const fieldErrors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {state.error ? (
        <p
          role="alert"
          className="border-destructive/30 bg-destructive/10 text-destructive rounded-lg border px-3 py-2 text-sm"
        >
          {state.error}
        </p>
      ) : null}

      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          name="name"
          defaultValue={client?.name ?? ""}
          placeholder="Acme Corp"
          aria-invalid={fieldErrors.name ? true : undefined}
          autoFocus
        />
        {fieldErrors.name ? (
          <p className="text-destructive text-sm">{fieldErrors.name}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="contactEmail">Contact email</Label>
        <Input
          id="contactEmail"
          name="contactEmail"
          type="email"
          defaultValue={client?.contactEmail ?? ""}
          placeholder="ana@acme.co"
          aria-invalid={fieldErrors.contactEmail ? true : undefined}
        />
        {fieldErrors.contactEmail ? (
          <p className="text-destructive text-sm">{fieldErrors.contactEmail}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="contactPhone">
          Contact phone{" "}
          <span className="text-muted-foreground font-normal">(optional)</span>
        </Label>
        <Input
          id="contactPhone"
          name="contactPhone"
          type="tel"
          defaultValue={client?.contactPhone ?? ""}
          placeholder="+44 20 7946 0958"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea
          id="notes"
          name="notes"
          defaultValue={client?.notes ?? ""}
          placeholder="What are you doing for this client?"
          aria-invalid={fieldErrors.notes ? true : undefined}
          rows={4}
        />
        {fieldErrors.notes ? (
          <p className="text-destructive text-sm">{fieldErrors.notes}</p>
        ) : null}
      </div>

      <div className="flex items-center gap-3 pt-1">
        <Button type="submit" disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="animate-spin" />
              {mode === "edit" ? "Saving…" : "Creating…"}
            </>
          ) : mode === "edit" ? (
            "Save changes"
          ) : (
            "Create client"
          )}
        </Button>
        <Button asChild variant="ghost">
          <Link href={client?.id ? `/clients/${client.id}` : "/clients"}>
            Cancel
          </Link>
        </Button>
      </div>
    </form>
  );
}
