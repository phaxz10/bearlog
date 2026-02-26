import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { sendEmail } from "@/lib/email/resend";
import { confirmationEmail } from "@/lib/email/templates";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

const subscribeSchema = z.object({
  email: z.string().trim().email(),
});

function getAppBaseUrl(request: Request) {
  return process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const payload = await request.json().catch(() => null);
  const parsed = subscribeSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid email." }, { status: 400 });
  }

  const { slug } = await params;
  const supabase = getSupabaseAdmin();
  const email = parsed.data.email.toLowerCase();

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select(
      "id, name, slug, is_private, email_api_key, email_api_provider, email_from_name, email_from_address",
    )
    .eq("slug", slug)
    .eq("is_private", false)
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
      { error: "Email notifications are not configured." },
      { status: 422 },
    );
  }

  const { data: existingSubscriber } = await supabase
    .from("subscribers")
    .select("id, status")
    .eq("project_id", project.id)
    .eq("email", email)
    .maybeSingle();

  if (existingSubscriber?.status === "confirmed") {
    return NextResponse.json({ success: true });
  }

  const confirmationToken = crypto.randomBytes(32).toString("hex");
  const unsubToken = crypto.randomBytes(32).toString("hex");

  const { error: upsertError } = await supabase.from("subscribers").upsert(
    {
      project_id: project.id,
      email,
      status: "pending",
      confirmation_token: confirmationToken,
      unsub_token: unsubToken,
    },
    { onConflict: "project_id,email" },
  );

  if (upsertError) {
    return NextResponse.json({ error: upsertError.message }, { status: 500 });
  }

  const baseUrl = getAppBaseUrl(request);
  const confirmUrl = `${baseUrl}/api/confirm?token=${confirmationToken}`;
  const unsubUrl = `${baseUrl}/api/unsubscribe?token=${unsubToken}`;
  const template = confirmationEmail({
    projectName: project.name,
    confirmUrl,
    unsubUrl,
  });

  const emailResult = await sendEmail({
    apiKey: project.email_api_key,
    fromName: project.email_from_name?.trim() || project.name,
    fromAddress: project.email_from_address,
    to: email,
    subject: template.subject,
    html: template.html,
  });

  if (!emailResult.success) {
    await supabase
      .from("subscribers")
      .delete()
      .eq("project_id", project.id)
      .eq("email", email)
      .eq("status", "pending");

    return NextResponse.json(
      {
        error:
          emailResult.error ??
          "Could not send confirmation email. Please try again.",
      },
      { status: 500 },
    );
  }

  return NextResponse.json({ success: true });
}
