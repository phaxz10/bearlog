import { requireUser } from "@/lib/auth/require-user";

export default async function OnboardingPage() {
  await requireUser();

  return (
    <div className="flex min-h-screen flex-col items-center justify-between p-24">
      <h1 className="text-4xl font-bold">Onboarding</h1>
    </div>
  );
}
