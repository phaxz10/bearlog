import { ComingSoon } from "@/components/dashboard/coming-soon";

type SettingsPageProps = {
  params: Promise<unknown>;
};

export default async function SettingsPage({ params }: SettingsPageProps) {
  const { slug } = (await params) as { slug: string };

  return (
    <ComingSoon
      title="Project settings"
      description="General, domain, notifications, and danger zone controls will be introduced in later milestones."
      projectSlug={slug}
    />
  );
}
