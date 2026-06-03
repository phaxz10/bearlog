import { describe, expect, it } from "vitest";
import { MAX_SLUG_LENGTH } from "@/app/constants";
import { toProjectSlug } from "@/lib/projects/slug";

describe("toProjectSlug", () => {
  it("lowercases and hyphenates words", () => {
    expect(toProjectSlug("My New Project")).toBe("my-new-project");
  });

  it("strips punctuation", () => {
    expect(toProjectSlug("Hello, World!")).toBe("hello-world");
  });

  it("returns an empty string when nothing is slug-able", () => {
    expect(toProjectSlug("!!!")).toBe("");
  });

  it("caps length at MAX_SLUG_LENGTH", () => {
    expect(toProjectSlug("a".repeat(200)).length).toBeLessThanOrEqual(
      MAX_SLUG_LENGTH,
    );
  });
});
