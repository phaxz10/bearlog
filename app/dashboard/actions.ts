"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  createPostActionSchema,
  updatePostActionSchema,
} from "@/app/dashboard/post-editor-schema";
import { requireUser } from "@/lib/auth/require-user";
import { resolveUniqueProjectSlug } from "@/lib/projects/slug";
import type { Database } from "@/lib/supabase/types";

type PostStatus = Database["public"]["Enums"]["post_status"];

type MutatePostInput = {
  postId: string;
  projectSlug: string;
};

const createProjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Project name must be at least 2 characters.")
    .max(80, "Project name must be 80 characters or less."),
  slug: z
    .string()
    .trim()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers, and dashes only.",
    )
    .optional(),
});

type CreateProjectInput = z.infer<typeof createProjectSchema>;

export async function createProjectAction(input: CreateProjectInput) {
  const parsed = createProjectSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Could not create project.",
    };
  }

  try {
    const { user, supabase } = await requireUser();
    const projectName = parsed.data.name;

    const uniqueSlug = await resolveUniqueProjectSlug(
      supabase,
      parsed.data.slug || projectName,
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

function resolvePublishedAt(status: PostStatus, publishDate?: string) {
  if (status !== "published") {
    return null;
  }

  if (!publishDate) {
    return new Date().toISOString();
  }

  const parsedDate = new Date(`${publishDate}T12:00:00.000Z`);
  if (Number.isNaN(parsedDate.getTime())) {
    return new Date().toISOString();
  }

  return parsedDate.toISOString();
}

export async function createPostAction(input: unknown) {
  const parsed = createPostActionSchema.safeParse(input);

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid post data." };
  }

  try {
    const { user, supabase } = await requireUser();
    const { projectId } = await ensureProjectOwnership(
      supabase,
      parsed.data.projectSlug,
      user.id,
    );

    const payload: Database["public"]["Tables"]["changelog_posts"]["Insert"] = {
      project_id: projectId,
      title: parsed.data.title,
      body: parsed.data.body,
      category: parsed.data.category,
      status: parsed.data.status,
      published_at: resolvePublishedAt(
        parsed.data.status,
        parsed.data.publishDate,
      ),
    };

    const { data: post, error } = await supabase
      .from("changelog_posts")
      .insert(payload)
      .select("id")
      .single();

    if (error || !post) {
      return { error: error?.message ?? "Could not create post." };
    }

    revalidatePath(`/dashboard/${parsed.data.projectSlug}`);
    revalidatePath(`/dashboard/${parsed.data.projectSlug}/posts/${post.id}`);
    revalidatePath(`/u/${parsed.data.projectSlug}`);
    revalidatePath(`/u/${parsed.data.projectSlug}/rss.xml`);

    return {
      success: true,
      postId: post.id,
      notifyPostIds:
        parsed.data.status === "published" && parsed.data.sendEmail
          ? [post.id]
          : undefined,
    };
  } catch {
    return { error: "Could not create this post right now." };
  }
}

export async function updatePostAction(input: unknown) {
  const parsed = updatePostActionSchema.safeParse(input);

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid post data." };
  }

  try {
    const { user, supabase } = await requireUser();
    const { projectId } = await ensureProjectOwnership(
      supabase,
      parsed.data.projectSlug,
      user.id,
    );

    const payload: Database["public"]["Tables"]["changelog_posts"]["Update"] = {
      title: parsed.data.title,
      body: parsed.data.body,
      category: parsed.data.category,
      status: parsed.data.status,
      published_at: resolvePublishedAt(
        parsed.data.status,
        parsed.data.publishDate,
      ),
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from("changelog_posts")
      .update(payload)
      .eq("id", parsed.data.postId)
      .eq("project_id", projectId);

    if (error) {
      return { error: error.message };
    }

    revalidatePath(`/dashboard/${parsed.data.projectSlug}`);
    revalidatePath(
      `/dashboard/${parsed.data.projectSlug}/posts/${parsed.data.postId}`,
    );
    revalidatePath(`/u/${parsed.data.projectSlug}`);
    revalidatePath(`/u/${parsed.data.projectSlug}/rss.xml`);

    return {
      success: true,
      notifyPostIds:
        parsed.data.status === "published" && parsed.data.sendEmail
          ? [parsed.data.postId]
          : undefined,
    };
  } catch {
    return { error: "Could not save this post right now." };
  }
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
    revalidatePath(`/u/${input.projectSlug}`);
    revalidatePath(`/u/${input.projectSlug}/rss.xml`);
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
    revalidatePath(`/u/${input.projectSlug}`);
    revalidatePath(`/u/${input.projectSlug}/rss.xml`);
    return { success: true };
  } catch {
    return { error: "Could not delete this post right now." };
  }
}
