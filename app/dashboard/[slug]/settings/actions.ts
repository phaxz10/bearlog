"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth/require-user";
import { isProUser } from "@/lib/billing/entitlements";
import { sanitizeCustomCss } from "@/lib/security/sanitize-custom-css";

const updateProjectGeneralSchema = z.object({
  projectSlug: z.string().trim().min(1, "Project slug is required."),
  name: z
    .string()
    .trim()
    .min(2, "Project name must be at least 2 characters.")
    .max(80, "Project name must be 80 characters or less."),
  description: z
    .string()
    .max(240, "Description must be 240 characters or less.")
    .optional(),
});

const updateProjectPublicPageCssSchema = z.object({
  projectSlug: z.string().trim().min(1, "Project slug is required."),
  publicPageCustomCss: z
    .string()
    .max(10000, "Public page CSS must be 10000 characters or less."),
});

export async function updateProjectGeneralAction(input: unknown) {
  const parsed = updateProjectGeneralSchema.safeParse(input);

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? "Could not save project settings.",
    };
  }

  try {
    const { supabase, user } = await requireUser();
    const { data: project, error: projectError } = await supabase
      .from("projects")
      .select("id")
      .eq("slug", parsed.data.projectSlug)
      .eq("user_id", user.id)
      .maybeSingle();

    if (projectError) {
      return { error: projectError.message };
    }

    if (!project) {
      return { error: "Project not found." };
    }

    const { error: updateError } = await supabase
      .from("projects")
      .update({
        name: parsed.data.name,
        description: parsed.data.description?.trim() || null,
      })
      .eq("id", project.id);

    if (updateError) {
      return { error: updateError.message };
    }

    revalidatePath(`/dashboard/${parsed.data.projectSlug}`);
    revalidatePath(`/dashboard/${parsed.data.projectSlug}/settings`);
    revalidatePath(`/u/${parsed.data.projectSlug}`);

    return { success: true };
  } catch {
    return { error: "Could not save project settings right now." };
  }
}

export async function updateProjectPublicPageCssAction(input: unknown) {
  const parsed = updateProjectPublicPageCssSchema.safeParse(input);

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ??
        "Could not save public page custom CSS.",
    };
  }

  try {
    const sanitizedCss = sanitizeCustomCss(parsed.data.publicPageCustomCss);
    const { supabase, user } = await requireUser();
    const { data: project, error: projectError } = await supabase
      .from("projects")
      .select("id")
      .eq("slug", parsed.data.projectSlug)
      .eq("user_id", user.id)
      .maybeSingle();

    if (projectError) {
      return { error: projectError.message };
    }

    if (!project) {
      return { error: "Project not found." };
    }

    const { error: updateError } = await supabase
      .from("projects")
      .update({
        public_page_custom_css: isProUser(user) ? sanitizedCss : null,
      })
      .eq("id", project.id);

    if (updateError) {
      return { error: updateError.message };
    }

    revalidatePath(`/dashboard/${parsed.data.projectSlug}`);
    revalidatePath(`/dashboard/${parsed.data.projectSlug}/settings`);
    revalidatePath(`/u/${parsed.data.projectSlug}`);

    return { success: true };
  } catch {
    return { error: "Could not save public page custom CSS right now." };
  }
}
