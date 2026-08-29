"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Task, TaskStatus } from "@prisma/client";

import { getCurrentUserId } from "@/lib/session";
import {
  createTask,
  updateTask,
  deleteTask,
  getTaskById,
} from "@/lib/data/tasks";

/**
 * Server Actions for the Tasks feature.
 *
 * A task lives under a project, which lives under a client. Create/update/delete
 * take clientId + projectId (bound in the form) purely to scope revalidation and
 * redirects — every DB call still goes through lib/data/tasks.ts, which enforces
 * ownership through the nested `project: { client: { ownerId: userId } }` filter.
 * Nothing here touches Prisma directly.
 */

export type TaskFormState = {
  error?: string;
  fieldErrors?: {
    title?: string;
    assignee?: string;
    dueDate?: string;
  };
};

const TASK_STATUSES: TaskStatus[] = ["TODO", "IN_PROGRESS", "DONE"];

// The click-to-cycle order: To do → In progress → Done → (wrap).
const NEXT_STATUS: Record<TaskStatus, TaskStatus> = {
  TODO: "IN_PROGRESS",
  IN_PROGRESS: "DONE",
  DONE: "TODO",
};

function parseTaskForm(formData: FormData): {
  values: {
    title: string;
    description: string | null;
    status: TaskStatus;
    assignee: string;
    dueDate: Date | null;
  };
  fieldErrors: NonNullable<TaskFormState["fieldErrors"]>;
} {
  const title = String(formData.get("title") ?? "").trim();
  const assignee = String(formData.get("assignee") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const statusRaw = String(formData.get("status") ?? "");
  const dueDateRaw = String(formData.get("dueDate") ?? "").trim();

  const fieldErrors: NonNullable<TaskFormState["fieldErrors"]> = {};
  if (!title) fieldErrors.title = "Please enter a task title.";
  if (!assignee) fieldErrors.assignee = "Please name an assignee.";

  // The date input hands back "YYYY-MM-DD" (parsed as UTC midnight) or "".
  let dueDate: Date | null = null;
  if (dueDateRaw) {
    const parsed = new Date(dueDateRaw);
    if (Number.isNaN(parsed.getTime())) {
      fieldErrors.dueDate = "Enter a valid date.";
    } else {
      dueDate = parsed;
    }
  }

  // The select only offers valid values; default defensively if tampered with.
  const status = (TASK_STATUSES as string[]).includes(statusRaw)
    ? (statusRaw as TaskStatus)
    : "TODO";

  return {
    values: {
      title,
      description: description || null,
      status,
      assignee,
      dueDate,
    },
    fieldErrors,
  };
}

export async function createTaskAction(
  clientId: string,
  projectId: string,
  _prevState: TaskFormState,
  formData: FormData,
): Promise<TaskFormState> {
  const userId = await getCurrentUserId();
  const { values, fieldErrors } = parseTaskForm(formData);
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  let created: Task | null;
  try {
    created = await createTask(userId, projectId, values);
  } catch {
    return { error: "Couldn't save this task. Please try again." };
  }
  // createTask returns null when the parent project isn't the user's.
  if (!created) return { error: "That project no longer exists." };

  revalidatePath(`/clients/${clientId}/projects/${projectId}`);
  redirect(`/clients/${clientId}/projects/${projectId}`);
}

export async function updateTaskAction(
  clientId: string,
  projectId: string,
  taskId: string,
  _prevState: TaskFormState,
  formData: FormData,
): Promise<TaskFormState> {
  const userId = await getCurrentUserId();
  const { values, fieldErrors } = parseTaskForm(formData);
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  let updated: boolean;
  try {
    updated = await updateTask(userId, taskId, values);
  } catch {
    return { error: "Couldn't save your changes. Please try again." };
  }
  if (!updated) return { error: "That task no longer exists." };

  revalidatePath(`/clients/${clientId}/projects/${projectId}`);
  redirect(`/clients/${clientId}/projects/${projectId}`);
}

export async function deleteTaskAction(
  clientId: string,
  projectId: string,
  taskId: string,
): Promise<void> {
  const userId = await getCurrentUserId();
  await deleteTask(userId, taskId);
  // Delete happens from the project detail row, so there's no redirect — a
  // revalidate re-renders the current page without the task.
  revalidatePath(`/clients/${clientId}/projects/${projectId}`);
}

/**
 * Quick click-to-cycle status change. Reads the task's current status on the
 * server (so a stale client view can't set the wrong next value) and advances
 * it one step. Silent no-op if the task isn't the user's or is gone.
 */
export async function cycleTaskStatusAction(
  clientId: string,
  projectId: string,
  taskId: string,
): Promise<void> {
  const userId = await getCurrentUserId();
  const task = await getTaskById(userId, taskId);
  if (!task) return;

  await updateTask(userId, taskId, { status: NEXT_STATUS[task.status] });
  revalidatePath(`/clients/${clientId}/projects/${projectId}`);
}
