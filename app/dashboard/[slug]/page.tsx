import { redirect } from "next/navigation";
import { PostsList } from "@/components/dashboard/posts-list";
import { requireUser } from "@/lib/auth/require-user";
import { isProUser } from "@/lib/billing/entitlements";
import {
  getUserProjects,
  redirectToProjectOrOnboarding,
} from "@/lib/dashboard/projects";

type DashboardProjectPageProps = {
  params: Promise<unknown>;
};

export default async function DashboardProjectPage({
  params,
}: DashboardProjectPageProps) {
  const { slug } = (await params) as { slug: string };
  const { supabase, user } = await requireUser();
  const projects = await getUserProjects(supabase, user.id);

  if (projects.length === 0) {
    redirect("/dashboard");
  }

  const activeProject = projects.find((project) => project.slug === slug);

  if (!activeProject) {
    redirectToProjectOrOnboarding(projects);
  }

  const currentProject = activeProject ?? projects[0];

  const { data: posts, error } = await supabase
    .from("changelog_posts")
    .select("id, title, category, status, published_at, created_at, view_count")
    .eq("project_id", currentProject.id)
    .order("published_at", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  const { data: projectEmailConfig, error: projectEmailError } = await supabase
    .from("projects")
    .select("email_api_key, email_from_address")
    .eq("id", currentProject.id)
    .maybeSingle();

  if (projectEmailError) {
    throw new Error(projectEmailError.message);
  }

  const { count: confirmedSubscriberCount, error: subscribersError } =
    await supabase
      .from("subscribers")
      .select("id", { count: "exact", head: true })
      .eq("project_id", currentProject.id)
      .eq("status", "confirmed");

  if (subscribersError) {
    throw new Error(subscribersError.message);
  }

  return (
    <PostsList
      projectSlug={slug}
      posts={posts ?? []}
      canNotifyOnPublish={
        isProUser(user) &&
        Boolean(
          projectEmailConfig?.email_api_key &&
            projectEmailConfig?.email_from_address,
        )
      }
      confirmedSubscriberCount={confirmedSubscriberCount ?? 0}
    />
  );
}
