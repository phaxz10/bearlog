"use client";

import { LogOut, Settings } from "lucide-react";
import Link from "next/link";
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
import { useTheme } from "@/lib/theme/use-theme";

type DashboardUserMenuProps = {
  fullName: string | null;
  email: string;
  avatarUrl: string | null;
  projectSlug: string;
};

export function DashboardUserMenu({
  fullName,
  email,
  avatarUrl,
  projectSlug,
}: DashboardUserMenuProps) {
  const fallback = fullName?.charAt(0)?.toUpperCase() ?? "U";
  const { theme, setTheme } = useTheme();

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
              setTheme(checked ? "dark" : "light");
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
