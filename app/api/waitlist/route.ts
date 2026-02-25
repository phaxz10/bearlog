import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

const waitlistSchema = z.object({
  email: z.email().trim().toLowerCase(),
  source: z.enum(["hero", "final_cta"]).default("hero"),
});

export async function POST(request: Request) {
  const supabaseAdmin = (() => {
    try {
      return getSupabaseAdmin();
    } catch {
      return null;
    }
  })();

  if (!supabaseAdmin) {
    return NextResponse.json(
      { success: false, message: "Server configuration is incomplete." },
      { status: 500 },
    );
  }

  const payload = await request.json().catch(() => null);
  const parsed = waitlistSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: "Please enter a valid email." },
      { status: 400 },
    );
  }

  const { email, source } = parsed.data;

  const { data: existing, error: existingError } = await supabaseAdmin
    .from("waitlist")
    .select("id")
    .eq("email", email)
    .maybeSingle();

  if (existingError) {
    return NextResponse.json(
      { success: false, message: "Unable to save email right now." },
      { status: 500 },
    );
  }

  if (existing) {
    const { error: updateError } = await supabaseAdmin
      .from("waitlist")
      .update({ source })
      .eq("id", existing.id);

    if (updateError) {
      return NextResponse.json(
        { success: false, message: "Unable to save email right now." },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true });
  }

  const { error: insertError } = await supabaseAdmin
    .from("waitlist")
    .insert({ email, source });

  if (insertError) {
    return NextResponse.json(
      { success: false, message: "Unable to save email right now." },
      { status: 500 },
    );
  }

  return NextResponse.json({ success: true });
}
