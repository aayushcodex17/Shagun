"use server";

import { revalidatePath } from "next/cache";
import { isAdminAuthed } from "@/lib/admin-auth";
import {
  MAX_TARGET,
  MIN_TARGET,
  createDream,
  moveDream,
  setDreamArchived,
  updateDream,
} from "@/lib/wishlist";

/**
 * Server actions are publicly reachable endpoints, so every one of these
 * re-checks the session rather than trusting that the page rendered behind a
 * login.
 */
async function requireAdmin() {
  if (!(await isAdminAuthed())) {
    throw new Error("Not authorised.");
  }
}

export interface DreamFormState {
  error?: string;
}

function parseDream(formData: FormData):
  | { ok: true; title: string; description: string | null; targetPaise: number }
  | { ok: false; error: string } {
  const title = String(formData.get("title") ?? "").trim();
  if (title.length < 2 || title.length > 80) {
    return { ok: false, error: "Give the dream a name, up to 80 characters." };
  }

  const description = String(formData.get("description") ?? "").trim();
  if (description.length > 300) {
    return { ok: false, error: "Keep the description under 300 characters." };
  }

  const rupees = Number(String(formData.get("target") ?? "").replace(/[,\s]/g, ""));
  if (!Number.isFinite(rupees) || !Number.isInteger(rupees)) {
    return { ok: false, error: "The target should be a whole number of rupees." };
  }
  if (rupees < MIN_TARGET || rupees > MAX_TARGET) {
    return {
      ok: false,
      error: `Pick a target between ₹${MIN_TARGET.toLocaleString("en-IN")} and ₹${MAX_TARGET.toLocaleString("en-IN")}.`,
    };
  }

  return {
    ok: true,
    title,
    description: description || null,
    targetPaise: rupees * 100,
  };
}

function refresh() {
  revalidatePath("/admin/dreams");
  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/gift");
}

export async function createDreamAction(
  _prev: DreamFormState,
  formData: FormData,
): Promise<DreamFormState> {
  await requireAdmin();
  const parsed = parseDream(formData);
  if (!parsed.ok) return { error: parsed.error };

  await createDream({
    title: parsed.title,
    description: parsed.description,
    targetPaise: parsed.targetPaise,
  });
  refresh();
  return {};
}

export async function updateDreamAction(
  _prev: DreamFormState,
  formData: FormData,
): Promise<DreamFormState> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const parsed = parseDream(formData);
  if (!parsed.ok) return { error: parsed.error };

  await updateDream(id, {
    title: parsed.title,
    description: parsed.description,
    targetPaise: parsed.targetPaise,
  });
  refresh();
  return {};
}

export async function archiveDreamAction(formData: FormData) {
  await requireAdmin();
  await setDreamArchived(
    String(formData.get("id")),
    formData.get("archived") === "1",
  );
  refresh();
}

export async function moveDreamAction(formData: FormData) {
  await requireAdmin();
  await moveDream(
    String(formData.get("id")),
    formData.get("direction") === "up" ? -1 : 1,
  );
  refresh();
}
