import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = await getSupabaseServer();
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { data: user, error } = await supabase
    .from("users")
    .select(
      "is_pro, subscription_status, subscription_renews_at, subscription_ends_at",
    )
    .eq("id", authUser.id)
    .maybeSingle();

  if (error || !user) {
    return NextResponse.json(
      { error: "Unable to read billing status." },
      { status: 500 },
    );
  }

  return NextResponse.json({
    isPro: user.is_pro === true,
    status: user.subscription_status ?? "free",
    renewsAt: user.subscription_renews_at,
    endsAt: user.subscription_ends_at,
  });
}
