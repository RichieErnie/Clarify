import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { getClientById } from "@/lib/data/clients";
import { getCurrentUserId } from "@/lib/session";
import { ClientForm } from "@/components/clients/client-form";

export default async function EditClientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const userId = await getCurrentUserId();

  const client = await getClientById(userId, id);
  if (!client) notFound();

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div>
        <Link
          href={`/clients/${client.id}`}
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm transition-colors"
        >
          <ArrowLeft className="size-4" /> Back to client
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          Edit client
        </h1>
        <p className="text-muted-foreground text-sm">
          Update {client.name}&rsquo;s details.
        </p>
      </div>
      <ClientForm
        mode="edit"
        client={{
          id: client.id,
          name: client.name,
          contactEmail: client.contactEmail,
          contactPhone: client.contactPhone,
          notes: client.notes,
        }}
      />
    </div>
  );
}
