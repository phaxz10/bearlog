import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

function appUrl(request: Request) {
  return process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
}

function redirect(request: Request, path: string) {
  return NextResponse.redirect(new URL(path, appUrl(request)));
}

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token")?.trim();

  if (!token) {
    return redirect(request, "/subscribe/invalid");
  }

  const supabase = getSupabaseAdmin();
  const { data: subscriber, error: selectError } = await supabase
    .from("subscribers")
    .select("id, status")
    .eq("confirmation_token", token)
    .maybeSingle();

  if (selectError || !subscriber) {
    return redirect(request, "/subscribe/invalid");
  }

  if (subscriber.status === "confirmed") {
    return redirect(request, "/subscribe/confirmed");
  }

  const { error } = await supabase
    .from("subscribers")
    .update({
      status: "confirmed",
      confirmed_at: new Date().toISOString(),
      confirmation_token: null,
    })
    .eq("id", subscriber.id);

  if (error) {
    return redirect(request, "/subscribe/error");
  }

  return redirect(request, "/subscribe/confirmed");
}
