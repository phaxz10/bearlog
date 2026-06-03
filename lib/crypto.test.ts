import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { decrypt, encrypt } from "@/lib/crypto";

const VALID_KEY = `${"0".repeat(63)}1`; // 64 hex chars = 256-bit key

describe("crypto (AES-256-GCM BYOK)", () => {
  let originalKey: string | undefined;

  beforeEach(() => {
    originalKey = process.env.ENCRYPTION_KEY;
    process.env.ENCRYPTION_KEY = VALID_KEY;
  });

  afterEach(() => {
    if (originalKey === undefined) {
      delete process.env.ENCRYPTION_KEY;
    } else {
      process.env.ENCRYPTION_KEY = originalKey;
    }
  });

  it("round-trips plaintext through encrypt/decrypt", () => {
    const secret = "re_test_some_provider_api_key_value";
    expect(decrypt(encrypt(secret))).toBe(secret);
  });

  it("produces an iv:tag:ciphertext envelope of hex segments", () => {
    const parts = encrypt("hello").split(":");
    expect(parts).toHaveLength(3);
    for (const part of parts) {
      expect(part).toMatch(/^[0-9a-f]+$/);
    }
  });

  it("uses a random IV so ciphertext differs each time", () => {
    expect(encrypt("hello")).not.toBe(encrypt("hello"));
  });

  it("rejects tampered ciphertext via the GCM auth tag", () => {
    const [iv, tag, data] = encrypt("hello").split(":");
    const flipped = data.slice(0, -1) + (data.endsWith("0") ? "1" : "0");
    expect(() => decrypt(`${iv}:${tag}:${flipped}`)).toThrow();
  });

  it("throws on a malformed envelope", () => {
    expect(() => decrypt("not-a-valid-value")).toThrow();
  });

  it("throws when the key is missing", () => {
    delete process.env.ENCRYPTION_KEY;
    expect(() => encrypt("hello")).toThrow();
  });

  it("throws when the key is not 64 hex chars", () => {
    process.env.ENCRYPTION_KEY = "tooshort";
    expect(() => encrypt("hello")).toThrow();
  });
});
