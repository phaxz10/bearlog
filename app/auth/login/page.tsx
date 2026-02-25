"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/client";

type AuthProvider = "google" | "github";

const providerConfig: Record<
  AuthProvider,
  { label: string; helper: string; icon: React.ReactNode }
> = {
  google: {
    label: "Continue with Google",
    helper: "Use your Google account",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5">
        <path
          fill="#EA4335"
          d="M12 10.2v3.96h5.56c-.24 1.26-.96 2.33-2.04 3.06l3.3 2.56c1.92-1.77 3.03-4.38 3.03-7.47 0-.73-.07-1.44-.2-2.11z"
        />
        <path
          fill="#34A853"
          d="M12 22c2.7 0 4.96-.9 6.61-2.44l-3.3-2.56c-.92.62-2.09.99-3.31.99-2.54 0-4.7-1.72-5.47-4.03l-3.41 2.63A9.98 9.98 0 0 0 12 22"
        />
        <path
          fill="#4A90E2"
          d="M6.53 13.96A5.99 5.99 0 0 1 6.2 12c0-.68.12-1.34.33-1.96L3.12 7.4A9.99 9.99 0 0 0 2 12c0 1.62.39 3.14 1.12 4.6z"
        />
        <path
          fill="#FBBC05"
          d="M12 6.01c1.47 0 2.8.51 3.84 1.52l2.88-2.88C16.95 2.98 14.69 2 12 2a9.98 9.98 0 0 0-8.88 5.4l3.41 2.64C7.3 7.73 9.46 6.01 12 6.01"
        />
      </svg>
    ),
  },
  github: {
    label: "Continue with GitHub",
    helper: "Use your GitHub account",
    icon: (
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="h-5 w-5 fill-current"
      >
        <path d="M12 .5A12 12 0 0 0 8.2 23.9c.6.1.8-.3.8-.6V21c-3.3.7-4-1.4-4-1.4-.5-1.3-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.9 2.9 1.4 3.6 1.1.1-.8.4-1.4.7-1.8-2.6-.3-5.4-1.3-5.4-6a4.7 4.7 0 0 1 1.2-3.2c-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2.9-.3 2-.4 3-.4s2.1.1 3 .4c2.3-1.5 3.3-1.2 3.3-1.2.7 1.6.3 2.8.1 3.1a4.7 4.7 0 0 1 1.2 3.2c0 4.7-2.8 5.7-5.5 6 .4.3.8 1.1.8 2.3v3.4c0 .3.2.7.8.6A12 12 0 0 0 12 .5" />
      </svg>
    ),
  },
};

export default function LoginPage() {
  const supabase = useMemo(() => getSupabaseBrowser(), []);
  const searchParams = useSearchParams();
  const [activeProvider, setActiveProvider] = useState<AuthProvider | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const callbackError = searchParams.get("error");
  const visibleError = errorMessage ?? callbackError;

  const handleSignIn = async (provider: AuthProvider) => {
    setErrorMessage(null);
    setActiveProvider(provider);

    const redirectTo = `${window.location.origin}/auth/callback`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo },
    });

    if (error) {
      setErrorMessage(error.message);
      setActiveProvider(null);
    }
  };

  return (
    <main className="landing-shell flex min-h-screen items-center justify-center px-4 py-12">
      <section className="w-full max-w-md rounded-3xl border border-border-strong bg-surface p-6 shadow-sm sm:p-8">
        <div className="space-y-2 text-center">
          <p className="text-xs font-semibold tracking-[0.12em] text-subtle uppercase">
            Welcome to BearLog
          </p>
          <h1 className="font-serif text-3xl text-foreground sm:text-4xl">
            Sign in
          </h1>
          <p className="text-sm text-muted-foreground">
            Continue with Google or GitHub to access your dashboard.
          </p>
        </div>

        <div className="mt-8 space-y-3">
          {(Object.keys(providerConfig) as AuthProvider[]).map((provider) => {
            const config = providerConfig[provider];
            const isLoading = activeProvider === provider;

            return (
              <button
                key={provider}
                type="button"
                onClick={() => handleSignIn(provider)}
                disabled={Boolean(activeProvider)}
                className="flex w-full items-center justify-between rounded-xl border border-border bg-background px-4 py-3 text-left transition hover:border-border-strong hover:bg-surface-alt disabled:cursor-not-allowed disabled:opacity-70"
              >
                <span className="flex items-center gap-3">
                  <span className="text-foreground">{config.icon}</span>
                  <span>
                    <span className="block text-sm font-semibold text-foreground">
                      {isLoading ? "Redirecting..." : config.label}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {config.helper}
                    </span>
                  </span>
                </span>
                <span className="text-sm text-subtle">→</span>
              </button>
            );
          })}
        </div>

        {visibleError ? (
          <p className="mt-4 rounded-lg border border-danger/30 bg-danger-bg px-3 py-2 text-sm text-danger">
            {visibleError}
          </p>
        ) : null}

        <p className="mt-6 text-center text-xs text-muted-foreground">
          By continuing, you agree to our{" "}
          <Link href="/terms" className="underline">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline">
            Privacy Policy
          </Link>
          .
        </p>
      </section>
    </main>
  );
}
