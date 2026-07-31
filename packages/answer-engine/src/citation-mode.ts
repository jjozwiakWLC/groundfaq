export type CitationMode = "off" | "collapsed" | "inline_collapsed";

export const CITATION_MODES: readonly CitationMode[] = [
  "off",
  "collapsed",
  "inline_collapsed",
];

export function isCitationMode(value: string): value is CitationMode {
  return (CITATION_MODES as readonly string[]).includes(value);
}
