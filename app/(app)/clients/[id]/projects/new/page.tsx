import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { getClientById } from "@/lib/data/clients";
import { getCurrentUserId } from "@/lib/session";
import { ProjectForm } from "@/components/projects/project-form";

export default async function NewProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: clientId } = await params;
  const userId = await getCurrentUserId();

  // Confirm the parent client exists and belongs to this user before offering
  // the form — otherwise a stray clientId would let you draft an orphan.
  const client = await getClientById(userId, clientId);
  if (!client) notFound();

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div>
        <Link
          href={`/clients/${clientId}`}
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm transition-colors"
        >
          <ArrowLeft className="size-4" /> Back to {client.name}
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          New project
        </h1>
        <p className="text-muted-foreground text-sm">For {client.name}.</p>
      </div>

      <ProjectForm clientId={clientId} mode="create" />
    </div>
  );
}
