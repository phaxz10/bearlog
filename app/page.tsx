import Image from "next/image";
import { ThemeToggle } from "@/components/theme-toggle";

const platformHighlights = [
  {
    title: "Free that actually means free.",
    body: `No 14-day trial. No 'free up to 3 posts'. No features 
           locked behind a paywall you hit on day one. The free 
           plan is how most people will use BearLog forever 
           and that's completely fine with us.`,
  },
  {
    title: "A changelog tool that knows what it is.",
    body: `Not a CRM. Not a feedback board. Not a 'customer 
           engagement platform'. Just a place to write what 
           changed and show it to your users.`,
  },
  {
    title: "Your data leaves whenever you do.",
    body: `Export all your changelog posts as JSON at any time. 
           No support ticket. No waiting period. Just your data, 
           clean and ready.`,
  },
];

const painCards = [
  {
    emoji: "💸",
    title: "You looked at enterprise tools.",
    body: "Then you saw the pricing page. $49 a month for a changelog widget. You closed the tab.",
  },
  {
    emoji: "💀",
    title: "You tried abandoned alternatives.",
    body: "They looked great years ago. Then development stopped. No email notifications. No updates. Just vibes.",
  },
  {
    emoji: "🧩",
    title: "You considered building your own.",
    body: "You have three other features to ship. A changelog isn't worth two weeks of your time.",
  },
];

const howItWorks = [
  {
    step: "01",
    title: "Write your update.",
    body: "Use our simple editor to write what changed. Add a category — feature, fix, or improvement.",
    visual: "Post editor preview",
  },
  {
    step: "02",
    title: "Embed the widget.",
    body: "Drop one line of code into your app. Your users see a 'What's New' button appear. That's it.",
    visual: "<script> embed snippet",
  },
  {
    step: "03",
    title: "Your users stay informed.",
    body: "Every time you publish, your widget updates instantly. Pro users can notify subscribers by email too.",
    visual: "Live widget modal",
  },
];

const features = [
  {
    name: "Embeddable widget",
    description:
      "A floating 'What's New' button that lives quietly in your app. Click it, see what changed.",
  },
  {
    name: "Public changelog page",
    description:
      "A permanent home for all your updates at bearlog.app/u/your-app — shareable, indexable, always on.",
  },
  {
    name: "Custom domain",
    description:
      "Serve your changelog from changelog.yourapp.com. Your brand, your domain, no trace of us. (Pro)",
  },
  {
    name: "Email notifications",
    description:
      "Connect your own Resend or Mailgun account. Your subscribers, your emails, your bill. (Pro)",
  },
  {
    name: "Markdown editor",
    description:
      "Write updates in markdown. Tables, code snippets, images — all supported. Your changelog, your way.",
  },
  {
    name: "RSS feed",
    description:
      "Every project gets an RSS feed automatically. Because some of your users still use RSS readers. Respect.",
  },
];

const faqs = [
  {
    question: "Is it really free forever?",
    answer:
      "Yes. The free plan has no time limit and no credit card required. You get unlimited changelog posts, a public changelog page, an embeddable widget, and an RSS feed — free, for as long as BearLog exists. We add 'Powered by BearLog' branding to the widget on the free plan. That's the trade-off. We think it's fair.",
  },
  {
    question: "What does 'bring your own email' mean?",
    answer:
      "BearLog doesn't send emails on your behalf. Instead, you connect your own Resend or Mailgun account using an API key. Your emails come from your account, your sending domain, and count toward your own free tier limits. We never see your subscribers' email addresses in transit. You own the relationship entirely.",
  },
  {
    question: "What happens if BearLog shuts down?",
    answer:
      "Your changelog posts are yours. You can export them as JSON at any time — free and Pro users alike. We'll always give at least 90 days notice before any shutdown and provide a full data export. We're not going to hold your data hostage.",
  },
  {
    question: "How is this different from just using GitHub Releases?",
    answer:
      "GitHub Releases are great for technical audiences who are already in your repo. BearLog gives you a public-facing changelog page and an embeddable widget that works in your actual product — for users who have never seen your GitHub. It's the difference between a commit log and a product update your users actually read.",
  },
  {
    question: "When does BearLog launch?",
    answer:
      "We're currently in development. Join the waitlist and you'll be the first to know. Just one email, no spam. Early waitlist members will get free Pro access for 3 months at launch.",
  },
];

export default function Home() {
  return (
    <main className="landing-shell min-h-screen scroll-smooth">
      <div className="mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-8 sm:pt-8">
        <header className="flex items-center justify-between rounded-2xl border border-border/70 bg-surface/85 px-4 py-3 shadow-sm backdrop-blur sm:rounded-full sm:px-6">
          <a
            href="#hero"
            className="text-base font-semibold text-foreground sm:text-lg"
          >
            🐻 BearLog
          </a>
          <div aria-hidden="true" className="hidden sm:block" />
          <div className="flex items-center gap-3 sm:gap-4">
            <ThemeToggle />
            <a
              href="#hero-form"
              className="whitespace-nowrap rounded-full bg-bear px-4 py-2 text-sm font-semibold text-white transition hover:bg-bear-dark"
            >
              Join the waitlist →
            </a>
          </div>
        </header>

        <section
          id="hero"
          className="grid items-center gap-10 pb-14 pt-12 lg:grid-cols-[1.05fr_0.95fr]"
        >
          <div className="space-y-6">
            <h1 className="font-serif text-4xl leading-tight text-foreground sm:text-5xl lg:text-6xl">
              Your changelog. Without the bloat.
            </h1>
            <p className="max-w-2xl text-base text-muted-foreground sm:text-lg">
              BearLog gives indie developers and small teams a beautiful,
              embeddable changelog for free. No $49/mo plans. No features you'll
              never use. Just ship your updates and let your users know.
            </p>

            <div
              id="hero-form"
              className="max-w-xl rounded-2xl border border-border-strong bg-surface p-4 shadow-sm sm:p-5"
            >
              <p className="text-sm font-semibold text-foreground">
                Be the first to know when BearLog launches.
              </p>
              <form
                className="mt-4 flex flex-col gap-3 sm:flex-row"
                action="#"
                method="post"
              >
                <input
                  type="email"
                  required
                  placeholder="your@email.com"
                  className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none ring-bear transition focus:ring-2"
                />
                <button
                  type="submit"
                  className="whitespace-nowrap rounded-xl bg-bear px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-bear-dark"
                >
                  Notify me →
                </button>
              </form>
              <p className="mt-2 text-xs text-muted-foreground">
                No spam. Just one email when we launch.
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-border-strong bg-surface p-3 shadow-lg sm:p-4">
            <Image
              src="/hero.webp"
              alt="Bear at a laptop with changelog on screen"
              width={900}
              height={620}
              className="h-auto w-full rounded-2xl"
              priority
            />
          </div>
        </section>

        <section className="pb-14">
          <h2 className="font-serif text-3xl text-foreground sm:text-4xl">
            Sound familiar?
          </h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {painCards.map((card) => (
              <article
                key={card.title}
                className="rounded-2xl border border-border bg-surface p-5"
              >
                <p className="text-2xl" aria-hidden="true">
                  {card.emoji}
                </p>
                <h3 className="mt-3 text-base font-semibold text-foreground">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {card.body}
                </p>
              </article>
            ))}
          </div>
          <p className="mt-6 text-base text-muted-foreground sm:text-lg">
            You just want to tell your users what changed. You shouldn't need a
            $49/mo subscription to do that.
          </p>
        </section>

        <section className="pb-16">
          <h2 className="font-serif text-3xl text-foreground sm:text-4xl">
            Up and running in 5 minutes.
          </h2>
          <div className="mt-6 grid gap-5 lg:grid-cols-3">
            {howItWorks.map((item) => (
              <article
                key={item.step}
                className="rounded-2xl border border-border bg-surface p-5"
              >
                <p className="text-xs font-semibold tracking-[0.14em] text-subtle">
                  {item.step}
                </p>
                <h3 className="mt-2 text-base font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {item.body}
                </p>
                {/* TODO: enable this when assets available <div className="mt-4 rounded-xl border border-border bg-background px-3 py-2 text-xs text-muted-foreground">
                  {item.visual}
                </div> */}
              </article>
            ))}
          </div>
        </section>

        <section className="pb-16">
          <h2 className="font-serif text-3xl text-foreground sm:text-4xl">
            Everything you need. Nothing you don't.
          </h2>
          <p className="mt-3 max-w-3xl text-muted-foreground">
            BearLog is built around one belief: a changelog tool should be
            invisible until your users need it.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {features.map((feature) => (
              <article
                key={feature.name}
                className="rounded-2xl border border-border bg-surface p-5"
              >
                <h3 className="text-base font-semibold text-foreground">
                  {feature.name}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="pb-16">
          <h2 className="font-serif text-3xl text-foreground sm:text-4xl">
            Pricing that doesn't require a spreadsheet to understand.
          </h2>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-border-strong bg-surface">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-background/60">
                  <th className="px-4 py-3 font-semibold text-foreground"> </th>
                  <th className="px-4 py-3 font-semibold text-foreground">
                    Free Forever
                  </th>
                  <th className="px-4 py-3 font-semibold text-foreground">
                    Pro — $9/mo
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border">
                  <td className="px-4 py-3 text-foreground">Changelog posts</td>
                  <td className="px-4 py-3 text-muted-foreground">Unlimited</td>
                  <td className="px-4 py-3 text-muted-foreground">Unlimited</td>
                </tr>
                <tr className="border-b border-border">
                  <td className="px-4 py-3 text-foreground">
                    Public changelog page
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">✓</td>
                  <td className="px-4 py-3 text-muted-foreground">✓</td>
                </tr>
                <tr className="border-b border-border">
                  <td className="px-4 py-3 text-foreground">
                    Embeddable widget
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    ✓ (with BearLog branding)
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    ✓ (branding removed)
                  </td>
                </tr>
                <tr className="border-b border-border">
                  <td className="px-4 py-3 text-foreground">RSS feed</td>
                  <td className="px-4 py-3 text-muted-foreground">✓</td>
                  <td className="px-4 py-3 text-muted-foreground">✓</td>
                </tr>
                <tr className="border-b border-border">
                  <td className="px-4 py-3 text-foreground">Custom domain</td>
                  <td className="px-4 py-3 text-muted-foreground">—</td>
                  <td className="px-4 py-3 text-muted-foreground">✓</td>
                </tr>
                <tr className="border-b border-border">
                  <td className="px-4 py-3 text-foreground">
                    Email notifications
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">—</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    ✓ (bring your own Resend/Mailgun)
                  </td>
                </tr>
                <tr className="border-b border-border">
                  <td className="px-4 py-3 text-foreground">
                    Custom CSS on widget
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">—</td>
                  <td className="px-4 py-3 text-muted-foreground">✓</td>
                </tr>
                <tr className="border-b border-border">
                  <td className="px-4 py-3 text-foreground">Post reactions</td>
                  <td className="px-4 py-3 text-muted-foreground">—</td>
                  <td className="px-4 py-3 text-muted-foreground">✓</td>
                </tr>
                <tr className="border-b border-border">
                  <td className="px-4 py-3 text-foreground">Analytics</td>
                  <td className="px-4 py-3 text-muted-foreground">—</td>
                  <td className="px-4 py-3 text-muted-foreground">✓</td>
                </tr>
                <tr className="border-b border-border">
                  <td className="px-4 py-3 text-foreground">
                    Credit card required
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">No</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    No (free trial at launch)
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-3"> </td>
                  <td className="px-4 py-3">
                    <a
                      href="#hero-form"
                      className="font-semibold text-white underline underline-offset-4"
                    >
                      Join the waitlist →
                    </a>
                  </td>
                  <td className="px-4 py-3">
                    <a
                      href="#hero-form"
                      className="font-semibold text-white underline underline-offset-4"
                    >
                      Join the waitlist →
                    </a>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-4 max-w-4xl text-sm text-muted-foreground sm:text-base">
            The Pro plan exists to support BearLog's development. That's it. No
            investor pressure. No growth targets. Just a fair price for a useful
            tool.
          </p>
        </section>

        <section className="pb-16">
          <h2 className="font-serif text-3xl text-foreground sm:text-4xl">
            Built for the modern web.
          </h2>
          <p className="mt-3 max-w-3xl text-muted-foreground">
            We didn't just strip away the bloat in pricing. We stripped it out
            of the code, too. BearLog respects your app's performance and your
            users' privacy.
          </p>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {platformHighlights.map((highlight) => (
              <article
                key={highlight.title}
                className="rounded-2xl border border-border bg-surface p-5"
              >
                <h3 className="text-base font-semibold text-foreground">
                  {highlight.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {highlight.body}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="pb-16">
          <h2 className="font-serif text-3xl text-foreground sm:text-4xl">
            Questions worth answering.
          </h2>
          <div className="mt-6 space-y-4">
            {faqs.map((item) => (
              <div key={item.question}>
                <details className="rounded-2xl border border-border bg-surface p-4 md:hidden">
                  <summary className="cursor-pointer text-sm font-semibold text-foreground">
                    {item.question}
                  </summary>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {item.answer}
                  </p>
                </details>
                <article className="hidden rounded-2xl border border-border bg-surface p-5 md:block">
                  <h3 className="text-base font-semibold text-foreground">
                    {item.question}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {item.answer}
                  </p>
                </article>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-border-strong bg-surface p-6 sm:p-8">
          <h2 className="font-serif text-3xl text-foreground sm:text-4xl">
            Your users want to know what's new.
          </h2>
          <p className="mt-3 max-w-3xl text-muted-foreground">
            BearLog is the simplest way to keep them informed. Join the
            waitlist. Launch is coming soon. Early members get 3 months of Pro
            free.
          </p>
          <form
            className="mt-5 flex max-w-xl flex-col gap-3 sm:flex-row"
            action="#"
            method="post"
          >
            <input
              type="email"
              required
              placeholder="your@email.com"
              className="w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm outline-none ring-bear transition focus:ring-2"
            />
            <button
              type="submit"
              className="whitespace-nowrap rounded-xl bg-bear px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-bear-dark"
            >
              Notify me →
            </button>
          </form>
          <p className="mt-2 text-xs text-muted-foreground">
            No spam. Just one email when we launch.
          </p>
        </section>

        <footer className="mt-12 border-t border-border-strong pt-8 text-sm text-muted-foreground">
          <div className="grid gap-8 md:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="text-base font-semibold text-foreground">BearLog</p>
              <p className="mt-2 max-w-md leading-relaxed">
                Simple changelogs. Keep your users in the loop easy.
              </p>
            </div>
            <nav aria-label="Footer" className="md:justify-self-end">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-foreground">
                Legal
              </p>
              <ul className="mt-3 space-y-2">
                <li>
                  <a
                    href="/privacy"
                    className="transition hover:text-foreground"
                  >
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="/terms" className="transition hover:text-foreground">
                    Terms of Service
                  </a>
                </li>
              </ul>
            </nav>
          </div>
          <div className="mt-8 flex flex-col gap-2 border-t border-border pt-4 text-xs sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} BearLog. All rights reserved.</p>
            <p>Built with ❤ by an indie developer.</p>
          </div>
        </footer>
      </div>
    </main>
  );
}
