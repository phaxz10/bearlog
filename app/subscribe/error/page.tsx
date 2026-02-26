import Link from "next/link";

export default function SubscribeErrorPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl items-center px-4 py-10">
      <section className="w-full rounded-2xl border border-border bg-surface p-6 text-center">
        <h1 className="font-serif text-3xl text-foreground">
          Could not confirm
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          We could not confirm your subscription right now. Please try again.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex rounded-full border border-border px-4 py-2 text-sm font-semibold text-foreground"
        >
          Back to BearLog
        </Link>
      </section>
    </main>
  );
}
