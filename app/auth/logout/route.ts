import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase/server";

async function signOutAndRedirect(request: Request) {
  const requestUrl = new URL(request.url);
  const supabase = await getSupabaseServer();
  await supabase.auth.signOut();

  return NextResponse.redirect(new URL("/auth/login", requestUrl.origin));
}

export async function GET(request: Request) {
  return signOutAndRedirect(request);
}

export async function POST(request: Request) {
  return signOutAndRedirect(request);
}
