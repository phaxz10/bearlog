"use client";

import { LogOut, Settings } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";

type DashboardUserMenuProps = {
  fullName: string | null;
  email: string;
  avatarUrl: string | null;
  projectSlug: string;
};

type Theme = "light" | "dark";

function applyTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
  // biome-ignore lint/suspicious/noDocumentCookie: Theme must be readable in server-side layout rendering.
  document.cookie = `theme=${theme}; path=/; max-age=31536000; samesite=lax`;
}

export function DashboardUserMenu({
  fullName,
  email,
  avatarUrl,
  projectSlug,
}: DashboardUserMenuProps) {
  const fallback = fullName?.charAt(0)?.toUpperCase() ?? "U";
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const htmlTheme = document.documentElement.getAttribute("data-theme");
    if (htmlTheme === "light" || htmlTheme === "dark") {
      setTheme(htmlTheme);
      return;
    }

    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "light" || savedTheme === "dark") {
      setTheme(savedTheme);
      applyTheme(savedTheme);
      return;
    }

    const prefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;
    const resolvedTheme: Theme = prefersDark ? "dark" : "light";
    setTheme(resolvedTheme);
    applyTheme(resolvedTheme);
  }, []);

  const isDark = theme === "dark";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" className="rounded-full">
          <Avatar size="sm">
            <AvatarImage src={avatarUrl ?? undefined} alt={fullName ?? email} />
            <AvatarFallback>{fallback}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="space-y-0.5">
          <p className="truncate text-sm text-foreground">
            {fullName ?? "User"}
          </p>
          <p className="truncate text-xs font-normal text-muted-foreground">
            {email}
          </p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={`/dashboard/${projectSlug}/settings`}>
            <Settings className="size-4" />
            Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem
          className="justify-between gap-3"
          onSelect={(event) => {
            event.preventDefault();
          }}
        >
          <span className="text-sm">Dark mode</span>
          <Switch
            checked={isDark}
            aria-label="Toggle dark mode"
            onCheckedChange={(checked) => {
              const nextTheme: Theme = checked ? "dark" : "light";
              setTheme(nextTheme);
              applyTheme(nextTheme);
            }}
          />
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild variant="destructive">
          <Link href="/auth/logout">
            <LogOut className="size-4" />
            Log out
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
