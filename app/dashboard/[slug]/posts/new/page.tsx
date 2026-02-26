import { redirect } from "next/navigation";
import { PostEditorForm } from "@/components/dashboard/post-editor-form";
import { requireUser } from "@/lib/auth/require-user";
import { isProUser } from "@/lib/billing/entitlements";

type NewPostPageProps = {
  params: Promise<unknown>;
};

export default async function NewPostPage({ params }: NewPostPageProps) {
  const { slug } = (await params) as { slug: string };

  const { supabase, user } = await requireUser();
  const userIsPro = isProUser(user);
  const { data: project, error } = await supabase
    .from("projects")
    .select("id")
    .eq("slug", slug)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!project) {
    redirect("/dashboard");
  }

  return <PostEditorForm projectSlug={slug} mode="create" isPro={userIsPro} />;
}
