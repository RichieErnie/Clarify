"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { getCurrentUserId } from "@/lib/session";
import {
  createClient,
  updateClient,
  deleteClient,
  type CreateClientInput,
} from "@/lib/data/clients";

/**
 * Server Actions for the Clients feature.
 *
 * Each action resolves the current user id and hands it to lib/data/clients.ts,
 * which scopes every query by owner — nothing here touches Prisma directly, so
 * the tenant-isolation boundary stays in one place. Validation mirrors the auth
 * actions: manual checks returning a { error?, fieldErrors? } state the form
 * component renders inline. On success the action redirects (never returns).
 */

export type ClientFormState = {
  error?: string;
  fieldErrors?: {
    name?: string;
    contactEmail?: string;
    contactPhone?: string;
    notes?: string;
  };
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ParsedClientForm = {
  values: CreateClientInput;
  fieldErrors: NonNullable<ClientFormState["fieldErrors"]>;
};

/** Pull the client fields off the form and validate them (shared create/edit). */
function parseClientForm(formData: FormData): ParsedClientForm {
  const name = String(formData.get("name") ?? "").trim();
  const contactEmail = String(formData.get("contactEmail") ?? "")
    .trim()
    .toLowerCase();
  const contactPhone = String(formData.get("contactPhone") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();

  const fieldErrors: NonNullable<ClientFormState["fieldErrors"]> = {};
  if (!name) fieldErrors.name = "Please enter a client name.";
  if (!contactEmail) {
    fieldErrors.contactEmail = "Please enter a contact email.";
  } else if (!EMAIL_RE.test(contactEmail)) {
    fieldErrors.contactEmail = "Enter a valid email address.";
  }
  if (!notes) fieldErrors.notes = "Add a note about this client.";

  return {
    // contactPhone is the one optional column — empty string becomes null.
    values: { name, contactEmail, contactPhone: contactPhone || null, notes },
    fieldErrors,
  };
}

export async function createClientAction(
  _prevState: ClientFormState,
  formData: FormData,
): Promise<ClientFormState> {
  const userId = await getCurrentUserId();
  const { values, fieldErrors } = parseClientForm(formData);
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  try {
    await createClient(userId, values);
  } catch {
    return { error: "Couldn't save this client. Please try again." };
  }

  revalidatePath("/clients");
  redirect("/clients");
}

export async function updateClientAction(
  clientId: string,
  _prevState: ClientFormState,
  formData: FormData,
): Promise<ClientFormState> {
  const userId = await getCurrentUserId();
  const { values, fieldErrors } = parseClientForm(formData);
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  let updated: boolean;
  try {
    updated = await updateClient(userId, clientId, values);
  } catch {
    return { error: "Couldn't save your changes. Please try again." };
  }
  // updateMany matched no row → the client isn't the user's (or is gone).
  if (!updated) return { error: "That client no longer exists." };

  revalidatePath("/clients");
  revalidatePath(`/clients/${clientId}`);
  redirect(`/clients/${clientId}`);
}

export async function deleteClientAction(clientId: string): Promise<void> {
  const userId = await getCurrentUserId();
  // Scoped delete: a mismatched owner simply deletes nothing. Cascade FKs in
  // the schema remove the client's projects and tasks.
  await deleteClient(userId, clientId);

  revalidatePath("/clients");
  redirect("/clients");
}
