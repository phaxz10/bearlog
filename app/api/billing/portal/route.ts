import { getSubscription } from "@lemonsqueezy/lemonsqueezy.js";
import { NextResponse } from "next/server";
import {
  isActiveProStatus,
  setupLemonSqueezy,
} from "@/lib/billing/lemonsqueezy";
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

  const { data: user, error: userError } = await supabase
    .from("users")
    .select("id, ls_subscription_id")
    .eq("id", authUser.id)
    .maybeSingle();

  if (userError) {
    return NextResponse.json(
      { error: "Unable to read billing profile." },
      { status: 500 },
    );
  }

  if (!user?.ls_subscription_id) {
    return NextResponse.json(
      { error: "No subscription found." },
      { status: 404 },
    );
  }

  try {
    setupLemonSqueezy();
  } catch {
    return NextResponse.json(
      { error: "Billing provider is not configured." },
      { status: 500 },
    );
  }

  const { data, error } = await getSubscription(user.ls_subscription_id);

  if (error || !data) {
    return NextResponse.json(
      { error: "Failed to fetch latest billing portal URL." },
      { status: 500 },
    );
  }

  const attributes = data.data.attributes;
  const portalUrl = attributes.urls.customer_portal;

  if (!portalUrl) {
    return NextResponse.json(
      { error: "No customer portal URL available." },
      { status: 500 },
    );
  }

  const { error: updateError } = await supabase
    .from("users")
    .update({
      subscription_portal_url: portalUrl,
      subscription_status: attributes.status,
      subscription_renews_at: attributes.renews_at ?? null,
      subscription_ends_at: attributes.ends_at ?? null,
      is_pro: isActiveProStatus(attributes.status),
    })
    .eq("id", authUser.id);

  if (updateError) {
    return NextResponse.json(
      { error: "Unable to sync billing state." },
      { status: 500 },
    );
  }

  return NextResponse.json({ url: portalUrl });
}
