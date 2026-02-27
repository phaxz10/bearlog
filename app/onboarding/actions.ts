"use server";

import { z } from "zod";
import type { CompleteOnboardingInput } from "@/app/onboarding/schema";
import { requireUser } from "@/lib/auth/require-user";
import { resolveUniqueProjectSlug } from "@/lib/projects/slug";

const createFirstProjectSchema = z.object({
  projectName: z
    .string()
    .trim()
    .min(2, "Project name must be at least 2 characters.")
    .max(80, "Project name must be 80 characters or less."),
  projectSlug: z
    .string()
    .trim()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers, and dashes only.",
    )
    .optional(),
});

type CreateFirstProjectInput = z.infer<typeof createFirstProjectSchema>;

export async function createFirstProjectAction(input: CreateFirstProjectInput) {
  const parsed = createFirstProjectSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ??
        "Something went wrong while creating your project. Please try again.",
    };
  }

  try {
    const { supabase, user } = await requireUser();
    const projectName = parsed.data.projectName;

    const { data: existingProject, error: existingProjectError } =
      await supabase
        .from("projects")
        .select("id, slug")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();

    if (existingProjectError) {
      return { error: existingProjectError.message };
    }

    if (existingProject) {
      return { success: true, slug: existingProject.slug };
    }

    const uniqueSlug = await resolveUniqueProjectSlug(
      supabase,
      parsed.data.projectSlug || projectName,
      user.id,
    );

    const { data: project, error: projectError } = await supabase
      .from("projects")
      .insert({
        name: projectName,
        slug: uniqueSlug,
        user_id: user.id,
      })
      .select("slug")
      .single();

    if (projectError || !project) {
      return {
        error: projectError?.message ?? "Could not create your first project.",
      };
    }

    return { success: true, slug: project.slug };
  } catch {
    return {
      error:
        "Something went wrong while creating your project. Please try again.",
    };
  }
}

export async function completeOnboardingAction(input: CompleteOnboardingInput) {
  try {
    const { supabase, user } = await requireUser();

    const projectSlug = input.projectSlug?.trim();
    const firstPostTitle = input.firstPostTitle.trim();
    const firstPostBody = input.firstPostBody.trim();

    if (!firstPostTitle || !firstPostBody) {
      return { error: "Please complete all required fields." };
    }

    const projectQuery = supabase
      .from("projects")
      .select("id, slug")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true })
      .limit(1);

    if (projectSlug) {
      projectQuery.eq("slug", projectSlug);
    }

    const { data: projects, error: projectError } = await projectQuery;

    if (projectError) {
      return { error: projectError.message };
    }

    const project = projects?.[0];
    if (!project) {
      return {
        error: "Create your first project before finishing onboarding.",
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
