import Link from "next/link";
import { cn } from "@/lib/utils";

type ChangelogBrandingProps = {
  className?: string;
};

export function ChangelogBranding({ className }: ChangelogBrandingProps) {
  return (
    <footer
      className={cn(
        "mt-8 border-t border-border pt-4 text-center text-xs text-muted-foreground",
        className,
      )}
    >
      Powered by{" "}
      <Link href="/" className="font-semibold text-foreground hover:underline">
        BearLog
      </Link>
    </footer>
  );
}
