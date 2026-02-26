import { z } from "zod";
import type { Database } from "@/lib/supabase/types";

export const postCategoryValues: Database["public"]["Enums"]["post_category"][] =
  ["feature", "fix", "improvement", "other"];

export const postStatusValues: Database["public"]["Enums"]["post_status"][] = [
  "draft",
  "published",
];

export const postEditorSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Post title must be at least 3 characters")
    .max(160, "Post title must be 160 characters or less"),
  body: z
    .string()
    .trim()
    .min(20, "Add at least a short summary for this update"),
  category: z.enum(postCategoryValues),
  publishDate: z
    .string()
    .optional()
    .refine((value) => !value || /^\d{4}-\d{2}-\d{2}$/.test(value), {
      message: "Publish date must be a valid date",
    }),
  status: z.enum(postStatusValues),
  sendEmail: z.boolean().default(false),
});

export const createPostActionSchema = postEditorSchema.extend({
  projectSlug: z.string().trim().min(1, "Project slug is required"),
});

export const updatePostActionSchema = createPostActionSchema.extend({
  postId: z.string().trim().min(1, "Post id is required"),
});

export type PostEditorValues = z.input<typeof postEditorSchema>;
export type PostEditorParsedValues = z.output<typeof postEditorSchema>;
export type CreatePostActionInput = z.infer<typeof createPostActionSchema>;
export type UpdatePostActionInput = z.infer<typeof updatePostActionSchema>;
