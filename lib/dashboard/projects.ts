import type { SupabaseClient } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import type { Database } from "@/lib/supabase/types";

export type DashboardProject = Pick<
  Database["public"]["Tables"]["projects"]["Row"],
  "id" | "name" | "slug" | "created_at"
>;

export async function getUserProjects(
  supabase: SupabaseClient<Database>,
  userId: string,
) {
  const { data, error } = await supabase
    .from("projects")
    .select("id, name, slug, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data ?? [];
}

export function redirectToProjectOrOnboarding(
  projects: DashboardProject[],
  fallbackPath?: string,
) {
  const firstSlug = projects[0]?.slug;

  if (!firstSlug) {
    redirect("/dashboard");
  }

  redirect(fallbackPath ?? `/dashboard/${firstSlug}`);
}
