import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "BearLog Terms of Service in plain English.",
  alternates: {
    canonical: "/terms",
  },
};

const effectiveDate = "Feb 2026";

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-8 sm:py-14">
        <div className="rounded-2xl border border-border-strong bg-surface p-6 shadow-sm sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-subtle">
            BearLog Legal
          </p>
          <h1 className="mt-3 font-serif text-3xl text-foreground sm:text-4xl">
            Terms of Service
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Effective date: {effectiveDate} · Last updated: {effectiveDate}
          </p>
        </div>

        <section className="mt-6 rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <h2 className="text-base font-semibold text-foreground">
            Plain English Summary
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Use BearLog to publish product changelogs. Do not use it for spam,
            illegal content, malware, abuse, or unauthorized access attempts.
            Your content remains yours. We can suspend accounts that violate
            these terms. We are an indie SaaS and do not provide a formal SLA.
          </p>
        </section>

        <article className="prose prose-sm mt-6 max-w-none rounded-2xl border border-border bg-surface p-6 text-muted-foreground prose-headings:font-serif prose-headings:text-foreground prose-strong:text-foreground sm:prose-base sm:p-8">
          <h2>1. Acceptance of Terms</h2>
          <p>
            By creating an account or using BearLog (the "Service"), you agree
            to these Terms of Service. If you do not agree, do not use BearLog.
          </p>

          <h2>2. Description of Service</h2>
          <p>BearLog is a changelog publishing tool that lets you:</p>
          <ul>
            <li>Write and publish changelog posts</li>
            <li>Embed a changelog widget in your app or website</li>
            <li>Host a public changelog page</li>
            <li>
              Send subscriber notifications on Pro using your own email provider
            </li>
          </ul>

          <h2>3. Accounts</h2>
          <h3>3.1 Eligibility</h3>
          <p>You must be at least 16 years old to use BearLog.</p>

          <h3>3.2 Account responsibility</h3>
          <p>
            You are responsible for account security and all activity on it.
          </p>
          <p>
            BearLog uses Google/GitHub OAuth and does not store passwords.
            Protecting your Google/GitHub account is your responsibility.
          </p>

          <h3>3.3 Account limits</h3>
          <p>
            Free accounts may have project limits and Pro accounts may include
            expanded limits. Plan limits can change with reasonable notice.
          </p>

          <h2>4. Acceptable Use</h2>
          <h3>4.1 Permitted use</h3>
          <p>
            BearLog is intended for publishing genuine software/product updates.
          </p>

          <h3>4.2 Prohibited use</h3>
          <p>You may not use BearLog to:</p>
          <ul>
            <li>Publish spam or deceptive content</li>
            <li>Distribute malware, phishing links, or malicious code</li>
            <li>Post illegal, abusive, or harassing content</li>
            <li>Infringe third-party intellectual property rights</li>
            <li>Attempt unauthorized access to systems or accounts</li>
            <li>Resell or sublicense BearLog access without permission</li>
          </ul>

          <h3>4.3 Fair use</h3>
          <p>
            Automated abuse, mass posting, or abusive load against
            infrastructure may lead to suspension, especially for severe or
            ongoing abuse.
          </p>

          <h2>5. Your Content</h2>
          <h3>5.1 Ownership</h3>
          <p>You own all content you create and publish through BearLog.</p>

          <h3>5.2 License to BearLog</h3>
          <p>
            You grant BearLog a limited, non-exclusive license to store and
            serve your content only to operate the Service. This license ends
            when your content or account is deleted.
          </p>

          <h3>5.3 Public content</h3>
          <p>
            Content marked as published is publicly accessible via your public
            changelog and widget.
          </p>

          <h3>5.4 Responsibility</h3>
          <p>
            You are responsible for what you publish. BearLog may remove content
            that violates these Terms.
          </p>

          <h2>6. Subscriber Data (Pro)</h2>
          <p>If you use subscriber notifications, you are responsible for:</p>
          <ul>
            <li>Obtaining appropriate consent before subscribing people</li>
            <li>Complying with email laws that apply to your list</li>
            <li>Content sent through your connected email provider</li>
          </ul>

          <h2>7. Payment and Billing</h2>
          <h3>7.1 Free plan</h3>
          <p>Free features may be adjusted with notice.</p>

          <h3>7.2 Pro plan</h3>
          <p>
            Pro is billed at the price shown at bearlog.app/pricing when you
            subscribe. Pricing may change with advance notice.
          </p>

          <h3>7.3 Payment processing</h3>
          <p>
            Payments are processed by Lemon Squeezy (Merchant of Record).
            BearLog does not directly process or store card numbers.
          </p>

          <h3>7.4 Cancellation and refunds</h3>
          <p>
            You can cancel at any time. Cancellations apply at period end.
            Refunds are reviewed case-by-case for billing issues.
          </p>

          <h2>8. Service Availability</h2>
          <h3>8.1 No uptime guarantee</h3>
          <p>
            BearLog is provided without a formal SLA. We aim for reliability,
            but outages can occur.
          </p>

          <h3>8.2 Service changes</h3>
          <p>
            We may modify, suspend, or discontinue parts of BearLog with
            reasonable notice. If BearLog is fully discontinued, we will provide
            advance notice and data export options.
          </p>

          <h2>9. Data Portability and Deletion</h2>
          <p>
            You can export changelog data and delete your account from settings.
            See the{" "}
            <Link className="text-black dark:text-white" href="/privacy">
              Privacy Policy
            </Link>{" "}
            for retention details.
          </p>

          <h2>10. Intellectual Property</h2>
          <p>
            The BearLog brand, site, and code are owned by BearLog. Feedback you
            submit may be used to improve the Service.
          </p>

          <h2>11. Disclaimer of Warranties</h2>
          <p>
            BearLog is provided "as is" and "as available" without warranties,
            to the fullest extent allowed by law.
          </p>

          <h2>12. Limitation of Liability</h2>
          <p>
            To the fullest extent permitted by law, BearLog is not liable for
            indirect, incidental, consequential, special, or punitive damages.
            Total liability is limited to amounts paid in the prior 12 months,
            or $50 USD for free-plan users.
          </p>

          <h2>13. Indemnification</h2>
          <p>
            You agree to indemnify BearLog and its operator for claims arising
            from your misuse of the Service, your content, or legal violations.
          </p>

          <h2>14. Termination</h2>
          <p>
            You may terminate your account any time. We may suspend or terminate
            accounts for violations, immediately for severe abuse.
          </p>

          <h2>15. Governing Law</h2>
          <p>
            These Terms are governed by the laws of the Republic of the
            Philippines. EU users keep mandatory consumer protections under
            applicable law.
          </p>

          <h2>16. Changes to These Terms</h2>
          <p>
            We may update these Terms over time. Material updates will be posted
            with a revised effective date and advance notice where practical.
          </p>

          <h2>17. Miscellaneous</h2>
          <p>
            These Terms and the Privacy Policy are the entire agreement
            regarding the Service. If one clause is unenforceable, the rest
            remain in effect.
          </p>

          <h2>18. Contact</h2>
          <p>
            Questions about these Terms: legal@bearlog.app. Billing concerns:
            billing@bearlog.app.
          </p>
        </article>

        <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
          <Link
            href="/privacy"
            className="rounded-full border border-border bg-surface px-4 py-2 text-foreground transition hover:bg-surface-alt"
          >
            Read Privacy Policy
          </Link>
          <Link
            href="/"
            className="rounded-full border border-border bg-surface px-4 py-2 text-foreground transition hover:bg-surface-alt"
          >
            Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
