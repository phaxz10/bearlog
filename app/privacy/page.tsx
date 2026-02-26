import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "BearLog Privacy Policy in plain English.",
  alternates: {
    canonical: "/privacy",
  },
};

const effectiveDate = "Feb 2026";

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-8 sm:py-14">
        <div className="rounded-2xl border border-border-strong bg-surface p-6 shadow-sm sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-subtle">
            BearLog Legal
          </p>
          <h1 className="mt-3 font-serif text-3xl text-foreground sm:text-4xl">
            Privacy Policy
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
            We collect your email and name to run BearLog. We do not sell your
            data, we do not track you across the web, and the embedded widget
            does not set cookies or send personal tracking data back to us. You
            can delete your account and data at any time.
          </p>
        </section>

        <article className="prose prose-sm mt-6 max-w-none rounded-2xl border border-border bg-surface p-6 text-muted-foreground prose-headings:font-serif prose-headings:text-foreground prose-strong:text-foreground sm:prose-base sm:p-8">
          <h2>1. Who We Are</h2>
          <p>
            BearLog ("BearLog", "we", "us", or "our") is a changelog tool for
            indie developers and small teams, available at bearlog.app. For
            privacy-related questions, contact us at privacy@bearlog.app.
          </p>

          <h2>2. What Information We Collect</h2>
          <p>We collect only what we need to operate BearLog.</p>

          <h3>2.1 Account information</h3>
          <p>When you sign in with Google or GitHub OAuth, we receive:</p>
          <ul>
            <li>Your email address</li>
            <li>Your display name</li>
            <li>Your profile avatar URL</li>
          </ul>
          <p>
            We do not receive or store your Google or GitHub password.
            Authentication is handled by those providers.
          </p>

          <h3>2.2 Content you create</h3>
          <p>When you use BearLog, we store:</p>
          <ul>
            <li>
              Changelog posts, including title, body, category, and publish date
            </li>
            <li>
              Project settings, including project name, slug, widget
              configuration, and custom domain settings
            </li>
            <li>
              Subscriber lists for Pro users who enable email notifications
            </li>
          </ul>

          <h3>2.3 Payment information</h3>
          <p>
            BearLog uses Lemon Squeezy to process payments. We never see or
            store your raw card number. We receive subscription status,
            subscription ID, and billing email needed to manage Pro access.
          </p>
          <p>
            Lemon Squeezy handles payment data under its own policy:{" "}
            <a
              className="text-black dark:text-white"
              href="https://www.lemonsqueezy.com/privacy"
            >
              lemonsqueezy.com/privacy
            </a>
            .
          </p>

          <h3>2.4 Usage data</h3>
          <p>We collect limited aggregate metrics only:</p>
          <ul>
            <li>Page view counters on public changelog posts</li>
            <li>Widget open/impression counters</li>
          </ul>
          <p>
            We do not use Google Analytics, and we do not create behavioral
            profiles.
          </p>

          <h3>2.5 Widget and your users&apos; privacy</h3>
          <p>When someone views the BearLog widget in your app:</p>
          <ul>
            <li>No cookies are set by BearLog</li>
            <li>No IP-based user tracking profiles are created</li>
            <li>No third-party tracking scripts are injected</li>
          </ul>
          <p>
            The widget makes one API call to fetch changelog posts. Standard
            server access logs auto-expire. The new-post badge uses localStorage
            in the visitor&apos;s browser only, and that data does not leave
            their device.
          </p>

          <h2>3. How We Use Your Information</h2>
          <ul>
            <li>To create and manage your account</li>
            <li>To publish and deliver your changelog and widget content</li>
            <li>To manage subscription billing and plan access</li>
            <li>
              To send service-critical emails (for example login links, billing,
              or security notices)
            </li>
            <li>To improve BearLog using aggregate usage patterns</li>
          </ul>
          <p>
            We do not sell your data, we do not share data with advertisers, and
            we do not use your data to train AI models.
          </p>

          <h2>4. Who We Share Data With</h2>
          <p>We share data only with providers needed to run BearLog.</p>
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Purpose</th>
                  <th>Data shared</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Supabase</td>
                  <td>Database and authentication</td>
                  <td>Account data, posts, and project settings</td>
                </tr>
                <tr>
                  <td>Lemon Squeezy</td>
                  <td>Payment processing</td>
                  <td>Billing email and payment/subscription data</td>
                </tr>
                <tr>
                  <td>Google / GitHub</td>
                  <td>OAuth authentication</td>
                  <td>Email, display name, and avatar</td>
                </tr>
                <tr>
                  <td>Vercel</td>
                  <td>Hosting and edge delivery</td>
                  <td>Request processing and standard logs</td>
                </tr>
                <tr>
                  <td>Resend (Pro)</td>
                  <td>Email delivery</td>
                  <td>
                    Subscriber email delivery through your own provider account
                    and API key
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2>5. Data Storage and Security</h2>
          <p>
            Data is stored on Supabase infrastructure in the United States. We
            use HTTPS in transit and encryption at rest, and we apply row-level
            access controls in our database.
          </p>
          <p>
            API keys you provide (for example Resend) are encrypted before
            storage using AES-256.
          </p>
          <p>If you discover a security issue, contact security@bearlog.app.</p>

          <h2>6. Data Retention</h2>
          <ul>
            <li>Account data: kept until account deletion</li>
            <li>Posts and project data: kept until deleted by you</li>
            <li>Subscriber data: kept until deleted by you</li>
            <li>Payment records: retained for 7 years</li>
            <li>Server access logs: auto-deleted after 30 days</li>
          </ul>
          <p>
            When you delete your account, personal data is permanently deleted
            within 30 days, except records we must retain by law.
          </p>

          <h2>7. Your Rights and Controls</h2>
          <ul>
            <li>
              Export your changelog data from dashboard settings (JSON export)
            </li>
            <li>Delete your account from dashboard settings</li>
            <li>
              Correct profile details by updating your Google/GitHub profile
            </li>
            <li>Unsubscribe from non-critical emails using email links</li>
          </ul>

          <h3>EU / GDPR</h3>
          <p>
            If you are in the EU, you may request access, rectification,
            erasure, restriction, or portability of your data. Email
            privacy@bearlog.app with the subject "GDPR Request".
          </p>

          <h2>8. Cookies</h2>
          <p>
            BearLog uses only necessary session cookies for authentication. We
            do not use advertising or analytics cookies. The embeddable widget
            does not set cookies on your users&apos; browsers.
          </p>

          <h2>9. Children&apos;s Privacy</h2>
          <p>
            BearLog is not directed to children under 16. If you believe we have
            collected personal data from someone under 16, contact
            privacy@bearlog.app.
          </p>

          <h2>10. Changes to This Policy</h2>
          <p>When we make material changes, we will:</p>
          <ul>
            <li>Update the effective date on this page</li>
            <li>Post an update on the BearLog changelog</li>
            <li>Email registered users at least 14 days in advance</li>
          </ul>

          <h2>11. Contact</h2>
          <p>For privacy requests or concerns, contact privacy@bearlog.app.</p>
        </article>

        <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
          <Link
            href="/terms"
            className="rounded-full border border-border bg-surface px-4 py-2 text-foreground transition hover:bg-surface-alt"
          >
            Read Terms of Service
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
