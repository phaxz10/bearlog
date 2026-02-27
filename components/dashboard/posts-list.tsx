"use client";

import { useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  deletePostAction,
  togglePostStatusAction,
} from "@/app/dashboard/actions";
import { PostsCardsLoadingSkeleton } from "@/components/dashboard/loading-skeletons";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useUrlFilter } from "@/lib/hooks/use-url-filter";
import type { Database } from "@/lib/supabase/types";

type CategoryFilter = "all" | Database["public"]["Enums"]["post_category"];

type DashboardPost = Pick<
  Database["public"]["Tables"]["changelog_posts"]["Row"],
  | "id"
  | "title"
  | "category"
  | "status"
  | "published_at"
  | "created_at"
  | "view_count"
>;

type PostsListProps = {
  projectSlug: string;
  posts: DashboardPost[];
  canNotifyOnPublish: boolean;
  confirmedSubscriberCount: number;
};

const categoryFilters: Array<{ value: CategoryFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "feature", label: "Feature" },
  { value: "fix", label: "Fix" },
  { value: "improvement", label: "Improvement" },
  { value: "other", label: "Other" },
];

const categoryFilterValues: readonly CategoryFilter[] = [
  "all",
  "feature",
  "fix",
  "improvement",
  "other",
];

const categoryStyles: Record<
  Database["public"]["Enums"]["post_category"],
  { badge: string; text: string }
> = {
  feature: { badge: "bg-cat-feature-bg", text: "text-cat-feature" },
  fix: { badge: "bg-cat-fix-bg", text: "text-cat-fix" },
  improvement: { badge: "bg-cat-improvement-bg", text: "text-cat-improvement" },
  other: { badge: "bg-cat-other-bg", text: "text-cat-other" },
};

function formatPostDate(dateValue: string | null) {
  if (!dateValue) {
    return "No date";
  }

  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) {
    return "No date";
  }

  return format(date, "MMM d, yyyy");
}

export function PostsList({
  projectSlug,
  posts,
  canNotifyOnPublish,
  confirmedSubscriberCount,
}: PostsListProps) {
  const [activeFilter, setActiveFilter] = useUrlFilter<CategoryFilter>({
    key: "category",
    defaultValue: "all",
    allowedValues: categoryFilterValues,
  });
  const [isFilterPending, startFilterTransition] = useTransition();
  const [activePostId, setActivePostId] = useState<string | null>(null);

  const togglePostStatusMutation = useMutation({
    mutationFn: async (
      variables: Parameters<typeof togglePostStatusAction>[0] & {
        notifySubscribers?: boolean;
      },
    ) => {
      const result = await togglePostStatusAction(variables);

      return { result, variables };
    },
    onSuccess: async ({ result, variables }) => {
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(
          variables.nextStatus === "published"
            ? "Post published."
            : "Post moved to draft.",
        );

        if (
          variables.notifySubscribers &&
          variables.nextStatus === "published"
        ) {
          const response = await fetch(`/api/projects/${projectSlug}/notify`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ postIds: [variables.postId] }),
          });

          const payload = (await response.json().catch(() => null)) as {
            sent?: number;
            error?: string;
          } | null;

          if (response.ok) {
            toast.success(
              `Notification sent to ${payload?.sent ?? 0} subscribers.`,
            );
          } else {
            toast.error(payload?.error ?? "Could not send notification email.");
          }
        }
      }
    },
    onSettled: () => {
      setActivePostId(null);
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: deletePostAction,
    onSuccess: (result) => {
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Post deleted.");
      }
    },
    onSettled: () => {
      setActivePostId(null);
    },
  });

  const filteredPosts = useMemo(() => {
    if (activeFilter === "all") {
      return posts;
    }

    return posts.filter((post) => post.category === activeFilter);
  }, [activeFilter, posts]);

  const hasPosts = posts.length > 0;

  const handleToggle = (post: DashboardPost) => {
    setActivePostId(post.id);

    const nextStatus = post.status === "published" ? "draft" : "published";
    const shouldPromptForNotify =
      nextStatus === "published" &&
      canNotifyOnPublish &&
      confirmedSubscriberCount > 0;
    const notifySubscribers = shouldPromptForNotify
      ? window.confirm(
          `Notify ${confirmedSubscriberCount} confirmed subscriber${
            confirmedSubscriberCount === 1 ? "" : "s"
          } about this update?`,
        )
      : false;

    togglePostStatusMutation.mutate({
      postId: post.id,
      projectSlug,
      nextStatus,
      notifySubscribers,
    });
  };

  const handleDelete = (post: DashboardPost) => {
    setActivePostId(post.id);

    deletePostMutation.mutate({ postId: post.id, projectSlug });
  };

  const isPending =
    togglePostStatusMutation.isPending || deletePostMutation.isPending;

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <h1 className="font-serif text-3xl text-foreground">Posts</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage changelog updates for this project.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" className="rounded-full">
            <Link href={`/u/${projectSlug}`} target="_blank" rel="noreferrer">
              View public page
            </Link>
          </Button>
          <Button asChild className="rounded-full">
            <Link href={`/dashboard/${projectSlug}/posts/new`}>New Post</Link>
          </Button>
        </div>
      </header>

      <div className="flex flex-wrap gap-2">
        {categoryFilters.map((filter) => {
          const isActive = activeFilter === filter.value;

          return (
            <Button
              key={filter.value}
              type="button"
              variant={isActive ? "default" : "outline"}
              size="sm"
              onClick={() => {
                startFilterTransition(() => {
                  setActiveFilter(filter.value);
                });
              }}
              disabled={isFilterPending}
              className="rounded-full"
            >
              {filter.label}
            </Button>
          );
        })}
      </div>

      {isFilterPending && hasPosts ? (
        <PostsCardsLoadingSkeleton count={4} />
      ) : null}

      {!hasPosts ? (
        <div className="rounded-2xl border border-dashed border-border-strong bg-surface p-8 text-center">
          <h2 className="font-serif text-2xl text-foreground">No posts yet</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Write your first changelog entry so users can see what shipped.
          </p>
          <Button asChild className="mt-4 rounded-full">
            <Link href={`/dashboard/${projectSlug}/posts/new`}>
              Write your first post
            </Link>
          </Button>
        </div>
      ) : null}

      {hasPosts && filteredPosts.length === 0 && !isFilterPending ? (
        <div className="rounded-2xl border border-border bg-surface p-8 text-center text-sm text-muted-foreground">
          No posts in this category yet.
        </div>
      ) : null}

      {filteredPosts.length > 0 && !isFilterPending ? (
        <div className="grid gap-3">
          {filteredPosts.map((post) => {
            const category = post.category ?? "other";
            const categoryStyle = categoryStyles[category];
            const isPublished = post.status === "published";
            const isActivePost = activePostId === post.id;

            return (
              <article
                key={post.id}
                className="group rounded-2xl border border-border bg-surface p-4 transition hover:border-border-strong"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${categoryStyle.badge} ${categoryStyle.text}`}
                      >
                        {category}
                      </Badge>
                      <Badge
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          isPublished
                            ? "bg-success-bg text-success"
                            : "bg-warning-bg text-warning"
                        }`}
                      >
                        {isPublished ? "Published" : "Draft"}
                      </Badge>
                    </div>

                    <h3 className="break-words text-lg font-semibold text-foreground">
                      <Link
                        href={`/dashboard/${projectSlug}/posts/${post.id}`}
                        className="hover:underline"
                      >
                        {post.title}
                      </Link>
                    </h3>

                    <p className="text-xs text-muted-foreground sm:text-sm">
                      {isPublished
                        ? `Published ${formatPostDate(post.published_at)}`
                        : `Created ${formatPostDate(post.created_at)}`}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggle(post)}
                      disabled={isPending && isActivePost}
                      className="rounded-full"
                    >
                      {isPending && isActivePost
                        ? "Saving..."
                        : isPublished
                          ? "Move to Draft"
                          : "Publish"}
                    </Button>

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="destructive"
                          size="sm"
                          className="rounded-full"
                        >
                          <Trash2 />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent size="sm">
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete post?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This deletes "{post.title}" permanently.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            variant="destructive"
                            onClick={() => handleDelete(post)}
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>

                {/* TODO: implement this when feature is ready <div className="mt-3 border-t border-border pt-3 text-xs text-muted-foreground">
                  Views: {post.view_count ?? 0}
                </div> */}
              </article>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
