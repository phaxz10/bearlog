"use client";

import { useMutation } from "@tanstack/react-query";
import { type SubmitEvent, useRef } from "react";
import { z } from "zod";

type WaitlistSource = "hero" | "final_cta";

type WaitlistFormProps = {
  source: WaitlistSource;
  className?: string;
};

type WaitlistRequest = {
  email: string;
  source: WaitlistSource;
};

type WaitlistResponse = {
  success: boolean;
  message?: string;
};

const waitlistSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});

export function WaitlistForm({ source, className }: WaitlistFormProps) {
  const formRef = useRef<HTMLFormElement>(null);

  const waitlistMutation = useMutation<
    WaitlistResponse,
    Error,
    WaitlistRequest
  >({
    mutationFn: async (payload) => {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = (await response
        .json()
        .catch(() => null)) as WaitlistResponse | null;

      if (!response.ok) {
        throw new Error(data?.message ?? "Something went wrong.");
      }

      return data ?? { success: true };
    },
    onSuccess: () => {
      formRef.current?.reset();
    },
  });

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const emailValue = formData.get("email");

    if (typeof emailValue !== "string") {
      return;
    }

    const parsed = waitlistSchema.safeParse({ email: emailValue });
    if (!parsed.success) {
      return;
    }

    waitlistMutation.mutate({ email: parsed.data.email, source });
  }

  return (
    <>
      <form ref={formRef} className={className} onSubmit={handleSubmit}>
        <input
          type="email"
          name="email"
          required
          placeholder="your@email.com"
          className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none ring-bear transition focus:ring-2"
          disabled={waitlistMutation.isPending || waitlistMutation.isSuccess}
        />
        <button
          type="submit"
          className="whitespace-nowrap rounded-xl bg-bear px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-bear-dark disabled:cursor-not-allowed disabled:opacity-70"
          disabled={waitlistMutation.isPending || waitlistMutation.isSuccess}
        >
          {waitlistMutation.isPending ? "Saving..." : "Notify me →"}
        </button>
      </form>
      <p className="mt-2 text-xs text-muted-foreground">
        {waitlistMutation.isSuccess
          ? "You're on the list. We'll email you at launch."
          : waitlistMutation.isError
            ? (waitlistMutation.error.message ??
              "Something went wrong. Please try again in a moment.")
            : "No spam. Just one email when we launch."}
      </p>
    </>
  );
}
