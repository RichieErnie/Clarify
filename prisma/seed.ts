import { PrismaClient } from "@prisma/client";

import { DEMO_USER } from "../lib/demo/sample-data";
import { ensureDemoUser, resetDemoData } from "../lib/demo/reset";

/**
 * Seed script — run with `npm run db:seed` (wired via the `prisma.seed` config
 * in package.json, so `prisma migrate reset` also invokes it).
 *
 * It ensures the demo user exists and (re)builds its sample portfolio. Safe to
 * run repeatedly: it clears the demo user's data first, so you always land on
 * the same known state. It only ever touches the demo account.
 */
async function main() {
  const prisma = new PrismaClient();
  try {
    const userId = await ensureDemoUser(prisma);
    await resetDemoData(prisma, userId);

    const clientCount = await prisma.client.count({
      where: { ownerId: userId },
    });
    console.log(
      `✓ Seeded ${clientCount} clients for demo user ${DEMO_USER.email}`,
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
