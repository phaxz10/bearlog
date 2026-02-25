import { z } from "zod";

export const onboardingInputSchema = z.object({
  projectName: z.string().min(1, "Project name is required"),
  projectSlug: z.string().optional(),
  firstPostTitle: z.string().min(1, "First post title is required"),
  firstPostBody: z.string().min(1, "First post body is required"),
});

export type CompleteOnboardingInput = z.infer<typeof onboardingInputSchema>;
