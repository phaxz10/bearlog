import { NextResponse } from "next/server";
import rehypeSanitize from "rehype-sanitize";
import rehypeStringify from "rehype-stringify";
import { remark } from "remark";
import remarkGfm from "remark-gfm";
import remarkRehype from "remark-rehype";
import { z } from "zod";
import { isProUser } from "@/lib/billing/entitlements";
import { sendEmail } from "@/lib/email/resend";
import { notificationEmail } from "@/lib/email/templates";
import { getSupabaseServer } from "@/lib/supabase/server";

const notifySchema = z.object({
  postIds: z.array(z.string().uuid()).min(1).max(10),
});

async function markdownToHtml(markdown: string) {
  const result = await remark()
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSanitize)
    .use(rehypeStringify)
    .process(markdown);

  return String(result);
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const payload = await request.json().catch(() => null);
  const parsed = notifySchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 400 },
    );
  }

  const { slug } = await params;
  const supabase = await getSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: appUser, error: appUserError } = await supabase
    .from("users")
    .select("is_pro")
    .eq("id", user.id)
    .maybeSingle();

  if (appUserError) {
    return NextResponse.json({ error: appUserError.message }, { status: 500 });
  }

  if (!isProUser(appUser)) {
    return NextResponse.json({ error: "Pro required." }, { status: 403 });
  }

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select(
      "id, name, slug, custom_domain, email_api_key, email_api_provider, email_from_name, email_from_address",
    )
    .eq("slug", slug)
    .eq("user_id", user.id)
    .maybeSingle();

  if (projectError) {
    return NextResponse.json({ error: projectError.message }, { status: 500 });
  }

  if (!project) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  if (
    project.email_api_provider !== "resend" ||
    !project.email_api_key ||
    !project.email_from_address
  ) {
    return NextResponse.json(
      { error: "Email is not configured." },
      { status: 422 },
    );
  }

  const { data: posts, error: postsError } = await supabase
    .from("changelog_posts")
    .select("id, title, body, category, published_at")
    .in("id", parsed.data.postIds)
    .eq("project_id", project.id)
    .eq("status", "published");

  if (postsError) {
    return NextResponse.json({ error: postsError.message }, { status: 500 });
  }

  if (!posts || posts.length === 0) {
    return NextResponse.json(
      { error: "No published posts found." },
      { status: 404 },
    );
  }

  const postsWithHtml = await Promise.all(
    posts.map(async (post) => ({
      title: post.title,
      category: post.category ?? "other",
      date: post.published_at
        ? new Date(post.published_at).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
        : "",
      bodyHtml: await markdownToHtml(post.body ?? ""),
    })),
  );

  const { data: subscribers, error: subscribersError } = await supabase
    .from("subscribers")
    .select("email, unsub_token")
    .eq("project_id", project.id)
    .eq("status", "confirmed");

  if (subscribersError) {
    return NextResponse.json(
      { error: subscribersError.message },
      { status: 500 },
    );
  }

  if (!subscribers || subscribers.length === 0) {
    return NextResponse.json({ sent: 0, total: 0, message: "No subscribers." });
  }

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
  const changelogUrl = project.custom_domain
    ? `https://${project.custom_domain}`
    : `${baseUrl}/u/${project.slug}`;
  let sent = 0;
  const errors: string[] = [];

  for (const subscriber of subscribers) {
    const template = notificationEmail({
      projectName: project.name,
      posts: postsWithHtml,
      changelogUrl,
      unsubUrl: `${baseUrl}/api/unsubscribe?token=${subscriber.unsub_token}`,
    });

    const result = await sendEmail({
      apiKey: project.email_api_key,
      fromName: project.email_from_name?.trim() || project.name,
      fromAddress: project.email_from_address,
      to: subscriber.email,
      subject: template.subject,
      html: template.html,
    });

    if (result.success) {
      sent += 1;
    } else {
      errors.push(`${subscriber.email}: ${result.error ?? "Unknown error."}`);
    }
  }

  return NextResponse.json({
    sent,
    total: subscribers.length,
    errors: errors.length > 0 ? errors : undefined,
  });
}
