import { redirect } from "next/navigation";
import { getSupabaseServer } from "@/lib/supabase/server";

export async function requireUser() {
  const supabase = await getSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const appUser = await supabase
    .from("users")
    .select("*")
    .eq("id", user?.id)
    .maybeSingle();

  if (!appUser.data) {
    redirect("/auth/login");
  }

  return { supabase, user: appUser.data };
}
