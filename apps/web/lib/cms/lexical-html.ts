import { convertLexicalToHTML } from "@payloadcms/richtext-lexical/html";

/**
 * Convert Payload Lexical JSON to HTML.
 * Cast avoids a direct `lexical` dependency (pnpm/Vercel won't resolve transitive types).
 */
export function lexicalToHtml(content: unknown): string {
  if (!content || typeof content !== "object") return "";

  return convertLexicalToHTML({
    // Payload stores Lexical editor state; package types reference `lexical` which we don't depend on.
    data: content as never,
    disableContainer: true,
  });
}
