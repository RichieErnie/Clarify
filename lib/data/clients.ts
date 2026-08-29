import "server-only";

import type { Client } from "@prisma/client";

import { prisma } from "@/lib/prisma";

/**
 * Data-access layer for Clients — the tenant-isolation boundary.
 *
 * Every function takes the current user's id (`userId`) and scopes every query
 * by it, so a user can only ever read or mutate their own clients. Nothing
 * outside this module (pages, route handlers, Server Actions) should touch
 * `prisma.client` directly.
 *
 * Clients are owned directly via the `ownerId` column, so scoping is a single
 * `where: { ownerId: userId }` clause.
 */

export type CreateClientInput = {
  name: string;
  contactEmail: string;
  contactPhone?: string | null;
  notes: string;
};

export type UpdateClientInput = Partial<CreateClientInput>;

/** List every client owned by the user, newest first. */
export function getClients(userId: string): Promise<Client[]> {
  return prisma.client.findMany({
    where: { ownerId: userId },
    orderBy: { createdAt: "desc" },
  });
}

export type ClientWithProjectCount = Client & { projectCount: number };

/**
 * List the user's clients, each with its project count, newest first.
 *
 * The count comes from Prisma's relation `_count` — a single scoped query with
 * a join, not one query per client (no N+1). Powers the Clients list rollups.
 */
export async function getClientsWithProjectCount(
  userId: string,
): Promise<ClientWithProjectCount[]> {
  const clients = await prisma.client.findMany({
    where: { ownerId: userId },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { projects: true } } },
  });
  // Flatten Prisma's `_count` shape into a clean field for the UI.
  return clients.map(({ _count, ...client }) => ({
    ...client,
    projectCount: _count.projects,
  }));
}

/** Count every client the user owns — a single scoped aggregate, no row fetch.
 * Powers a dashboard headline stat. */
export function getClientCount(userId: string): Promise<number> {
  return prisma.client.count({ where: { ownerId: userId } });
}

/** Fetch a single client by id, or null if it doesn't exist or isn't theirs. */
export function getClientById(
  userId: string,
  clientId: string,
): Promise<Client | null> {
  // findFirst (not findUnique) so we can filter by ownerId alongside the id.
  return prisma.client.findFirst({
    where: { id: clientId, ownerId: userId },
  });
}

/** Create a client owned by the user. */
export function createClient(
  userId: string,
  input: CreateClientInput,
): Promise<Client> {
  return prisma.client.create({
    data: {
      ownerId: userId,
      name: input.name,
      contactEmail: input.contactEmail,
      contactPhone: input.contactPhone ?? null,
      notes: input.notes,
    },
  });
}

/**
 * Update a client the user owns. Returns true if a row matched and was updated,
 * false if no client with that id belongs to the user. The `ownerId` filter is
 * part of the write, so authorization is atomic.
 */
export async function updateClient(
  userId: string,
  clientId: string,
  input: UpdateClientInput,
): Promise<boolean> {
  const { count } = await prisma.client.updateMany({
    where: { id: clientId, ownerId: userId },
    data: input,
  });
  return count > 0;
}

/**
 * Delete a client the user owns. Returns true if a row was deleted. Projects
 * and tasks under the client are removed by the cascade FKs in the schema.
 */
export async function deleteClient(
  userId: string,
  clientId: string,
): Promise<boolean> {
  const { count } = await prisma.client.deleteMany({
    where: { id: clientId, ownerId: userId },
  });
  return count > 0;
}
