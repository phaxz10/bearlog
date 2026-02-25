import { redirect } from "next/navigation";
import { OnboardingFlow } from "@/app/onboarding/onboarding-flow";
import { requireUser } from "@/lib/auth/require-user";

export default async function OnboardingPage() {
  const { user } = await requireUser();

  if (user.onboarding_completed) {
    redirect("/dashboard");
  }

  const firstName =
    typeof user.full_name === "string" ? user.full_name.split(" ")[0] : "";
  const defaultProjectName = firstName ? `${firstName}'s App` : "My App";

  return <OnboardingFlow defaultProjectName={defaultProjectName} />;
}
