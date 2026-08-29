import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarClock,
  ListTodo,
  Pencil,
  Plus,
  User,
} from "lucide-react";

import { getClientById } from "@/lib/data/clients";
import { getProjectById } from "@/lib/data/projects";
import { getTasksByProject } from "@/lib/data/tasks";
import { getCurrentUserId } from "@/lib/session";
import { formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/projects/status-badge";
import { MarkBilled } from "@/components/projects/mark-billed";
import { DeleteProjectButton } from "@/components/projects/delete-project-button";
import { TaskStatusCycle } from "@/components/tasks/task-status-cycle";
import { DeleteTaskButton } from "@/components/tasks/delete-task-button";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string; projectId: string }>;
}) {
  const { id: clientId, projectId } = await params;
  const userId = await getCurrentUserId();

  // All three lookups are userId-scoped in the data layer, so nothing here can
  // leak across tenants. Run them together, then validate.
  const [project, client, tasks] = await Promise.all([
    getProjectById(userId, projectId),
    getClientById(userId, clientId),
    getTasksByProject(userId, projectId),
  ]);

  // Project must exist, be the user's, and actually sit under the client in the
  // URL — otherwise the path is stale or forged.
  if (!project || project.clientId !== clientId) notFound();
  if (!client) notFound();

  // Decimal isn't serializable across the RSC boundary — convert to a number.
  const billedTotal =
    project.billedTotal !== null ? project.billedTotal.toNumber() : null;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          href={`/clients/${clientId}`}
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm transition-colors"
        >
          <ArrowLeft className="size-4" /> Back to {client.name}
        </Link>
        <div className="mt-2 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-tight">
                {project.name}
              </h1>
              <StatusBadge status={project.status} />
              {project.isBilled ? <Badge variant="brand">Billed</Badge> : null}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href={`/clients/${clientId}/projects/${projectId}/edit`}>
                <Pencil /> Edit
              </Link>
            </Button>
            <DeleteProjectButton clientId={clientId} projectId={projectId} />
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Description</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm whitespace-pre-wrap">{project.description}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Billing</CardTitle>
        </CardHeader>
        <CardContent>
          <MarkBilled
            clientId={clientId}
            projectId={projectId}
            isBilled={project.isBilled}
            billedTotal={billedTotal}
          />
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-semibold tracking-tight">
            Tasks{" "}
            <span className="text-muted-foreground font-normal">
              ({tasks.length})
            </span>
          </h2>
          <Button asChild size="sm">
            <Link href={`/clients/${clientId}/projects/${projectId}/tasks/new`}>
              <Plus /> New task
            </Link>
          </Button>
        </div>

        {tasks.length === 0 ? (
          <EmptyState
            icon={ListTodo}
            title="No tasks yet"
            description="Break this project into tasks to track what needs doing and who's on it."
            action={
              <Button asChild>
                <Link
                  href={`/clients/${clientId}/projects/${projectId}/tasks/new`}
                >
                  <Plus /> New task
                </Link>
              </Button>
            }
          />
        ) : (
          <Card className="gap-0 overflow-hidden py-0">
            <ul className="divide-border divide-y">
              {tasks.map((task) => (
                <li
                  key={task.id}
                  className="flex items-center gap-2 px-4 py-3 sm:gap-3 sm:px-6"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{task.title}</div>
                    <div className="text-muted-foreground mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                      <span className="inline-flex items-center gap-1">
                        <User className="size-3.5" /> {task.assignee}
                      </span>
                      {task.dueDate ? (
                        <span className="inline-flex items-center gap-1">
                          <CalendarClock className="size-3.5" /> Due{" "}
                          {formatDate(task.dueDate)}
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <TaskStatusCycle
                    clientId={clientId}
                    projectId={projectId}
                    taskId={task.id}
                    status={task.status}
                  />
                  <div className="flex shrink-0 items-center">
                    <Button
                      asChild
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground hover:text-foreground size-8"
                    >
                      <Link
                        href={`/clients/${clientId}/projects/${projectId}/tasks/${task.id}/edit`}
                        aria-label="Edit task"
                      >
                        <Pencil />
                      </Link>
                    </Button>
                    <DeleteTaskButton
                      clientId={clientId}
                      projectId={projectId}
                      taskId={task.id}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>
    </div>
  );
}
