"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  endSession,
  isAdminAuthed,
  passwordMatches,
  safeAdminNext,
  startSession,
} from "@/lib/admin-auth";
import { setBlessingHidden, setGiftStatus } from "@/lib/gifts";

export async function loginAction(formData: FormData) {
  const next = safeAdminNext(formData.get("next"));
  const password = String(formData.get("password") ?? "");

  if (!passwordMatches(password)) {
    redirect(`${next}?error=1`);
  }
  await startSession();
  redirect(next);
}

export async function logoutAction() {
  await endSession();
  redirect("/admin");
}

/**
 * Server actions are publicly reachable endpoints, so every mutation
 * re-checks the session rather than trusting that the page rendered behind a
 * login.
 */
async function requireAdmin() {
  if (!(await isAdminAuthed())) {
    throw new Error("Not authorised.");
  }
}

export async function markVerifiedAction(formData: FormData) {
  await requireAdmin();
  await setGiftStatus(String(formData.get("id")), "verified");
  revalidatePath("/admin");
}

export async function markRejectedAction(formData: FormData) {
  await requireAdmin();
  await setGiftStatus(String(formData.get("id")), "rejected");
  revalidatePath("/admin");
}

export async function markPendingAction(formData: FormData) {
  await requireAdmin();
  await setGiftStatus(String(formData.get("id")), "reported");
  revalidatePath("/admin");
}

export async function toggleBlessingAction(formData: FormData) {
  await requireAdmin();
  await setBlessingHidden(
    String(formData.get("id")),
    formData.get("hidden") === "1",
  );
  revalidatePath("/admin");
  revalidatePath("/blessings");
}
