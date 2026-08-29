import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { getProjectById } from "@/lib/data/projects";
import { getCurrentUserId } from "@/lib/session";
import { TaskForm } from "@/components/tasks/task-form";

export default async function NewTaskPage({
  params,
}: {
  params: Promise<{ id: string; projectId: string }>;
}) {
  const { id: clientId, projectId } = await params;
  const userId = await getCurrentUserId();

  // Confirm the parent project exists, is the user's, and sits under this
  // client before offering the form.
  const project = await getProjectById(userId, projectId);
  if (!project || project.clientId !== clientId) notFound();

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div>
        <Link
          href={`/clients/${clientId}/projects/${projectId}`}
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm transition-colors"
        >
          <ArrowLeft className="size-4" /> Back to {project.name}
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">New task</h1>
        <p className="text-muted-foreground text-sm">For {project.name}.</p>
      </div>

      <TaskForm clientId={clientId} projectId={projectId} mode="create" />
    </div>
  );
}
