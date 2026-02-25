import { redirect } from "next/navigation";
import { OnboardingFlow } from "@/app/onboarding/onboarding-flow";
import { requireUser } from "@/lib/auth/require-user";

export default async function OnboardingPage() {
  const { user, supabase } = await requireUser();

  if (user.onboarding_completed) {
    redirect("/dashboard");
  }

  const firstName =
    typeof user.full_name === "string" ? user.full_name.split(" ")[0] : "";
  const defaultProjectName = firstName ? `${firstName}'s App` : "My App";

  const { data: existingProject, error: projectError } = await supabase
    .from("projects")
    .select("name, slug")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (projectError) {
    throw new Error(projectError.message);
  }

  return (
    <OnboardingFlow
      defaultProjectName={defaultProjectName}
      existingProject={existingProject ? existingProject : null}
    />
  );
}
