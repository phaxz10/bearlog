import { redirect } from "next/navigation";
import { WidgetSettingsForm } from "@/components/dashboard/widget-settings-form";
import { requireUser } from "@/lib/auth/require-user";
import { isProUser } from "@/lib/billing/entitlements";
import type { WidgetMode, WidgetPosition } from "@/lib/widget";

type WidgetPageProps = {
  params: Promise<unknown>;
};

export default async function WidgetPage({ params }: WidgetPageProps) {
  const { slug } = (await params) as { slug: string };
  const { supabase, user } = await requireUser();
  const userIsPro = isProUser(user);

  const { data: project, error } = await supabase
    .from("projects")
    .select(
      "slug, widget_mode, widget_position, widget_color, widget_text, widget_custom_css",
    )
    .eq("slug", slug)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!project) {
    redirect("/dashboard");
  }

  const mode: WidgetMode = project.widget_mode === "slot" ? "slot" : "floating";
  const position: WidgetPosition =
    project.widget_position === "bottom-left" ||
    project.widget_position === "top-right" ||
    project.widget_position === "top-left"
      ? project.widget_position
      : "bottom-right";

  return (
    <WidgetSettingsForm
      projectSlug={slug}
      isPro={userIsPro}
      defaultValues={{
        mode,
        position,
        color: project.widget_color ?? "#1E40AF",
        text: project.widget_text ?? "What's New",
        customCss: project.widget_custom_css ?? "",
      }}
    />
  );
}
