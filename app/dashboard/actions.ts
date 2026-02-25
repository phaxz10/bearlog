"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/require-user";
import { resolveUniqueProjectSlug } from "@/lib/projects/slug";
import type { Database } from "@/lib/supabase/types";

type PostStatus = Database["public"]["Enums"]["post_status"];

type MutatePostInput = {
  postId: string;
  projectSlug: string;
};

type CreateProjectInput = {
  name: string;
  slug?: string;
};

export async function createProjectAction(input: CreateProjectInput) {
  try {
    const { user, supabase } = await requireUser();
    const projectName = input.name.trim();

    if (!projectName) {
      return { error: "Project name is required." };
    }

    const uniqueSlug = await resolveUniqueProjectSlug(
      supabase,
      input.slug || projectName,
      user.id,
    );

    const { data: project, error } = await supabase
      .from("projects")
      .insert({
        user_id: user.id,
        name: projectName,
        slug: uniqueSlug,
      })
      .select("slug")
      .single();

    if (error || !project) {
      return { error: error?.message ?? "Could not create project." };
    }

    revalidatePath("/dashboard");
    return { success: true, slug: project.slug };
  } catch {
    return { error: "Could not create project right now." };
  }
}

async function ensureProjectOwnership(
  supabase: SupabaseClient<Database>,
  projectSlug: string,
  userId: string,
) {
  const { data: project, error } = await supabase
    .from("projects")
    .select("id")
    .eq("slug", projectSlug)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!project) {
    throw new Error("Project not found");
  }

  return { supabase, projectId: project.id };
}

export async function togglePostStatusAction(
  input: MutatePostInput & { nextStatus: PostStatus },
) {
  try {
    const { user, supabase } = await requireUser();
    const { projectId } = await ensureProjectOwnership(
      supabase,
      input.projectSlug,
      user.id,
    );

    const patch: Database["public"]["Tables"]["changelog_posts"]["Update"] = {
      status: input.nextStatus,
      published_at:
        input.nextStatus === "published" ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from("changelog_posts")
      .update(patch)
      .eq("id", input.postId)
      .eq("project_id", projectId);

    if (error) {
      return { error: error.message };
    }

    revalidatePath(`/dashboard/${input.projectSlug}`);
    return { success: true };
  } catch {
    return { error: "Could not update post status right now." };
  }
}

export async function deletePostAction(input: MutatePostInput) {
  try {
    const { user, supabase } = await requireUser();
    const { projectId } = await ensureProjectOwnership(
      supabase,
      input.projectSlug,
      user.id,
    );

    const { error } = await supabase
      .from("changelog_posts")
      .delete()
      .eq("id", input.postId)
      .eq("project_id", projectId);

    if (error) {
      return { error: error.message };
    }

    revalidatePath(`/dashboard/${input.projectSlug}`);
    return { success: true };
  } catch {
    return { error: "Could not delete this post right now." };
  }
}
