import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { getProjectById } from "@/lib/data/projects";
import { getTaskById } from "@/lib/data/tasks";
import { getCurrentUserId } from "@/lib/session";
import { TaskForm } from "@/components/tasks/task-form";

export default async function EditTaskPage({
  params,
}: {
  params: Promise<{ id: string; projectId: string; taskId: string }>;
}) {
  const { id: clientId, projectId, taskId } = await params;
  const userId = await getCurrentUserId();

  const [project, task] = await Promise.all([
    getProjectById(userId, projectId),
    getTaskById(userId, taskId),
  ]);

  // The task must be the user's and belong to this project; the project must
  // belong to the client in the URL. Otherwise the path is stale or forged.
  if (!project || project.clientId !== clientId) notFound();
  if (!task || task.projectId !== projectId) notFound();

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div>
        <Link
          href={`/clients/${clientId}/projects/${projectId}`}
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm transition-colors"
        >
          <ArrowLeft className="size-4" /> Back to {project.name}
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Edit task</h1>
      </div>

      <TaskForm
        clientId={clientId}
        projectId={projectId}
        mode="edit"
        task={{
          id: task.id,
          title: task.title,
          description: task.description,
          status: task.status,
          assignee: task.assignee,
          // Date → "YYYY-MM-DD" for the date input (stored as UTC midnight, so
          // the slice round-trips).
          dueDate: task.dueDate ? task.dueDate.toISOString().slice(0, 10) : "",
        }}
      />
    </div>
  );
}
