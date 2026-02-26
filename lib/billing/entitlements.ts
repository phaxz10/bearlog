import type { Database } from "@/lib/supabase/types";

export type AppUser = Database["public"]["Tables"]["users"]["Row"];

export type ProFeatureKey =
  | "email_notifications"
  | "widget_custom_css"
  | "custom_domain"
  | "subscriber_export"
  | "remove_branding";

export function isProUser(user: Pick<AppUser, "is_pro"> | null | undefined) {
  return user?.is_pro === true;
}

export function canUseFeature(
  user: Pick<AppUser, "is_pro"> | null | undefined,
  feature: ProFeatureKey,
) {
  void feature;
  return isProUser(user);
}
