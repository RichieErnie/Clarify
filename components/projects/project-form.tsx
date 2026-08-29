"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import type { ProjectStatus } from "@prisma/client";

import {
  createProjectAction,
  updateProjectAction,
  type ProjectFormState,
} from "@/lib/actions/projects";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

const STATUS_OPTIONS: { value: ProjectStatus; label: string }[] = [
  { value: "NOT_STARTED", label: "Not started" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "DONE", label: "Done" },
];

type ProjectFormValues = {
  id?: string;
  name?: string;
  description?: string;
  status?: ProjectStatus;
};

/**
 * Shared project form for both create and edit.
 *
 * Projects belong to a client, so the parent clientId is always passed in and
 * bound to the action. In "edit" mode the update action is additionally bound
 * to the project id. Same fields, validation, and error rendering serve both.
 */
export function ProjectForm({
  clientId,
  mode,
  project,
}: {
  clientId: string;
  mode: "create" | "edit";
  project?: ProjectFormValues;
}) {
  const action =
    mode === "edit" && project?.id
      ? updateProjectAction.bind(null, clientId, project.id)
      : createProjectAction.bind(null, clientId);

  const [state, formAction, isPending] = useActionState<
    ProjectFormState,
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
          defaultValue={project?.name ?? ""}
          placeholder="Website redesign"
          aria-invalid={fieldErrors.name ? true : undefined}
          autoFocus
        />
        {fieldErrors.name ? (
          <p className="text-destructive text-sm">{fieldErrors.name}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          name="description"
          defaultValue={project?.description ?? ""}
          placeholder="What does this project involve?"
          aria-invalid={fieldErrors.description ? true : undefined}
          rows={4}
        />
        {fieldErrors.description ? (
          <p className="text-destructive text-sm">{fieldErrors.description}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="status">Status</Label>
        <NativeSelect
          id="status"
          name="status"
          defaultValue={project?.status ?? "NOT_STARTED"}
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </NativeSelect>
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
            "Create project"
          )}
        </Button>
        <Button asChild variant="ghost">
          <Link
            href={
              mode === "edit" && project?.id
                ? `/clients/${clientId}/projects/${project.id}`
                : `/clients/${clientId}`
            }
          >
            Cancel
          </Link>
        </Button>
      </div>
    </form>
  );
}
