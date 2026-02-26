import { createCheckout } from "@lemonsqueezy/lemonsqueezy.js";
import { NextResponse } from "next/server";
import { z } from "zod";
import { setupLemonSqueezy } from "@/lib/billing/lemonsqueezy";
import { getSupabaseServer } from "@/lib/supabase/server";

const checkoutRequestSchema = z.object({
  projectSlug: z.string().trim().min(1),
});

function getAppUrl(request: Request) {
  const configuredUrl = process.env.NEXT_PUBLIC_APP_URL;

  if (configuredUrl) {
    return configuredUrl;
  }

  const requestUrl = new URL(request.url);
  return `${requestUrl.protocol}//${requestUrl.host}`;
}

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);
  const parsed = checkoutRequestSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid checkout request." },
      { status: 400 },
    );
  }

  const supabase = await getSupabaseServer();
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { projectSlug } = parsed.data;

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id")
    .eq("slug", projectSlug)
    .eq("user_id", authUser.id)
    .maybeSingle();

  if (projectError) {
    return NextResponse.json(
      { error: "Unable to validate project ownership." },
      { status: 500 },
    );
  }

  if (!project) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  const storeId = process.env.LEMON_SQUEEZY_STORE_ID;
  const variantId = process.env.LEMON_SQUEEZY_PRO_VARIANT_ID;

  if (!storeId || !variantId) {
    return NextResponse.json(
      { error: "Billing provider is not configured." },
      { status: 500 },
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

  const appUrl = getAppUrl(request);
  const redirectUrl = `${appUrl}/dashboard/${projectSlug}/settings?billing=success`;

  const { data, error } = await createCheckout(storeId, variantId, {
    productOptions: {
      redirectUrl,
    },
    checkoutOptions: {
      embed: true,
    },
    checkoutData: {
      email: authUser.email ?? undefined,
      custom: {
        user_id: authUser.id,
      },
    },
  });

  if (error || !data) {
    return NextResponse.json(
      { error: "Unable to create checkout session." },
      { status: 500 },
    );
  }

  return NextResponse.json({ url: data.data.attributes.url });
}
