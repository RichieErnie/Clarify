"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Project, ProjectStatus } from "@prisma/client";

import { getCurrentUserId } from "@/lib/session";
import {
  createProject,
  updateProject,
  deleteProject,
  setProjectBilling,
} from "@/lib/data/projects";

/**
 * Server Actions for the Projects feature.
 *
 * Projects live under a client, so create/update/delete take the parent
 * clientId (bound in the form) purely for scoping revalidation and redirects —
 * every DB call still goes through lib/data/projects.ts, which enforces
 * ownership through the `client: { ownerId: userId }` relation. Nothing here
 * touches Prisma directly.
 */

export type ProjectFormState = {
  error?: string;
  fieldErrors?: {
    name?: string;
    description?: string;
  };
};

export type BillProjectState = {
  error?: string;
  fieldErrors?: { billedTotal?: string };
};

const PROJECT_STATUSES: ProjectStatus[] = [
  "NOT_STARTED",
  "IN_PROGRESS",
  "DONE",
];

// Decimal(10,2) column ceiling.
const MAX_BILLED = 99_999_999.99;

function parseProjectForm(formData: FormData): {
  values: { name: string; description: string; status: ProjectStatus };
  fieldErrors: NonNullable<ProjectFormState["fieldErrors"]>;
} {
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const statusRaw = String(formData.get("status") ?? "");

  const fieldErrors: NonNullable<ProjectFormState["fieldErrors"]> = {};
  if (!name) fieldErrors.name = "Please enter a project name.";
  if (!description) fieldErrors.description = "Please add a description.";

  // The select only offers valid values; default defensively if tampered with.
  const status = (PROJECT_STATUSES as string[]).includes(statusRaw)
    ? (statusRaw as ProjectStatus)
    : "NOT_STARTED";

  return { values: { name, description, status }, fieldErrors };
}

export async function createProjectAction(
  clientId: string,
  _prevState: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const userId = await getCurrentUserId();
  const { values, fieldErrors } = parseProjectForm(formData);
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  let created: Project | null;
  try {
    created = await createProject(userId, clientId, values);
  } catch {
    return { error: "Couldn't save this project. Please try again." };
  }
  // createProject returns null when the parent client isn't the user's.
  if (!created) return { error: "That client no longer exists." };

  revalidatePath("/clients");
  revalidatePath(`/clients/${clientId}`);
  // Land back on the client, where the new project now appears in the list.
  redirect(`/clients/${clientId}`);
}

export async function updateProjectAction(
  clientId: string,
  projectId: string,
  _prevState: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const userId = await getCurrentUserId();
  const { values, fieldErrors } = parseProjectForm(formData);
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  let updated: boolean;
  try {
    updated = await updateProject(userId, projectId, values);
  } catch {
    return { error: "Couldn't save your changes. Please try again." };
  }
  if (!updated) return { error: "That project no longer exists." };

  revalidatePath("/clients");
  revalidatePath(`/clients/${clientId}`);
  revalidatePath(`/clients/${clientId}/projects/${projectId}`);
  redirect(`/clients/${clientId}/projects/${projectId}`);
}

export async function deleteProjectAction(
  clientId: string,
  projectId: string,
): Promise<void> {
  const userId = await getCurrentUserId();
  await deleteProject(userId, projectId);

  revalidatePath("/clients");
  revalidatePath(`/clients/${clientId}`);
  redirect(`/clients/${clientId}`);
}

export async function markProjectBilledAction(
  clientId: string,
  projectId: string,
  _prevState: BillProjectState,
  formData: FormData,
): Promise<BillProjectState> {
  const userId = await getCurrentUserId();

  const raw = String(formData.get("billedTotal") ?? "").trim();
  const amount = Number(raw);
  if (!raw || Number.isNaN(amount) || amount <= 0) {
    return { fieldErrors: { billedTotal: "Enter an amount greater than $0." } };
  }
  if (amount > MAX_BILLED) {
    return { fieldErrors: { billedTotal: "That amount is too large." } };
  }

  let ok: boolean;
  try {
    ok = await setProjectBilling(userId, projectId, true, amount);
  } catch {
    return { error: "Couldn't update billing. Please try again." };
  }
  if (!ok) return { error: "That project no longer exists." };

  revalidatePath(`/clients/${clientId}`);
  revalidatePath(`/clients/${clientId}/projects/${projectId}`);
  redirect(`/clients/${clientId}/projects/${projectId}`);
}

export async function unbillProjectAction(
  clientId: string,
  projectId: string,
): Promise<void> {
  const userId = await getCurrentUserId();
  await setProjectBilling(userId, projectId, false, null);

  revalidatePath(`/clients/${clientId}`);
  revalidatePath(`/clients/${clientId}/projects/${projectId}`);
  redirect(`/clients/${clientId}/projects/${projectId}`);
}
