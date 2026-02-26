import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { isActiveProStatus } from "@/lib/billing/lemonsqueezy";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

type LemonSqueezySubscriptionPayload = {
  data?: {
    id?: string;
    attributes?: {
      status?: string;
      customer_id?: number | string | null;
      order_id?: number | string | null;
      variant_id?: number | string | null;
      renews_at?: string | null;
      ends_at?: string | null;
      urls?: {
        customer_portal?: string | null;
      } | null;
    };
  };
  meta?: {
    event_name?: string;
    custom_data?: {
      user_id?: string;
    };
  };
};

function verifySignature(rawBody: string, signature: string): boolean {
  const secret = process.env.LEMON_SQUEEZY_WEBHOOK_SECRET;

  if (!secret || !signature) {
    return false;
  }

  const digest = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");
  const normalizedSignature = signature.replace(/^sha256=/, "");

  if (normalizedSignature.length !== digest.length) {
    return false;
  }

  const signatureBuffer = Buffer.from(normalizedSignature, "hex");
  const digestBuffer = Buffer.from(digest, "hex");

  if (signatureBuffer.length !== digestBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(signatureBuffer, digestBuffer);
}

async function resolveUserId(
  payload: LemonSqueezySubscriptionPayload,
  supabaseAdmin: ReturnType<typeof getSupabaseAdmin>,
) {
  const customUserId = payload.meta?.custom_data?.user_id;

  if (customUserId) {
    return customUserId;
  }

  const customerId = payload.data?.attributes?.customer_id;
  if (customerId) {
    const { data } = await supabaseAdmin
      .from("users")
      .select("id")
      .eq("ls_customer_id", String(customerId))
      .maybeSingle();

    if (data?.id) {
      return data.id;
    }
  }

  const subscriptionId = payload.data?.id;
  if (subscriptionId) {
    const { data } = await supabaseAdmin
      .from("users")
      .select("id")
      .eq("ls_subscription_id", String(subscriptionId))
      .maybeSingle();

    if (data?.id) {
      return data.id;
    }
  }

  return null;
}

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-signature") ?? "";

  if (!verifySignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }

  const payload = (() => {
    try {
      return JSON.parse(rawBody) as LemonSqueezySubscriptionPayload;
    } catch {
      return null;
    }
  })();

  if (!payload) {
    return NextResponse.json(
      { error: "Invalid webhook payload." },
      { status: 400 },
    );
  }

  const eventName = payload.meta?.event_name ?? "";

  if (!eventName.startsWith("subscription_")) {
    return NextResponse.json({ received: true });
  }

  const supabaseAdmin = (() => {
    try {
      return getSupabaseAdmin();
    } catch {
      return null;
    }
  })();

  if (!supabaseAdmin) {
    return NextResponse.json(
      { error: "Server configuration is incomplete." },
      { status: 500 },
    );
  }

  const userId = await resolveUserId(payload, supabaseAdmin);

  if (!userId) {
    return NextResponse.json(
      { error: "Unable to map subscription event to a user." },
      { status: 400 },
    );
  }

  const attributes = payload.data?.attributes;
  const status = attributes?.status ?? "free";

  const { error } = await supabaseAdmin
    .from("users")
    .update({
      ls_customer_id: attributes?.customer_id
        ? String(attributes.customer_id)
        : null,
      ls_subscription_id: payload.data?.id ? String(payload.data.id) : null,
      ls_order_id: attributes?.order_id ? String(attributes.order_id) : null,
      ls_variant_id: attributes?.variant_id
        ? String(attributes.variant_id)
        : null,
      subscription_status: status,
      subscription_renews_at: attributes?.renews_at ?? null,
      subscription_ends_at: attributes?.ends_at ?? null,
      subscription_portal_url: attributes?.urls?.customer_portal ?? null,
      is_pro: isActiveProStatus(status),
    })
    .eq("id", userId);

  if (error) {
    return NextResponse.json(
      { error: "Unable to update subscription state." },
      { status: 500 },
    );
  }

  return NextResponse.json({ received: true });
}
