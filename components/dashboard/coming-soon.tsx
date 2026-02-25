import Link from "next/link";

type ComingSoonProps = {
  title: string;
  description: string;
  projectSlug: string;
};

export function ComingSoon({
  title,
  description,
  projectSlug,
}: ComingSoonProps) {
  return (
    <section className="rounded-2xl border border-border bg-surface p-6 text-center sm:p-10">
      <p className="text-xs font-semibold tracking-[0.12em] text-subtle uppercase">
        Dashboard
      </p>
      <h1 className="mt-2 font-serif text-3xl text-foreground">{title}</h1>
      <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground">
        {description}
      </p>
      <Link
        href={`/dashboard/${projectSlug}`}
        className="mt-5 inline-flex rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground transition hover:border-border-strong"
      >
        Back to posts
      </Link>
    </section>
  );
}
