import { ComingSoon } from "@/components/dashboard/coming-soon";

type SubscribersPageProps = {
  params: Promise<unknown>;
};

export default async function SubscribersPage({
  params,
}: SubscribersPageProps) {
  const { slug } = (await params) as { slug: string };

  return (
    <ComingSoon
      title="Subscribers"
      description="Subscriber count, list management, and plan limits are next after post editor in the milestone roadmap."
      projectSlug={slug}
    />
  );
}
