import type { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

import { DEMO_CLIENTS, DEMO_USER } from "./sample-data";

/**
 * Demo seeding — shared by `prisma/seed.ts` (Node) and the demo-login Server
 * Action (Next runtime). Both pass in a `PrismaClient`, so this module stays
 * runtime-agnostic: no singleton import, no `server-only`.
 *
 * Everything here is scoped to the demo user's own `ownerId`, so it can never
 * touch another account's data — the same tenant-isolation guarantee the rest
 * of the app relies on.
 */

/** `base` shifted by `days` (negative = into the past). Pure, no mutation of
 * the input. */
function addDays(base: Date, days: number): Date {
  const result = new Date(base);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * Ensure the demo user exists with the known credentials, and return its id.
 * Idempotent — the password is re-hashed and upserted each call, so the demo
 * login keeps working even if the row was edited or the seed never ran.
 */
export async function ensureDemoUser(prisma: PrismaClient): Promise<string> {
  const password = await bcrypt.hash(DEMO_USER.password, 10);
  const user = await prisma.user.upsert({
    where: { email: DEMO_USER.email },
    update: { name: DEMO_USER.name, password },
    create: { name: DEMO_USER.name, email: DEMO_USER.email, password },
    select: { id: true },
  });
  return user.id;
}

/**
 * Reset-on-login: delete the demo user's data and rebuild the sample portfolio
 * fresh. Day offsets are resolved against `now` here, so "upcoming" and "recent"
 * always read as current. Deleting the clients cascades to their projects and
 * tasks (schema FKs), so one `deleteMany` clears the whole tree.
 *
 * Each client is created with its projects and tasks nested in a single write,
 * so the rebuild is a handful of round-trips, not one per row.
 */
export async function resetDemoData(
  prisma: PrismaClient,
  userId: string,
  now: Date = new Date(),
): Promise<void> {
  await prisma.client.deleteMany({ where: { ownerId: userId } });

  for (const client of DEMO_CLIENTS) {
    await prisma.client.create({
      data: {
        ownerId: userId,
        name: client.name,
        contactEmail: client.contactEmail,
        contactPhone: client.contactPhone ?? null,
        notes: client.notes,
        createdAt: addDays(now, -client.createdDaysAgo),
        projects: {
          create: client.projects.map((project) => ({
            name: project.name,
            description: project.description,
            status: project.status,
            isBilled: project.billedTotal != null,
            billedTotal: project.billedTotal ?? null,
            createdAt: addDays(now, -project.createdDaysAgo),
            tasks: {
              create: project.tasks.map((task) => ({
                title: task.title,
                description: task.description ?? null,
                status: task.status,
                assignee: task.assignee,
                dueDate:
                  task.dueInDays == null ? null : addDays(now, task.dueInDays),
                createdAt: addDays(now, -task.createdDaysAgo),
              })),
            },
          })),
        },
      },
    });
  }
}
