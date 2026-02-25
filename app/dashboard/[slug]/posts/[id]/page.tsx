import { ComingSoon } from "@/components/dashboard/coming-soon";

type EditPostPageProps = {
  params: Promise<unknown>;
};

export default async function EditPostPage({ params }: EditPostPageProps) {
  const { slug } = (await params) as { slug: string };

  return (
    <ComingSoon
      title="Edit post"
      description="Post editing and autosave are part of the next milestone focused on the full editor experience."
      projectSlug={slug}
    />
  );
}
