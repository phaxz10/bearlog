import type { MetadataRoute } from "next";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://bearlog.app";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseEntries: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/pricing`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];

  try {
    const supabase = getSupabaseAdmin();
    const { data: projects, error } = await supabase
      .from("projects")
      .select("slug, created_at")
      .eq("is_private", false)
      .order("created_at", { ascending: false });

    if (error) {
      return baseEntries;
    }

    const projectEntries: MetadataRoute.Sitemap = (projects ?? []).map(
      (project) => ({
        url: `${siteUrl}/u/${project.slug}`,
        changeFrequency: "daily",
        priority: 0.7,
        lastModified: project.created_at ?? undefined,
      }),
    );

    return [...baseEntries, ...projectEntries];
  } catch {
    return baseEntries;
  }
}
