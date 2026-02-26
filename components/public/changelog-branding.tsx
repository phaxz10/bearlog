import Link from "next/link";

export function ChangelogBranding() {
  return (
    <footer className="mt-8 border-t border-border pt-4 text-center text-xs text-muted-foreground">
      Powered by{" "}
      <Link href="/" className="font-semibold text-foreground hover:underline">
        BearLog
      </Link>
    </footer>
  );
}
