import type { SupabaseClient } from "@supabase/supabase-js";
import slugify from "slugify";
import { MAX_SLUG_LENGTH } from "@/app/constants";
import type { Database } from "@/lib/supabase/types";

export function toProjectSlug(value: string) {
  const rawSlug = slugify(value, {
    lower: true,
    strict: true,
    trim: true,
  });

  return rawSlug.slice(0, MAX_SLUG_LENGTH);
}

export async function resolveUniqueProjectSlug(
  supabase: SupabaseClient<Database>,
  baseSlug: string,
  userId: string,
) {
  const cleanBase = toProjectSlug(baseSlug) || `project-${userId.slice(0, 8)}`;

  const { data: existingProjects, error } = await supabase
    .from("projects")
    .select("slug")
    .ilike("slug", `${cleanBase}%`);

  if (error) {
    throw new Error(error.message);
  }

  const existingSlugs = new Set(
    (existingProjects ?? []).map((row) => row.slug),
  );

  if (!existingSlugs.has(cleanBase)) {
    return cleanBase;
  }

  for (let i = 2; i < 100; i++) {
    const nextSlug = `${cleanBase}-${i}`;
    if (!existingSlugs.has(nextSlug)) {
      return nextSlug;
    }
  }

  return `${cleanBase}-${Date.now().toString().slice(-4)}`;
}
