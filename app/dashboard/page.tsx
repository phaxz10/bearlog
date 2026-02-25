import { redirect } from "next/navigation";
import { DashboardEmptyState } from "@/components/dashboard/dashboard-empty-state";
import { requireUser } from "@/lib/auth/require-user";

export default async function DashboardPage() {
  const { supabase, user } = await requireUser();

  const { data: projects, error } = await supabase
    .from("projects")
    .select("slug")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1);

  if (error) {
    throw new Error(error.message);
  }

  const firstProjectSlug = projects?.[0]?.slug;

  if (!firstProjectSlug) {
    return <DashboardEmptyState />;
  }

  redirect(`/dashboard/${firstProjectSlug}`);
}
