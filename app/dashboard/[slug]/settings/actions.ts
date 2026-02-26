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

const deleteAllProjectPostsSchema = z.object({
  projectSlug: z.string().trim().min(1, "Project slug is required."),
  confirmation: z.string().trim().min(1, "Confirmation is required."),
});

const deleteProjectSchema = z.object({
  projectSlug: z.string().trim().min(1, "Project slug is required."),
  confirmation: z.string().trim().min(1, "Confirmation is required."),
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
    revalidatePath(`/u/${parsed.data.projectSlug}/rss.xml`);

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
    revalidatePath(`/u/${parsed.data.projectSlug}/rss.xml`);

    return { success: true };
  } catch {
    return { error: "Could not save public page custom CSS right now." };
  }
}

export async function deleteAllProjectPostsAction(input: unknown) {
  const parsed = deleteAllProjectPostsSchema.safeParse(input);

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? "Could not delete posts right now.",
    };
  }

  if (parsed.data.confirmation !== "DELETE ALL POSTS") {
    return { error: 'Type "DELETE ALL POSTS" to confirm.' };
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

    const { data: posts, error: postsError } = await supabase
      .from("changelog_posts")
      .select("id")
      .eq("project_id", project.id);

    if (postsError) {
      return { error: postsError.message };
    }

    const postIds = posts?.map((post) => post.id) ?? [];

    if (postIds.length > 0) {
      const { error: reactionsDeleteError } = await supabase
        .from("reactions")
        .delete()
        .in("post_id", postIds);

      if (reactionsDeleteError) {
        return { error: reactionsDeleteError.message };
      }
    }

    const { error: postsDeleteError } = await supabase
      .from("changelog_posts")
      .delete()
      .eq("project_id", project.id);

    if (postsDeleteError) {
      return { error: postsDeleteError.message };
    }

    revalidatePath(`/dashboard/${parsed.data.projectSlug}`);
    revalidatePath(`/dashboard/${parsed.data.projectSlug}/settings`);
    revalidatePath(`/u/${parsed.data.projectSlug}`);
    revalidatePath(`/u/${parsed.data.projectSlug}/rss.xml`);

    return { success: true, deletedCount: postIds.length };
  } catch {
    return { error: "Could not delete posts right now." };
  }
}

export async function deleteProjectAction(input: unknown) {
  const parsed = deleteProjectSchema.safeParse(input);

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Could not delete project.",
    };
  }

  if (parsed.data.confirmation !== parsed.data.projectSlug) {
    return {
      error: `Type project slug (${parsed.data.projectSlug}) to confirm deletion.`,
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

    const { data: posts, error: postsError } = await supabase
      .from("changelog_posts")
      .select("id")
      .eq("project_id", project.id);

    if (postsError) {
      return { error: postsError.message };
    }

    const postIds = posts?.map((post) => post.id) ?? [];

    if (postIds.length > 0) {
      const { error: reactionsDeleteError } = await supabase
        .from("reactions")
        .delete()
        .in("post_id", postIds);

      if (reactionsDeleteError) {
        return { error: reactionsDeleteError.message };
      }
    }

    const { error: postsDeleteError } = await supabase
      .from("changelog_posts")
      .delete()
      .eq("project_id", project.id);

    if (postsDeleteError) {
      return { error: postsDeleteError.message };
    }

    const { error: subscribersDeleteError } = await supabase
      .from("subscribers")
      .delete()
      .eq("project_id", project.id);

    if (subscribersDeleteError) {
      return { error: subscribersDeleteError.message };
    }

    const { error: deleteProjectError } = await supabase
      .from("projects")
      .delete()
      .eq("id", project.id)
      .eq("user_id", user.id);

    if (deleteProjectError) {
      return { error: deleteProjectError.message };
    }

    revalidatePath("/dashboard");
    revalidatePath(`/dashboard/${parsed.data.projectSlug}`);
    revalidatePath(`/u/${parsed.data.projectSlug}`);
    revalidatePath(`/u/${parsed.data.projectSlug}/rss.xml`);

    return { success: true };
  } catch {
    return { error: "Could not delete project right now." };
  }
}
