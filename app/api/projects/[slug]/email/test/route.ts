import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/email/resend";
import { testEmail } from "@/lib/email/templates";
import { getSupabaseServer } from "@/lib/supabase/server";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const supabase = await getSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select(
      "name, email_api_key, email_api_provider, email_from_name, email_from_address",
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

  if (!user.email) {
    return NextResponse.json(
      { error: "User email is missing." },
      { status: 422 },
    );
  }

  const template = testEmail({ projectName: project.name });
  const result = await sendEmail({
    apiKey: project.email_api_key,
    fromName: project.email_from_name?.trim() || project.name,
    fromAddress: project.email_from_address,
    to: user.email,
    subject: template.subject,
    html: template.html,
  });

  if (!result.success) {
    return NextResponse.json(
      { error: result.error ?? "Could not send test email." },
      { status: 500 },
    );
  }

  return NextResponse.json({ success: true });
}
