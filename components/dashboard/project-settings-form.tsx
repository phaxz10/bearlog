"use client";

import { useState, useTransition } from "react";
import { updateProjectGeneralAction } from "@/app/dashboard/[slug]/settings/actions";
import { Button } from "@/components/ui/button";

type ProjectSettingsFormProps = {
  projectSlug: string;
  isPro: boolean;
  defaultValues: {
    name: string;
    description: string;
    customDomain: string;
    emailApiProvider: string;
    hasEmailApiKey: boolean;
  };
};

export function ProjectSettingsForm({
  projectSlug,
  isPro,
  defaultValues,
}: ProjectSettingsFormProps) {
  const [name, setName] = useState(defaultValues.name);
  const [description, setDescription] = useState(defaultValues.description);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSaveGeneral = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);

    startTransition(async () => {
      const result = await updateProjectGeneralAction({
        projectSlug,
        name,
        description,
      });

      if (result.error) {
        setMessage(result.error);
        return;
      }

      setMessage("Project settings saved.");
    });
  };

  return (
    <section className="space-y-5">
      <header className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
        <h1 className="font-serif text-3xl text-foreground">
          Project settings
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage basic project details.
        </p>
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
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={80}
            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-bear"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-semibold text-foreground">
            Description
          </span>
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={4}
            maxLength={240}
            placeholder="Optional short description shown on public changelog pages."
            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-bear"
          />
        </label>

        <p className="text-xs text-muted-foreground">Slug: /u/{projectSlug}</p>

        {message ? (
          <p className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground">
            {message}
          </p>
        ) : null}

        <div className="flex justify-end">
          <Button type="submit" disabled={isPending} className="rounded-full">
            {isPending ? "Saving..." : "Save general settings"}
          </Button>
        </div>
      </form>

      <section className="space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-6">
        <p className="text-xs font-semibold tracking-[0.12em] text-subtle uppercase">
          Pro features
        </p>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-border bg-background p-4">
            <h2 className="text-sm font-semibold text-foreground">
              Custom domain
            </h2>
            <input
              value={defaultValues.customDomain}
              readOnly
              placeholder="changelog.yourapp.com"
              className="mt-3 w-full rounded-lg border border-border bg-surface-alt px-3 py-2 text-sm text-foreground"
            />
            <p className="mt-2 text-xs text-muted-foreground">
              {isPro
                ? "Domain verification flow is next to be wired."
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
                ? "BYOK email provider setup is next to be wired."
                : "Upgrade to Pro to send changelog emails."}
            </p>
          </div>
        </div>
      </section>
    </section>
  );
}
