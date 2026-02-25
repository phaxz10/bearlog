import { redirect } from "next/navigation";
import { getSupabaseServer } from "@/lib/supabase/server";

export default function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  async function handleSignOut() {
    "use server";

    const supabase = await getSupabaseServer();
    await supabase.auth.signOut();
    redirect("/auth/login");
  }

  return (
    <main className="landing-shell min-h-screen">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-6 sm:px-8 sm:py-8">
        <header className="flex items-center justify-between rounded-2xl border border-border/70 bg-surface/85 px-4 py-3 shadow-sm backdrop-blur sm:rounded-full sm:px-6">
          <a
            href="/"
            className="text-base font-semibold text-foreground sm:text-lg"
          >
            BearLog
          </a>
          <form action={handleSignOut}>
            <button
              type="submit"
              className="rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground transition hover:border-border-strong"
            >
              Log out
            </button>
          </form>
        </header>

        <div className="flex flex-1 items-center justify-center py-8">
          {children}
        </div>
      </div>
    </main>
  );
}
