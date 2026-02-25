"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import slugify from "slugify";
import { requireUser } from "@/lib/auth/require-user";
import { z } from "zod";
import type { Database } from "@/lib/supabase/types";

const MAX_SLUG_LENGTH = 48;

export const onboardingInputSchema = z.object({
  projectName: z.string().min(1, "Project name is required"),
  projectSlug: z.string().optional(),
  firstPostTitle: z.string().min(1, "First post title is required"),
  firstPostBody: z.string().min(1, "First post body is required"),
});

export type CompleteOnboardingInput = z.infer<typeof onboardingInputSchema>;

function toSlug(value: string) {
  const rawSlug = slugify(value, {
    lower: true,
    strict: true,
    trim: true,
  });

  return rawSlug.slice(0, MAX_SLUG_LENGTH);
}

async function resolveUniqueSlug(
  supabase: SupabaseClient<Database>,
  baseSlug: string,
  userId: string,
) {
  const cleanBase = toSlug(baseSlug) || `project-${userId.slice(0, 8)}`;

  const { data: existingProjects, error } = await supabase
    .from("projects")
    .select("slug")
    .ilike("slug", `${cleanBase}%`);

  if (error) {
    throw new Error(error.message);
  }

  const existingSlugs = new Set(
    (existingProjects ?? []).map((row) => row.slug),
  );

  if (!existingSlugs.has(cleanBase)) {
    return cleanBase;
  }

  for (let i = 2; i < 100; i++) {
    const nextSlug = `${cleanBase}-${i}`;
    if (!existingSlugs.has(nextSlug)) {
      return nextSlug;
    }
  }

  return `${cleanBase}-${Date.now().toString().slice(-4)}`;
}

export async function completeOnboardingAction(input: CompleteOnboardingInput) {
  try {
    const { supabase, user } = await requireUser();

    const projectName = input.projectName.trim();
    const firstPostTitle = input.firstPostTitle.trim();
    const firstPostBody = input.firstPostBody.trim();

    if (!projectName || !firstPostTitle || !firstPostBody) {
      return { error: "Please complete all required fields." };
    }

    const uniqueSlug = await resolveUniqueSlug(
      supabase,
      input.projectSlug || projectName,
      user.id,
    );

    const { data: project, error: projectError } = await supabase
      .from("projects")
      .insert({
        name: projectName,
        slug: uniqueSlug,
        user_id: user.id,
      })
      .select("id, slug")
      .single();

    if (projectError || !project) {
      return {
        error: projectError?.message ?? "Could not create your first project.",
      };
    }

    const { error: postError } = await supabase.from("changelog_posts").insert({
      project_id: project.id,
      title: firstPostTitle,
      body: firstPostBody,
      category: "feature",
      status: "published",
      published_at: new Date().toISOString(),
    });

    if (postError) {
      return { error: postError.message };
    }

    const { error: userUpdateError } = await supabase
      .from("users")
      .update({ onboarding_completed: true })
      .eq("id", user.id);

    if (userUpdateError) {
      return { error: userUpdateError.message };
    }

    return { success: true, slug: project.slug };
  } catch {
    return {
      error:
        "Something went wrong while finishing onboarding. Please try again.",
    };
  }
}

export async function skipOnboardingAction() {
  try {
    const { supabase, user } = await requireUser();
    const { error } = await supabase
      .from("users")
      .update({ onboarding_completed: true })
      .eq("id", user.id);

    if (error) {
      return { error: error.message };
    }

    return { success: true };
  } catch {
    return {
      error: "Could not skip onboarding right now. Please try again.",
    };
  }
}
