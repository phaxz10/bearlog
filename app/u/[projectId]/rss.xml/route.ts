import rehypeSanitize from "rehype-sanitize";
import rehypeStringify from "rehype-stringify";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

function toRFC822(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  return date.toUTCString().replace("GMT", "+0000");
}

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toCdata(value: string) {
  return `<![CDATA[${value.replace(/\]\]>/g, "]]]]><![CDATA[>")}]]>`;
}

async function toHtml(markdown: string) {
  if (!markdown) {
    return "";
  }

  const result = await remark()
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSanitize)
    .use(rehypeStringify)
    .process(markdown);

  return String(result);
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  const { projectId } = await params;
  const supabase = (() => {
    try {
      return getSupabaseAdmin();
    } catch {
      return null;
    }
  })();

  if (!supabase) {
    return new Response("Server configuration is incomplete.", {
      status: 500,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
      },
    });
  }

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id, name, slug, description, is_private, custom_domain")
    .eq("slug", projectId)
    .maybeSingle();

  if (projectError) {
    return new Response("Could not load project.", { status: 500 });
  }

  if (!project || project.is_private) {
    return new Response("Not found", { status: 404 });
  }

  const { data: posts, error: postsError } = await supabase
    .from("changelog_posts")
    .select("id, title, body, category, published_at, created_at")
    .eq("project_id", project.id)
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(20);

  if (postsError) {
    return new Response("Could not load posts.", { status: 500 });
  }

  const appUrl = (
    process.env.NEXT_PUBLIC_APP_URL ?? new URL(request.url).origin
  ).replace(/\/$/, "");
  const publicBase = project.custom_domain
    ? `https://${project.custom_domain}`
    : `${appUrl}/u/${project.slug}`;
  const feedUrl = `${publicBase}/rss.xml`;

  const latestPost = posts?.[0];
  const lastBuildDate = toRFC822(
    latestPost?.published_at ?? latestPost?.created_at ?? new Date(),
  );

  const items = await Promise.all(
    (posts ?? []).map(async (post) => {
      const bodyHtml = await toHtml(post.body ?? "");
      const postUrl = `${publicBase}#post-${post.id}`;

      return `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(postUrl)}</link>
      <description>${toCdata(bodyHtml)}</description>
      <content:encoded>${toCdata(bodyHtml)}</content:encoded>
      <guid isPermaLink="false">${post.id}</guid>
      <pubDate>${toRFC822(post.published_at ?? post.created_at ?? new Date())}</pubDate>
      <category>${escapeXml(post.category ?? "other")}</category>
    </item>`;
    }),
  );

  const channelDescription = project.description?.trim()
    ? project.description
    : `Product updates and release notes for ${project.name}.`;

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
  xmlns:content="http://purl.org/rss/1.0/modules/content/"
  xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(project.name)} Changelog</title>
    <link>${escapeXml(publicBase)}</link>
    <description>${escapeXml(channelDescription)}</description>
    <language>en</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <ttl>60</ttl>
    <generator>BearLog</generator>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
${items.join("\n")}
  </channel>
</rss>`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=600, stale-while-revalidate=60",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
