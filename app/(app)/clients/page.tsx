import Link from "next/link";
import { ChevronRight, Plus, Users } from "lucide-react";

import { getClientsWithProjectCount } from "@/lib/data/clients";
import { getProjectStatusCounts } from "@/lib/data/projects";
import { getCurrentUserId } from "@/lib/session";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

export default async function ClientsPage() {
  const userId = await getCurrentUserId();
  const [clients, projectStats] = await Promise.all([
    getClientsWithProjectCount(userId),
    getProjectStatusCounts(userId),
  ]);

  const stats = [
    { label: "Clients", value: clients.length },
    { label: "Projects", value: projectStats.total },
    { label: "In progress", value: projectStats.inProgress },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Clients</h1>
          <p className="text-muted-foreground text-sm">
            The people and companies you&rsquo;re doing work for.
          </p>
        </div>
        <Button asChild>
          <Link href="/clients/new">
            <Plus /> New client
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="gap-1 py-4">
            <div className="px-4 sm:px-6">
              <div className="text-2xl font-semibold tabular-nums">
                {stat.value}
              </div>
              <div className="text-muted-foreground text-xs sm:text-sm">
                {stat.label}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {clients.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No clients yet"
          description="Add your first client to start tracking their projects."
          action={
            <Button asChild>
              <Link href="/clients/new">
                <Plus /> New client
              </Link>
            </Button>
          }
        />
      ) : (
        <Card className="gap-0 overflow-hidden py-0">
          <ul className="divide-border divide-y">
            {clients.map((client) => (
              <li key={client.id}>
                <Link
                  href={`/clients/${client.id}`}
                  className="hover:bg-accent/50 flex items-center gap-4 px-4 py-3.5 transition-colors sm:px-6"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{client.name}</div>
                    <div className="text-muted-foreground truncate text-sm">
                      {client.contactEmail}
                    </div>
                  </div>
                  <div className="text-muted-foreground shrink-0 text-sm tabular-nums">
                    {client.projectCount}{" "}
                    {client.projectCount === 1 ? "project" : "projects"}
                  </div>
                  <ChevronRight className="text-muted-foreground/60 size-4 shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
