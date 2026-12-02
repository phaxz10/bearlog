import Link from "next/link";
import { redirect } from "next/navigation";
import { MobileSidebar } from "@/components/dashboard/mobile-sidebar";
import { ProjectSwitcher } from "@/components/dashboard/project-switcher";
import { SidebarNav } from "@/components/dashboard/sidebar-nav";
import { DashboardUserMenu } from "@/components/dashboard/user-menu";
import { requireUser } from "@/lib/auth/require-user";
import { isProUser } from "@/lib/billing/entitlements";
import {
  getUserProjects,
  redirectToProjectOrOnboarding,
} from "@/lib/dashboard/projects";

const dashboardNavItems = [
  { label: "Posts", href: "" },
  { label: "Widget", href: "/widget" },
  { label: "Subscribers", href: "/subscribers" },
  { label: "Settings", href: "/settings" },
];

type DashboardLayoutProps = {
  children: React.ReactNode;
  params: Promise<unknown>;
};

export default async function DashboardSlugLayout({
  children,
  params,
}: DashboardLayoutProps) {
  const { slug } = (await params) as { slug: string };
  const { user, supabase } = await requireUser();
  const userIsPro = isProUser(user);
  const projects = await getUserProjects(supabase, user.id);

  if (projects.length === 0) {
    redirect("/dashboard");
  }

  const activeProject = projects.find((project) => project.slug === slug);

  if (!activeProject) {
    redirectToProjectOrOnboarding(projects);
  }

  const currentProject = activeProject ?? projects[0];

  return (
    <main className="min-h-screen overflow-x-hidden bg-background">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-3 py-4 sm:px-6 sm:py-6">
        <header className="mb-4 flex items-center justify-between gap-2 rounded-2xl border border-border bg-surface px-3 py-2 sm:rounded-full sm:px-6 sm:py-3">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <MobileSidebar
              slug={slug}
              projectName={currentProject.name}
              projects={projects}
              items={dashboardNavItems}
            />
            <Link
              href={`/dashboard/${slug}`}
              className="shrink-0 text-base font-semibold text-foreground sm:text-lg"
            >
              🐻 BearLog
            </Link>
            <div className="hidden md:block">
              <ProjectSwitcher projects={projects} activeSlug={slug} />
            </div>
          </div>

          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="hidden min-w-0 items-center gap-2 text-sm text-muted-foreground lg:flex">
              <span className="truncate">{user.full_name ?? user.email}</span>
            </div>
            <DashboardUserMenu
              fullName={user.full_name}
              email={user.email}
              avatarUrl={user.avatar_url}
              projectSlug={slug}
            />
          </div>
        </header>

        <div className="grid min-h-0 flex-1 gap-4 md:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="hidden rounded-2xl border border-border bg-surface p-3 md:block">
            <p className="mb-2 px-2 text-xs font-semibold tracking-[0.1em] text-subtle uppercase">
              {currentProject.name}
            </p>
            <SidebarNav
              basePath={`/dashboard/${slug}`}
              items={dashboardNavItems}
            />

            {!userIsPro ? (
              <Link href={`/dashboard/${slug}/settings#billing`}>
                <button
                  type="button"
                  className="mt-4 rounded-xl border border-warning/30 bg-warning-bg p-3 text-xs text-warning"
                >
                  Pro dashboard features are not available right now.
                </button>
              </Link>
            ) : null}
          </aside>

          <div className="min-w-0 rounded-2xl border border-border bg-surface p-4 sm:p-6">
            {children}
          </div>
        </div>
      </div>
    </main>
  );
}
