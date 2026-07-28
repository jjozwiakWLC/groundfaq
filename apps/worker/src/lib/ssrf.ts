const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "metadata.google.internal",
  "metadata.goog",
]);

function parseIpv4Octets(host: string): number[] | null {
  const parts = host.split(".");
  if (parts.length !== 4) return null;
  const octets = parts.map((part) => Number(part));
  if (octets.some((octet) => !Number.isInteger(octet) || octet < 0 || octet > 255)) {
    return null;
  }
  return octets;
}

function isPrivateOrLinkLocalIpv4(host: string): boolean {
  const octets = parseIpv4Octets(host);
  if (!octets) return false;
  const [a, b] = octets;
  if (a === 10) return true;
  if (a === 127) return true;
  if (a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  return false;
}

function normalizeHostname(hostname: string): string {
  const lower = hostname.toLowerCase();
  if (lower.startsWith("[") && lower.endsWith("]")) {
    return lower.slice(1, -1);
  }
  return lower;
}

/**
 * Returns true when the URL hostname resolves to a blocked SSRF target
 * (localhost, loopback, private/link-local IPv4, cloud metadata hosts).
 */
export function isBlockedUrl(url: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return true;
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return true;
  }

  const hostname = normalizeHostname(parsed.hostname);
  if (!hostname) return true;

  if (BLOCKED_HOSTNAMES.has(hostname)) return true;
  if (hostname === "127.0.0.1" || hostname === "::1" || hostname === "0.0.0.0") return true;
  if (hostname.endsWith(".localhost")) return true;

  if (isPrivateOrLinkLocalIpv4(hostname)) return true;

  return false;
}

export function assertUrlAllowed(url: string): void {
  if (isBlockedUrl(url)) {
    throw new Error("URL is not allowed");
  }
}
