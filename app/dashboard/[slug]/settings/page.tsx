import { redirect } from "next/navigation";
import { ProjectSettingsForm } from "@/components/dashboard/project-settings-form";
import { requireUser } from "@/lib/auth/require-user";
import { isProUser } from "@/lib/billing/entitlements";
import { getCheckoutUrl } from "@/lib/billing/lemonsqueezy";

type SettingsPageProps = {
  params: Promise<unknown>;
};

export default async function SettingsPage({ params }: SettingsPageProps) {
  const { slug } = (await params) as { slug: string };
  const { supabase, user } = await requireUser();

  const { data: project, error } = await supabase
    .from("projects")
    .select(
      "name, description, custom_domain, email_api_provider, email_api_key, public_page_custom_css",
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

  const checkoutUrl = (() => {
    try {
      return getCheckoutUrl({
        userId: user.id,
        email: user.email,
      });
    } catch {
      return null;
    }
  })();

  return (
    <ProjectSettingsForm
      projectSlug={slug}
      isPro={isProUser(user)}
      billing={{
        checkoutUrl,
        hasSubscription: Boolean(user.ls_subscription_id),
        status: user.subscription_status ?? "free",
        renewsAt: user.subscription_renews_at,
        endsAt: user.subscription_ends_at,
      }}
      defaultValues={{
        name: project.name,
        description: project.description ?? "",
        customDomain: project.custom_domain ?? "",
        emailApiProvider: project.email_api_provider ?? "resend",
        hasEmailApiKey: Boolean(project.email_api_key),
        publicPageCustomCss: project.public_page_custom_css ?? "",
      }}
    />
  );
}
