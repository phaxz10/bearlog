"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  completeOnboardingAction,
  createFirstProjectAction,
  skipOnboardingAction,
} from "@/app/onboarding/actions";
import {
  type CompleteOnboardingInput,
  onboardingInputSchema,
} from "@/app/onboarding/schema";
import { MarkdownEditor } from "@/components/markdown-editor";
import { toProjectSlug } from "@/lib/projects/slug";

const onboardingSteps = [
  {
    id: 1,
    title: "Name your first project",
    description:
      "Give your changelog a project name. You can tweak the slug too.",
  },
  {
    id: 2,
    title: "Write your first changelog post",
    description:
      "Start with a simple welcome post to announce your first release.",
  },
  {
    id: 3,
    title: "Grab your widget snippet",
    description:
      "Copy this script tag and drop it into your app to show updates.",
  },
] as const;

const exampleBody = `## First release\n\nThanks for checking out our changelog.\n\n- Added core onboarding flow\n- Published our first product update\n- More improvements coming soon`;

type OnboardingFlowProps = {
  defaultProjectName: string;
  existingProject: {
    name: string;
    slug: string;
  } | null;
};

export function OnboardingFlow({
  defaultProjectName,
  existingProject,
}: OnboardingFlowProps) {
  const router = useRouter();
  const [stepIndex, setStepIndex] = useState(0);
  const [isSlugCustom, setIsSlugCustom] = useState(false);
  const [createdProjectSlug, setCreatedProjectSlug] = useState<string | null>(
    existingProject?.slug ?? null,
  );
  const [message, setMessage] = useState<string | null>(null);
  const [snippetOrigin, setSnippetOrigin] = useState("https://bearlog.app");
  const [isPending, startTransition] = useTransition();

  const {
    register,
    control,
    watch,
    trigger,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CompleteOnboardingInput>({
    resolver: zodResolver(onboardingInputSchema),
    defaultValues: {
      projectName: existingProject?.name ?? defaultProjectName,
      projectSlug: existingProject?.slug ?? toProjectSlug(defaultProjectName),
      firstPostTitle: "Welcome to our changelog",
      firstPostBody: exampleBody,
    },
    mode: "onSubmit",
  });

  const projectName = watch("projectName");
  const projectSlug = watch("projectSlug");
  const progressPercent = useMemo(
    () => ((stepIndex + 1) / onboardingSteps.length) * 100,
    [stepIndex],
  );
  const projectSlugField = register("projectSlug", {
    required: "Project slug is required",
    pattern: {
      value: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      message: "Use lowercase letters, numbers, and dashes only",
    },
  });

  useEffect(() => {
    setSnippetOrigin(window.location.origin);
  }, []);

  useEffect(() => {
    if (isSlugCustom || createdProjectSlug) {
      return;
    }

    setValue("projectSlug", toProjectSlug(projectName || ""), {
      shouldValidate: false,
      shouldDirty: false,
      shouldTouch: false,
    });
  }, [projectName, isSlugCustom, createdProjectSlug, setValue]);

  const nextStep = async () => {
    if (stepIndex === 0) {
      const isValid = await trigger(["projectName", "projectSlug"]);
      if (!isValid) {
        return;
      }

      if (!createdProjectSlug) {
        setMessage(null);

        startTransition(async () => {
          const result = await createFirstProjectAction({
            projectName: projectName || "",
            projectSlug: projectSlug || "",
          });

          if (result.error) {
            setMessage(result.error);
            return;
          }

          if (result.slug) {
            setCreatedProjectSlug(result.slug);
            setValue("projectSlug", result.slug, {
              shouldValidate: false,
              shouldDirty: false,
              shouldTouch: false,
            });
          }

          setStepIndex(1);
        });

        return;
      }
    }

    if (stepIndex === 1) {
      const isValid = await trigger(["firstPostTitle", "firstPostBody"]);
      if (!isValid) {
        return;
      }
    }

    setMessage(null);
    setStepIndex((prev) => Math.min(prev + 1, onboardingSteps.length - 1));
  };

  const previousStep = () => {
    setMessage(null);
    setStepIndex((prev) => Math.max(prev - 1, 0));
  };

  const handleSkip = () => {
    setMessage(null);
    startTransition(async () => {
      const result = await skipOnboardingAction();

      if (result.error) {
        setMessage(result.error);
        return;
      }

      router.replace("/dashboard");
    });
  };

  const handleFinish = handleSubmit((values) => {
    setMessage(null);

    startTransition(async () => {
      const result = await completeOnboardingAction({
        ...values,
        projectSlug: createdProjectSlug || values.projectSlug,
      });

      if (result.error) {
        setMessage(result.error);
        return;
      }

      router.replace(result.slug ? `/dashboard/${result.slug}` : "/dashboard");
    });
  });

  const copySnippet = async () => {
    const snippet = `<script src="${snippetOrigin}/widget.js" data-project="${projectSlug || "your-project"}" data-position="bottom-right"></script>`;

    try {
      await navigator.clipboard.writeText(snippet);
      setMessage("Widget snippet copied.");
    } catch {
      setMessage("Could not copy automatically. Please copy it manually.");
    }
  };

  return (
    <section className="w-full max-w-3xl rounded-3xl border border-border-strong bg-surface p-6 shadow-sm sm:p-8">
      <div className="mb-6">
        <div className="mb-3 flex items-center justify-between text-xs font-semibold tracking-[0.12em] text-subtle uppercase">
          <p>
            Step {stepIndex + 1} of {onboardingSteps.length}
          </p>
          {stepIndex > 0 ? (
            <button
              type="button"
              onClick={handleSkip}
              disabled={isPending}
              className="rounded-full border border-border px-3 py-1 text-[11px] font-semibold text-foreground transition hover:border-border-strong disabled:cursor-not-allowed disabled:opacity-60"
            >
              Skip for now
            </button>
          ) : (
            <span />
          )}
        </div>
        <div className="h-2 rounded-full bg-surface-alt">
          <div
            className="h-full rounded-full bg-bear transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <form className="space-y-6" onSubmit={handleFinish}>
        {stepIndex === 0 ? (
          <div className="space-y-4">
            <div>
              <h1 className="font-serif text-3xl text-foreground">
                {onboardingSteps[0].title}
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {onboardingSteps[0].description}
              </p>
            </div>

            <label className="block space-y-2">
              <span className="text-sm font-semibold text-foreground">
                Project name
              </span>
              <input
                {...register("projectName", {
                  required: "Project name is required",
                  minLength: { value: 2, message: "Use at least 2 characters" },
                })}
                readOnly={Boolean(createdProjectSlug)}
                placeholder="My App"
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-bear"
              />
              {errors.projectName ? (
                <p className="text-sm text-danger">
                  {errors.projectName.message}
                </p>
              ) : null}
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-semibold text-foreground">
                Project slug
              </span>
              <input
                {...projectSlugField}
                readOnly={Boolean(createdProjectSlug)}
                onChange={(event) => {
                  if (createdProjectSlug) {
                    return;
                  }

                  const normalized = toProjectSlug(event.target.value);
                  setValue("projectSlug", normalized, {
                    shouldDirty: true,
                    shouldValidate: true,
                    shouldTouch: true,
                  });
                  setIsSlugCustom(true);
                }}
                placeholder="my-app"
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-bear"
              />
              <p className="text-xs text-muted-foreground">
                This becomes your public URL path: /u/{projectSlug || "my-app"}
              </p>
              {isSlugCustom ? (
                <button
                  type="button"
                  disabled={Boolean(createdProjectSlug)}
                  className="text-xs font-semibold text-bear underline"
                  onClick={() => {
                    if (createdProjectSlug) {
                      return;
                    }

                    setIsSlugCustom(false);
                    setValue("projectSlug", toProjectSlug(projectName || ""), {
                      shouldValidate: true,
                    });
                  }}
                >
                  Use auto-generated slug
                </button>
              ) : null}
              {createdProjectSlug ? (
                <p className="text-xs text-success">
                  Project created. Continue to the next step.
                </p>
              ) : null}
              {errors.projectSlug ? (
                <p className="text-sm text-danger">
                  {errors.projectSlug.message}
                </p>
              ) : null}
            </label>
          </div>
        ) : null}

        {stepIndex === 1 ? (
          <div className="space-y-4">
            <div>
              <h2 className="font-serif text-3xl text-foreground">
                {onboardingSteps[1].title}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {onboardingSteps[1].description}
              </p>
            </div>

            <label className="block space-y-2">
              <span className="text-sm font-semibold text-foreground">
                Post title
              </span>
              <input
                {...register("firstPostTitle", {
                  required: "Post title is required",
                  minLength: { value: 3, message: "Use at least 3 characters" },
                })}
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-bear"
              />
              {errors.firstPostTitle ? (
                <p className="text-sm text-danger">
                  {errors.firstPostTitle.message}
                </p>
              ) : null}
            </label>

            <div className="space-y-2">
              <span className="text-sm font-semibold text-foreground">
                Post body
              </span>
              <Controller
                name="firstPostBody"
                control={control}
                render={({ field }) => (
                  <MarkdownEditor
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Write your first release update in markdown..."
                    height={320}
                  />
                )}
              />
              {errors.firstPostBody ? (
                <p className="text-sm text-danger">
                  {errors.firstPostBody.message}
                </p>
              ) : null}
            </div>
          </div>
        ) : null}

        {stepIndex === 2 ? (
          <div className="space-y-4">
            <div>
              <h2 className="font-serif text-3xl text-foreground">
                {onboardingSteps[2].title}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {onboardingSteps[2].description}
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-background p-4">
              <p className="text-xs font-semibold tracking-[0.12em] text-subtle uppercase">
                Embed snippet
              </p>
              <pre className="mt-3 overflow-x-auto rounded-xl border border-border bg-surface p-3 font-mono text-xs text-foreground">
                {`<script src="${snippetOrigin}/widget.js" data-project="${projectSlug || "your-project"}" data-position="bottom-right"></script>`}
              </pre>
              <button
                type="button"
                onClick={copySnippet}
                className="mt-3 rounded-full bg-bear px-4 py-2 text-sm font-semibold text-white transition hover:bg-bear-dark"
              >
                Copy snippet
              </button>
            </div>
          </div>
        ) : null}

        {message ? (
          <p className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground">
            {message}
          </p>
        ) : null}

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={previousStep}
            disabled={stepIndex === 0 || isPending}
            className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground transition hover:border-border-strong disabled:cursor-not-allowed disabled:opacity-50"
          >
            Back
          </button>

          {stepIndex < onboardingSteps.length - 1 ? (
            <button
              type="button"
              onClick={nextStep}
              disabled={isPending}
              className="rounded-full bg-bear px-5 py-2 text-sm font-semibold text-white transition hover:bg-bear-dark disabled:cursor-not-allowed disabled:opacity-70"
            >
              {stepIndex === 0 && !createdProjectSlug
                ? isPending
                  ? "Creating..."
                  : "Create project"
                : "Continue"}
            </button>
          ) : (
            <button
              type="submit"
              disabled={isPending}
              className="rounded-full bg-bear px-5 py-2 text-sm font-semibold text-white transition hover:bg-bear-dark disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isPending ? "Finishing..." : "Done"}
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
