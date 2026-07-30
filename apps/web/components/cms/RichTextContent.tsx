import { convertLexicalToHTML } from "@payloadcms/richtext-lexical/html";
import type { SerializedEditorState } from "lexical";

import { Prose } from "@/components/site/Prose";

export function RichTextContent({ content }: { content: unknown }) {
  if (!content || typeof content !== "object") return null;

  const html = convertLexicalToHTML({
    data: content as SerializedEditorState,
    disableContainer: true,
  });

  if (!html.trim()) return null;

  return <Prose html={html} />;
}
