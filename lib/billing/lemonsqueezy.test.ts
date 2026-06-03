import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { getCheckoutUrl, isActiveProStatus } from "@/lib/billing/lemonsqueezy";

describe("isActiveProStatus", () => {
  it("treats active and on_trial as pro", () => {
    expect(isActiveProStatus("active")).toBe(true);
    expect(isActiveProStatus("on_trial")).toBe(true);
  });

  it("treats every other status as not pro", () => {
    expect(isActiveProStatus("expired")).toBe(false);
    expect(isActiveProStatus("cancelled")).toBe(false);
    expect(isActiveProStatus(null)).toBe(false);
    expect(isActiveProStatus(undefined)).toBe(false);
  });
});

describe("getCheckoutUrl", () => {
  let original: string | undefined;

  beforeEach(() => {
    original = process.env.NEXT_PUBLIC_LEMON_SQUEEZY_CHECKOUT_URL;
    process.env.NEXT_PUBLIC_LEMON_SQUEEZY_CHECKOUT_URL =
      "https://store.lemonsqueezy.com/checkout/buy/variant-123";
  });

  afterEach(() => {
    if (original === undefined) {
      delete process.env.NEXT_PUBLIC_LEMON_SQUEEZY_CHECKOUT_URL;
    } else {
      process.env.NEXT_PUBLIC_LEMON_SQUEEZY_CHECKOUT_URL = original;
    }
  });

  it("embeds the user id (and optional email) as checkout params", () => {
    const url = new URL(
      getCheckoutUrl({ userId: "user-1", email: "buyer@example.test" }),
    );
    expect(url.searchParams.get("checkout[custom][user_id]")).toBe("user-1");
    expect(url.searchParams.get("checkout[email]")).toBe("buyer@example.test");
  });

  it("throws when the checkout url env var is missing", () => {
    delete process.env.NEXT_PUBLIC_LEMON_SQUEEZY_CHECKOUT_URL;
    expect(() => getCheckoutUrl({ userId: "user-1" })).toThrow();
  });
});
