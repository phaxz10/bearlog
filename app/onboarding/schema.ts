import { z } from "zod";

export const onboardingInputSchema = z.object({
  projectName: z.string().trim().min(2, "Use at least 2 characters"),
  projectSlug: z
    .string()
    .trim()
    .min(1, "Project slug is required")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers, and dashes only",
    )
    .optional(),
  firstPostTitle: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters"),
  firstPostBody: z.string().trim().min(20, "Add a bit more detail"),
});

export type CompleteOnboardingInput = z.infer<typeof onboardingInputSchema>;
