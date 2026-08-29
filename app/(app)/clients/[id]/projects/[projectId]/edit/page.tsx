import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { getProjectById } from "@/lib/data/projects";
import { getCurrentUserId } from "@/lib/session";
import { ProjectForm } from "@/components/projects/project-form";

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string; projectId: string }>;
}) {
  const { id: clientId, projectId } = await params;
  const userId = await getCurrentUserId();

  const project = await getProjectById(userId, projectId);
  // Must exist, be the user's, and actually belong to the client in the URL.
  if (!project || project.clientId !== clientId) notFound();

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div>
        <Link
          href={`/clients/${clientId}/projects/${projectId}`}
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm transition-colors"
        >
          <ArrowLeft className="size-4" /> Back to project
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          Edit project
        </h1>
      </div>

      <ProjectForm
        clientId={clientId}
        mode="edit"
        project={{
          id: project.id,
          name: project.name,
          description: project.description,
          status: project.status,
        }}
      />
    </div>
  );
}
