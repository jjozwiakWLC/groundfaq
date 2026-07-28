import { describe, expect, it } from "vitest";
import { extractMainText, extractSameHostLinks } from "./html-extract";

const FIXTURE_HTML = `
<!doctype html>
<html>
  <head><title>Acme Support</title></head>
  <body>
    <header><nav><a href="/pricing">Pricing</a></nav></header>
    <main>
      <h1>Getting started</h1>
      <p>Acme widgets ship within two business days.</p>
      <a href="/faq">Read the FAQ</a>
      <a href="https://other.com/partner">Partner site</a>
      <a href="/brochure.pdf">Download brochure</a>
    </main>
    <footer>Copyright</footer>
    <script>console.log("ignored");</script>
  </body>
</html>
`;

describe("extractMainText", () => {
  it("prefers <main> content and strips nav/footer/script noise", () => {
    const { title, text } = extractMainText(FIXTURE_HTML);
    expect(title).toBe("Acme Support");
    expect(text).toContain("Acme widgets ship within two business days.");
    expect(text).not.toContain("Pricing");
    expect(text).not.toContain("Copyright");
    expect(text).not.toContain("console.log");
  });
});

describe("extractSameHostLinks", () => {
  it("returns only same-host, crawlable page links", () => {
    const links = extractSameHostLinks(FIXTURE_HTML, "https://example.com/support");
    expect(links).toContain("https://example.com/pricing");
    expect(links).toContain("https://example.com/faq");
    expect(links).not.toContain("https://other.com/partner");
    expect(links.some((link) => link.endsWith(".pdf"))).toBe(false);
  });
});
