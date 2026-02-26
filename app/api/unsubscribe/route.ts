import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

function appUrl(request: Request) {
  return process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
}

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token")?.trim();

  if (!token) {
    return NextResponse.redirect(
      new URL("/unsubscribe/invalid", appUrl(request)),
    );
  }

  const supabase = getSupabaseAdmin();
  await supabase.from("subscribers").delete().eq("unsub_token", token);

  return NextResponse.redirect(
    new URL("/unsubscribe/success", appUrl(request)),
  );
}
