"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Mail, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";

type EmailSettingsCardProps = {
  projectSlug: string;
  projectName: string;
  isPro: boolean;
  hasEmailApiKey: boolean;
  emailFromName: string;
  emailFromAddress: string;
};

const emailSettingsSchema = z.object({
  apiKey: z.string().trim(),
  fromName: z
    .string()
    .trim()
    .min(1, "From name is required.")
    .max(64, "From name must be 64 characters or less."),
  fromAddress: z
    .string()
    .trim()
    .min(1, "From address is required.")
    .email("Enter a valid email address."),
});

type EmailSettingsValues = z.infer<typeof emailSettingsSchema>;

export function EmailSettingsCard({
  projectSlug,
  projectName,
  isPro,
  hasEmailApiKey,
  emailFromName,
  emailFromAddress,
}: EmailSettingsCardProps) {
  const [hasSavedApiKey, setHasSavedApiKey] = useState(hasEmailApiKey);
  const { register, resetField, handleSubmit } = useForm<EmailSettingsValues>({
    resolver: zodResolver(emailSettingsSchema),
    defaultValues: {
      apiKey: "",
      fromName: emailFromName,
      fromAddress: emailFromAddress,
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (values: EmailSettingsValues) => {
      const response = await fetch(
        `/api/projects/${projectSlug}/email/settings`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            apiKey: values.apiKey.trim() || "KEEP_EXISTING",
            fromName: values.fromName,
            fromAddress: values.fromAddress,
          }),
        },
      );

      const payload = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        throw new Error(payload?.error ?? "Could not save email settings.");
      }
    },
    onSuccess: () => {
      resetField("apiKey");
      setHasSavedApiKey(true);
      toast.success("Email settings saved.");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const testMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/projects/${projectSlug}/email/test`, {
        method: "POST",
      });

      const payload = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        throw new Error(payload?.error ?? "Could not send test email.");
      }
    },
    onSuccess: () => {
      toast.success("Test email sent.");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return (
    <section className="space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold tracking-[0.12em] text-subtle uppercase">
          Email notifications
        </p>
        <span className="rounded-full border border-border bg-background px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Pro
        </span>
      </div>

      {!isPro ? (
        <div className="rounded-xl border-2 border-dashed border-border p-6 text-center">
          <span className="mx-auto mb-3 inline-flex size-10 items-center justify-center rounded-full bg-bear/10 text-bear">
            <Mail className="size-5" />
          </span>
          <p className="text-sm font-semibold text-foreground">
            Email notifications are a Pro feature
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            Connect your Resend account and send updates from your own verified
            domain.
          </p>
          <Button asChild className="mt-4 rounded-full">
            <Link href="/dashboard/settings/billing">
              <Sparkles className="size-4" />
              Upgrade to Pro
            </Link>
          </Button>
        </div>
      ) : (
        <form
          className="space-y-4"
          onSubmit={handleSubmit((values) => saveMutation.mutate(values))}
        >
          <div className="rounded-xl border border-border bg-background p-4 text-sm">
            <p className="font-semibold text-foreground">
              Bring your own Resend account
            </p>
            <p className="mt-1 text-muted-foreground">
              BearLog sends mail using your key and your sending domain. We do
              not use a shared provider account.
            </p>
          </div>

          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-foreground">
              Resend API key
            </span>
            <input
              type="password"
              {...register("apiKey")}
              placeholder={
                hasSavedApiKey
                  ? "re_******** (configured)"
                  : "re_xxxxxxxxxxxxxxxxx"
              }
              className="w-full rounded-xl border border-border bg-background px-3 py-2 font-mono text-sm text-foreground"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-foreground">
              From name
            </span>
            <input
              type="text"
              {...register("fromName")}
              maxLength={64}
              placeholder={`${projectName} Updates`}
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-foreground">
              From address
            </span>
            <input
              type="email"
              {...register("fromAddress")}
              placeholder="updates@your-domain.com"
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground"
            />
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="submit"
              disabled={saveMutation.isPending}
              className="rounded-full"
            >
              {saveMutation.isPending ? "Saving..." : "Save email settings"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => testMutation.mutate()}
              disabled={testMutation.isPending || !hasSavedApiKey}
              className="rounded-full"
            >
              {testMutation.isPending ? "Sending..." : "Send test email"}
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}
