import { ComingSoon } from "@/components/dashboard/coming-soon";

type WidgetPageProps = {
  params: Promise<unknown>;
};

export default async function WidgetPage({ params }: WidgetPageProps) {
  const { slug } = (await params) as { slug: string };

  return (
    <ComingSoon
      title="Widget settings"
      description="We will add embed code controls, color and position customization, and live preview in Milestone B."
      projectSlug={slug}
    />
  );
}
