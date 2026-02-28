"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import {
  Check,
  CheckCheck,
  Copy,
  ExternalLink,
  Info,
  Lock,
  Zap,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { widgetCssTemplates } from "@/components/dashboard/constants";
import { CssTemplateDialog } from "@/components/dashboard/css-template-dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  buildWidgetPreviewDocument,
  defaultWidgetSlotId,
  generateEmbedCode,
  type WidgetConfig,
  type WidgetMode,
  type WidgetPosition,
} from "@/lib/widget";

const CssCodeEditor = dynamic(
  () =>
    import("@/components/dashboard/css-code-editor").then(
      (mod) => mod.CssCodeEditor,
    ),
  { ssr: false },
);

type WidgetSettingsFormProps = {
  projectSlug: string;
  isPro: boolean;
  defaultPublicBase: string;
  defaultValues: WidgetConfig;
};

type CopyState = "idle" | "copied" | "failed";

const widgetConfigSchema = z.object({
  mode: z.enum(["floating", "slot"]),
  position: z.enum(["bottom-right", "bottom-left", "top-right", "top-left"]),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Color must be a valid hex value."),
  text: z
    .string()
    .trim()
    .min(1, "Button label is required.")
    .max(32, "Button label must be 32 characters or less."),
  customCss: z
    .string()
    .max(10000, "Custom CSS must be 10000 characters or less."),
});

const floatingPositions: Array<{ value: WidgetPosition; label: string }> = [
  { value: "bottom-right", label: "Bottom Right" },
  { value: "bottom-left", label: "Bottom Left" },
  { value: "top-right", label: "Top Right" },
  { value: "top-left", label: "Top Left" },
];

const CSS_TARGETS = [
  { selector: "#bearlog-widget-button", description: "The trigger button" },
  { selector: "#bearlog-widget-modal", description: "The popup container" },
  {
    selector: ".bearlog-widget-header",
    description: "Each clickable post row",
  },
  {
    selector: ".bearlog-widget-header--open",
    description: "A post row when expanded",
  },
  { selector: ".bearlog-widget-title", description: "Post title text" },
  {
    selector: ".bearlog-widget-chevron",
    description: "The +/- expand indicator",
  },
  {
    selector: ".bearlog-widget-body",
    description: "Expanded post content area",
  },
  {
    selector: ".bearlog-widget-body p",
    description: "Body paragraph text",
  },
  {
    selector: ".bearlog-widget-body h1",
    description: "Body heading text",
  },
  {
    selector: ".bearlog-widget-body ul",
    description: "Body list text",
  },
  {
    selector: ".bearlog-widget-body blockquote",
    description: "Body quote block",
  },
  {
    selector: ".bearlog-widget-body hr",
    description: "Markdown separator line",
  },
  { selector: ".bearlog-widget-category", description: "Category badge" },
  { selector: ".bearlog-widget-date", description: "Date text" },
  {
    selector: ".bearlog-widget-see-all a",
    description: "See all changes link",
  },
  { selector: ".bearlog-widget-footer", description: "Powered by footer" },
];

function CodeSnippet({
  code,
  idPrefix: _idPrefix,
}: {
  code: string;
  idPrefix: string;
}) {
  const [state, setState] = useState<CopyState>("idle");
  const preRef = useRef<HTMLPreElement | null>(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setState("copied");
      window.setTimeout(() => setState("idle"), 1800);
      return;
    } catch {
      try {
        const node = preRef.current;
        if (node) {
          const range = document.createRange();
          range.selectNodeContents(node);
          const selection = window.getSelection();
          selection?.removeAllRanges();
          selection?.addRange(range);
        }
      } catch {
        // noop
      }

      setState("failed");
      window.setTimeout(() => setState("idle"), 2200);
    }
  };

  return (
    <div className="relative w-full min-w-0 rounded-xl border border-border bg-[#161826]">
      <div className="min-w-0 overflow-x-auto">
        <pre
          ref={preRef}
          className="w-max min-w-full p-4 pr-24 font-mono text-[11.5px] leading-relaxed whitespace-pre text-[#a6e3a1] select-all"
        >
          {code}
        </pre>
      </div>

      <button
        type="button"
        onClick={copy}
        className={cn(
          "absolute top-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs transition",
          state === "copied" && "bg-emerald-500/20 text-emerald-300",
          state === "failed" && "bg-amber-500/20 text-amber-200",
          state === "idle" && "bg-white/10 text-white/70 hover:bg-white/20",
        )}
      >
        {state === "copied" ? (
          <>
            <CheckCheck className="size-3" />
            Copied
          </>
        ) : null}
        {state === "failed" ? "Select and copy" : null}
        {state === "idle" ? (
          <>
            <Copy className="size-3" />
            Copy
          </>
        ) : null}
      </button>
    </div>
  );
}

function ModeCard({
  active,
  mode,
  onClick,
}: {
  active: boolean;
  mode: WidgetMode;
  onClick: (mode: WidgetMode) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onClick(mode)}
      className={cn(
        "relative rounded-xl border-2 p-4 text-left transition",
        active
          ? "border-bear bg-bear/10"
          : "border-border bg-surface hover:border-border-strong",
      )}
    >
      <div className="relative h-16 overflow-hidden rounded-lg bg-slate-100">
        {mode === "floating" ? (
          <>
            <div className="absolute inset-x-0 top-0 flex h-5 items-center gap-1 bg-slate-200 px-2">
              <div className="size-1.5 rounded-full bg-slate-400" />
              <div className="size-1.5 rounded-full bg-slate-400" />
              <div className="size-1.5 rounded-full bg-slate-400" />
            </div>
            <div className="absolute right-2 bottom-2 rounded-full bg-[#8B5E3C] px-2 py-1 text-[8px] font-bold text-white">
              What&#39;s New
            </div>
          </>
        ) : (
          <>
            <div className="absolute inset-x-0 top-0 flex h-8 items-center justify-between bg-slate-800 px-2">
              <div className="flex items-center gap-1">
                <div className="size-2 rounded-full bg-slate-600" />
                <div className="h-1.5 w-8 rounded bg-slate-600" />
              </div>
              <div className="rounded-full bg-[#8B5E3C] px-2 py-1 text-[8px] font-bold text-white">
                What&#39;s New
              </div>
            </div>
            <div className="absolute top-10 right-2 left-2 space-y-1">
              <div className="h-1.5 w-3/4 rounded bg-slate-200" />
              <div className="h-1.5 w-1/2 rounded bg-slate-200" />
            </div>
          </>
        )}
      </div>

      <p className="mt-3 text-sm font-semibold text-foreground">
        {mode === "floating" ? "Floating Button" : "Slot Mode"}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        {mode === "floating"
          ? "Fixed to a corner of the page. Zero setup required."
          : "Place the button anywhere - nav, sidebar, footer."}
      </p>

      {active ? (
        <span className="absolute top-3 right-3 inline-flex size-4 items-center justify-center rounded-full bg-bear text-white">
          <Check className="size-2.5" />
        </span>
      ) : null}
    </button>
  );
}

function WidgetPreview({ srcdoc }: { srcdoc: string }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm font-semibold text-foreground">Preview</p>
        <span className="text-xs text-muted-foreground">
          Click the button to open it
        </span>
      </div>
      <div className="aspect-video overflow-hidden rounded-xl border border-border bg-background">
        {srcdoc ? (
          <iframe
            title="Widget preview"
            srcDoc={srcdoc}
            className="h-full w-full"
            sandbox="allow-scripts"
          />
        ) : null}
      </div>
    </div>
  );
}

export function WidgetSettingsForm({
  projectSlug,
  isPro,
  defaultPublicBase,
  defaultValues,
}: WidgetSettingsFormProps) {
  const [savedConfig, setSavedConfig] = useState<WidgetConfig>(defaultValues);
  const [origin, setOrigin] = useState("https://bearlog.app");
  const [saveState, setSaveState] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [previewSrcdoc, setPreviewSrcdoc] = useState("");
  const [rssCopyState, setRssCopyState] = useState<CopyState>("idle");
  const { watch, setValue, getValues, reset, handleSubmit } =
    useForm<WidgetConfig>({
      resolver: zodResolver(widgetConfigSchema),
      defaultValues,
    });
  const config = watch();

  const saveWidgetMutation = useMutation({
    mutationFn: async (nextConfig: WidgetConfig) => {
      const response = await fetch(`/api/projects/${projectSlug}/widget`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextConfig),
      }).catch(() => null);

      if (!response?.ok) {
        const payload = await response?.json().catch(() => null);
        throw new Error(payload?.error ?? "Could not save widget settings.");
      }

      return nextConfig;
    },
    onMutate: () => {
      setSaveState("saving");
    },
    onError: (error) => {
      setSaveState("error");
      toast.error(error.message);
    },
    onSuccess: (nextConfig) => {
      setSavedConfig(nextConfig);
      setSaveState("saved");
      toast.success("Widget settings saved.");
      window.setTimeout(() => setSaveState("idle"), 1200);
    },
  });

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setPreviewSrcdoc(buildWidgetPreviewDocument(config, projectSlug, origin));
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [config, projectSlug, origin]);

  const hasChanges = useMemo(
    () => JSON.stringify(config) !== JSON.stringify(savedConfig),
    [config, savedConfig],
  );

  const embedCode = useMemo(
    () => generateEmbedCode(config, projectSlug, origin),
    [config, projectSlug, origin],
  );

  const publicBase = useMemo(() => {
    const trimmed = defaultPublicBase.trim();
    if (trimmed) {
      return trimmed.replace(/\/$/, "");
    }

    return `${origin}/u/${projectSlug}`;
  }, [defaultPublicBase, origin, projectSlug]);

  const rssFeedUrl = useMemo(() => `${publicBase}/rss.xml`, [publicBase]);

  const setField = <K extends keyof WidgetConfig>(
    key: K,
    value: WidgetConfig[K],
  ) => {
    setValue(key as never, value as never, { shouldDirty: true });
    if (saveState !== "idle") {
      setSaveState("idle");
    }
  };

  const save = handleSubmit((values) => {
    saveWidgetMutation.mutate(values);
  });

  const copyRssFeedUrl = async () => {
    try {
      await navigator.clipboard.writeText(rssFeedUrl);
      setRssCopyState("copied");
      window.setTimeout(() => setRssCopyState("idle"), 1800);
    } catch {
      setRssCopyState("failed");
      window.setTimeout(() => setRssCopyState("idle"), 2200);
    }
  };

  const handleCustomCssSaveShortcut = () => {
    if (!hasChanges || saveWidgetMutation.isPending) {
      return;
    }

    saveWidgetMutation.mutate(getValues());
  };

  useEffect(() => {
    reset(defaultValues);
    setSavedConfig(defaultValues);
  }, [defaultValues, reset]);

  return (
    <form onSubmit={save} className="space-y-7 pb-20">
      <header className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-3xl text-foreground">
            Widget settings
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Choose floating or slot mode, preview behavior, and copy the embed
            code.
          </p>
        </div>
        <Link
          href={publicBase}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground"
        >
          View public changelog
          <ExternalLink className="size-4" />
        </Link>
      </header>

      <section className="space-y-3 rounded-2xl border border-border bg-surface p-5">
        <p className="text-sm font-semibold text-foreground">Widget mode</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <ModeCard
            mode="floating"
            active={config.mode === "floating"}
            onClick={(mode) => setField("mode", mode)}
          />
          <ModeCard
            mode="slot"
            active={config.mode === "slot"}
            onClick={(mode) => setField("mode", mode)}
          />
        </div>
      </section>

      <div className="grid min-w-0 gap-6 lg:grid-cols-2">
        <section className="min-w-0 space-y-5 rounded-2xl border border-border bg-surface p-5">
          {config.mode === "floating" ? (
            <>
              <div>
                <p className="mb-2 text-sm font-semibold text-foreground">
                  Position
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {floatingPositions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setField("position", option.value)}
                      className={cn(
                        "rounded-lg border px-3 py-2 text-sm font-medium transition",
                        config.position === option.value
                          ? "border-bear bg-bear/10 text-bear"
                          : "border-border text-muted-foreground hover:border-border-strong",
                      )}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2 text-sm font-semibold text-foreground">
                  Button color
                </p>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={config.color}
                    onChange={(event) => setField("color", event.target.value)}
                    className="size-10 cursor-pointer rounded-lg border border-border bg-transparent p-1"
                  />
                  <input
                    value={config.color}
                    onChange={(event) => setField("color", event.target.value)}
                    maxLength={7}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm text-foreground"
                  />
                </div>
              </div>

              <div>
                <p className="mb-2 text-sm font-semibold text-foreground">
                  Button label
                </p>
                <input
                  value={config.text}
                  onChange={(event) => setField("text", event.target.value)}
                  maxLength={32}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
                />
              </div>
            </>
          ) : (
            <>
              <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                <p className="mb-1 text-sm font-semibold text-blue-900">
                  How slot mode works
                </p>
                <p className="text-sm leading-relaxed text-blue-700">
                  Add an empty element with{" "}
                  <code className="rounded bg-blue-100 px-1 text-xs">
                    id=&quot;{defaultWidgetSlotId}&quot;
                  </code>{" "}
                  anywhere in your app. BearLog renders the button inside it.
                </p>
              </div>

              <div className="w-full">
                <p className="mb-1.5 text-sm font-semibold text-foreground">
                  Step 1 - add this where you want the button
                </p>
                <CodeSnippet
                  code={`<div id="${defaultWidgetSlotId}"></div>`}
                  idPrefix="slot"
                />
              </div>

              <div>
                <p className="mb-2 text-sm font-semibold text-foreground">
                  Button color
                </p>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={config.color}
                    onChange={(event) => setField("color", event.target.value)}
                    className="size-10 cursor-pointer rounded-lg border border-border bg-transparent p-1"
                  />
                  <input
                    value={config.color}
                    onChange={(event) => setField("color", event.target.value)}
                    maxLength={7}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-sm text-foreground"
                  />
                </div>
              </div>

              <div>
                <p className="mb-2 text-sm font-semibold text-foreground">
                  Button label
                </p>
                <input
                  value={config.text}
                  onChange={(event) => setField("text", event.target.value)}
                  maxLength={32}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
                />
              </div>

              <div className="rounded-lg border border-border bg-background px-4 py-3 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">
                  Position setting:
                </span>{" "}
                not used in slot mode. The modal opens above or below your slot
                button automatically.
              </div>
            </>
          )}
        </section>

        <section className="min-w-0 rounded-2xl border border-border bg-surface p-5">
          <WidgetPreview srcdoc={previewSrcdoc} />
        </section>
      </div>

      <section className="space-y-3 rounded-2xl border border-border bg-surface p-5">
        <p className="text-sm font-semibold text-foreground">Embed code</p>
        <p className="text-sm text-muted-foreground">
          {config.mode === "floating"
            ? "Paste this before the closing </body> tag in your app."
            : "Paste this anywhere after your slot element, or before </body>."}
        </p>

        <CodeSnippet code={embedCode} idPrefix="embed" />
        <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
          <Zap className="mt-0.5 size-3.5 shrink-0 text-bear" />
          <span>
            <strong className="text-foreground">
              Color, label, and custom CSS
            </strong>{" "}
            update automatically after save. Re-embed only if you switch between
            floating and slot mode.
          </span>
        </p>
        {config.mode === "slot" ? (
          <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
            <Info className="mt-0.5 size-3.5 shrink-0 text-blue-500" />
            <span>
              Keep the <code className="font-mono">defer</code> attribute so the
              widget script runs after your slot element exists.
            </span>
          </p>
        ) : null}
      </section>

      <section className="space-y-3 rounded-2xl border border-border bg-surface p-5">
        <p className="text-sm font-semibold text-foreground">RSS feed</p>
        <p className="text-sm text-muted-foreground">
          Share this feed URL to let users subscribe in Feedly, Slack, Zapier,
          and other RSS tools.
        </p>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <code className="w-full rounded-lg border border-border bg-background px-3 py-2 font-mono text-xs text-muted-foreground">
            {rssFeedUrl}
          </code>
          <Button
            type="button"
            variant="outline"
            onClick={copyRssFeedUrl}
            className="shrink-0 rounded-lg"
          >
            {rssCopyState === "copied" ? "Copied" : null}
            {rssCopyState === "failed" ? "Copy failed" : null}
            {rssCopyState === "idle" ? "Copy" : null}
          </Button>
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-border bg-surface p-5">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-foreground">Custom CSS</p>
          <div className="flex items-center gap-2">
            <CssTemplateDialog
              title="Widget CSS templates"
              description="Pick a starter theme and insert it into the editor."
              templates={widgetCssTemplates}
              onSelect={(template) => setField("customCss", template.css)}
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
              Override any part of the widget
            </p>
            <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">
              Adjust spacing, badges, and typography. Your custom CSS is
              injected last.
            </p>
          </div>
        ) : (
          <>
            <details className="overflow-hidden rounded-xl border border-border bg-background">
              <summary className="cursor-pointer px-4 py-3 text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                Available CSS targets
              </summary>
              <div className="space-y-1 border-t border-border px-4 py-3">
                {CSS_TARGETS.map((target) => (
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
              value={config.customCss}
              onChange={(value) => setField("customCss", value)}
              onSaveShortcut={handleCustomCssSaveShortcut}
              minHeight={220}
              placeholder={
                "/* Your custom CSS */\n\n#bearlog-widget-button {\n  border-radius: 8px;\n}"
              }
              className="min-h-[160px] w-full"
            />

            <p className="flex items-start gap-1.5 text-xs text-muted-foreground">
              <Info className="mt-0.5 size-3.5 shrink-0 text-blue-500" />
              <span>
                Avoid changing <code className="font-mono">position</code>,{" "}
                <code className="font-mono">display</code>, or{" "}
                <code className="font-mono">z-index</code> on the modal. All
                other properties are safe -{" "}
                <code className="font-mono">transition</code> works well on{" "}
                <code className="font-mono">.bearlog-widget-header</code> and{" "}
                <code className="font-mono">.bearlog-widget-chevron</code> if
                you want smooth hover effects.
              </span>
            </p>
          </>
        )}
      </section>

      {hasChanges ? (
        <div className="fixed right-0 bottom-0 left-0 z-50 border-t border-border bg-surface/95 px-4 py-3 backdrop-blur sm:px-6">
          <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              You have unsaved changes
            </p>
            <Button
              type="submit"
              disabled={saveWidgetMutation.isPending}
              className="rounded-full"
            >
              {saveWidgetMutation.isPending ? "Saving..." : "Save changes"}
            </Button>
          </div>
        </div>
      ) : null}
    </form>
  );
}
