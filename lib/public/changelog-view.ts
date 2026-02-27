import { format } from "date-fns";
import type { Metadata } from "next";
import type {
  ChangelogCategoryFilter,
  PublicPost,
  PublicProject,
} from "@/lib/public/changelog";

const missingProjectMetadata: Metadata = {
  title: "Changelog not found",
  description: "The requested changelog page does not exist.",
  robots: {
    index: false,
    follow: false,
  },
};

const missingPostMetadata: Metadata = {
  title: "Changelog post not found",
  description: "The requested changelog post does not exist.",
  robots: {
    index: false,
    follow: false,
  },
};

export function getMissingProjectMetadata() {
  return missingProjectMetadata;
}

export function getMissingPostMetadata() {
  return missingPostMetadata;
}

export function getProjectChangelogMetadata(project: PublicProject): Metadata {
  const description =
    project.description?.trim() ||
    `Product updates and release notes for ${project.name}.`;

  return {
    title: `${project.name} Changelog`,
    description,
    alternates: {
      canonical: `/u/${project.slug}`,
    },
    openGraph: {
      type: "website",
      title: `${project.name} Changelog`,
      description,
      url: `/u/${project.slug}`,
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.name} Changelog`,
      description,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export function getPostChangelogMetadata(
  project: PublicProject,
  post: PublicPost,
): Metadata {
  const description =
    post.body?.slice(0, 180) || `Read the latest update from ${project.name}.`;

  return {
    title: `${post.title} | ${project.name} Changelog`,
    description,
    alternates: {
      canonical: `/u/${project.slug}/posts/${post.id}`,
    },
    openGraph: {
      type: "article",
      title: `${post.title} | ${project.name} Changelog`,
      description,
      url: `/u/${project.slug}/posts/${post.id}`,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export function getPostDate(post: PublicPost) {
  return post.published_at ?? post.created_at;
}

export function formatChangelogDate(value: string | null, dateFormat: string) {
  if (!value) {
    return "Unknown date";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return format(date, dateFormat);
}

export function getPostYear(post: PublicPost) {
  const value = getPostDate(post);

  if (!value) {
    return "Unknown";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown";
  }

  return String(date.getUTCFullYear());
}

export function filterPostsByCategory(
  posts: PublicPost[],
  activeCategory: ChangelogCategoryFilter,
) {
  if (activeCategory === "all") {
    return posts;
  }

  return posts.filter((post) => (post.category ?? "other") === activeCategory);
}

export function groupPostsByYear(posts: PublicPost[]) {
  const groupedByYear = posts.reduce<Record<string, PublicPost[]>>(
    (acc, post) => {
      const year = getPostYear(post);

      if (!acc[year]) {
        acc[year] = [];
      }

      acc[year].push(post);

      return acc;
    },
    {},
  );

  const orderedYears = Object.keys(groupedByYear).sort((a, b) => {
    if (a === "Unknown") {
      return 1;
    }

    if (b === "Unknown") {
      return -1;
    }

    return Number(b) - Number(a);
  });

  return { groupedByYear, orderedYears };
}
