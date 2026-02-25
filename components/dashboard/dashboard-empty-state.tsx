"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { createProjectAction } from "@/app/dashboard/actions";
import { toProjectSlug } from "@/lib/projects/slug";

export function DashboardEmptyState() {
  const router = useRouter();
  const [projectName, setProjectName] = useState("");
  const [projectSlug, setProjectSlug] = useState("");
  const [isSlugCustom, setIsSlugCustom] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!isSlugCustom) {
      setProjectSlug(toProjectSlug(projectName));
    }
  }, [projectName, isSlugCustom]);

  const handleCreate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);

    startTransition(async () => {
      const result = await createProjectAction({
        name: projectName,
        slug: projectSlug,
      });

      if (result.error) {
        setMessage(result.error);
        return;
      }

      if (result.slug) {
        router.replace(`/dashboard/${result.slug}`);
      }
    });
  };

  return (
    <main className="landing-shell min-h-screen px-4 py-10 sm:px-6 sm:py-14">
      <section className="mx-auto w-full max-w-xl rounded-3xl border border-border-strong bg-surface p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold tracking-[0.12em] text-subtle uppercase">
          Dashboard
        </p>
        <h1 className="mt-2 font-serif text-3xl text-foreground sm:text-4xl">
          Create your first project
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You are all set to start. Create a project to open your posts
          dashboard.
        </p>

        <form className="mt-6 space-y-4" onSubmit={handleCreate}>
          <label className="block space-y-2">
            <span className="text-sm font-semibold text-foreground">
              Project name
            </span>
            <input
              value={projectName}
              onChange={(event) => setProjectName(event.target.value)}
              placeholder="My App"
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-bear"
            />
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-semibold text-foreground">
              Project slug
            </span>
            <input
              value={projectSlug}
              onChange={(event) => {
                setProjectSlug(toProjectSlug(event.target.value));
                setIsSlugCustom(true);
              }}
              placeholder="my-app"
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-bear"
            />
            <p className="text-xs text-muted-foreground">
              This becomes your public URL path: /u/{projectSlug || "my-app"}
            </p>
          </label>

          {message ? (
            <p className="rounded-lg border border-danger/30 bg-danger-bg px-3 py-2 text-sm text-danger">
              {message}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-full bg-bear px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-bear-dark disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isPending ? "Creating..." : "Create project"}
          </button>
        </form>
      </section>
    </main>
  );
}
