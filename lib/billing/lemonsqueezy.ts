import { lemonSqueezySetup } from "@lemonsqueezy/lemonsqueezy.js";

let isConfigured = false;

export function setupLemonSqueezy() {
  if (isConfigured) {
    return;
  }

  const apiKey = process.env.LEMON_SQUEEZY_API_KEY;

  if (!apiKey) {
    throw new Error("Missing env var: LEMON_SQUEEZY_API_KEY");
  }

  lemonSqueezySetup({ apiKey });
  isConfigured = true;
}

type CheckoutUrlOptions = {
  userId: string;
  email?: string | null;
};

export function getCheckoutUrl({ userId, email }: CheckoutUrlOptions): string {
  const baseCheckoutUrl = process.env.NEXT_PUBLIC_LEMON_SQUEEZY_CHECKOUT_URL;

  if (!baseCheckoutUrl) {
    throw new Error("Missing env var: NEXT_PUBLIC_LEMON_SQUEEZY_CHECKOUT_URL");
  }

  const checkoutUrl = new URL(baseCheckoutUrl);

  checkoutUrl.searchParams.set("checkout[custom][user_id]", userId);

  if (email) {
    checkoutUrl.searchParams.set("checkout[email]", email);
  }

  return checkoutUrl.toString();
}

export function isActiveProStatus(status: string | null | undefined) {
  return status === "active" || status === "on_trial";
}
