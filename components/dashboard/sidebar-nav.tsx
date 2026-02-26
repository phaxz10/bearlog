"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SidebarNavItem = {
  label: string;
  href: string;
};

type SidebarNavProps = {
  basePath: string;
  items: SidebarNavItem[];
};

export function SidebarNav({ basePath, items }: SidebarNavProps) {
  const pathname = usePathname();

  return (
    <nav className="space-y-1">
      {items.map((item) => {
        const href = `${basePath}${item.href}`;
        const isActive =
          item.href === ""
            ? pathname === basePath || pathname.startsWith(`${basePath}/posts`)
            : pathname.startsWith(href);

        return (
          <Button
            key={item.label}
            asChild
            variant={isActive ? "default" : "ghost"}
            className={cn(
              "w-full justify-start rounded-xl text-sm font-semibold",
              isActive ? "bg-bear text-white hover:bg-bear-dark" : "",
            )}
          >
            <Link href={href}>{item.label}</Link>
          </Button>
        );
      })}
    </nav>
  );
}
