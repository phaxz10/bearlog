"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { MAX_POST_IMAGE_SIZE } from "@/app/constants";
import { createPostAction, updatePostAction } from "@/app/dashboard/actions";
import {
  type PostEditorValues,
  postCategoryValues,
  postEditorSchema,
} from "@/app/dashboard/post-editor-schema";
import { MarkdownEditor } from "@/components/markdown-editor";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { getSupabaseBrowser } from "@/lib/supabase/client";

const categoryStyles = {
  feature: "border-cat-feature-bg bg-cat-feature-bg text-cat-feature",
  fix: "border-cat-fix-bg bg-cat-fix-bg text-cat-fix",
  improvement:
    "border-cat-improvement-bg bg-cat-improvement-bg text-cat-improvement",
  other: "border-cat-other-bg bg-cat-other-bg text-cat-other",
} as const;

type PostEditorFormProps = {
  projectSlug: string;
  mode: "create" | "edit";
  isPro: boolean;
  postId?: string;
  initialValues?: Partial<PostEditorValues>;
};

export function PostEditorForm({
  projectSlug,
  mode,
  isPro,
  postId,
  initialValues,
}: PostEditorFormProps) {
  const router = useRouter();
  const [lastAutosaveAt, setLastAutosaveAt] = useState<Date | null>(null);
  const [isImageUploading, setIsImageUploading] = useState(false);

  const defaultValues: PostEditorValues = useMemo(
    () => ({
      title: initialValues?.title ?? "",
      body:
        initialValues?.body ??
        "## What's new\n\nShare what shipped in this update.",
      category: initialValues?.category ?? "feature",
      publishDate:
        initialValues?.publishDate ?? format(new Date(), "yyyy-MM-dd"),
      status: initialValues?.status ?? "draft",
      sendEmail: initialValues?.sendEmail ?? false,
    }),
    [initialValues],
  );

  const {
    register,
    control,
    watch,
    setValue,
    handleSubmit,
    getValues,
    trigger,
    reset,
    formState: { errors, isDirty },
  } = useForm<PostEditorValues>({
    resolver: zodResolver(postEditorSchema),
    defaultValues,
    mode: "onSubmit",
  });

  const selectedCategory = watch("category");
  const selectedStatus = watch("status");
  const sendEmail = watch("sendEmail");
  const autosaveValues = useWatch({ control });
  const autosaveKey = JSON.stringify(autosaveValues);

  const autosaveMutation = useMutation({
    mutationFn: async (values: PostEditorValues) => {
      const result = await updatePostAction({
        ...values,
        projectSlug,
        postId: postId ?? "",
      });

      return { result, values };
    },
    onSuccess: ({ result, values }) => {
      if (result.error) {
        toast.error(result.error, { id: "post-autosave-error" });
        return;
      }

      setLastAutosaveAt(new Date());
      reset(values, { keepTouched: true });
    },
  });

  const submitPostMutation = useMutation({
    mutationFn: async ({
      values,
      nextStatus,
    }: {
      values: PostEditorValues;
      nextStatus: PostEditorValues["status"];
    }) => {
      const payload = {
        ...values,
        status: nextStatus,
        projectSlug,
      };

      if (mode === "create") {
        const result = await createPostAction(payload);
        return { result, nextStatus };
      }

      const result = await updatePostAction({
        ...payload,
        postId: postId ?? "",
      });
      return { result, nextStatus };
    },
    onSuccess: async ({ result, nextStatus }) => {
      if (result.error) {
        toast.error(result.error);
        return;
      }

      const notifyPostIds =
        "notifyPostIds" in result ? result.notifyPostIds : undefined;

      if (notifyPostIds && notifyPostIds.length > 0) {
        const notifyResponse = await fetch(
          `/api/projects/${projectSlug}/notify`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ postIds: notifyPostIds }),
          },
        );

        const notifyPayload = (await notifyResponse
          .json()
          .catch(() => null)) as { sent?: number; error?: string } | null;

        if (notifyResponse.ok) {
          toast.success(
            `Notification sent to ${notifyPayload?.sent ?? 0} subscribers.`,
          );
        } else {
          toast.error(
            notifyPayload?.error ?? "Could not send subscriber notifications.",
          );
        }
      }

      if (mode === "create" && "postId" in result && result.postId) {
        toast.success(
          nextStatus === "published" ? "Post published." : "Draft saved.",
        );
        router.replace(`/dashboard/${projectSlug}`);
        router.refresh();
        return;
      }

      router.refresh();
      toast.success(
        nextStatus === "published" ? "Post published." : "Draft saved.",
      );
    },
  });

  const isPending = submitPostMutation.isPending;
  const isAutosaving = autosaveMutation.isPending;

  useEffect(() => {
    void autosaveKey;

    if (
      mode !== "edit" ||
      !postId ||
      !isDirty ||
      isPending ||
      isAutosaving ||
      isImageUploading
    ) {
      return;
    }

    const timeoutId = window.setTimeout(async () => {
      const isValid = await trigger();
      if (!isValid) {
        return;
      }

      const values = getValues();
      autosaveMutation.mutate(values);
    }, 30000);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [
    mode,
    postId,
    trigger,
    getValues,
    isPending,
    isDirty,
    isAutosaving,
    isImageUploading,
    autosaveKey,
    autosaveMutation.mutate,
  ]);

  const handleImageUpload = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      throw new Error("Only image files are supported.");
    }

    if (file.size > MAX_POST_IMAGE_SIZE) {
      throw new Error("Image must be 5MB or smaller.");
    }

    const supabase = getSupabaseBrowser();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      throw new Error("Please sign in again to upload images.");
    }

    const ext = file.name.split(".").pop()?.toLowerCase() ?? "png";
    const path = `${user.id}/${projectSlug}/${Date.now()}-${crypto.randomUUID()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("post-images")
      .upload(path, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const { data } = supabase.storage.from("post-images").getPublicUrl(path);
    if (!data.publicUrl) {
      throw new Error("Could not resolve image URL after upload.");
    }

    return data.publicUrl;
  };

  const submitEditor = (nextStatus: PostEditorValues["status"]) =>
    handleSubmit((values) => {
      submitPostMutation.mutate({ values, nextStatus });
    });

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  return (
    <section className="space-y-5">
      <header className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="text-xs font-semibold tracking-[0.12em] text-subtle uppercase">
            {mode === "create" ? "New post" : "Edit post"}
          </p>
          <h1 className="mt-1 font-serif text-3xl text-foreground">
            {mode === "create" ? "Post editor" : "Update your post"}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Draft in markdown, choose a category, and publish when ready.
          </p>
          {mode === "edit" ? (
            <p className="mt-2 text-xs text-muted-foreground">
              {isAutosaving
                ? "Autosaving..."
                : lastAutosaveAt
                  ? `Autosaved ${format(lastAutosaveAt, "h:mm a")}`
                  : ""}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="outline" className="rounded-full">
            <Link href={`/dashboard/${projectSlug}`}>Back to posts</Link>
          </Button>
          <div className="flex items-center gap-2 rounded-full border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground">
            <span>Status</span>
            <span>
              {selectedStatus === "published" ? "Published" : "Draft"}
            </span>
          </div>
        </div>
      </header>

      <form
        className="space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-6"
        onSubmit={submitEditor("published")}
      >
        <label className="block space-y-2">
          <span className="text-sm font-semibold text-foreground">Title</span>
          <input
            {...register("title")}
            placeholder="What shipped in this release?"
            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-bear"
          />
          {errors.title ? (
            <p className="text-sm text-danger">{errors.title.message}</p>
          ) : null}
        </label>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-foreground">
            Category
          </span>
          <div className="flex flex-wrap gap-2">
            {postCategoryValues.map((category) => {
              const isActive = selectedCategory === category;

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    setValue("category", category, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                  }}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold capitalize transition ${
                    isActive
                      ? categoryStyles[category]
                      : "border-border bg-background text-muted-foreground hover:border-border-strong"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
          {errors.category ? (
            <p className="text-sm text-danger">{errors.category.message}</p>
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block space-y-2">
            <span className="text-sm font-semibold text-foreground">
              Publish date
            </span>
            <input
              type="date"
              {...register("publishDate")}
              className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-bear"
            />
            {errors.publishDate ? (
              <p className="text-sm text-danger">
                {errors.publishDate.message}
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Used when the post is published.
              </p>
            )}
          </label>

          <div className="space-y-2 rounded-xl border border-border bg-background px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Send email
                </p>
                <p className="text-xs text-muted-foreground">
                  Notify subscribers on publish.
                </p>
              </div>
              <Switch
                checked={sendEmail}
                onCheckedChange={(checked) => {
                  setValue("sendEmail", checked, { shouldDirty: true });
                }}
                disabled={!isPro}
              />
            </div>
            {!isPro ? (
              <p className="text-xs text-warning">
                Sending emails requires Pro, which is not available right now.
              </p>
            ) : null}
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-sm font-semibold text-foreground">Body</span>
          <Controller
            name="body"
            control={control}
            render={({ field }) => (
              <MarkdownEditor
                value={field.value}
                onChange={field.onChange}
                placeholder="Write your changelog update in markdown..."
                height={360}
                onImageUpload={handleImageUpload}
                onImageUploadStateChange={setIsImageUploading}
                onImageUploadError={(uploadMessage) =>
                  toast.error(uploadMessage)
                }
              />
            )}
          />
          {isImageUploading ? (
            <p className="text-xs text-muted-foreground">Uploading image...</p>
          ) : null}
          {errors.body ? (
            <p className="text-sm text-danger">{errors.body.message}</p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={submitEditor("draft")}
            disabled={isPending}
            className="rounded-full"
          >
            {isPending ? "Saving..." : "Save draft"}
          </Button>
          <Button type="submit" disabled={isPending} className="rounded-full">
            {isPending ? "Publishing..." : "Publish"}
          </Button>
        </div>
      </form>
    </section>
  );
}
