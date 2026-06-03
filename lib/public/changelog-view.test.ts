import { describe, expect, it } from "vitest";
import type { PublicPost } from "@/lib/public/changelog";
import {
  filterPostsByCategory,
  formatChangelogDate,
  getPostDate,
  groupPostsByYear,
} from "@/lib/public/changelog-view";

function makePost(overrides: Partial<PublicPost>): PublicPost {
  return {
    id: "p1",
    title: "Title",
    body: "Body",
    category: "other",
    published_at: "2026-01-01T00:00:00.000Z",
    created_at: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

describe("filterPostsByCategory", () => {
  const posts = [
    makePost({ id: "a", category: "fix" }),
    makePost({ id: "b", category: "feature" }),
    makePost({ id: "c", category: null }),
  ];

  it("returns everything for the 'all' filter", () => {
    expect(filterPostsByCategory(posts, "all")).toHaveLength(3);
  });

  it("filters by a specific category", () => {
    expect(filterPostsByCategory(posts, "fix").map((p) => p.id)).toEqual(["a"]);
  });

  it("treats a null category as 'other'", () => {
    expect(filterPostsByCategory(posts, "other").map((p) => p.id)).toEqual([
      "c",
    ]);
  });
});

describe("getPostDate", () => {
  it("prefers published_at and falls back to created_at", () => {
    expect(
      getPostDate(makePost({ published_at: "2026-05-05T00:00:00.000Z" })),
    ).toBe("2026-05-05T00:00:00.000Z");
    expect(
      getPostDate(
        makePost({
          published_at: null,
          created_at: "2026-04-04T00:00:00.000Z",
        }),
      ),
    ).toBe("2026-04-04T00:00:00.000Z");
  });
});

describe("formatChangelogDate", () => {
  it("returns a fallback for null or invalid dates", () => {
    expect(formatChangelogDate(null, "yyyy")).toBe("Unknown date");
    expect(formatChangelogDate("not-a-date", "yyyy")).toBe("Unknown date");
  });

  it("formats valid dates", () => {
    expect(formatChangelogDate("2026-03-15T00:00:00.000Z", "yyyy")).toBe(
      "2026",
    );
  });
});

describe("groupPostsByYear", () => {
  it("orders years descending and puts Unknown last", () => {
    const posts = [
      makePost({
        id: "2025",
        published_at: "2025-06-01T00:00:00.000Z",
        created_at: "2025-06-01T00:00:00.000Z",
      }),
      makePost({
        id: "2026",
        published_at: "2026-06-01T00:00:00.000Z",
        created_at: "2026-06-01T00:00:00.000Z",
      }),
      makePost({ id: "unknown", published_at: null, created_at: null }),
    ];

    expect(groupPostsByYear(posts).orderedYears).toEqual([
      "2026",
      "2025",
      "Unknown",
    ]);
  });
});
