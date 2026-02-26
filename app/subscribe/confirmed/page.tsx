import Link from "next/link";

export default function SubscribeConfirmedPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl items-center px-4 py-10">
      <section className="w-full rounded-2xl border border-border bg-surface p-6 text-center">
        <h1 className="font-serif text-3xl text-foreground">
          Subscription confirmed
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You are all set. You will receive new changelog updates by email.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
        >
          Back to BearLog
        </Link>
      </section>
    </main>
  );
}
