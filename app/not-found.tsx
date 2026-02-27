import Image from "next/image";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-background">
      <div className="relative isolate overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(circle at 12% 8%, hsl(var(--bear-light) / 0.5), transparent 38%), radial-gradient(circle at 88% 4%, hsl(var(--accent) / 0.35), transparent 32%), linear-gradient(180deg, hsl(var(--background)) 0%, hsl(var(--surface-alt)) 100%)",
          }}
        />

        <div className="mx-auto flex min-h-screen w-full max-w-5xl items-center px-4 py-10 sm:px-8 sm:py-12">
          <section className="grid w-full gap-8 rounded-3xl border border-border-strong bg-surface/90 p-6 shadow-lg backdrop-blur sm:p-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div className="fade-up">
              <p className="inline-flex items-center rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold tracking-[0.14em] text-subtle">
                ERROR 404
              </p>
              <h1 className="mt-4 font-serif text-4xl leading-tight text-foreground sm:text-5xl">
                This page wandered into the woods.
              </h1>
              <p className="mt-4 max-w-xl text-sm text-muted-foreground sm:text-base">
                We could not find the page you asked for. Try heading back to
                the homepage.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/"
                  className="rounded-full bg-bear px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-bear-dark"
                >
                  Back to home
                </Link>
              </div>
            </div>

            <div className="fade-up-delay mx-auto w-full max-w-sm rounded-2xl border border-border bg-background/70 p-4 sm:max-w-md sm:p-5">
              <Image
                src="/not-found.webp"
                alt="Confused bear scratching its head"
                width={758}
                height={770}
                priority
                className="h-auto w-full"
              />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
