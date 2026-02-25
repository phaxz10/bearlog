import { type NextRequest, NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(
      new URL("/auth/login?error=missing_code", requestUrl.origin),
    );
  }

  const supabase = await getSupabaseServer();
  const { error: exchangeError } =
    await supabase.auth.exchangeCodeForSession(code);

  if (exchangeError) {
    return NextResponse.redirect(
      new URL(
        `/auth/login?error=${encodeURIComponent(exchangeError.message)}`,
        requestUrl.origin,
      ),
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(
      new URL("/auth/login?error=user_not_found", requestUrl.origin),
    );
  }

  const { data: existingAppUser, error: appUserLookupError } = await supabase
    .from("users")
    .select("id, onboarding_completed")
    .eq("id", user.id)
    .maybeSingle();

  if (appUserLookupError) {
    return NextResponse.redirect(
      new URL(
        `/auth/login?error=${encodeURIComponent(appUserLookupError.message)}`,
        requestUrl.origin,
      ),
    );
  }

  let onboardingCompleted = existingAppUser?.onboarding_completed ?? false;

  if (!existingAppUser) {
    const userEmail = user.email;
    if (!userEmail) {
      return NextResponse.redirect(
        new URL("/auth/login?error=missing_email", requestUrl.origin),
      );
    }

    const metadata = user.user_metadata ?? {};
    const fullName =
      typeof metadata.full_name === "string"
        ? metadata.full_name
        : typeof metadata.name === "string"
          ? metadata.name
          : null;
    const avatarUrl =
      typeof metadata.avatar_url === "string"
        ? metadata.avatar_url
        : typeof metadata.picture === "string"
          ? metadata.picture
          : null;

    const { data: createdAppUser, error: createAppUserError } = await supabase
      .from("users")
      .insert({
        id: user.id,
        email: userEmail,
        full_name: fullName,
        avatar_url: avatarUrl,
        onboarding_completed: false,
      })
      .select("onboarding_completed")
      .single();

    if (createAppUserError) {
      return NextResponse.redirect(
        new URL(
          `/auth/login?error=${encodeURIComponent(createAppUserError.message)}`,
          requestUrl.origin,
        ),
      );
    }

    onboardingCompleted = createdAppUser.onboarding_completed ?? false;
  }

  let destination = "/onboarding";

  if (onboardingCompleted) {
    const { data: firstProject } = await supabase
      .from("projects")
      .select("slug")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    destination = firstProject?.slug
      ? `/dashboard/${firstProject.slug}`
      : "/dashboard";
  }

  return NextResponse.redirect(new URL(destination, requestUrl.origin));
}
