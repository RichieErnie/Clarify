import "server-only";

import type { Project, ProjectStatus } from "@prisma/client";

import { prisma } from "@/lib/prisma";

/**
 * Data-access layer for Projects.
 *
 * A project has no owner column of its own — it belongs to a Client, which
 * belongs to a User. So every query is scoped through the relation:
 * `client: { ownerId: userId }`. That single clause guarantees a user can only
 * ever touch projects sitting under one of their own clients.
 *
 * Creating a project first verifies the parent client belongs to the user, so
 * nobody can attach a project to someone else's client by guessing its id.
 */

export type CreateProjectInput = {
  name: string;
  description: string;
  status?: ProjectStatus; // omitted → DB default NOT_STARTED
  isBilled?: boolean; // omitted → DB default false
  billedTotal?: number | null;
};

export type UpdateProjectInput = Partial<CreateProjectInput>;

/** List the projects under a client the user owns, newest first. */
export function getProjectsByClient(
  userId: string,
  clientId: string,
): Promise<Project[]> {
  return prisma.project.findMany({
    where: { clientId, client: { ownerId: userId } },
    orderBy: { createdAt: "desc" },
  });
}

/** Fetch a single project by id, or null if it doesn't resolve to the user. */
export function getProjectById(
  userId: string,
  projectId: string,
): Promise<Project | null> {
  return prisma.project.findFirst({
    where: { id: projectId, client: { ownerId: userId } },
  });
}

/**
 * Create a project under a client the user owns. Returns the new project, or
 * null if the parent client doesn't exist or isn't theirs.
 */
export async function createProject(
  userId: string,
  clientId: string,
  input: CreateProjectInput,
): Promise<Project | null> {
  const client = await prisma.client.findFirst({
    where: { id: clientId, ownerId: userId },
    select: { id: true },
  });
  if (!client) return null;

  return prisma.project.create({
    data: {
      clientId,
      name: input.name,
      description: input.description,
      status: input.status,
      isBilled: input.isBilled,
      billedTotal: input.billedTotal ?? null,
    },
  });
}

/**
 * Update a project the user owns. Returns true if a row matched and was
 * updated. The relation filter is part of the write, so authorization is
 * atomic.
 */
export async function updateProject(
  userId: string,
  projectId: string,
  input: UpdateProjectInput,
): Promise<boolean> {
  const { count } = await prisma.project.updateMany({
    where: { id: projectId, client: { ownerId: userId } },
    data: input,
  });
  return count > 0;
}

/**
 * Delete a project the user owns. Returns true if a row was deleted. Tasks
 * under the project are removed by the cascade FK in the schema.
 */
export async function deleteProject(
  userId: string,
  projectId: string,
): Promise<boolean> {
  const { count } = await prisma.project.deleteMany({
    where: { id: projectId, client: { ownerId: userId } },
  });
  return count > 0;
}

export type ProjectStatusCounts = {
  total: number;
  notStarted: number;
  inProgress: number;
  done: number;
};

/**
 * Roll up the user's projects by status across all their clients.
 *
 * One scoped `groupBy` query (filtered through `client: { ownerId: userId }`),
 * not a per-client loop — no N+1. Powers the Clients list "quick stats".
 */
export async function getProjectStatusCounts(
  userId: string,
): Promise<ProjectStatusCounts> {
  const groups = await prisma.project.groupBy({
    by: ["status"],
    where: { client: { ownerId: userId } },
    _count: { _all: true },
  });

  const counts: ProjectStatusCounts = {
    total: 0,
    notStarted: 0,
    inProgress: 0,
    done: 0,
  };
  for (const group of groups) {
    const n = group._count._all;
    counts.total += n;
    if (group.status === "NOT_STARTED") counts.notStarted = n;
    else if (group.status === "IN_PROGRESS") counts.inProgress = n;
    else if (group.status === "DONE") counts.done = n;
  }
  return counts;
}

/**
 * Set or clear a project's billed state. Billing is stored as a pair: marking
 * billed records the amount; un-billing clears the amount back to null, so an
 * unbilled project never carries a stale total. Scoped through
 * `client: { ownerId: userId }`, so authorization is atomic. Returns true if a
 * row matched.
 */
export async function setProjectBilling(
  userId: string,
  projectId: string,
  isBilled: boolean,
  billedTotal: number | null,
): Promise<boolean> {
  const { count } = await prisma.project.updateMany({
    where: { id: projectId, client: { ownerId: userId } },
    data: {
      isBilled,
      billedTotal: isBilled ? billedTotal : null,
    },
  });
  return count > 0;
}
