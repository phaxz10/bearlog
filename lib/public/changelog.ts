import { cache } from "react";
import { isProUser } from "@/lib/billing/entitlements";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/types";

export type PublicProject = Pick<
  Database["public"]["Tables"]["projects"]["Row"],
  | "id"
  | "name"
  | "slug"
  | "description"
  | "custom_domain"
  | "is_private"
  | "is_pro_branding_removed"
  | "public_page_custom_css"
  | "email_api_key"
  | "email_from_address"
  | "user_id"
> & {
  owner_is_pro: boolean;
};

export type PublicPost = Pick<
  Database["public"]["Tables"]["changelog_posts"]["Row"],
  "id" | "title" | "body" | "category" | "published_at" | "created_at"
>;

export const changelogCategoryFilters = [
  { value: "all", label: "All" },
  { value: "feature", label: "Feature" },
  { value: "fix", label: "Fix" },
  { value: "improvement", label: "Improvement" },
  { value: "other", label: "Other" },
] as const;

export type ChangelogCategoryFilter =
  (typeof changelogCategoryFilters)[number]["value"];

export const changelogCategoryStyles: Record<
  Database["public"]["Enums"]["post_category"],
  { badge: string; text: string }
> = {
  feature: { badge: "bg-cat-feature-bg", text: "text-cat-feature" },
  fix: { badge: "bg-cat-fix-bg", text: "text-cat-fix" },
  improvement: { badge: "bg-cat-improvement-bg", text: "text-cat-improvement" },
  other: { badge: "bg-cat-other-bg", text: "text-cat-other" },
};

export function toCategoryFilter(
  value: string | null | undefined,
): ChangelogCategoryFilter {
  if (!value) {
    return "all";
  }

  const allowedValues = changelogCategoryFilters.map((filter) => filter.value);

  return allowedValues.includes(value as ChangelogCategoryFilter)
    ? (value as ChangelogCategoryFilter)
    : "all";
}

export const getPublicProjectBySlug = cache(async (projectSlug: string) => {
  const supabase = getSupabaseAdmin();
  const { data: project, error } = await supabase
    .from("projects")
    .select(
      "id, name, slug, description, custom_domain, is_private, is_pro_branding_removed, public_page_custom_css, email_api_key, email_from_address, user_id",
    )
    .eq("slug", projectSlug)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!project || project.is_private) {
    return null;
  }

  const { data: owner, error: ownerError } = await supabase
    .from("users")
    .select("is_pro")
    .eq("id", project.user_id)
    .maybeSingle();

  if (ownerError) {
    throw new Error(ownerError.message);
  }

  return {
    ...project,
    owner_is_pro: isProUser(owner),
  } as PublicProject;
});

export const getPublishedPostsForProject = cache(async (projectId: string) => {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("changelog_posts")
    .select("id, title, body, category, published_at, created_at")
    .eq("project_id", projectId)
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as PublicPost[];
});

export const getPublishedPostForProject = cache(
  async (projectId: string, postId: string) => {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("changelog_posts")
      .select("id, title, body, category, published_at, created_at")
      .eq("project_id", projectId)
      .eq("id", postId)
      .eq("status", "published")
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    return (data ?? null) as PublicPost | null;
  },
);
