"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { createProjectAction } from "@/app/dashboard/actions";
import { toProjectSlug } from "@/lib/projects/slug";

const createProjectSchema = z.object({
  projectName: z
    .string()
    .trim()
    .min(2, "Project name must be at least 2 characters.")
    .max(80, "Project name must be 80 characters or less."),
  projectSlug: z
    .string()
    .trim()
    .min(1, "Project slug is required.")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers, and dashes only.",
    ),
});

type CreateProjectValues = z.infer<typeof createProjectSchema>;

export function DashboardEmptyState() {
  const router = useRouter();
  const [isSlugCustom, setIsSlugCustom] = useState(false);
  const { register, watch, setValue, handleSubmit } =
    useForm<CreateProjectValues>({
      resolver: zodResolver(createProjectSchema),
      defaultValues: {
        projectName: "",
        projectSlug: "",
      },
    });

  const projectName = watch("projectName");
  const projectSlug = watch("projectSlug");

  const createProjectMutation = useMutation({
    mutationFn: createProjectAction,
    onSuccess: (result) => {
      if (result.error) {
        toast.error(result.error);
        return;
      }

      if (result.slug) {
        toast.success("Project created.");
        router.replace(`/dashboard/${result.slug}`);
      }
    },
  });

  useEffect(() => {
    if (!isSlugCustom) {
      setValue("projectSlug", toProjectSlug(projectName), {
        shouldDirty: true,
      });
    }
  }, [projectName, isSlugCustom, setValue]);

  const handleCreate = handleSubmit((values) => {
    createProjectMutation.mutate({
      name: values.projectName,
      slug: values.projectSlug,
    });
  });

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
              {...register("projectName", { required: true })}
              placeholder="My App"
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-bear"
            />
          </label>

          <label className="block space-y-2">
            <span className="text-sm font-semibold text-foreground">
              Project slug
            </span>
            <input
              {...register("projectSlug", { required: true })}
              value={projectSlug}
              onChange={(event) => {
                setValue("projectSlug", toProjectSlug(event.target.value), {
                  shouldDirty: true,
                });
                setIsSlugCustom(true);
              }}
              placeholder="my-app"
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-bear"
            />
            <p className="text-xs text-muted-foreground">
              This becomes your public URL path: /u/{projectSlug || "my-app"}
            </p>
          </label>

          <button
            type="submit"
            disabled={createProjectMutation.isPending}
            className="w-full rounded-full bg-bear px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-bear-dark disabled:cursor-not-allowed disabled:opacity-70"
          >
            {createProjectMutation.isPending ? "Creating..." : "Create project"}
          </button>
        </form>
      </section>
    </main>
  );
}
