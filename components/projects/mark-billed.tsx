"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { Check, Loader2 } from "lucide-react";

import {
  markProjectBilledAction,
  unbillProjectAction,
  type BillProjectState,
} from "@/lib/actions/projects";
import { formatCurrency } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Submit button for the un-bill form — spinner while the action runs. */
function UnbillButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="outline" size="sm" disabled={pending}>
      {pending ? <Loader2 className="animate-spin" /> : null}
      {pending ? "Updating…" : "Un-bill"}
    </Button>
  );
}

/**
 * The "Mark as billed" flow.
 *
 * - Billed: shows the recorded amount and an Un-bill button (which clears both
 *   the flag and the total via the paired data-layer write).
 * - Unbilled: a button reveals an inline amount field; submitting records the
 *   amount. Validation errors come back from the Server Action inline.
 *
 * billedTotal arrives as a plain number — the Decimal is converted on the
 * server before it crosses the RSC boundary.
 */
export function MarkBilled({
  clientId,
  projectId,
  isBilled,
  billedTotal,
}: {
  clientId: string;
  projectId: string;
  isBilled: boolean;
  billedTotal: number | null;
}) {
  const markAction = markProjectBilledAction.bind(null, clientId, projectId);
  const unbillAction = unbillProjectAction.bind(null, clientId, projectId);

  const [state, formAction, isPending] = useActionState<
    BillProjectState,
    FormData
  >(markAction, {});
  const [expanded, setExpanded] = useState(false);

  if (isBilled) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Badge variant="success">
            <Check /> Billed
          </Badge>
          {billedTotal !== null ? (
            <span className="text-lg font-semibold tabular-nums">
              {formatCurrency(billedTotal)}
            </span>
          ) : null}
        </div>
        <form action={unbillAction}>
          <UnbillButton />
        </form>
      </div>
    );
  }

  if (!expanded) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground text-sm">
          This project hasn’t been billed yet.
        </p>
        <Button type="button" size="sm" onClick={() => setExpanded(true)}>
          Mark as billed
        </Button>
      </div>
    );
  }

  const fieldError = state.fieldErrors?.billedTotal;

  return (
    <form action={formAction} className="flex flex-col gap-3">
      {state.error ? (
        <p
          role="alert"
          className="border-destructive/30 bg-destructive/10 text-destructive rounded-lg border px-3 py-2 text-sm"
        >
          {state.error}
        </p>
      ) : null}

      <div className="flex flex-col gap-2">
        <Label htmlFor="billedTotal">Amount billed (USD)</Label>
        <div className="flex items-start gap-2">
          <div className="relative flex-1">
            <span className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm">
              $
            </span>
            <Input
              id="billedTotal"
              name="billedTotal"
              type="number"
              step="0.01"
              min="0"
              inputMode="decimal"
              placeholder="0.00"
              className="pl-7"
              aria-invalid={fieldError ? true : undefined}
              autoFocus
            />
          </div>
          <Button type="submit" disabled={isPending}>
            {isPending ? (
              <>
                <Loader2 className="animate-spin" />
                Saving…
              </>
            ) : (
              "Save"
            )}
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => setExpanded(false)}
          >
            Cancel
          </Button>
        </div>
        {fieldError ? (
          <p className="text-destructive text-sm">{fieldError}</p>
        ) : null}
      </div>
    </form>
  );
}
