"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ProjectSwitcher } from "@/components/dashboard/project-switcher";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { DashboardProject } from "@/lib/dashboard/projects";
import { cn } from "@/lib/utils";

type NavItem = {
  label: string;
  href: string;
};

type MobileSidebarProps = {
  slug: string;
  projectName: string;
  projects: DashboardProject[];
  items: NavItem[];
};

export function MobileSidebar({
  slug,
  projectName,
  projects,
  items,
}: MobileSidebarProps) {
  const pathname = usePathname();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon-sm" className="md:hidden">
          <Menu className="size-4" />
          <span className="sr-only">Open navigation menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[86vw] sm:max-w-sm p-6">
        <SheetHeader className="p-0">
          <SheetTitle>Dashboard</SheetTitle>
          <p className="truncate text-sm text-muted-foreground">
            {projectName}
          </p>
        </SheetHeader>

        <div className="mt-4">
          <ProjectSwitcher projects={projects} activeSlug={slug} />
        </div>

        <nav className="mt-6 space-y-1">
          {items.map((item) => {
            const href = `/dashboard/${slug}${item.href}`;
            const isActive = item.href
              ? pathname.startsWith(href)
              : pathname === `/dashboard/${slug}`;

            return (
              <SheetClose asChild key={item.label}>
                <Link
                  href={href}
                  className={cn(
                    "block rounded-lg px-3 py-2 text-sm font-semibold",
                    isActive
                      ? "bg-bear text-white"
                      : "text-foreground hover:bg-surface-alt",
                  )}
                >
                  {item.label}
                </Link>
              </SheetClose>
            );
          })}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
