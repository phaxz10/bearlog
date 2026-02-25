import { ComingSoon } from "@/components/dashboard/coming-soon";

type NewPostPageProps = {
  params: Promise<unknown>;
};

export default async function NewPostPage({ params }: NewPostPageProps) {
  const { slug } = (await params) as { slug: string };

  return (
    <ComingSoon
      title="New post editor"
      description="The markdown editor, category selection, and publish workflow will be implemented in the next iteration."
      projectSlug={slug}
    />
  );
}
