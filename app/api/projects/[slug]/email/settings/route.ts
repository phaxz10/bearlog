import { NextResponse } from "next/server";
import { z } from "zod";
import { isProUser } from "@/lib/billing/entitlements";
import { encrypt } from "@/lib/crypto";
import { getSupabaseServer } from "@/lib/supabase/server";

const keepExistingToken = "KEEP_EXISTING";

const saveEmailSettingsSchema = z.object({
  apiKey: z.string().trim().min(1).max(256),
  fromName: z.string().trim().min(1).max(64),
  fromAddress: z.string().trim().email().max(254),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const payload = await request.json().catch(() => null);
  const parsed = saveEmailSettingsSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid email settings." },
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
    .select("id, email_api_key")
    .eq("slug", slug)
    .eq("user_id", user.id)
    .maybeSingle();

  if (projectError) {
    return NextResponse.json({ error: projectError.message }, { status: 500 });
  }

  if (!project) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  const nextApiKey =
    parsed.data.apiKey === keepExistingToken
      ? project.email_api_key
      : encrypt(parsed.data.apiKey);

  if (!nextApiKey) {
    return NextResponse.json(
      { error: "Resend API key is required." },
      { status: 400 },
    );
  }

  const { error } = await supabase
    .from("projects")
    .update({
      email_api_provider: "resend",
      email_api_key: nextApiKey,
      email_from_name: parsed.data.fromName,
      email_from_address: parsed.data.fromAddress,
    })
    .eq("id", project.id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
