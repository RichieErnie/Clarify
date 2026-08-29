import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ChevronRight,
  FolderKanban,
  Mail,
  Pencil,
  Phone,
  Plus,
} from "lucide-react";

import { getClientById } from "@/lib/data/clients";
import { getProjectsByClient } from "@/lib/data/projects";
import { getCurrentUserId } from "@/lib/session";
import { formatCurrency, formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { DeleteClientButton } from "@/components/clients/delete-client-button";
import { StatusBadge } from "@/components/projects/status-badge";

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const userId = await getCurrentUserId();

  const client = await getClientById(userId, id);
  if (!client) notFound();

  const projects = await getProjectsByClient(userId, id);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href="/clients"
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm transition-colors"
        >
          <ArrowLeft className="size-4" /> Back to clients
        </Link>
        <div className="mt-2 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-semibold tracking-tight">
              {client.name}
            </h1>
            <p className="text-muted-foreground text-sm">
              Added {formatDate(client.createdAt)}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href={`/clients/${client.id}/edit`}>
                <Pencil /> Edit
              </Link>
            </Button>
            <DeleteClientButton clientId={client.id} />
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Contact</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 text-sm">
          <div className="flex items-center gap-2">
            <Mail className="text-muted-foreground size-4 shrink-0" />
            <a
              href={`mailto:${client.contactEmail}`}
              className="hover:text-primary hover:underline"
            >
              {client.contactEmail}
            </a>
          </div>
          {client.contactPhone ? (
            <div className="flex items-center gap-2">
              <Phone className="text-muted-foreground size-4 shrink-0" />
              <span>{client.contactPhone}</span>
            </div>
          ) : null}
          <div className="border-border mt-1 border-t pt-3">
            <p className="text-muted-foreground mb-1 text-xs font-medium tracking-wide uppercase">
              Notes
            </p>
            <p className="whitespace-pre-wrap">{client.notes}</p>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold tracking-tight">
            Projects{" "}
            <span className="text-muted-foreground font-normal">
              ({projects.length})
            </span>
          </h2>
          <Button asChild size="sm">
            <Link href={`/clients/${client.id}/projects/new`}>
              <Plus /> New project
            </Link>
          </Button>
        </div>

        {projects.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="No projects yet"
            description="Create the first project for this client to start tracking work and billing."
            action={
              <Button asChild>
                <Link href={`/clients/${client.id}/projects/new`}>
                  <Plus /> New project
                </Link>
              </Button>
            }
          />
        ) : (
          <Card className="gap-0 overflow-hidden py-0">
            <ul className="divide-border divide-y">
              {projects.map((project) => (
                <li key={project.id}>
                  <Link
                    href={`/clients/${client.id}/projects/${project.id}`}
                    className="hover:bg-accent/50 flex items-center gap-3 px-4 py-3.5 transition-colors sm:px-6"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{project.name}</div>
                      <div className="text-muted-foreground truncate text-sm">
                        {project.description}
                      </div>
                    </div>
                    {project.isBilled && project.billedTotal !== null ? (
                      <Badge variant="brand">
                        {formatCurrency(project.billedTotal.toNumber())}
                      </Badge>
                    ) : null}
                    <StatusBadge status={project.status} />
                    <ChevronRight className="text-muted-foreground size-4 shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    </div>
  );
}
