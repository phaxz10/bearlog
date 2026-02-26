import { format } from "date-fns";
import { redirect } from "next/navigation";
import { PostEditorForm } from "@/components/dashboard/post-editor-form";
import { requireUser } from "@/lib/auth/require-user";
import { isProUser } from "@/lib/billing/entitlements";

type EditPostPageProps = {
  params: Promise<unknown>;
};

export default async function EditPostPage({ params }: EditPostPageProps) {
  const { slug, id } = (await params) as { slug: string; id: string };

  const { supabase, user } = await requireUser();
  const userIsPro = isProUser(user);

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id")
    .eq("slug", slug)
    .eq("user_id", user.id)
    .maybeSingle();

  if (projectError) {
    throw new Error(projectError.message);
  }

  if (!project) {
    redirect("/dashboard");
  }

  const { data: post, error: postError } = await supabase
    .from("changelog_posts")
    .select("id, title, body, category, status, published_at")
    .eq("id", id)
    .eq("project_id", project.id)
    .maybeSingle();

  if (postError) {
    throw new Error(postError.message);
  }

  if (!post) {
    redirect(`/dashboard/${slug}`);
  }

  const publishDate = post.published_at
    ? format(new Date(post.published_at), "yyyy-MM-dd")
    : format(new Date(), "yyyy-MM-dd");

  return (
    <PostEditorForm
      projectSlug={slug}
      mode="edit"
      postId={post.id}
      isPro={userIsPro}
      initialValues={{
        title: post.title,
        body: post.body ?? "",
        category: post.category ?? "other",
        status: post.status ?? "draft",
        publishDate,
      }}
    />
  );
}
