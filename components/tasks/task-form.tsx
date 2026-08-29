"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import type { TaskStatus } from "@prisma/client";

import {
  createTaskAction,
  updateTaskAction,
  type TaskFormState,
} from "@/lib/actions/tasks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: "TODO", label: "To do" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "DONE", label: "Done" },
];

type TaskFormValues = {
  id?: string;
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  assignee?: string;
  dueDate?: string; // "YYYY-MM-DD" for the date input, or ""
};

/**
 * Shared task form for both create and edit.
 *
 * Tasks belong to a project (under a client), so both ids are passed in and
 * bound to the action; edit additionally binds the task id. Same fields,
 * validation, and inline error rendering serve both flows.
 */
export function TaskForm({
  clientId,
  projectId,
  mode,
  task,
}: {
  clientId: string;
  projectId: string;
  mode: "create" | "edit";
  task?: TaskFormValues;
}) {
  const action =
    mode === "edit" && task?.id
      ? updateTaskAction.bind(null, clientId, projectId, task.id)
      : createTaskAction.bind(null, clientId, projectId);

  const [state, formAction, isPending] = useActionState<TaskFormState, FormData>(
    action,
    {},
  );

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
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          name="title"
          defaultValue={task?.title ?? ""}
          placeholder="Design the homepage"
          aria-invalid={fieldErrors.title ? true : undefined}
          autoFocus
        />
        {fieldErrors.title ? (
          <p className="text-destructive text-sm">{fieldErrors.title}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="assignee">Assignee</Label>
        <Input
          id="assignee"
          name="assignee"
          defaultValue={task?.assignee ?? ""}
          placeholder="Alex Rivera"
          aria-invalid={fieldErrors.assignee ? true : undefined}
        />
        {fieldErrors.assignee ? (
          <p className="text-destructive text-sm">{fieldErrors.assignee}</p>
        ) : null}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="status">Status</Label>
          <NativeSelect
            id="status"
            name="status"
            defaultValue={task?.status ?? "TODO"}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </NativeSelect>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="dueDate">
            Due date{" "}
            <span className="text-muted-foreground font-normal">(optional)</span>
          </Label>
          <Input
            id="dueDate"
            name="dueDate"
            type="date"
            defaultValue={task?.dueDate ?? ""}
            aria-invalid={fieldErrors.dueDate ? true : undefined}
          />
          {fieldErrors.dueDate ? (
            <p className="text-destructive text-sm">{fieldErrors.dueDate}</p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="description">
          Description{" "}
          <span className="text-muted-foreground font-normal">(optional)</span>
        </Label>
        <Textarea
          id="description"
          name="description"
          defaultValue={task?.description ?? ""}
          placeholder="Any extra detail…"
          rows={3}
        />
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
            "Create task"
          )}
        </Button>
        <Button asChild variant="ghost">
          <Link href={`/clients/${clientId}/projects/${projectId}`}>Cancel</Link>
        </Button>
      </div>
    </form>
  );
}
