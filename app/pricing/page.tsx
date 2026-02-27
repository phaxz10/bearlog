import type { Metadata } from "next";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { WaitlistForm } from "@/components/waitlist-form";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Simple BearLog pricing with a genuinely useful free plan.",
  alternates: {
    canonical: "/pricing",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const planCards = [
  {
    name: "Free Forever",
    price: "$0",
    cadence: "No card required",
    description:
      "For indie makers and small teams who want a clean changelog without another monthly bill.",
    cta: "Join free waitlist",
    featured: false,
    bullets: [
      "Unlimited changelog posts",
      "Public changelog page",
      "Embeddable widget with BearLog branding",
      "RSS feed",
      "JSON export any time",
    ],
  },
  {
    name: "Pro",
    price: "$9",
    cadence: "per month",
    description:
      "For teams that want full visual control and email notifications through their own sender stack.",
    cta: "Join Pro waitlist",
    featured: true,
    bullets: [
      "Everything in Free",
      "Remove BearLog branding",
      "Widget custom CSS",
      "Public page custom CSS",
      "Email notifications (bring your own Resend)",
    ],
  },
];

const comparisonRows = [
  {
    label: "Unlimited posts",
    free: "Included",
    pro: "Included",
  },
  {
    label: "Public changelog page",
    free: "Included",
    pro: "Included",
  },
  {
    label: "Embeddable widget",
    free: "Included (with branding)",
    pro: "Included (branding removed)",
  },
  {
    label: "RSS feed",
    free: "Included",
    pro: "Included",
  },
  {
    label: "Widget CSS customization",
    free: "Not included",
    pro: "Included",
  },
  {
    label: "Public page CSS customization",
    free: "Not included",
    pro: "Included",
  },
  {
    label: "Email notifications",
    free: "Not included",
    pro: "Included (bring your own Resend)",
  },
  {
    label: "Custom domain",
    free: "Coming soon",
    pro: "Coming soon",
  },
];

const trustNotes = [
  "No trial countdowns or forced upgrades.",
  "Bring your own email provider. You own sender reputation and costs.",
  "Export your posts to JSON whenever you want.",
  "If pricing changes in the future, existing users get advance notice.",
];

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="relative isolate overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 -z-10"
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(circle at 15% 0%, hsl(var(--bear-light) / 0.45), transparent 38%), radial-gradient(circle at 100% 20%, hsl(var(--accent) / 0.35), transparent 34%), linear-gradient(180deg, hsl(var(--background)) 0%, hsl(var(--surface-alt)) 100%)",
          }}
        />

        <div className="mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-8 sm:pt-8">
          <header className="fade-up flex items-center justify-between rounded-2xl border border-border/70 bg-surface/85 px-4 py-3 shadow-sm backdrop-blur sm:rounded-full sm:px-6">
            <Link
              href="/"
              className="text-base font-semibold text-foreground sm:text-lg"
            >
              🐻 BearLog
            </Link>
            <div className="flex items-center gap-3 sm:gap-4">
              <ThemeToggle />
              <Link
                href="/"
                className="hidden whitespace-nowrap rounded-full border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground transition hover:bg-surface-alt md:inline-flex"
              >
                Back to home
              </Link>
            </div>
          </header>

          <section className="fade-up-delay pb-12 pt-12 text-center sm:pb-14">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-subtle">
              Transparent Pricing
            </p>
            <h1 className="mt-4 font-serif text-4xl leading-tight text-foreground sm:text-5xl lg:text-6xl">
              Pick a plan in one minute.
            </h1>
            <p className="mx-auto mt-4 max-w-3xl text-base text-muted-foreground sm:text-lg">
              BearLog has one free tier that stays useful and one paid tier that
              removes limits for teams that want more control.
            </p>
          </section>

          <section className="fade-up-delay-2 grid gap-5 lg:grid-cols-2">
            {planCards.map((plan) => (
              <article
                key={plan.name}
                className={`rounded-3xl border p-6 shadow-sm sm:p-7 ${
                  plan.featured
                    ? "border-bear/45 bg-surface ring-1 ring-bear/30"
                    : "border-border bg-surface"
                }`}
              >
                {plan.featured ? (
                  <p className="inline-flex rounded-full border border-bear/40 bg-bear-light/45 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-foreground">
                    Most popular
                  </p>
                ) : null}
                <h2 className="mt-4 font-serif text-3xl text-foreground">
                  {plan.name}
                </h2>
                <div className="mt-3 flex items-end gap-2">
                  <p className="text-4xl font-semibold text-foreground">
                    {plan.price}
                  </p>
                  <p className="pb-1 text-sm text-muted-foreground">
                    {plan.cadence}
                  </p>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {plan.description}
                </p>
                <ul className="mt-5 space-y-2 text-sm text-foreground sm:text-base">
                  {plan.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="rounded-xl border border-border bg-background/70 px-3 py-2"
                    >
                      {bullet}
                    </li>
                  ))}
                </ul>
                <a
                  href="#join"
                  className={`mt-6 inline-flex rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    plan.featured
                      ? "bg-bear text-white hover:bg-bear-dark"
                      : "border border-border bg-background text-foreground hover:bg-surface-alt"
                  }`}
                >
                  {plan.cta}
                </a>
              </article>
            ))}
          </section>

          <section className="mt-12 rounded-3xl border border-border-strong bg-surface p-4 shadow-sm sm:p-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <h2 className="font-serif text-3xl text-foreground">
                Full comparison
              </h2>
              <p className="text-sm text-muted-foreground">
                Every feature at a glance.
              </p>
            </div>
            <div className="mt-5 overflow-x-auto rounded-2xl border border-border">
              <table className="min-w-full text-left text-sm sm:text-base">
                <thead>
                  <tr className="border-b border-border bg-background/70">
                    <th className="px-4 py-3 font-semibold text-foreground">
                      Feature
                    </th>
                    <th className="px-4 py-3 font-semibold text-foreground">
                      Free
                    </th>
                    <th className="px-4 py-3 font-semibold text-foreground">
                      Pro
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {comparisonRows.map((row) => (
                    <tr
                      key={row.label}
                      className="border-b border-border last:border-b-0"
                    >
                      <td className="px-4 py-3 text-foreground">{row.label}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {row.free}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {row.pro}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-12 grid gap-5 md:grid-cols-2">
            {trustNotes.map((note) => (
              <article
                key={note}
                className="rounded-2xl border border-border bg-surface p-5 text-sm text-muted-foreground sm:text-base"
              >
                {note}
              </article>
            ))}
          </section>

          <section
            id="join"
            className="mt-12 rounded-3xl border border-border-strong bg-surface p-6 shadow-sm sm:p-8"
          >
            <h2 className="font-serif text-3xl text-foreground sm:text-4xl">
              Ready for launch day?
            </h2>
            <p className="mt-3 max-w-3xl text-muted-foreground">
              Join the waitlist and we will send one email when BearLog opens to
              everyone.
            </p>
            <WaitlistForm
              source="final_cta"
              className="mt-5 flex max-w-xl flex-col gap-3 sm:flex-row"
            />
          </section>
        </div>
      </div>
    </main>
  );
}
