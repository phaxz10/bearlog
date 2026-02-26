import { NextResponse } from "next/server";
import { z } from "zod";
import { isProUser } from "@/lib/billing/entitlements";
import { sanitizeCustomCss } from "@/lib/security/sanitize-custom-css";
import { getSupabaseServer } from "@/lib/supabase/server";

const updateWidgetSchema = z.object({
  mode: z.enum(["floating", "slot"]),
  position: z.enum(["bottom-right", "bottom-left", "top-right", "top-left"]),
  color: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Choose a valid hex color."),
  text: z
    .string()
    .trim()
    .min(1, "Button text is required.")
    .max(32, "Button text must be 32 characters or less."),
  customCss: z.string().max(10000, "Custom CSS is too long.").optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const payload = await request.json().catch(() => null);
  const parsed = updateWidgetSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid widget config." },
      { status: 400 },
    );
  }

  const { slug } = await params;
  const sanitizedCss = sanitizeCustomCss(parsed.data.customCss ?? "");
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

  const { error } = await supabase
    .from("projects")
    .update({
      widget_mode: parsed.data.mode,
      widget_position: parsed.data.position,
      widget_color: parsed.data.color,
      widget_text: parsed.data.text,
      widget_custom_css: isProUser(appUser) ? sanitizedCss : null,
    })
    .eq("slug", slug)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
