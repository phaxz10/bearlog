import Link from "next/link";
import { SubscribersTable } from "@/components/dashboard/subscribers-table";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth/require-user";

type SubscribersPageProps = {
  params: Promise<unknown>;
};

export default async function SubscribersPage({
  params,
}: SubscribersPageProps) {
  const { slug } = (await params) as { slug: string };
  const { supabase, user } = await requireUser();

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id, email_api_key, email_from_address")
    .eq("slug", slug)
    .eq("user_id", user.id)
    .maybeSingle();

  if (projectError) {
    throw new Error(projectError.message);
  }

  if (!project) {
    throw new Error("Project not found.");
  }

  const { data: subscribers, error: subscribersError } = await supabase
    .from("subscribers")
    .select("id, email, status, created_at")
    .eq("project_id", project.id)
    .order("created_at", { ascending: false });

  if (subscribersError) {
    throw new Error(subscribersError.message);
  }

  const confirmedCount =
    subscribers?.filter((subscriber) => subscriber.status === "confirmed")
      .length ?? 0;
  const pendingCount =
    subscribers?.filter((subscriber) => subscriber.status === "pending")
      .length ?? 0;
  const totalCount = subscribers?.length ?? 0;
  const isEmailConfigured = Boolean(
    project.email_api_key && project.email_from_address,
  );

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <h1 className="font-serif text-3xl text-foreground">Subscribers</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your list and export subscriber emails.
          </p>
        </div>
        <Button asChild variant="outline" className="rounded-full">
          <Link href={`/api/projects/${slug}/subscribers/export`}>
            Export CSV
          </Link>
        </Button>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-surface p-4">
          <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
            Confirmed
          </p>
          <p className="mt-1 text-2xl font-semibold text-foreground">
            {confirmedCount}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4">
          <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
            Pending
          </p>
          <p className="mt-1 text-2xl font-semibold text-foreground">
            {pendingCount}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4">
          <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
            Total
          </p>
          <p className="mt-1 text-2xl font-semibold text-foreground">
            {totalCount}
          </p>
        </div>
      </div>

      {isEmailConfigured ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Email notifications are configured.
        </div>
      ) : (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Email is not configured. Add your Resend settings in{" "}
          <Link href={`/dashboard/${slug}/settings`} className="underline">
            project settings
          </Link>
          .
        </div>
      )}

      <SubscribersTable
        projectSlug={slug}
        rows={(subscribers ?? []).map((subscriber) => ({
          id: subscriber.id,
          email: subscriber.email,
          status: (subscriber.status ?? "pending") as "pending" | "confirmed",
          createdAt: subscriber.created_at,
        }))}
      />
    </section>
  );
}
