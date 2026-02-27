import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://bearlog.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/pricing", "/u/"],
      disallow: [
        "/api",
        "/api/",
        "/auth",
        "/auth/",
        "/dashboard",
        "/dashboard/",
        "/onboarding",
        "/onboarding/",
        "/subscribe",
        "/subscribe/",
        "/unsubscribe",
        "/unsubscribe/",
      ],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
