import { describe, expect, it } from "vitest";
import { canUseFeature, isProUser } from "@/lib/billing/entitlements";

describe("isProUser", () => {
  it("is true only when is_pro is exactly true", () => {
    expect(isProUser({ is_pro: true })).toBe(true);
    expect(isProUser({ is_pro: false })).toBe(false);
    expect(isProUser(null)).toBe(false);
    expect(isProUser(undefined)).toBe(false);
  });
});

describe("canUseFeature", () => {
  it("grants pro features to pro users", () => {
    expect(canUseFeature({ is_pro: true }, "email_notifications")).toBe(true);
    expect(canUseFeature({ is_pro: true }, "custom_domain")).toBe(true);
  });

  it("denies pro features to free and anonymous users", () => {
    expect(canUseFeature({ is_pro: false }, "remove_branding")).toBe(false);
    expect(canUseFeature(null, "widget_custom_css")).toBe(false);
  });
});
