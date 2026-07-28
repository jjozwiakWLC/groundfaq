import { describe, expect, it } from "vitest";
import { sha256Hex } from "./hash";

describe("sha256Hex", () => {
  it("matches a known sha256 vector", () => {
    expect(sha256Hex("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
    );
  });

  it("is deterministic for the same input", () => {
    expect(sha256Hex("hello world")).toBe(sha256Hex("hello world"));
  });

  it("differs for different input", () => {
    expect(sha256Hex("hello world")).not.toBe(sha256Hex("hello world!"));
  });

  it("hashes the empty string", () => {
    expect(sha256Hex("")).toBe(
      "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
    );
  });
});
