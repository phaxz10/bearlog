"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { AlertTriangle, Check, Info, Lock } from "lucide-react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import {
  deleteAllProjectPostsAction,
  deleteProjectAction,
  updateProjectGeneralAction,
  updateProjectPublicPageCssAction,
} from "@/app/dashboard/[slug]/settings/actions";
import { publicPageCssTemplates } from "@/components/dashboard/constants";
import { CssTemplateDialog } from "@/components/dashboard/css-template-dialog";
import { EmailSettingsCard } from "@/components/dashboard/email-settings-card";
import { Button } from "@/components/ui/button";

const CssCodeEditor = dynamic(
  () =>
    import("@/components/dashboard/css-code-editor").then(
      (mod) => mod.CssCodeEditor,
    ),
  { ssr: false },
);

const PUBLIC_PAGE_CSS_TARGETS = [
  { selector: ".bl-page", description: "Entire public page" },
  { selector: ".bl-shell", description: "Centered content container" },
  { selector: ".bl-header", description: "Header section" },
  { selector: ".bl-project-title", description: "Project changelog title" },
  { selector: ".bl-filters", description: "Category filter row" },
  { selector: ".bl-filter", description: "Filter pill button" },
  { selector: ".bl-filter--active", description: "Active filter pill" },
  { selector: ".bl-year-group", description: "Year group card" },
  { selector: ".bl-post-item", description: "Single post row" },
  { selector: ".bl-post-link", description: "Post title link" },
  { selector: ".bl-post-date", description: "Post date text" },
  { selector: ".bl-category", description: "Category badge" },
  { selector: ".bl-post-body", description: "Post content area" },
  { selector: ".bl-branding", description: "Powered by BearLog footer" },
] as const;

type ProjectSettingsFormProps = {
  projectSlug: string;
  isPro: boolean;
  billingStatus: string;
  defaultValues: {
    name: string;
    description: string;
    customDomain: string;
    emailApiProvider: string;
    hasEmailApiKey: boolean;
    emailFromName: string;
    emailFromAddress: string;
    publicPageCustomCss: string;
  };
};

const generalFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Project name must be at least 2 characters.")
    .max(80, "Project name must be 80 characters or less."),
  description: z
    .string()
    .max(240, "Description must be 240 characters or less."),
});

const publicCssFormSchema = z.object({
  publicPageCustomCss: z
    .string()
    .max(10000, "Public page CSS must be 10000 characters or less."),
});

const dangerFormSchema = z.object({
  deletePostsConfirmation: z.string(),
  deleteProjectConfirmation: z.string(),
});

type GeneralFormValues = z.infer<typeof generalFormSchema>;
type PublicCssFormValues = z.infer<typeof publicCssFormSchema>;
type DangerFormValues = z.infer<typeof dangerFormSchema>;

export function ProjectSettingsForm({
  projectSlug,
  isPro,
  billingStatus,
  defaultValues,
}: ProjectSettingsFormProps) {
  const router = useRouter();
  const generalForm = useForm<GeneralFormValues>({
    resolver: zodResolver(generalFormSchema),
    defaultValues: {
      name: defaultValues.name,
      description: defaultValues.description,
    },
  });
  const publicCssForm = useForm<PublicCssFormValues>({
    resolver: zodResolver(publicCssFormSchema),
    defaultValues: {
      publicPageCustomCss: defaultValues.publicPageCustomCss,
    },
  });
  const dangerForm = useForm<DangerFormValues>({
    resolver: zodResolver(dangerFormSchema),
    defaultValues: {
      deletePostsConfirmation: "",
      deleteProjectConfirmation: "",
    },
  });

  const saveGeneralMutation = useMutation({
    mutationFn: (values: GeneralFormValues) =>
      updateProjectGeneralAction({
        projectSlug,
        name: values.name,
        description: values.description,
      }),
    onSuccess: (result) => {
      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success("Project settings saved.");
    },
  });

  const savePublicCssMutation = useMutation({
    mutationFn: (values: PublicCssFormValues) =>
      updateProjectPublicPageCssAction({
        projectSlug,
        publicPageCustomCss: values.publicPageCustomCss,
      }),
    onSuccess: (result) => {
      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success("Public page CSS saved.");
    },
  });

  const deleteAllPostsMutation = useMutation({
    mutationFn: (values: DangerFormValues) =>
      deleteAllProjectPostsAction({
        projectSlug,
        confirmation: values.deletePostsConfirmation,
      }),
    onSuccess: (result) => {
      if (result.error) {
        toast.error(result.error);
        return;
      }

      dangerForm.setValue("deletePostsConfirmation", "");
      toast.success("All posts deleted.");
      router.refresh();
    },
  });

  const deleteProjectMutation = useMutation({
    mutationFn: (values: DangerFormValues) =>
      deleteProjectAction({
        projectSlug,
        confirmation: values.deleteProjectConfirmation,
      }),
    onSuccess: (result) => {
      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success("Project deleted.");
      router.push("/dashboard");
      router.refresh();
    },
  });

  const isGeneralPending = saveGeneralMutation.isPending;
  const isCssPending = savePublicCssMutation.isPending;
  const isDeleteAllPostsPending = deleteAllPostsMutation.isPending;
  const isDeleteProjectPending = deleteProjectMutation.isPending;

  const handleSaveGeneral = generalForm.handleSubmit((values) => {
    saveGeneralMutation.mutate(values);
  });

  const handleSavePublicPageCss = publicCssForm.handleSubmit((values) => {
    savePublicCssMutation.mutate(values);
  });

  const handlePublicCssSaveShortcut = () => {
    if (!isPro || isCssPending) {
      return;
    }

    savePublicCssMutation.mutate(publicCssForm.getValues());
  };

  const handleDeleteAllPosts = () => {
    if (isDeleteAllPostsPending) {
      return;
    }

    deleteAllPostsMutation.mutate(dangerForm.getValues());
  };

  const handleDeleteProject = () => {
    if (isDeleteProjectPending) {
      return;
    }

    deleteProjectMutation.mutate(dangerForm.getValues());
  };

  const publicPageCustomCss = publicCssForm.watch("publicPageCustomCss");
  const deletePostsConfirmation = dangerForm.watch("deletePostsConfirmation");
  const deleteProjectConfirmation = dangerForm.watch(
    "deleteProjectConfirmation",
  );
  const currentProjectName = generalForm.watch("name");
  const canDeleteAllPosts = deletePostsConfirmation === "DELETE ALL POSTS";
  const canDeleteProject = deleteProjectConfirmation === projectSlug;

  return (
    <section className="space-y-5">
      <header className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
        <h1 className="font-serif text-3xl text-foreground">
          Project settings
        </h1>
      </header>

      <form
        onSubmit={handleSaveGeneral}
        className="space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-6"
      >
        <p className="text-xs font-semibold tracking-[0.12em] text-subtle uppercase">
          General
        </p>

        <label className="block space-y-2">
          <span className="text-sm font-semibold text-foreground">
            Project name
          </span>
          <input
            {...generalForm.register("name", { required: true })}
            maxLength={80}
            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-bear"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-semibold text-foreground">
            Description
          </span>
          <textarea
            {...generalForm.register("description")}
            rows={4}
            maxLength={240}
            placeholder="Optional short description shown on public changelog pages."
            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-bear"
          />
        </label>

        <p className="text-xs text-muted-foreground">Slug: /u/{projectSlug}</p>

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={isGeneralPending}
            className="rounded-full"
          >
            {isGeneralPending ? "Saving..." : "Save general settings"}
          </Button>
        </div>
      </form>

      <form
        onSubmit={handleSavePublicPageCss}
        className="space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-6"
      >
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold tracking-[0.12em] text-subtle uppercase">
            Public page CSS
          </p>
          <div className="flex items-center gap-2">
            <CssTemplateDialog
              title="Public page CSS templates"
              description="Choose a theme and inject the full stylesheet into your editor."
              templates={publicPageCssTemplates}
              onSelect={(template) =>
                publicCssForm.setValue("publicPageCustomCss", template.css, {
                  shouldDirty: true,
                })
              }
              disabled={!isPro}
            />
            <span className="rounded-full border border-border bg-background px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Pro
            </span>
          </div>
        </div>

        {!isPro ? (
          <div className="rounded-xl border-2 border-dashed border-border p-6 text-center">
            <span className="mx-auto mb-3 inline-flex size-10 items-center justify-center rounded-full bg-bear/10 text-bear">
              <Lock className="size-5" />
            </span>
            <p className="text-sm font-semibold text-foreground">
              Style your public changelog page
            </p>
            <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">
              Add your own colors, spacing, and typography for both the index
              and single post pages.
            </p>
          </div>
        ) : (
          <>
            <details className="overflow-hidden rounded-xl border border-border bg-background">
              <summary className="cursor-pointer px-4 py-3 text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                Available CSS targets
              </summary>
              <div className="space-y-1 border-t border-border px-4 py-3">
                {PUBLIC_PAGE_CSS_TARGETS.map((target) => (
                  <div
                    key={target.selector}
                    className="flex items-baseline gap-2"
                  >
                    <code className="text-[11px] text-bear">
                      {target.selector}
                    </code>
                    <span className="text-xs text-muted-foreground">
                      - {target.description}
                    </span>
                  </div>
                ))}
              </div>
            </details>

            <CssCodeEditor
              value={publicPageCustomCss}
              onChange={(value) =>
                publicCssForm.setValue("publicPageCustomCss", value, {
                  shouldDirty: true,
                })
              }
              onSaveShortcut={handlePublicCssSaveShortcut}
              minHeight={220}
              placeholder={
                "/* Your public page CSS */\n\n.bl-project-title {\n  letter-spacing: -0.02em;\n}"
              }
              className="min-h-[160px] w-full"
            />

            <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
              <Info className="mt-0.5 size-3.5 shrink-0 text-blue-500" />
              <span>
                Your CSS is injected after default page styles. Use stable{" "}
                <code className="font-mono">bl-</code> classes and avoid
                targeting utility classes directly. Avoid changing{" "}
                <code className="font-mono">position</code>,{" "}
                <code className="font-mono">display</code>, or{" "}
                <code className="font-mono">z-index</code> on structural
                wrappers.
              </span>
            </p>
          </>
        )}

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={!isPro || isCssPending}
            className="rounded-full"
          >
            {isCssPending ? "Saving..." : "Save public page CSS"}
          </Button>
        </div>
      </form>

      <section
        id="billing"
        className="space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-6"
      >
        <p className="text-xs font-semibold tracking-[0.12em] text-subtle uppercase">
          Billing
        </p>

        {isPro ? (
          <div className="rounded-xl border border-border bg-background p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="mb-1 flex items-center gap-2">
                  <span className="text-sm font-semibold text-foreground">
                    BearLog Pro
                  </span>
                  <span className="inline-flex items-center rounded-full border border-emerald-300 bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                    {billingStatus === "on_trial" ? "Trial" : "Active"}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {billingStatus === "on_trial"
                    ? "Trial period currently active."
                    : "Your Pro plan is active."}
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-2 border-t border-border pt-4 sm:grid-cols-2">
              {[
                "Custom CSS for widget and public pages",
                "Email notifications with your provider",
                "Custom domains (coming soon)",
                "Remove BearLog branding",
              ].map((feature) => (
                <div
                  key={feature}
                  className="flex items-center gap-2 text-xs text-muted-foreground"
                >
                  <Check className="size-3.5 shrink-0 text-emerald-500" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border-2 border-dashed border-border p-5">
            <p className="text-sm font-semibold text-foreground">
              You are on the free plan
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Pro is not available for purchase right now.
            </p>
          </div>
        )}
      </section>

      {/* <section className="space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-6">
        <p className="text-xs font-semibold tracking-[0.12em] text-subtle uppercase">
          Pro features
        </p>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-border bg-background p-4">
            <h2 className="text-sm font-semibold text-foreground">
              Custom domain (coming soon)
            </h2>
            <input
              value=""
              readOnly
              disabled
              placeholder="changelog.yourapp.com"
              className="mt-3 w-full rounded-lg border border-border bg-surface-alt px-3 py-2 text-sm text-foreground"
            />
            <p className="mt-2 text-xs text-muted-foreground">
              {isPro
                ? "Coming soon."
                : "Upgrade to Pro to use a custom changelog domain."}
            </p>
          </div>

          <div className="rounded-xl border border-border bg-background p-4">
            <h2 className="text-sm font-semibold text-foreground">
              Notifications
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              Provider: {defaultValues.emailApiProvider || "resend"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              API key:{" "}
              {defaultValues.hasEmailApiKey ? "configured" : "not configured"}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              {isPro
                ? "Configure sender name, sender address, and API key in the Email notifications section."
                : "Upgrade to Pro to send changelog emails."}
            </p>
          </div>
        </div>
      </section> */}

      <EmailSettingsCard
        projectSlug={projectSlug}
        projectName={currentProjectName}
        isPro={isPro}
        hasEmailApiKey={defaultValues.hasEmailApiKey}
        emailFromName={defaultValues.emailFromName}
        emailFromAddress={defaultValues.emailFromAddress}
      />

      <section className="space-y-4 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 sm:p-6">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 inline-flex size-8 items-center justify-center rounded-full bg-destructive/15 text-destructive">
            <AlertTriangle className="size-4" />
          </span>
          <div>
            <p className="text-xs font-semibold tracking-[0.12em] text-destructive uppercase">
              Danger zone
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Irreversible actions. Double-check before continuing.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-border bg-surface p-4">
            <h2 className="text-sm font-semibold text-foreground">
              Delete all posts
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Removes every changelog post in this project and any reactions
              attached to those posts.
            </p>

            <label className="mt-3 block space-y-1.5">
              <span className="text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase">
                Type DELETE ALL POSTS to confirm
              </span>
              <input
                {...dangerForm.register("deletePostsConfirmation")}
                spellCheck={false}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm text-foreground"
              />
            </label>

            <div className="mt-4 flex justify-end">
              <Button
                type="button"
                variant="destructive"
                onClick={handleDeleteAllPosts}
                disabled={!canDeleteAllPosts || isDeleteAllPostsPending}
                className="rounded-full"
              >
                {isDeleteAllPostsPending ? "Deleting..." : "Delete all posts"}
              </Button>
            </div>
          </div>

          <div className="rounded-xl border border-destructive/35 bg-surface p-4">
            <h2 className="text-sm font-semibold text-foreground">
              Delete project
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Permanently removes this project, all posts, and all subscribers.
              This cannot be undone.
            </p>

            <label className="mt-3 block space-y-1.5">
              <span className="text-xs font-semibold tracking-[0.06em] text-muted-foreground uppercase">
                Type project slug{" "}
                <span className="lowercase">({projectSlug})</span> to confirm
              </span>
              <input
                {...dangerForm.register("deleteProjectConfirmation")}
                spellCheck={false}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm text-foreground"
              />
            </label>

            <div className="mt-4 flex justify-end">
              <Button
                type="button"
                variant="destructive"
                onClick={handleDeleteProject}
                disabled={!canDeleteProject || isDeleteProjectPending}
                className="rounded-full"
              >
                {isDeleteProjectPending ? "Deleting..." : "Delete project"}
              </Button>
            </div>
          </div>
        </div>
      </section>
    </section>
  );
}
