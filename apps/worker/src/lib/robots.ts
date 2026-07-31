/**
 * Minimal robots.txt parser for GroundFAQ crawler.
 * Respects `User-agent: *` Disallow/Allow rules (longest match wins for Allow).
 */

export type RobotsRules = {
  disallows: string[];
  allows: string[];
};

export function parseRobotsTxt(body: string): RobotsRules {
  const lines = body.split(/\r?\n/).map((l) => l.trim());
  const disallows: string[] = [];
  const allows: string[] = [];
  let inStar = false;

  for (const line of lines) {
    if (!line || line.startsWith("#")) continue;
    const colon = line.indexOf(":");
    if (colon === -1) continue;
    const key = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();

    if (key === "user-agent") {
      inStar = value === "*";
      continue;
    }
    if (!inStar) continue;
    if (key === "disallow") {
      // Empty Disallow means "allow all" for this agent — ignore.
      if (value) disallows.push(value);
    } else if (key === "allow" && value) {
      allows.push(value);
    }
  }

  return { disallows, allows };
}

export function isPathAllowedByRobots(pathname: string, rules: RobotsRules): boolean {
  const path = pathname.startsWith("/") ? pathname : `/${pathname}`;

  let bestDisallow = "";
  for (const rule of rules.disallows) {
    if (path.startsWith(rule) && rule.length >= bestDisallow.length) {
      bestDisallow = rule;
    }
  }

  let bestAllow = "";
  for (const rule of rules.allows) {
    if (path.startsWith(rule) && rule.length >= bestAllow.length) {
      bestAllow = rule;
    }
  }

  if (!bestDisallow) return true;
  if (bestAllow.length > bestDisallow.length) return true;
  return false;
}

export async function fetchRobotsRules(
  origin: string,
  fetchFn: typeof fetch = fetch
): Promise<RobotsRules> {
  try {
    const res = await fetchFn(new URL("/robots.txt", origin).toString(), {
      headers: { "User-Agent": "GroundFAQBot/1.0 (+https://groundfaq.app)" },
      redirect: "follow",
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) return { disallows: [], allows: [] };
    const text = await res.text();
    return parseRobotsTxt(text);
  } catch {
    // Missing/unreachable robots.txt → allow crawl (common for small sites).
    return { disallows: [], allows: [] };
  }
}

export function filterUrlsByRobots(urls: string[], rules: RobotsRules): string[] {
  return urls.filter((raw) => {
    try {
      const path = new URL(raw).pathname || "/";
      return isPathAllowedByRobots(path, rules);
    } catch {
      return false;
    }
  });
}
