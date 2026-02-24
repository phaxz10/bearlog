import Image from "next/image";
import { ThemeToggle } from "@/components/theme-toggle";

const faqs = [
  {
    question: "Is it really free?",
    answer:
      "Yes. The free plan is built for early projects and includes core changelog publishing with widget embed.",
  },
  {
    question: "Do I need a credit card now?",
    answer:
      "No. BearLog is in development and currently waitlist-only, so you can reserve your spot without payment details.",
  },
  {
    question: "Do free projects include subscribers?",
    answer:
      "No. Free projects focus on publishing and embedding your changelog. Subscriber email notifications are available on Pro only.",
  },
  {
    question: "How does email sending work on Pro?",
    answer:
      "Pro uses BYOK: you connect your own Resend or Mailgun API key, and notifications are sent through your account.",
  },
];

export default function Home() {
  return (
    <main className="landing-shell min-h-screen">
      <div className="mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-8 sm:pt-8">
        <header className="fade-up flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/70 bg-surface/85 px-3 py-2 shadow-sm backdrop-blur sm:flex-nowrap sm:rounded-full sm:px-6">
          <a href="/" className="min-w-0 shrink">
            <Image
              src="/logo-long.webp"
              alt="BearLog"
              width={154}
              height={36}
              priority
              className="h-auto w-[124px] sm:w-[154px]"
            />
          </a>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <a
              href="#waitlist"
              className="rounded-full bg-bear px-3 py-2 text-xs font-semibold text-primary-foreground transition hover:bg-bear-dark sm:px-4 sm:text-sm"
            >
              Join Waitlist
            </a>
          </div>
        </header>

        <section className="grid items-center gap-10 pb-14 pt-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="space-y-6">
            <p className="fade-up-delay inline-flex rounded-full border border-border-strong bg-surface px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Changelog SaaS for indie builders
            </p>
            <h1 className="fade-up font-serif text-4xl leading-tight text-foreground sm:text-5xl lg:text-6xl">
              Ship updates your users actually notice.
            </h1>
            <p className="fade-up-delay-2 max-w-xl text-base text-muted-foreground sm:text-lg">
              Publish once, then show changes everywhere: hosted changelog page,
              embeddable widget, and optional Pro notifications via your own
              provider key. Built to get from signup to first live widget in
              under 5 minutes.
            </p>

            <div
              id="waitlist"
              className="fade-up-delay-2 max-w-xl rounded-2xl border border-border-strong bg-surface p-4 shadow-sm sm:p-5"
            >
              <p className="text-sm font-semibold text-foreground">
                BearLog is in active development.
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Join the waitlist to get early access, launch updates, and a
                founder discount when we open.
              </p>
              <form
                className="mt-4 flex flex-col gap-3 sm:flex-row"
                action="#"
                method="post"
              >
                <input
                  type="email"
                  required
                  placeholder="you@yourapp.com"
                  className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none ring-bear transition focus:ring-2"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-bear px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-bear-dark"
                >
                  Join Waitlist
                </button>
              </form>
            </div>
          </div>

          <div className="fade-up-delay rounded-3xl border border-border-strong bg-surface p-3 shadow-lg sm:p-4">
            <Image
              src="/hero.webp"
              alt="BearLog dashboard preview"
              width={900}
              height={620}
              className="h-auto w-full rounded-2xl"
            />
          </div>
        </section>

        <section className="grid gap-5 pb-14 md:grid-cols-3">
          <div className="rounded-2xl border border-border bg-surface p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-subtle">
              The Problem
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              Legacy changelog tools are pricey and stagnant. Teams still hack
              together release notes in docs and tweets.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-subtle">
              The Promise
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              One clean editor, instant publish, and a widget your users can
              access right inside your app.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-subtle">
              The Timeline
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              First cohort is planned after core dashboard, widget, and OAuth
              onboarding are production-ready.
            </p>
          </div>
        </section>

        <section className="grid gap-8 pb-16 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div className="rounded-3xl border border-border-strong bg-surface p-4 sm:p-5">
            <Image
              src="/widget-mock.png"
              alt="Widget embedded inside a product"
              width={820}
              height={820}
              className="h-auto w-full rounded-2xl"
            />
          </div>
          <div>
            <h2 className="font-serif text-3xl text-foreground sm:text-4xl">
              Built for your first aha moment fast
            </h2>
            <p className="mt-4 text-muted-foreground">
              The onboarding path is intentionally short: create a project,
              write one post, copy the script, and see the widget live. The goal
              is confidence in minutes, not setup overkill.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-background p-4 text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">Free</span>
                <p className="mt-2">
                  Unlimited posts, hosted changelog page, and embeddable widget.
                </p>
              </div>
              <div className="rounded-xl border border-border bg-background p-4 text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">Pro</span>
                <p className="mt-2">
                  Email subscribers + notifications via BYOK (Resend/Mailgun),
                  branding removal, and custom domains.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-border-strong bg-surface p-6 sm:p-8">
          <h2 className="font-serif text-2xl text-foreground sm:text-3xl">
            FAQ
          </h2>
          <div className="mt-5 space-y-4">
            {faqs.map((item) => (
              <article
                key={item.question}
                className="rounded-2xl border border-border bg-background p-4 sm:p-5"
              >
                <h3 className="text-sm font-semibold text-foreground sm:text-base">
                  {item.question}
                </h3>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {item.answer}
                </p>
              </article>
            ))}
          </div>
        </section>

        <footer className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border-strong pt-6 text-sm text-muted-foreground sm:flex-row">
          <p>BearLog by indie builders, for indie builders.</p>
          <a
            href="/changelog"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Public changelog (soon)
          </a>
        </footer>
      </div>
    </main>
  );
}
