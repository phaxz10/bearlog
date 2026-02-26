import { NextResponse } from "next/server";
import rehypeHighlight from "rehype-highlight";
import rehypeSanitize from "rehype-sanitize";
import rehypeStringify from "rehype-stringify";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import { isProUser } from "@/lib/billing/entitlements";
import { sanitizeCustomCss } from "@/lib/security/sanitize-custom-css";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "public, max-age=60",
};

function toValidPosition(value: string | null) {
  if (
    value === "bottom-right" ||
    value === "bottom-left" ||
    value === "top-right" ||
    value === "top-left"
  ) {
    return value;
  }

  return "bottom-right";
}

function toValidColor(value: string | null) {
  if (!value) {
    return "#1E40AF";
  }

  return /^#[0-9a-fA-F]{6}$/.test(value) ? value : "#1E40AF";
}

async function markdownToHtml(markdown: string) {
  if (!markdown) {
    return "";
  }

  const result = await remark()
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSanitize)
    .use(rehypeHighlight)
    .use(rehypeStringify)
    .process(markdown);

  return String(result);
}

export async function OPTIONS() {
  return new NextResponse(null, { headers: corsHeaders });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  const supabaseAdmin = (() => {
    try {
      return getSupabaseAdmin();
    } catch {
      return null;
    }
  })();

  if (!supabaseAdmin) {
    return NextResponse.json(
      { error: "Server configuration is incomplete." },
      { status: 500, headers: corsHeaders },
    );
  }

  const { data: project, error: projectError } = await supabaseAdmin
    .from("projects")
    .select(
      "id, slug, user_id, custom_domain, widget_mode, widget_position, widget_color, widget_text, widget_custom_css, email_api_key, email_from_address",
    )
    .eq("slug", slug)
    .maybeSingle();

  if (projectError) {
    return NextResponse.json(
      { error: "Could not load widget settings." },
      { status: 500, headers: corsHeaders },
    );
  }

  if (!project) {
    return NextResponse.json(
      { error: "Project not found." },
      { status: 404, headers: corsHeaders },
    );
  }

  const { data: owner, error: ownerError } = await supabaseAdmin
    .from("users")
    .select("is_pro")
    .eq("id", project.user_id)
    .maybeSingle();

  if (ownerError) {
    return NextResponse.json(
      { error: "Could not load project owner." },
      { status: 500, headers: corsHeaders },
    );
  }

  const { data: posts, error: postsError } = await supabaseAdmin
    .from("changelog_posts")
    .select("id, title, body, category, published_at")
    .eq("project_id", project.id)
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(8);

  if (postsError) {
    return NextResponse.json(
      { error: "Could not load changelog posts." },
      { status: 500, headers: corsHeaders },
    );
  }

  const postsWithHtml = await Promise.all(
    (posts ?? []).map(async (post) => ({
      id: post.id,
      title: post.title,
      body: post.body,
      bodyHtml: await markdownToHtml(post.body ?? ""),
      category: post.category ?? "other",
      publishedAt: post.published_at,
      date: post.published_at
        ? new Date(post.published_at).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
        : "",
    })),
  );

  const sanitizedWidgetCss = isProUser(owner)
    ? sanitizeCustomCss(project.widget_custom_css ?? "")
    : "";

  return NextResponse.json(
    {
      project: {
        slug: project.slug,
        widgetMode: project.widget_mode === "slot" ? "slot" : "floating",
        widgetPosition: toValidPosition(project.widget_position),
        widgetColor: toValidColor(project.widget_color),
        widgetText: project.widget_text?.trim() || "What's New",
        widgetCustomCss: sanitizedWidgetCss,
      },
      posts: postsWithHtml,
      branding: !isProUser(owner),
      showSubscribe: Boolean(
        project.email_api_key && project.email_from_address,
      ),
      publicUrl: project.custom_domain
        ? `https://${project.custom_domain}`
        : `https://bearlog.app/u/${project.slug}`,
    },
    { headers: corsHeaders },
  );
}
