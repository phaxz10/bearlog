import { describe, expect, it } from "vitest";
import { sanitizeCustomCss } from "@/lib/security/sanitize-custom-css";

describe("sanitizeCustomCss", () => {
  it("returns an empty string for blank input", () => {
    expect(sanitizeCustomCss("   ")).toBe("");
  });

  it("keeps safe declarations", () => {
    const out = sanitizeCustomCss(
      ".widget { color: #112233; font-size: 14px; }",
    );
    expect(out).toContain("color");
    expect(out).toContain("#112233");
  });

  it("strips @import rules", () => {
    const out = sanitizeCustomCss(
      '@import url("https://evil.test/x.css"); .a { color: red; }',
    );
    expect(out).not.toMatch(/@import/i);
    expect(out).toContain("color");
  });

  it("strips the behavior property (legacy IE .htc vector)", () => {
    const out = sanitizeCustomCss(".a { behavior: url(x.htc); color: red; }");
    expect(out).not.toMatch(/behavior/i);
    expect(out).toContain("color");
  });

  it("strips expression() values", () => {
    const out = sanitizeCustomCss(".a { width: expression(alert(1)); }");
    expect(out).not.toMatch(/expression/i);
  });

  it("strips javascript: urls", () => {
    const out = sanitizeCustomCss(
      ".a { background: url(javascript:alert(1)); }",
    );
    expect(out).not.toMatch(/javascript:/i);
  });

  it("does not throw on malformed input", () => {
    expect(() => sanitizeCustomCss("}{ this is not css ;;")).not.toThrow();
  });
});
