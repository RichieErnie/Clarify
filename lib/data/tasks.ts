import "server-only";

import type { Task, TaskStatus } from "@prisma/client";

import { prisma } from "@/lib/prisma";

/**
 * Data-access layer for Tasks.
 *
 * A task is two relations deep from the user: Task → Project → Client → User.
 * So every query is scoped through the nested relation filter
 * `project: { client: { ownerId: userId } }`, which guarantees a user can only
 * ever touch tasks that roll up to one of their own clients.
 *
 * Creating a task first verifies the parent project resolves to a client the
 * user owns, so nobody can attach a task to someone else's project.
 */

export type CreateTaskInput = {
  title: string;
  description?: string | null;
  status?: TaskStatus; // omitted → DB default TODO
  assignee: string;
  dueDate?: Date | null;
};

export type UpdateTaskInput = Partial<CreateTaskInput>;

/** List the tasks under a project the user owns, newest first. */
export function getTasksByProject(
  userId: string,
  projectId: string,
): Promise<Task[]> {
  return prisma.task.findMany({
    where: { projectId, project: { client: { ownerId: userId } } },
    orderBy: { createdAt: "desc" },
  });
}

/** Fetch a single task by id, or null if it doesn't resolve to the user. */
export function getTaskById(
  userId: string,
  taskId: string,
): Promise<Task | null> {
  return prisma.task.findFirst({
    where: { id: taskId, project: { client: { ownerId: userId } } },
  });
}

/**
 * Create a task under a project the user owns. Returns the new task, or null if
 * the parent project doesn't exist or doesn't resolve to one of their clients.
 */
export async function createTask(
  userId: string,
  projectId: string,
  input: CreateTaskInput,
): Promise<Task | null> {
  const project = await prisma.project.findFirst({
    where: { id: projectId, client: { ownerId: userId } },
    select: { id: true },
  });
  if (!project) return null;

  return prisma.task.create({
    data: {
      projectId,
      title: input.title,
      description: input.description ?? null,
      status: input.status,
      assignee: input.assignee,
      dueDate: input.dueDate ?? null,
    },
  });
}

/**
 * Update a task the user owns. Returns true if a row matched and was updated.
 * The nested relation filter is part of the write, so authorization is atomic.
 */
export async function updateTask(
  userId: string,
  taskId: string,
  input: UpdateTaskInput,
): Promise<boolean> {
  const { count } = await prisma.task.updateMany({
    where: { id: taskId, project: { client: { ownerId: userId } } },
    data: input,
  });
  return count > 0;
}

/** Delete a task the user owns. Returns true if a row was deleted. */
export async function deleteTask(
  userId: string,
  taskId: string,
): Promise<boolean> {
  const { count } = await prisma.task.deleteMany({
    where: { id: taskId, project: { client: { ownerId: userId } } },
  });
  return count > 0;
}

/** Count every task that rolls up to one of the user's clients. A single
 * scoped aggregate. Powers a dashboard headline stat. */
export function getTaskCount(userId: string): Promise<number> {
  return prisma.task.count({
    where: { project: { client: { ownerId: userId } } },
  });
}

/**
 * A task plus just enough of its parent project and client to label it and link
 * to it from a cross-project list. The project/client fields are pulled in the
 * same query via a nested `select`, so a list of tasks costs one round-trip, not
 * one-per-task (no N+1).
 */
export type TaskWithContext = Task & {
  project: {
    id: string;
    name: string;
    clientId: string;
    client: { name: string };
  };
};

// The project + client join reused by both dashboard task lists.
const taskContextInclude = {
  project: {
    select: {
      id: true,
      name: true,
      clientId: true,
      client: { select: { name: true } },
    },
  },
} as const;

/**
 * The user's most recently created tasks across every project, newest first.
 * One scoped query, capped at `limit`. Powers the dashboard "Recent tasks" list.
 */
export function getRecentTasks(
  userId: string,
  limit = 5,
): Promise<TaskWithContext[]> {
  return prisma.task.findMany({
    where: { project: { client: { ownerId: userId } } },
    orderBy: { createdAt: "desc" },
    take: limit,
    include: taskContextInclude,
  });
}

/**
 * The user's soonest-due unfinished work across every project: tasks with a due
 * date of today or later that aren't DONE, earliest first. One scoped query,
 * capped at `limit`. Powers the dashboard "Upcoming" list.
 */
export function getUpcomingTasks(
  userId: string,
  limit = 5,
): Promise<TaskWithContext[]> {
  // Compare against the start of today in UTC — dueDates are stored at UTC
  // midnight, so keeping the boundary in the same frame means a task due later
  // *today* still counts as upcoming rather than dropping off at local midnight.
  const startOfToday = new Date();
  startOfToday.setUTCHours(0, 0, 0, 0);

  return prisma.task.findMany({
    where: {
      project: { client: { ownerId: userId } },
      status: { not: "DONE" },
      dueDate: { gte: startOfToday },
    },
    orderBy: { dueDate: "asc" },
    take: limit,
    include: taskContextInclude,
  });
}
