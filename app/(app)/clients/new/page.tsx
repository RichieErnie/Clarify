import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { ClientForm } from "@/components/clients/client-form";

export const metadata = { title: "Clients" };

export default function NewClientPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div>
        <Link
          href="/clients"
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-sm transition-colors"
        >
          <ArrowLeft className="size-4" /> Back to clients
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          New client
        </h1>
        <p className="text-muted-foreground text-sm">
          Add a client to start tracking their projects.
        </p>
      </div>
      <ClientForm mode="create" />
    </div>
  );
}
