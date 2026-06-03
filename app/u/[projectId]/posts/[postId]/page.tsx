import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChangelogBranding } from "@/components/public/changelog-branding";
import { PublicPostMarkdown } from "@/components/public/post-markdown";
import { Badge } from "@/components/ui/badge";
import {
  changelogCategoryStyles,
  getPublicProjectBySlug,
  getPublishedPostForProject,
} from "@/lib/public/changelog";
import {
  formatChangelogDate,
  getMissingPostMetadata,
  getPostChangelogMetadata,
  getPostDate,
} from "@/lib/public/changelog-view";
import { sanitizeCustomCss } from "@/lib/security/sanitize-custom-css";

export const revalidate = 600;

type PublicChangelogPostPageProps = {
  params: Promise<unknown>;
};

export async function generateMetadata({
  params,
}: PublicChangelogPostPageProps): Promise<Metadata> {
  const { projectId, postId } = (await params) as {
    projectId: string;
    postId: string;
  };
  const project = await getPublicProjectBySlug(projectId);

  if (!project) {
    return getMissingPostMetadata();
  }

  const post = await getPublishedPostForProject(project.id, postId);

  if (!post) {
    return getMissingPostMetadata();
  }

  return getPostChangelogMetadata(project, post);
}

export default async function PublicChangelogPostPage({
  params,
}: PublicChangelogPostPageProps) {
  const { projectId, postId } = (await params) as {
    projectId: string;
    postId: string;
  };
  const project = await getPublicProjectBySlug(projectId);

  if (!project) {
    notFound();
  }

  const post = await getPublishedPostForProject(project.id, postId);

  if (!post) {
    notFound();
  }

  const category = post.category ?? "other";
  const categoryStyle = changelogCategoryStyles[category];
  const publishedAt = getPostDate(post);
  const showBranding = !project.owner_is_pro;
  const publicPageCustomCss = project.owner_is_pro
    ? (project.public_page_custom_css ?? "")
    : "";
  const sanitizedPublicPageCustomCss = sanitizeCustomCss(publicPageCustomCss);

  return (
    <>
      <main className="bl-page min-h-screen bg-background">
        <div className="bl-shell mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
          <header className="bl-header">
            <p className="text-sm text-muted-foreground">
              <Link
                href={`/u/${project.slug}`}
                className="bl-post-link hover:text-foreground hover:underline"
              >
                {project.name} changelog
              </Link>
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="bl-post-date text-xs text-muted-foreground">
                [{formatChangelogDate(publishedAt, "MMMM d, yyyy")}]
              </span>
              <Badge
                className={`bl-category rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${categoryStyle.badge} ${categoryStyle.text}`}
              >
                {category}
              </Badge>
            </div>

            <h1 className="bl-project-title mt-3 font-serif text-3xl text-foreground sm:text-4xl">
              {post.title}
            </h1>
          </header>

          <div className="bl-divider mt-6 border-t border-border" />

          <PublicPostMarkdown className="bl-post-body mt-6">
            {post.body ?? ""}
          </PublicPostMarkdown>

          {showBranding ? <ChangelogBranding className="bl-branding" /> : null}
        </div>
      </main>

      {sanitizedPublicPageCustomCss ? (
        <style
          // biome-ignore lint/security/noDangerouslySetInnerHtml: value is sanitized by sanitizeCustomCss (css-tree) before rendering
          dangerouslySetInnerHTML={{ __html: sanitizedPublicPageCustomCss }}
        />
      ) : null}
    </>
  );
}
