import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChangelogBranding } from "@/components/public/changelog-branding";
import { SubscribeForm } from "@/components/public/subscribe-form";
import { Badge } from "@/components/ui/badge";
import {
  changelogCategoryFilters,
  changelogCategoryStyles,
  getPublicProjectBySlug,
  getPublishedPostsForProject,
  toCategoryFilter,
} from "@/lib/public/changelog";
import {
  filterPostsByCategory,
  formatChangelogDate,
  getMissingProjectMetadata,
  getPostDate,
  getProjectChangelogMetadata,
  groupPostsByYear,
} from "@/lib/public/changelog-view";

type PublicProjectPageProps = {
  params: Promise<unknown>;
  searchParams: Promise<unknown>;
};

export async function generateMetadata({
  params,
}: PublicProjectPageProps): Promise<Metadata> {
  const { projectId } = (await params) as { projectId: string };
  const project = await getPublicProjectBySlug(projectId);

  if (!project) {
    return getMissingProjectMetadata();
  }

  return getProjectChangelogMetadata(project);
}

export default async function PublicProjectPage({
  params,
  searchParams,
}: PublicProjectPageProps) {
  const { projectId } = (await params) as { projectId: string };
  const rawSearchParams = ((await searchParams) ?? {}) as {
    category?: string;
  };
  const project = await getPublicProjectBySlug(projectId);

  if (!project) {
    notFound();
  }

  const activeCategory = toCategoryFilter(rawSearchParams.category);
  const posts = await getPublishedPostsForProject(project.id);
  const filteredPosts = filterPostsByCategory(posts, activeCategory);
  const { groupedByYear, orderedYears } = groupPostsByYear(filteredPosts);
  const showBranding = !project.owner_is_pro;
  const publicPageCustomCss = project.owner_is_pro
    ? (project.public_page_custom_css ?? "").trim()
    : "";
  const showSubscribe = Boolean(
    project.email_api_key && project.email_from_address,
  );

  return (
    <>
      <main className="bl-page min-h-screen bg-background">
        <div className="bl-shell mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
          <header className="bl-header">
            <h1 className="bl-project-title font-serif text-4xl text-foreground sm:text-5xl">
              {project.name} changelog
            </h1>
          </header>

          <div className="bl-divider mt-6 border-t border-border" />

          <nav
            className="bl-filters mt-4 flex flex-wrap items-center gap-2"
            aria-label="Filter changelog by category"
          >
            {changelogCategoryFilters.map((filter) => {
              const isActive = filter.value === activeCategory;
              const href =
                filter.value === "all"
                  ? `/u/${project.slug}`
                  : `/u/${project.slug}?category=${filter.value}`;

              return (
                <Link
                  key={filter.value}
                  href={href}
                  className={`bl-filter rounded-full border px-3 py-1.5 text-sm transition ${
                    isActive
                      ? "bl-filter--active border-foreground bg-foreground text-background"
                      : "border-border bg-surface text-muted-foreground hover:border-border-strong hover:text-foreground"
                  }`}
                >
                  {filter.label}
                </Link>
              );
            })}
          </nav>

          <section className="mt-6 space-y-4">
            {orderedYears.length === 0 ? (
              <div className="bl-empty-state rounded-xl border border-dashed border-border-strong bg-surface p-6 text-sm text-muted-foreground">
                No changelog entries match this filter.
              </div>
            ) : null}

            {orderedYears.map((year, index) => (
              <details
                key={year}
                open={index === 0}
                className="bl-year-group rounded-2xl border border-border bg-surface"
              >
                <summary className="bl-year-summary cursor-pointer list-none px-4 py-3 text-sm font-semibold text-foreground sm:px-5">
                  <span>{year}</span>
                  <span className="ml-2 text-xs text-muted-foreground">
                    ({groupedByYear[year].length})
                  </span>
                </summary>

                <ul className="border-t border-border px-4 py-3 sm:px-5">
                  {groupedByYear[year].map((post) => {
                    const category = post.category ?? "other";
                    const categoryStyle = changelogCategoryStyles[category];
                    const dateValue = getPostDate(post);

                    return (
                      <li
                        key={post.id}
                        className="bl-post-item border-b border-border py-3 last:border-none last:pb-0 first:pt-0"
                      >
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <span className="bl-post-date">
                            [{formatChangelogDate(dateValue, "MMM d")}]
                          </span>
                          <Badge
                            className={`bl-category rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${categoryStyle.badge} ${categoryStyle.text}`}
                          >
                            {category}
                          </Badge>
                        </div>

                        <Link
                          href={`/u/${project.slug}/posts/${post.id}`}
                          className="bl-post-link mt-1 inline-block text-base font-semibold text-foreground hover:underline"
                        >
                          {post.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </details>
            ))}
          </section>

          {showSubscribe ? (
            <section className="mt-6 rounded-2xl border border-border bg-surface p-4 sm:p-5">
              <p className="text-sm font-semibold text-foreground">
                Get new updates by email
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Enter your email and confirm your subscription.
              </p>
              <div className="mt-3">
                <SubscribeForm projectSlug={project.slug} />
              </div>
            </section>
          ) : null}

          {showBranding ? <ChangelogBranding className="bl-branding" /> : null}
        </div>
      </main>

      {publicPageCustomCss ? (
        <style dangerouslySetInnerHTML={{ __html: publicPageCustomCss }} />
      ) : null}
    </>
  );
}
