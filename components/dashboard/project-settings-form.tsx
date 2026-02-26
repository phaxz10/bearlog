"use client";

import { format } from "date-fns";
import { Check, Info, Lock, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  updateProjectGeneralAction,
  updateProjectPublicPageCssAction,
} from "@/app/dashboard/[slug]/settings/actions";
import { Button } from "@/components/ui/button";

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
  billing: {
    hasSubscription: boolean;
    status: string;
    renewsAt: string | null;
    endsAt: string | null;
    shouldPollForUpgrade: boolean;
  };
  defaultValues: {
    name: string;
    description: string;
    customDomain: string;
    emailApiProvider: string;
    hasEmailApiKey: boolean;
    publicPageCustomCss: string;
  };
};

export function ProjectSettingsForm({
  projectSlug,
  isPro,
  billing,
  defaultValues,
}: ProjectSettingsFormProps) {
  const router = useRouter();
  const [isProNow, setIsProNow] = useState(isPro);
  const [billingStatus, setBillingStatus] = useState(billing.status);
  const [billingRenewsAt, setBillingRenewsAt] = useState(billing.renewsAt);
  const [billingEndsAt, setBillingEndsAt] = useState(billing.endsAt);
  const [name, setName] = useState(defaultValues.name);
  const [description, setDescription] = useState(defaultValues.description);
  const [publicPageCustomCss, setPublicPageCustomCss] = useState(
    defaultValues.publicPageCustomCss,
  );
  const [isGeneralPending, startGeneralTransition] = useTransition();
  const [isCssPending, startCssTransition] = useTransition();

  const savePublicPageCss = async () => {
    const result = await updateProjectPublicPageCssAction({
      projectSlug,
      publicPageCustomCss,
    });

    if (result.error) {
      toast.error(result.error);
      return;
    }

    toast.success("Public page CSS saved.");
  };

  const handleSaveGeneral = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    startGeneralTransition(async () => {
      const result = await updateProjectGeneralAction({
        projectSlug,
        name,
        description,
      });

      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success("Project settings saved.");
    });
  };

  const handleSavePublicPageCss = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    startCssTransition(async () => {
      await savePublicPageCss();
    });
  };

  const handlePublicCssKeyDown = (
    event: React.KeyboardEvent<HTMLTextAreaElement>,
  ) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      if (!isProNow || isCssPending) {
        return;
      }

      startCssTransition(async () => {
        await savePublicPageCss();
      });
    }
  };

  const [isBillingPortalPending, startBillingPortalTransition] =
    useTransition();
  const [isUpgradePending, startUpgradeTransition] = useTransition();

  useEffect(() => {
    if (!billing.shouldPollForUpgrade || isProNow) {
      return;
    }

    const intervalMs = 2000;
    const timeoutMs = 60000;
    const startedAt = Date.now();
    let stopped = false;

    const poll = async () => {
      if (stopped) {
        return;
      }

      const response = await fetch("/api/billing/status", {
        method: "GET",
        cache: "no-store",
      });

      if (!response.ok) {
        if (Date.now() - startedAt < timeoutMs) {
          window.setTimeout(poll, intervalMs);
        }
        return;
      }

      const payload = (await response.json().catch(() => null)) as {
        isPro?: boolean;
        status?: string;
        renewsAt?: string | null;
        endsAt?: string | null;
      } | null;

      if (!payload) {
        if (Date.now() - startedAt < timeoutMs) {
          window.setTimeout(poll, intervalMs);
        }
        return;
      }

      setBillingStatus(payload.status ?? "free");
      setBillingRenewsAt(payload.renewsAt ?? null);
      setBillingEndsAt(payload.endsAt ?? null);

      if (payload.isPro) {
        setIsProNow(true);
        toast.success("Welcome to Pro. Billing is now active.");
        router.replace(`/dashboard/${projectSlug}/settings`);
        router.refresh();
        return;
      }

      if (Date.now() - startedAt < timeoutMs) {
        window.setTimeout(poll, intervalMs);
      }
    };

    void poll();

    return () => {
      stopped = true;
    };
  }, [billing.shouldPollForUpgrade, isProNow, projectSlug, router]);

  const handleManageSubscription = () => {
    startBillingPortalTransition(async () => {
      const response = await fetch("/api/billing/portal", {
        method: "GET",
        cache: "no-store",
      });

      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        url?: string;
      } | null;

      if (!response.ok || !payload?.url) {
        toast.error(
          payload?.error ?? "Could not open billing portal right now.",
        );
        return;
      }

      window.location.assign(payload.url);
    });
  };

  const handleUpgradeToPro = () => {
    startUpgradeTransition(async () => {
      const response = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ projectSlug }),
      });

      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        url?: string;
      } | null;

      if (!response.ok || !payload?.url) {
        toast.error(payload?.error ?? "Could not open checkout right now.");
        return;
      }

      const maybeWindow = window as Window & {
        LemonSqueezy?: {
          Url?: {
            Open?: (url: string) => void;
          };
        };
        createLemonSqueezy?: () => void;
      };

      maybeWindow.createLemonSqueezy?.();

      if (maybeWindow.LemonSqueezy?.Url?.Open) {
        maybeWindow.LemonSqueezy.Url.Open(payload.url);
        return;
      }

      window.location.assign(payload.url);
    });
  };

  const formattedRenewalDate = billingRenewsAt
    ? format(new Date(billingRenewsAt), "PPP")
    : null;
  const formattedEndDate = billingEndsAt
    ? format(new Date(billingEndsAt), "PPP")
    : null;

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
          <span className="rounded-full border border-border bg-background px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            Pro
          </span>
        </div>

        {!isProNow ? (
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

            <textarea
              value={publicPageCustomCss}
              onChange={(event) => setPublicPageCustomCss(event.target.value)}
              onKeyDown={handlePublicCssKeyDown}
              spellCheck={false}
              rows={9}
              placeholder={
                "/* Your public page CSS */\n\n.bl-project-title {\n  letter-spacing: -0.02em;\n}"
              }
              className="min-h-[160px] w-full rounded-xl border border-white/10 bg-[#161826] px-4 py-3 font-mono text-[12px] leading-relaxed text-[#a6e3a1]"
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
            disabled={!isProNow || isCssPending}
            className="rounded-full"
          >
            {isCssPending ? "Saving..." : "Save public page CSS"}
          </Button>
        </div>
      </form>

      <section className="space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-6">
        <p className="text-xs font-semibold tracking-[0.12em] text-subtle uppercase">
          Billing
        </p>

        {billing.shouldPollForUpgrade && !isProNow ? (
          <div className="rounded-xl border border-bear/30 bg-bear/10 px-4 py-3 text-sm text-foreground">
            Purchase received. Activating Pro now - this usually takes a few
            seconds.
          </div>
        ) : null}

        {isProNow ? (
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
                    ? formattedEndDate
                      ? `Trial ends ${formattedEndDate}`
                      : "Trial period currently active."
                    : formattedRenewalDate
                      ? `Renews ${formattedRenewalDate}`
                      : "Subscription is currently active."}
                </p>
              </div>

              <Button
                type="button"
                onClick={handleManageSubscription}
                disabled={!billing.hasSubscription || isBillingPortalPending}
                className="rounded-full"
              >
                {isBillingPortalPending ? "Opening..." : "Manage subscription"}
              </Button>
            </div>

            <div className="mt-4 grid gap-2 border-t border-border pt-4 sm:grid-cols-2">
              {[
                "Custom CSS for widget and public pages",
                "Email notifications with your provider",
                "Custom domain support",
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
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="max-w-lg">
                <p className="text-sm font-semibold text-foreground">
                  You are on the free plan
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Upgrade to Pro for $9/mo to unlock custom CSS, email
                  notifications, custom domain, and branding removal.
                </p>
              </div>

              <Button
                type="button"
                onClick={handleUpgradeToPro}
                disabled={isUpgradePending}
                className="rounded-full"
              >
                <Sparkles className="size-4" />
                {isUpgradePending ? "Opening..." : "Upgrade to Pro - $9/mo"}
              </Button>
            </div>
          </div>
        )}
      </section>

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
              {isProNow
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
              {isProNow
                ? "BYOK email provider setup is next to be wired."
                : "Upgrade to Pro to send changelog emails."}
            </p>
          </div>
        </div>
      </section>
    </section>
  );
}
