import { describe, expect, it } from "vitest";
import { isBlockedUrl } from "./ssrf";

describe("isBlockedUrl", () => {
  it("allows public HTTPS URLs", () => {
    expect(isBlockedUrl("https://example.com/docs")).toBe(false);
    expect(isBlockedUrl("http://www.google.com")).toBe(false);
  });

  it("blocks localhost and loopback hostnames", () => {
    expect(isBlockedUrl("http://localhost/admin")).toBe(true);
    expect(isBlockedUrl("http://127.0.0.1/secret")).toBe(true);
    expect(isBlockedUrl("http://[::1]/")).toBe(true);
    expect(isBlockedUrl("http://app.localhost/")).toBe(true);
  });

  it("blocks private and link-local IPv4 ranges", () => {
    expect(isBlockedUrl("http://10.0.0.1/internal")).toBe(true);
    expect(isBlockedUrl("http://172.16.0.1/internal")).toBe(true);
    expect(isBlockedUrl("http://192.168.1.50/internal")).toBe(true);
    expect(isBlockedUrl("http://169.254.169.254/latest/meta-data")).toBe(true);
    expect(isBlockedUrl("http://0.0.0.0/")).toBe(true);
  });

  it("blocks cloud metadata hostnames", () => {
    expect(isBlockedUrl("http://metadata.google.internal/computeMetadata/v1/")).toBe(true);
    expect(isBlockedUrl("http://metadata.goog/")).toBe(true);
  });

  it("blocks non-http(s) schemes and invalid URLs", () => {
    expect(isBlockedUrl("file:///etc/passwd")).toBe(true);
    expect(isBlockedUrl("not-a-url")).toBe(true);
  });
});
