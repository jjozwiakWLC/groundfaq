import { Prose } from "@/components/site/Prose";
import { lexicalToHtml } from "@/lib/cms/lexical-html";

export function RichTextContent({ content }: { content: unknown }) {
  const html = lexicalToHtml(content);

  if (!html.trim()) return null;

  return <Prose html={html} />;
}
