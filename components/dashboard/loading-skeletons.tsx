import { cn } from "@/lib/utils";

function SkeletonBlock({ className }: { className: string }) {
  return (
    <div className={cn("animate-pulse rounded-xl bg-surface-alt", className)} />
  );
}

export function PostsCardsLoadingSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="grid gap-3">
      {Array.from({ length: count }, (_, item) => item).map((item) => (
        <article
          key={item}
          className="rounded-2xl border border-border bg-surface p-4"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <SkeletonBlock className="h-6 w-20 rounded-full" />
                <SkeletonBlock className="h-6 w-24 rounded-full" />
              </div>
              <SkeletonBlock className="h-6 w-72 max-w-full" />
              <SkeletonBlock className="h-4 w-36" />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <SkeletonBlock className="h-9 w-28 rounded-full" />
              <SkeletonBlock className="h-9 w-9 rounded-full" />
            </div>
          </div>

          <div className="mt-3 border-t border-border pt-3">
            <SkeletonBlock className="h-4 w-24" />
          </div>
        </article>
      ))}
    </div>
  );
}

export function DashboardPostsLoadingSkeleton() {
  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="space-y-2">
          <SkeletonBlock className="h-8 w-40" />
          <SkeletonBlock className="h-4 w-72 max-w-full" />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SkeletonBlock className="h-10 w-32 rounded-full" />
          <SkeletonBlock className="h-10 w-24 rounded-full" />
        </div>
      </header>

      <div className="flex flex-wrap gap-2">
        {[0, 1, 2, 3, 4].map((item) => (
          <SkeletonBlock key={item} className="h-8 w-20 rounded-full" />
        ))}
      </div>

      <PostsCardsLoadingSkeleton />
    </section>
  );
}

export function PostEditorLoadingSkeleton({
  mode,
}: {
  mode: "create" | "edit";
}) {
  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="space-y-2">
          <SkeletonBlock className="h-3 w-24" />
          <SkeletonBlock
            className={mode === "edit" ? "h-8 w-56" : "h-8 w-48"}
          />
          <SkeletonBlock className="h-4 w-80 max-w-full" />
          {mode === "edit" ? <SkeletonBlock className="h-3 w-24" /> : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SkeletonBlock className="h-10 w-28 rounded-full" />
          <SkeletonBlock className="h-10 w-28 rounded-full" />
        </div>
      </header>

      <div className="space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-6">
        <div className="space-y-2">
          <SkeletonBlock className="h-4 w-16" />
          <SkeletonBlock className="h-12 w-full" />
        </div>

        <div className="space-y-2">
          <SkeletonBlock className="h-4 w-20" />
          <div className="flex flex-wrap gap-2">
            {[0, 1, 2, 3].map((item) => (
              <SkeletonBlock key={item} className="h-8 w-24 rounded-full" />
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <SkeletonBlock className="h-4 w-24" />
            <SkeletonBlock className="h-12 w-full" />
            <SkeletonBlock className="h-3 w-36" />
          </div>

          <div className="rounded-xl border border-border bg-background px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <div className="space-y-1">
                <SkeletonBlock className="h-4 w-20" />
                <SkeletonBlock className="h-3 w-36" />
              </div>
              <SkeletonBlock className="h-6 w-10 rounded-full" />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <SkeletonBlock className="h-4 w-16" />
          <SkeletonBlock className="h-[360px] w-full" />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <SkeletonBlock className="h-10 w-28 rounded-full" />
          <SkeletonBlock className="h-10 w-24 rounded-full" />
        </div>
      </div>
    </section>
  );
}
