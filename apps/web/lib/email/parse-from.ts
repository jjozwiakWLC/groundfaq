export function parseFromAddress(from: string): { email: string; name?: string } {
  const trimmed = from.trim();
  const match = trimmed.match(/^(.*?)\s*<([^>]+)>\s*$/);
  if (match) {
    const name = match[1]!.trim().replace(/^["']|["']$/g, "");
    return { email: match[2]!.trim(), name: name || undefined };
  }
  return { email: trimmed };
}
