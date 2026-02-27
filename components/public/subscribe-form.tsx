"use client";

import { useState } from "react";
import { z } from "zod";

type SubscribeState = "idle" | "loading" | "success" | "error";

const subscribeSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});

export function SubscribeForm({ projectSlug }: { projectSlug: string }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<SubscribeState>("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = subscribeSchema.safeParse({ email });
    if (!parsed.success) {
      setState("error");
      setMessage(parsed.error.issues[0]?.message ?? "Invalid email address.");
      return;
    }

    setState("loading");
    setMessage("");

    try {
      const response = await fetch(`/api/subscribe/${projectSlug}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: parsed.data.email }),
      });

      const payload = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        throw new Error(payload?.error ?? "Something went wrong.");
      }

      setState("success");
      setMessage("Check your inbox to confirm your subscription.");
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Request failed.");
    }
  }

  if (state === "success") {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
        <p className="text-sm font-medium text-emerald-800">{message}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <form
        onSubmit={handleSubmit}
        className="flex w-full flex-col gap-2 sm:flex-row"
      >
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          placeholder="your@email.com"
          disabled={state === "loading"}
          className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition focus:border-bear sm:flex-1"
        />
        <button
          type="submit"
          disabled={state === "loading"}
          className="inline-flex items-center justify-center rounded-xl bg-bear px-4 py-2 text-sm font-semibold text-white transition hover:bg-bear-dark disabled:opacity-60"
        >
          {state === "loading" ? "Sending..." : "Notify me"}
        </button>
      </form>
      {state === "error" ? (
        <p className="w-full text-xs text-destructive">{message}</p>
      ) : null}
    </div>
  );
}
