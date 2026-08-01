/**
 * Seeds GroundFAQ Payload CMS with EN marketing pages, blog posts, and site settings.
 *
 * Usage:
 *   pnpm seed:cms
 *
 * Requires Postgres (PAYLOAD_DATABASE_URL / DATABASE_URL) and PAYLOAD_SECRET.
 * Optional: PAYLOAD_SEED_EMAIL, PAYLOAD_SEED_PASSWORD (local defaults below).
 */
import { convertMarkdownToLexical, editorConfigFactory } from "@payloadcms/richtext-lexical";
import type { SanitizedServerEditorConfig } from "@payloadcms/richtext-lexical";
import { getPayload, type Payload } from "payload";

import config from "../payload.config";

const DEFAULT_SEED_EMAIL = "admin@groundfaq.local";
const DEFAULT_SEED_PASSWORD = "changeme-admin";

type LocaleMap = { en: string };

let editorConfig: SanitizedServerEditorConfig | undefined;

/** EN-only seed helper — second arg kept optional so call sites can drop PL gradually. */
function loc(en: string, _pl?: string): LocaleMap {
  return { en };
}

function cta(label: LocaleMap, href: string) {
  return { label, href };
}

function richTextMarkdown(en: string, _pl?: string) {
  return {
    en: convertMarkdownToLexical({
      editorConfig: editorConfig!,
      markdown: en.trim(),
    }),
  };
}

/** Shared Free / Starter / Growth cards — keep in sync with `lib/plans.ts`. */
function pricingPlans() {
  return [
    {
      name: loc("Free", "Darmowy"),
      price: "0",
      period: "/month",
      description: loc(
        "Prove GroundFAQ on one site before you pay",
        "Sprawdź GroundFAQ na jednej stronie, zanim zapłacisz"
      ),
      features: [
        { feature: loc("50 messages / month", "50 wiadomości / mies.") },
        { feature: loc("1 URL source · 25 pages / crawl", "1 źródło URL · 25 stron / crawl") },
        { feature: loc("1 file source (PDF/DOCX/TXT)", "1 źródło plikowe (PDF/DOCX/TXT)") },
        { feature: loc("Cited answers + lead capture", "Cytaty + przechwytywanie leadów") },
      ],
      cta: cta(loc("Start free", "Zacznij za darmo"), "/register"),
      highlighted: false,
    },
    {
      name: loc("Starter", "Starter"),
      price: "49",
      period: "/month",
      description: loc(
        "For teams running FAQ chat on real traffic",
        "Dla zespołów z FAQ-chatem na prawdziwym ruchu"
      ),
      features: [
        { feature: loc("5,000 messages / month", "5 000 wiadomości / mies.") },
        { feature: loc("5 URL + 5 file sources", "5 źródeł URL + 5 plików") },
        { feature: loc("100 pages / crawl", "100 stron / crawl") },
        { feature: loc("Lead capture + knowledge gaps", "Leady + luki w wiedzy") },
        { feature: loc("Email support", "Wsparcie e-mail") },
      ],
      cta: cta(loc("Get started", "Wybierz plan"), "/register"),
      highlighted: true,
    },
    {
      name: loc("Growth", "Growth"),
      price: "149",
      period: "/month",
      description: loc(
        "Higher volume, more sources, priority support",
        "Większy wolumen, więcej źródeł, priorytetowe wsparcie"
      ),
      features: [
        { feature: loc("Unlimited messages", "Nielimitowane wiadomości") },
        { feature: loc("50 URL + 50 file sources", "50 źródeł URL + 50 plików") },
        { feature: loc("500 pages / crawl", "500 stron / crawl") },
        { feature: loc("Weekly gaps digest", "Tygodniowy digest luk") },
        { feature: loc("Priority support", "Priorytetowe wsparcie") },
      ],
      cta: cta(loc("Start Growth", "Wybierz Growth"), "/register"),
      highlighted: false,
    },
  ];
}

const PROMISE = loc(
  "Turn unanswered questions into leads — without invented AI answers.",
  "Zamień pytania bez odpowiedzi w leady — bez zmyślonych odpowiedzi AI."
);

const SUPPORT = loc(
  "GroundFAQ answers only from your sources, shows proof and status. When it does not know — it captures contact instead of guessing.",
  "GroundFAQ odpowiada tylko z Twoich źródeł, pokazuje dowód i status. Gdy nie wie — zbiera kontakt zamiast zgadywać."
);

function siteSettingsData() {
  return {
    brandName: loc("GroundFAQ", "GroundFAQ"),
    nav: [
      {
        label: loc("Features", "Funkcje"),
        href: "/features",
      },
      {
        label: loc("How it works", "Jak to działa"),
        href: "/how-it-works",
      },
      {
        label: loc("Pricing", "Cennik"),
        href: "/pricing",
      },
      {
        label: loc("Demo", "Demo"),
        href: "/demo",
      },
      {
        label: loc("Blog", "Blog"),
        href: "/blog",
      },
    ],
    footerColumns: [
      {
        title: loc("Product", "Produkt"),
        links: [
          { label: loc("Features", "Funkcje"), href: "/features" },
          { label: loc("How it works", "Jak to działa"), href: "/how-it-works" },
          { label: loc("Pricing", "Cennik"), href: "/pricing" },
          { label: loc("Demo", "Demo"), href: "/demo" },
        ],
      },
      {
        title: loc("Resources", "Zasoby"),
        links: [
          { label: loc("Blog", "Blog"), href: "/blog" },
          { label: loc("Security", "Bezpieczeństwo"), href: "/security" },
        ],
      },
      {
        title: loc("Company", "Firma"),
        links: [
          { label: loc("About", "O nas"), href: "/about" },
          { label: loc("Contact", "Kontakt"), href: "/contact" },
        ],
      },
      {
        title: loc("Legal", "Prawne"),
        links: [
          { label: loc("Privacy", "Prywatność"), href: "/privacy" },
          { label: loc("Terms", "Regulamin"), href: "/terms" },
        ],
      },
    ],
    defaultSeo: {
      metaTitle: loc(
        "GroundFAQ — FAQ chat that cites your sources",
        "GroundFAQ — Chat FAQ z cytatami ze źródeł"
      ),
      metaDescription: SUPPORT,
    },
  };
}

function homePage() {
  return {
    title: loc("GroundFAQ", "GroundFAQ"),
    seo: {
      metaTitle: loc(
        "GroundFAQ — FAQ chat that cites your sources (not invents)",
        "GroundFAQ — Chat FAQ z cytatami ze źródeł (bez zmyślania)"
      ),
      metaDescription: SUPPORT,
    },
    sections: [
      {
        blockType: "hero" as const,
        headline: PROMISE,
        subcopy: SUPPORT,
        primaryCta: cta(
          loc("Start free — 50 messages", "Zacznij za darmo — 50 wiadomości"),
          "/register"
        ),
        secondaryCta: cta(loc("Try live demo", "Wypróbuj live"), "#live-demo"),
        showLiveChat: true,
      },
      {
        blockType: "proofPanel" as const,
        heading: loc(
          "Citations in every reply. Zero fluff.",
          "Cytaty w każdej odpowiedzi. Zero ściemy."
        ),
        subcopy: loc(
          "See the product UI: confirmed answers link back to your pages. Partial and unknown stay honest — and unknown can become a lead.",
          "Zobacz UI produktu: potwierdzone odpowiedzi linkują do Twoich stron. Częściowe i nieznane zostają uczciwe — a nieznane może stać się leadem."
        ),
        items: [
          {
            status: "confirmed",
            label: loc("Confirmed", "Potwierdzone"),
            title: loc("Cited from your sources", "Z cytatem ze źródeł"),
            body: loc(
              "Strong matches answer with links back to the exact page or paragraph.",
              "Silne dopasowanie = odpowiedź z linkiem do konkretnej strony lub akapitu."
            ),
          },
          {
            status: "partial",
            label: loc("Partial", "Częściowe"),
            title: loc("Honest confidence", "Uczciwa pewność"),
            body: loc(
              "Incomplete coverage is labeled — no false certainty for pricing or policy.",
              "Niepełne pokrycie jest oznaczone — bez fałszywej pewności przy cenach i politykach."
            ),
          },
          {
            status: "unknown",
            label: loc("Unknown", "Nieznane"),
            title: loc("Becomes a lead", "Staje się leadem"),
            body: loc(
              "Instead of inventing, GroundFAQ offers a contact form. Marketing gets the question.",
              "Zamiast wymyślać, GroundFAQ pokazuje formularz. Marketing dostaje pytanie."
            ),
          },
        ],
      },
      {
        blockType: "featureGrid" as const,
        heading: loc("Built for marketing that owns the site chat", "Dla marketingu, który odpowiada za chat na stronie"),
        items: [
          {
            title: loc("Fewer repeat tickets", "Mniej powtarzalnych ticketów"),
            body: loc(
              "Deflect FAQ traffic with answers grounded in what you already published.",
              "Odciąż FAQ ruchem odpowiedzi opartych na tym, co już publikujesz."
            ),
            iconKey: "citations",
          },
          {
            title: loc("Leads from knowledge gaps", "Leady z luk w wiedzy"),
            body: loc(
              "Every unknown captures contact — then you close the gap in one click: AI drafts the answer from your sources, you approve, the widget answers it from then on.",
              "Każde „nieznane” zbiera kontakt — a lukę zamykasz jednym klikiem: AI szkicuje odpowiedź z Twoich źródeł, Ty zatwierdzasz, widget odpowiada od tej pory."
            ),
            iconKey: "leads",
          },
          {
            title: loc("Trust you can show", "Zaufanie, które widać"),
            body: loc(
              "Citations and statuses make AI feel accountable to your brand — and to Ads visitors.",
              "Cytaty i statusy sprawiają, że AI wygląda na odpowiedzialne wobec marki — i ruchu z Ads."
            ),
            iconKey: "strict",
          },
        ],
      },
      {
        blockType: "steps" as const,
        heading: loc("Live in three steps", "Działa w trzech krokach"),
        items: [
          {
            title: loc("Add your URL or PDFs", "Dodaj URL lub PDF-y"),
            body: loc(
              "Index the site and docs you already trust.",
              "Zindeksuj stronę i dokumenty, którym już ufasz."
            ),
          },
          {
            title: loc("Paste one script tag", "Wklej jeden skrypt"),
            body: loc(
              "Embed the widget. Brand it in settings. Go live.",
              "Osadź widget. Dopasuj branding w ustawieniach. Odpal."
            ),
          },
          {
            title: loc("Answer or capture", "Odpowiedz albo zbierz lead"),
            body: loc(
              "Visitors get cited answers — or leave contact when you do not cover the topic yet.",
              "Odwiedzający dostają odpowiedzi z cytatami — albo kontakt, gdy temat nie jest jeszcze pokryty."
            ),
          },
        ],
      },
      {
        blockType: "freemiumCallout" as const,
        heading: loc(
          "Free: 50 messages / month. Embed, test, then upgrade.",
          "Darmowy: 50 wiadomości / miesiąc. Wrzuć, przetestuj, potem upgrade."
        ),
        body: loc(
          "No credit card to start. Hit the limit when traffic grows — that is the signal to move to Starter or Growth.",
          "Bez karty na start. Limit poczujesz, gdy urośnie ruch — to sygnał na Starter lub Growth."
        ),
        primaryCta: cta(
          loc("Create free account", "Załóż darmowe konto"),
          "/register"
        ),
      },
      {
        blockType: "pricing" as const,
        heading: loc("Simple pricing", "Prosty cennik"),
        plans: pricingPlans(),
      },
      {
        blockType: "ctaBand" as const,
        heading: loc(
          "Try the live demo, then put GroundFAQ on your site.",
          "Wypróbuj live demo, potem wrzuć GroundFAQ na swoją stronę."
        ),
        subcopy: loc(
          "Start free — 50 messages / month. No credit card.",
          "Zacznij za darmo — 50 wiadomości / miesiąc. Bez karty."
        ),
        primaryCta: cta(
          loc("Start free — 50 messages", "Zacznij za darmo — 50 wiadomości"),
          "/register"
        ),
        secondaryCta: cta(loc("Try live demo", "Wypróbuj live"), "#live-demo"),
      },
    ],
  };
}

function featuresPage() {
  return {
    title: loc("Features", "Funkcje"),
    seo: {
      metaTitle: loc(
        "Features — Citations, leads & knowledge gaps | GroundFAQ",
        "Funkcje — Cytaty, leady i luki w wiedzy | GroundFAQ"
      ),
      metaDescription: loc(
        "GroundFAQ features: source-grounded answers, inline citations, lead capture on unknown, knowledge gaps, and a one-script widget.",
        "Funkcje GroundFAQ: odpowiedzi ze źródeł, cytaty, lead przy nieznanym, luki w wiedzy i widget jednym skryptem."
      ),
    },
    sections: [
      {
        blockType: "hero" as const,
        headline: loc(
          "FAQ chat built for trust — not for guessing",
          "Chat FAQ zbudowany pod zaufanie — nie pod zgadywanie"
        ),
        subcopy: loc(
          "Every capability exists to keep answers honest: cite your pages, label uncertainty, and turn gaps into leads or content briefs.",
          "Każda funkcja trzyma odpowiedzi w ryzach: cytuj strony, oznaczaj niepewność i zamieniaj luki w leady albo briefy contentowe."
        ),
        primaryCta: cta(loc("Start free", "Zacznij za darmo"), "/register"),
        secondaryCta: cta(loc("See demo", "Zobacz demo"), "/demo"),
        showLiveChat: false,
      },
      {
        blockType: "featureGrid" as const,
        heading: loc("What you get", "Co dostajesz"),
        items: [
          {
            title: loc("Source-grounded answers", "Odpowiedzi oparte na źródłach"),
            body: loc(
              "Replies use only pages and files you indexed — not the open web, not inventing prices or policies.",
              "Odpowiedzi tylko z zindeksowanych stron i plików — nie z otwartej sieci, bez wymyślania cen i polityk."
            ),
            iconKey: "sources",
          },
          {
            title: loc("Inline citations", "Cytaty w treści"),
            body: loc(
              "Visitors click through to the exact URL behind a claim. Ads traffic sees proof, not a black-box answer.",
              "Odwiedzający klikają w URL stojący za twierdzeniem. Ruch z Ads widzi dowód, nie czarną skrzynkę."
            ),
            iconKey: "citations",
          },
          {
            title: loc("Confirmed · Partial · Unknown", "Potwierdzone · Częściowe · Nieznane"),
            body: loc(
              "Status labels keep confidence honest. Partial and unknown never look like full certainty.",
              "Statusy trzymają pewność w ryzach. Częściowe i nieznane nigdy nie udają pełnej pewności."
            ),
            iconKey: "strict",
          },
          {
            title: loc("Lead capture on unknown", "Lead przy nieznanym"),
            body: loc(
              "When coverage is missing, GroundFAQ offers contact — name, email, and the original question for follow-up.",
              "Gdy brakuje pokrycia, GroundFAQ zbiera kontakt — imię, e-mail i oryginalne pytanie do follow-upu."
            ),
            iconKey: "leads",
          },
          {
            title: loc("Close gaps in one click", "Zamykaj luki jednym klikiem"),
            body: loc(
              "Unanswered questions cluster by intent. Draft the answer with AI from your own sources, edit, publish — the widget answers it immediately.",
              "Pytania bez odpowiedzi grupują się intencjami. Wygeneruj odpowiedź AI z własnych źródeł, edytuj, publikuj — widget odpowiada od razu."
            ),
            iconKey: "sources",
          },
          {
            title: loc("One-script widget", "Widget jednym skryptem"),
            body: loc(
              "Embed on any site, match brand colors, go live after indexing — no custom chat stack to maintain.",
              "Osadź na dowolnej stronie, dopasuj kolory, odpal po indeksacji — bez własnego stacku czatu."
            ),
            iconKey: "widget",
          },
        ],
      },
      {
        blockType: "ctaBand" as const,
        heading: loc("Ready to answer with proof?", "Gotowy odpowiadać z dowodem?"),
        subcopy: loc(
          "Free includes 50 messages / month. Index a URL, paste the script, test on your site.",
          "Darmowy plan: 50 wiadomości / miesiąc. Zindeksuj URL, wklej skrypt, przetestuj na swojej stronie."
        ),
        primaryCta: cta(loc("Start free", "Zacznij za darmo"), "/register"),
        secondaryCta: cta(loc("Try live demo", "Wypróbuj demo"), "/demo"),
      },
    ],
  };
}

function howItWorksPage() {
  return {
    title: loc("How it works", "Jak to działa"),
    seo: {
      metaTitle: loc(
        "How GroundFAQ works — Index, embed, answer with proof",
        "Jak działa GroundFAQ — Indeksuj, osadź, odpowiadaj z dowodem"
      ),
      metaDescription: loc(
        "Connect your site or PDFs, paste one script tag, and let visitors get cited FAQ answers — or leave a lead when coverage is missing.",
        "Podłącz stronę lub PDF-y, wklej jeden skrypt i dawaj odpowiedzi FAQ z cytatem — albo lead, gdy brakuje pokrycia."
      ),
    },
    sections: [
      {
        blockType: "hero" as const,
        headline: loc(
          "From your published content to cited answers",
          "Od opublikowanych treści do odpowiedzi z cytatem"
        ),
        subcopy: loc(
          "No custom knowledge base to rewrite. GroundFAQ reads what you already publish, then answers — or captures the gap.",
          "Bez przepisywania bazy wiedzy. GroundFAQ czyta to, co już publikujesz, potem odpowiada — albo zbiera lukę."
        ),
        primaryCta: cta(loc("Start free", "Zacznij za darmo"), "/register"),
        secondaryCta: cta(loc("Try live demo", "Wypróbuj demo"), "/demo"),
        showLiveChat: false,
      },
      {
        blockType: "steps" as const,
        heading: loc("Three steps to live FAQ chat", "Trzy kroki do działającego FAQ-chatu"),
        items: [
          {
            title: loc("1. Index your sources", "1. Zindeksuj źródła"),
            body: loc(
              "Add a site URL or upload PDFs. GroundFAQ crawls pages (plan caps apply) and builds a searchable index of your content.",
              "Dodaj URL strony lub wgraj PDF-y. GroundFAQ crawluje strony (limity planu) i buduje przeszukiwalny indeks."
            ),
          },
          {
            title: loc("2. Embed one script", "2. Osadź jeden skrypt"),
            body: loc(
              "Copy the widget snippet into your site. Match brand colors in settings. No iframe maze.",
              "Wklej snippet widgetu na stronę. Dopasuj kolory w ustawieniach. Bez labiryntu iframe’ów."
            ),
          },
          {
            title: loc("3. Answer — or capture", "3. Odpowiedz — albo zbierz lead"),
            body: loc(
              "Visitors ask in natural language. Confirmed replies cite your pages. Unknowns become leads and show up in Knowledge gaps.",
              "Odwiedzający pytają naturalnie. Potwierdzone odpowiedzi cytują strony. Nieznane stają się leadami i trafiają do Luk w wiedzy."
            ),
          },
        ],
      },
      {
        blockType: "ctaBand" as const,
        heading: loc("See the loop on the demo page", "Zobacz pętlę na stronie demo"),
        subcopy: loc(
          "Chat with a live agent backed by real indexed FAQ content — then start free on your own URL.",
          "Porozmawiaj z żywym agentem na prawdziwym FAQ — potem zacznij za darmo na swoim URL."
        ),
        primaryCta: cta(loc("Try live demo", "Wypróbuj demo"), "/demo"),
        secondaryCta: cta(loc("Start free", "Zacznij za darmo"), "/register"),
      },
    ],
  };
}

function pricingPage() {
  return {
    title: loc("Pricing", "Cennik"),
    seo: {
      metaTitle: loc(
        "Pricing — Free, Starter $49, Growth $149 | GroundFAQ",
        "Cennik — Free, Starter $49, Growth $149 | GroundFAQ"
      ),
      metaDescription: loc(
        "Start free with 50 messages / month. Starter $49 for 5,000 messages and more sources. Growth $149 for unlimited volume.",
        "Zacznij za darmo: 50 wiadomości / mies. Starter $49: 5 000 wiadomości i więcej źródeł. Growth $149: bez limitu wolumenu."
      ),
    },
    sections: [
      {
        blockType: "hero" as const,
        headline: loc(
          "Honest limits. No per-seat tax.",
          "Uczciwe limity. Bez podatku od miejsc."
        ),
        subcopy: loc(
          "All plans include cited answers, statuses, and lead capture. Pay when traffic and sources outgrow Free.",
          "Wszystkie plany: odpowiedzi z cytatami, statusy i lead capture. Płać, gdy ruch i źródła wyrosną z Free."
        ),
        primaryCta: cta(loc("Start free", "Zacznij za darmo"), "/register"),
        secondaryCta: cta(loc("Try live demo", "Wypróbuj demo"), "/demo"),
        showLiveChat: false,
      },
      {
        blockType: "pricing" as const,
        heading: loc("Choose your plan", "Wybierz plan"),
        plans: pricingPlans(),
      },
      {
        blockType: "ctaBand" as const,
        heading: loc("Not sure which plan?", "Nie wiesz, który plan?"),
        subcopy: loc(
          "Start Free, measure message volume and crawl needs, then upgrade in the dashboard — or ask us.",
          "Zacznij od Free, zmierz wolumen i potrzeby crawla, potem upgrade w dashboardzie — albo napisz do nas."
        ),
        primaryCta: cta(loc("Contact us", "Napisz do nas"), "/contact"),
        secondaryCta: cta(loc("Start free", "Zacznij za darmo"), "/register"),
      },
    ],
  };
}

function demoPage() {
  return {
    title: loc("Live demo", "Demo na żywo"),
    seo: {
      metaTitle: loc(
        "Live demo — Chat with a grounded FAQ agent | GroundFAQ",
        "Demo na żywo — Porozmawiaj z agentem FAQ z cytatami | GroundFAQ"
      ),
      metaDescription: loc(
        "Open the live GroundFAQ widget. Ask FAQ questions, inspect citations, and see how unknown topics become leads.",
        "Otwórz żywy widget GroundFAQ. Zadaj pytania FAQ, sprawdź cytaty i zobacz, jak nieznane tematy stają się leadami."
      ),
    },
    sections: [
      {
        blockType: "hero" as const,
        headline: loc(
          "Talk to a real GroundFAQ agent",
          "Porozmawiaj z prawdziwym agentem GroundFAQ"
        ),
        subcopy: loc(
          "Same stack you get after signup: indexed sources, cited replies, status labels, and lead capture when coverage ends.",
          "Ten sam stack co po rejestracji: zindeksowane źródła, odpowiedzi z cytatem, statusy i lead, gdy kończy się pokrycie."
        ),
        primaryCta: cta(loc("Start free", "Zacznij za darmo"), "/register"),
        secondaryCta: cta(loc("See features", "Zobacz funkcje"), "/features"),
        showLiveChat: true,
      },
      {
        blockType: "steps" as const,
        heading: loc("Prompts worth trying", "Warto spróbować"),
        items: [
          {
            title: loc("Ask something covered", "Zapytaj o coś pokrytego"),
            body: loc(
              "Pick a policy or pricing question from the demo FAQ. Open the citation — it should land on a real page.",
              "Wybierz pytanie o politykę lub cenę z demo FAQ. Otwórz cytat — powinien prowadzić do prawdziwej strony."
            ),
          },
          {
            title: loc("Watch the status", "Zwróć uwagę na status"),
            body: loc(
              "Confirmed vs partial vs unknown is intentional. Uncertainty is labeled instead of dressed up as confidence.",
              "Potwierdzone vs częściowe vs nieznane to celowy design. Niepewność jest oznaczona, nie udaje pewności."
            ),
          },
          {
            title: loc("Try an edge case", "Spróbuj przypadku brzegowego"),
            body: loc(
              "Ask something the demo docs do not cover. You should get a soft lead path — not a invented answer.",
              "Zapytaj o coś, czego nie ma w demo. Powinna pojawić się miękka ścieżka leada — nie zmyślona odpowiedź."
            ),
          },
        ],
      },
    ],
  };
}

function aboutPage() {
  return {
    title: loc("About", "O nas"),
    seo: {
      metaTitle: loc(
        "About GroundFAQ — FAQ chat that refuses to invent",
        "O GroundFAQ — Chat FAQ, który odmawia zmyślania"
      ),
      metaDescription: loc(
        "GroundFAQ helps marketing and service teams answer site FAQ from published sources — with citations, statuses, and leads from gaps.",
        "GroundFAQ pomaga marketingowi i firmom usługowym odpowiadać na FAQ ze źródeł — z cytatami, statusami i leadami z luk."
      ),
    },
    sections: [
      {
        blockType: "hero" as const,
        headline: loc(
          "Built for teams who cannot afford invented answers",
          "Dla zespołów, które nie mogą sobie pozwolić na zmyślone odpowiedzi"
        ),
        subcopy: loc(
          "We started GroundFAQ after watching generic AI chat invent warranties, prices, and availability — then dump the mess on sales.",
          "Zaczęliśmy GroundFAQ, gdy generyczny chat AI wymyślał gwarancje, ceny i dostępność — a bałagan sprzątała sprzedaż."
        ),
        primaryCta: cta(loc("Start free", "Zacznij za darmo"), "/register"),
        secondaryCta: cta(loc("Contact us", "Napisz do nas"), "/contact"),
        showLiveChat: false,
      },
      {
        blockType: "featureGrid" as const,
        heading: loc("What we believe", "W co wierzymy"),
        items: [
          {
            title: loc("Published content is the source of truth", "Opublikowana treść to źródło prawdy"),
            body: loc(
              "If it is not on your site or in your docs, the bot should not invent it. Capture the gap instead.",
              "Jeśli nie ma tego na stronie ani w docs — bot nie powinien tego wymyślać. Zbierz lukę."
            ),
            iconKey: "problem",
          },
          {
            title: loc("Proof belongs in the UI", "Dowód należy do UI"),
            body: loc(
              "Citations and statuses make AI accountable to the brand — especially for paid traffic.",
              "Cytaty i statusy czynią AI odpowiedzialnym wobec marki — szczególnie przy ruchu płatnym."
            ),
            iconKey: "product",
          },
          {
            title: loc("Gaps are a content system", "Luki to system contentu"),
            body: loc(
              "Unknown questions are briefs for your next FAQ page — and often high-intent leads.",
              "Nieznane pytania to briefy na kolejne FAQ — i często leady o wysokiej intencji."
            ),
            iconKey: "customers",
          },
        ],
      },
    ],
  };
}

function contactPage() {
  return {
    title: loc("Contact", "Kontakt"),
    seo: {
      metaTitle: loc(
        "Contact GroundFAQ — Sales & support",
        "Kontakt GroundFAQ — Sprzedaż i wsparcie"
      ),
      metaDescription: loc(
        "Email hello@groundfaq.app for sales or support@groundfaq.app for product help. We typically reply within one business day.",
        "Napisz na hello@groundfaq.app (sprzedaż) lub support@groundfaq.app (produkt). Zwykle odpowiadamy w jeden dzień roboczy."
      ),
    },
    sections: [
      {
        blockType: "hero" as const,
        headline: loc("Talk to the GroundFAQ team", "Porozmawiaj z zespołem GroundFAQ"),
        subcopy: loc(
          "Pricing, security questionnaires, partnerships, or a stuck crawl — we typically reply within one business day.",
          "Cennik, kwestionariusze bezpieczeństwa, partnerstwa albo stuck crawl — zwykle odpowiadamy w jeden dzień roboczy."
        ),
        primaryCta: cta(loc("Email sales", "Napisz do sprzedaży"), "mailto:hello@groundfaq.app"),
        secondaryCta: cta(loc("Try live demo", "Wypróbuj demo"), "/demo"),
        showLiveChat: false,
      },
      {
        blockType: "featureGrid" as const,
        heading: loc("Where to write", "Gdzie pisać"),
        items: [
          {
            title: loc("Sales & partnerships", "Sprzedaż i partnerstwa"),
            body: loc("hello@groundfaq.app", "hello@groundfaq.app"),
            iconKey: "email",
          },
          {
            title: loc("Product support", "Wsparcie produktowe"),
            body: loc("support@groundfaq.app", "support@groundfaq.app"),
            iconKey: "support",
          },
          {
            title: loc("Based in Poland · EU", "Polska · UE"),
            body: loc(
              "We work with marketing and service teams across Europe.",
              "Pracujemy z zespołami marketingu i usług w całej Europie."
            ),
            iconKey: "eu",
          },
        ],
      },
    ],
  };
}

function securityPage() {
  return {
    title: loc("Security", "Bezpieczeństwo"),
    seo: {
      metaTitle: loc(
        "Security — Tenant isolation, TLS, no training on your data | GroundFAQ",
        "Bezpieczeństwo — Izolacja tenantów, TLS, bez treningu na Twoich danych | GroundFAQ"
      ),
      metaDescription: loc(
        "How GroundFAQ protects sources and conversations: tenant isolation, HTTPS/TLS, no training on your content, EU-friendly hosting.",
        "Jak GroundFAQ chroni źródła i rozmowy: izolacja tenantów, HTTPS/TLS, bez treningu na treściach, hosting przyjazny UE."
      ),
    },
    sections: [
      {
        blockType: "hero" as const,
        headline: loc(
          "Security you can put in a vendor questionnaire",
          "Bezpieczeństwo, które wpiszesz w kwestionariusz dostawcy"
        ),
        subcopy: loc(
          "Your sources stay yours. Traffic is encrypted in transit. We do not train foundation models on your indexed content.",
          "Twoje źródła zostają Twoje. Ruch szyfrowany w tranzycie. Nie trenujemy modeli bazowych na zindeksowanych treściach."
        ),
        primaryCta: cta(loc("Request security overview", "Poproś o przegląd security"), "/contact"),
        secondaryCta: cta(loc("Read the blog", "Czytaj blog"), "/blog"),
        showLiveChat: false,
      },
      {
        blockType: "featureGrid" as const,
        heading: loc("Commitments at a glance", "Zobowiązania w skrócie"),
        items: [
          {
            title: loc("Tenant isolation", "Izolacja tenantów"),
            body: loc(
              "Sources, chunks, conversations, and leads are scoped per tenant in the database.",
              "Źródła, fragmenty, rozmowy i leady są izolowane per tenant w bazie."
            ),
            iconKey: "isolation",
          },
          {
            title: loc("Encryption in transit", "Szyfrowanie w tranzycie"),
            body: loc(
              "Widget and API traffic use HTTPS/TLS end to end.",
              "Ruch widgetu i API idzie HTTPS/TLS end-to-end."
            ),
            iconKey: "encryption",
          },
          {
            title: loc("No training on your data", "Bez treningu na Twoich danych"),
            body: loc(
              "Indexed content answers your visitors only — it is not used to improve third-party models.",
              "Zindeksowane treści służą tylko do odpowiedzi Twoim odwiedzającym — nie do ulepszania modeli zewnętrznych."
            ),
            iconKey: "privacy",
          },
          {
            title: loc("EU-friendly posture", "Postawa przyjazna UE"),
            body: loc(
              "Built with European service businesses in mind — ask us about hosting and DPA needs.",
              "Budowane z myślą o firmach usługowych w Europie — pytaj o hosting i DPA."
            ),
            iconKey: "eu",
          },
        ],
      },
      {
        blockType: "ctaBand" as const,
        heading: loc("Need a security questionnaire filled?", "Potrzebujesz wypełnionego kwestionariusza?"),
        subcopy: loc(
          "Email us — we will share our security overview and data-processing details.",
          "Napisz — prześlemy przegląd bezpieczeństwa i szczegóły przetwarzania danych."
        ),
        primaryCta: cta(loc("Contact us", "Napisz do nas"), "/contact"),
        secondaryCta: cta(loc("Start free", "Zacznij za darmo"), "/register"),
      },
    ],
  };
}

function privacyPage() {
  return {
    title: loc("Privacy Policy"),
    seo: {
      metaTitle: loc("Privacy Policy | GroundFAQ"),
      metaDescription: loc(
        "What data GroundFAQ collects, why, and how long we keep it. Plain language, GDPR-minded."
      ),
    },
    sections: [
      {
        blockType: "hero" as const,
        headline: loc("Privacy Policy"),
        subcopy: loc("Last updated: August 1, 2026. Plain language, no dark patterns."),
        primaryCta: cta(loc("Contact us"), "/contact"),
        secondaryCta: cta(loc("Terms of Service"), "/terms"),
        showLiveChat: false,
      },
      {
        blockType: "richText" as const,
        content: richTextMarkdown(
          `## Who we are

GroundFAQ ("we", "us") provides an embeddable FAQ chat widget that answers website visitors' questions from content our customers publish. For account and billing data we act as a data controller. For content our customers index and for their visitors' conversations we act as a data processor on the customer's behalf.

Contact: privacy@groundfaq.app.

## What we collect

- **Account data** — name, email, password hash, and billing details when you register or subscribe.
- **Sources** — pages and files you choose to index. We store the extracted text and search embeddings so the widget can answer from it.
- **Conversations** — messages visitors send to the widget, the answers given, and the confidence status of each answer.
- **Leads** — contact details a visitor voluntarily submits through the lead form (email, phone, note).
- **Usage data** — message counts and technical logs needed to run the service, enforce plan limits, and prevent abuse.

We do not sell personal data. We do not use your indexed content or conversations to train foundation models.

## Why we process it

- To deliver the service: index sources, answer questions, capture leads, and notify you about them.
- To bill you and enforce plan limits.
- To keep the service secure (rate limiting, abuse prevention).
- To send transactional email (password resets, lead alerts, weekly digests you enabled).

## Subprocessors

We rely on a small set of infrastructure providers: cloud hosting and a managed PostgreSQL database, OpenAI (embeddings and answer generation — content is sent for processing, not for training), Stripe (payments), and a transactional email provider. A current list is available on request at privacy@groundfaq.app.

## Retention

Account data lives as long as your account. Sources, conversations, and leads live until you delete them or close your account, after which they are removed from production systems within 30 days. Backups roll off on a fixed schedule.

## Your rights

If you are in the EU/EEA you can request access, correction, export, or deletion of your personal data, and object to or restrict processing. Email privacy@groundfaq.app and we will respond within 30 days. Visitors of our customers' websites should direct requests to the website owner first — we support our customers in fulfilling them.

## Cookies

The marketing site uses only what is technically necessary plus privacy-friendly analytics. The widget sets a local identifier so a conversation can continue across page loads; it is not used for cross-site tracking.

## Changes

We will announce material changes to this policy by email and on this page at least 14 days before they take effect.`
        ),
      },
    ],
  };
}

function termsPage() {
  return {
    title: loc("Terms of Service"),
    seo: {
      metaTitle: loc("Terms of Service | GroundFAQ"),
      metaDescription: loc(
        "The agreement covering your use of GroundFAQ: plans, acceptable use, AI answer disclaimer, and liability."
      ),
    },
    sections: [
      {
        blockType: "hero" as const,
        headline: loc("Terms of Service"),
        subcopy: loc("Last updated: August 1, 2026. The short version: use the service honestly, we keep it running, your content stays yours."),
        primaryCta: cta(loc("Contact us"), "/contact"),
        secondaryCta: cta(loc("Privacy Policy"), "/privacy"),
        showLiveChat: false,
      },
      {
        blockType: "richText" as const,
        content: richTextMarkdown(
          `## 1. The service

GroundFAQ provides an embeddable chat widget that answers questions from sources you index, shows confidence statuses and citations, and captures leads when it cannot answer. These terms are an agreement between you and GroundFAQ.

## 2. Your account

You are responsible for your credentials and for activity under your account. You must provide accurate information and be authorized to act for the business you register.

## 3. Your content

You keep all rights to the sources you index and the leads you collect. You grant us the limited license needed to store, process, and display that content to operate the service — nothing more. You are responsible for having the right to index the content you add.

## 4. AI answers

Answers are generated from your sources by AI. We label confidence honestly (confirmed, partial, unknown) and cite sources, but we do not guarantee that any individual answer is complete or error-free. You are responsible for the accuracy of the source content the widget answers from, and for reviewing answers where they carry legal or financial weight.

## 5. Plans and billing

Free and paid plans are described on the pricing page, including message and source limits. Paid plans bill monthly through Stripe and you can cancel anytime — cancellation takes effect at the end of the billing period, with no further charges. We may change prices with at least 30 days' notice; changes apply from your next billing period.

## 6. Acceptable use

Do not use GroundFAQ to index or distribute unlawful content, to spam, to probe or disrupt the service, or to misrepresent AI answers as human. We may suspend accounts that put the service or other customers at risk, and will tell you why.

## 7. Availability and support

We aim for high availability but do not promise uninterrupted service. Support is provided by email according to your plan.

## 8. Liability

To the extent permitted by law, our total liability is capped at the amounts you paid us in the 12 months before the claim. We are not liable for indirect or consequential damages, or for decisions made solely on the basis of AI-generated answers.

## 9. Termination

You can delete your account at any time; we then delete your data as described in the Privacy Policy. We may terminate for material breach with notice.

## 10. Changes and governing law

We will announce material changes to these terms at least 14 days in advance. These terms are governed by Polish law; disputes go to the courts having jurisdiction over our registered office.

Questions? legal@groundfaq.app.`
        ),
      },
    ],
  };
}

const PAGE_DEFINITIONS = [
  { slug: "home", data: homePage },
  { slug: "features", data: featuresPage },
  { slug: "how-it-works", data: howItWorksPage },
  { slug: "pricing", data: pricingPage },
  { slug: "demo", data: demoPage },
  { slug: "about", data: aboutPage },
  { slug: "contact", data: contactPage },
  { slug: "security", data: securityPage },
  { slug: "privacy", data: privacyPage },
  { slug: "terms", data: termsPage },
] as const;

function postDefinitions() {
  return [
    {
      slug: "why-citations-matter",
      title: loc(
        "Why citations matter for service-business chatbots",
        "Dlaczego cytaty mają znaczenie w chatbotach usługowych"
      ),
      excerpt: loc(
        "A wrong warranty or price answer costs more than silence. Citations make every FAQ reply clickable proof.",
        "Zła odpowiedź o gwarancji lub cenie kosztuje więcej niż cisza. Cytaty robią z FAQ klikalny dowód."
      ),
      content: richTextMarkdown(
        `## The expensive kind of wrong

When a prospect asks about warranty, pricing, or availability, a confident wrong answer is worse than no answer. Sales spends the next call undoing what the bot invented — and trust is already gone.

Generic chatbots optimise for sounding helpful. Service businesses need something else: answers that survive a sceptical buyer who just clicked an ad.

## What a citation actually does

A citation is not decoration. It is a contract:

- The claim came from a page you published.
- The visitor can open that page in one click.
- Marketing owns the source of truth — not a model’s memory.

If the bot cannot point at a source, it should not pretend the answer is confirmed.

## Statuses keep confidence honest

GroundFAQ labels replies as confirmed, partial, or unknown. Partial coverage stays partial. Unknown becomes a lead path instead of a fabricated policy.

That honesty is especially valuable for paid traffic, where every session is expensive and every invented answer is a refund conversation waiting to happen.

## What to do next

Index the pages you already trust (FAQ, pricing, terms). Embed the widget. Ask the questions your sales team hears every week — and click the citations yourself.

[Try the live demo](/demo) or [start free](/register) with 50 messages / month.`,
        `## Drogi rodzaj błędu

Gdy prospect pyta o gwarancję, cenę lub dostępność, pewna siebie zła odpowiedź jest gorsza niż brak odpowiedzi. Sprzedaż potem prostuje to, co bot wymyślił — a zaufanie już uciekło.

Generyczne chatboty optymalizują pod „brzmieć pomocnie”. Firmy usługowe potrzebują czegoś innego: odpowiedzi, które przeżyją sceptycznego kupującego po kliknięciu w reklamę.

## Co naprawdę robi cytat

Cytat to nie ozdoba. To kontrakt:

- Twierdzenie pochodzi ze strony, którą opublikowałeś.
- Odwiedzający otwiera ją jednym kliknięciem.
- Marketing jest właścicielem źródła prawdy — nie pamięć modelu.

Jeśli bot nie potrafi wskazać źródła, nie powinien udawać potwierdzonej odpowiedzi.

## Statusy trzymają pewność w ryzach

GroundFAQ oznacza odpowiedzi jako potwierdzone, częściowe albo nieznane. Częściowe pokrycie zostaje częściowe. Nieznane staje się ścieżką leada zamiast zmyślonej polityki.

Ta uczciwość jest szczególnie ważna przy ruchu płatnym — każda sesja jest droga, a każda zmyślona odpowiedź to rozmowa o zwrocie czekająca na telefon.

## Co dalej

Zindeksuj strony, którym już ufasz (FAQ, cennik, regulamin). Osadź widget. Zadaj pytania, które sprzedaż słyszy co tydzień — i sam kliknij cytaty.

[Wypróbuj live demo](/demo) albo [zacznij za darmo](/register) — 50 wiadomości / miesiąc.`
      ),
      publishedAt: "2026-07-15T10:00:00.000Z",
    },
    {
      slug: "turn-unknown-questions-into-leads",
      title: loc(
        "Turn unknown questions into leads (not hallucinations)",
        "Zamieniaj nieznane pytania w leady (nie w halucynacje)"
      ),
      excerpt: loc(
        "Documentation always lags reality. The winning FAQ bot captures contact when coverage ends — and never invents the rest.",
        "Dokumentacja zawsze zostaje w tyle za rzeczywistością. Wygrywający bot FAQ zbiera kontakt, gdy kończy się pokrycie — i nie zmyśla reszty."
      ),
      content: richTextMarkdown(
        `## Your docs will always have holes

New packages, regional exceptions, edge cases after a campaign — help centres never cover everything on day one. That is normal. Pretending otherwise is how chatbots invent answers.

## The unknown path

When GroundFAQ cannot answer confidently, it does not improvise. It offers a soft lead path: contact details plus the original question. Your team gets context, not a dead chat bubble.

That lead is often high intent. The visitor already told you what blocked them.

## Close the content loop

Unknowns should not die in an inbox. In the dashboard they cluster as **knowledge gaps** — ranked by how often visitors asked.

1. Publish the missing FAQ or policy page.
2. Re-index the source.
3. Mark the gap resolved.

Next week’s visitor gets a cited answer. Sales gets fewer “the website said something else” tickets.

## Start measuring gaps

Embed the widget, run real traffic (or the demo), and open **Knowledge gaps**. Treat the list like an editorial backlog funded by demand.

[Start free](/register) · [See how it works](/how-it-works)`,
        `## Twoje docs zawsze będą miały dziury

Nowe pakiety, wyjątki regionalne, edge case’y po kampanii — centrum pomocy nigdy nie pokryje wszystkiego pierwszego dnia. To normalne. Udawanie, że jest inaczej, to droga do zmyślonych odpowiedzi.

## Ścieżka „nieznane”

Gdy GroundFAQ nie potrafi odpowiedzieć pewnie, nie improwizuje. Pokazuje miękką ścieżkę leada: kontakt plus oryginalne pytanie. Zespół dostaje kontekst, nie martwą bańkę czatu.

Ten lead często ma wysoką intencję. Odwiedzający właśnie powiedział, co go zablokowało.

## Domknij pętlę contentu

Nieznane nie powinny umierać w skrzynce. W dashboardzie klasteryzują się jako **luki w wiedzy** — sortowane po częstotliwości.

1. Opublikuj brakujące FAQ lub stronę polityki.
2. Zindeksuj źródło ponownie.
3. Oznacz lukę jako rozwiązaną.

Kolejny odwiedzający dostaje odpowiedź z cytatem. Sprzedaż dostaje mniej ticketów „na stronie było inaczej”.

## Zacznij mierzyć luki

Osadź widget, puść prawdziwy ruch (albo demo) i otwórz **Luki w wiedzy**. Traktuj listę jak backlog redakcyjny napędzany popytem.

[Zacznij za darmo](/register) · [Zobacz jak to działa](/how-it-works)`
      ),
      publishedAt: "2026-07-22T14:30:00.000Z",
    },
    {
      slug: "grounded-faq-vs-generic-chatbots",
      title: loc(
        "Grounded FAQ vs generic AI chatbots",
        "Grounded FAQ vs generyczne chatboty AI"
      ),
      excerpt: loc(
        "Open-web chat is great for brainstorming. Site FAQ for buyers needs a narrower job: answer only from your sources — or escalate.",
        "Chat z otwartej sieci jest świetny do burzy mózgów. FAQ na stronie dla kupujących ma węższą robotę: tylko ze źródeł — albo eskalacja."
      ),
      content: richTextMarkdown(
        `## Different jobs, different tools

A general AI assistant is trained to be helpful across the internet. A site FAQ widget has one job: represent **your** policies, prices, and product truth to a visitor who may have arrived from Ads.

When those jobs get mixed, you get fluent nonsense — confident answers about a refund window that never existed.

## Grounded FAQ in practice

GroundFAQ is deliberately narrow:

- Index URLs and files you control.
- Retrieve relevant chunks at ask time.
- Answer with citations when coverage is strong.
- Label partial matches.
- Capture a lead when coverage fails.

No browsing the open web. No “probably true” pricing.

## When generic chat still wins

Use general AI for drafts, research, and internal brainstorming. Keep the **customer-facing** layer grounded. Marketing owns the published pages; the widget should not invent a second version of reality.

## Try the contrast yourself

On the [demo page](/demo), ask a covered FAQ question and an out-of-scope one. You should feel the difference between proof and a polite dead-end that still captures demand.

Then [create a free account](/register) and point GroundFAQ at your own FAQ.`,
        `## Różne zadania, różne narzędzia

Ogólny asystent AI jest trenowany, by pomagać w skali internetu. Widget FAQ na stronie ma jedno zadanie: reprezentować **Twoje** polityki, ceny i prawdę produktową wobec kogoś, kto mógł przyjść z Ads.

Gdy te zadania się mieszają, dostajesz płynny nonsens — pewne siebie odpowiedzi o oknie zwrotu, którego nigdy nie było.

## Grounded FAQ w praktyce

GroundFAQ jest celowo wąski:

- Indeksujesz URL-e i pliki, które kontrolujesz.
- W momencie pytania pobierane są relevantne fragmenty.
- Przy silnym pokryciu — odpowiedź z cytatem.
- Częściowe dopasowania są oznaczone.
- Gdy pokrycia brak — lead.

Bez przeglądania otwartej sieci. Bez „prawdopodobnie prawdziwego” cennika.

## Kiedy generyczny chat nadal wygrywa

Używaj ogólnego AI do draftów, researchu i wewnętrznej burzy mózgów. Warstwę **dla klienta** trzymaj ugruntowaną. Marketing jest właścicielem opublikowanych stron; widget nie powinien wymyślać drugiej wersji rzeczywistości.

## Sprawdź kontrast sam

Na [stronie demo](/demo) zadaj pytanie pokryte FAQ i pytanie poza zakresem. Powinieneś poczuć różnicę między dowodem a uprzejmym dead-endem, który i tak zbiera popyt.

Potem [załóż darmowe konto](/register) i skieruj GroundFAQ na własne FAQ.`
      ),
      publishedAt: "2026-07-28T09:00:00.000Z",
    },
    {
      slug: "citation-ux-for-ads-landing-pages",
      title: loc(
        "Citation UX for Ads landing pages",
        "UX cytatów na landingach z Ads"
      ),
      excerpt: loc(
        "Paid visitors are sceptical. Show the source next to the claim — and never dress unknown up as confirmed.",
        "Płatny ruch jest sceptyczny. Pokaż źródło obok twierdzenia — i nigdy nie ubieraj „nieznanego” w „potwierdzone”."
      ),
      content: richTextMarkdown(
        `## Paid traffic raises the bar

Someone who clicked an ad already spent money before they asked a question. If the chat invents a discount, bundle, or SLA, you paid for a lead that distrusts you.

Citation UX is how you keep that session honest without removing self-serve FAQ.

## What good citation UX looks like

- **Inline proof** — links sit next to the claim, not buried in a footer.
- **Real destinations** — clicks land on the page that justified the answer.
- **Visible status** — confirmed / partial / unknown so uncertainty is never cosmetically upgraded.
- **Soft lead on unknown** — capture intent without a fake paragraph of policy.

GroundFAQ’s widget is built around those four.

## Pair chat with the right pages

Index the landing page, pricing, FAQ, and terms you actually want Ads traffic to trust. If a campaign promises something the site does not say, fix the page first — the bot will not paper over the gap forever (and should not).

## Ship it this week

1. [Start free](/register) and crawl your primary landing URL.
2. Embed the script on that page.
3. Ask the three questions your ads imply.
4. Click every citation. Fix anything that looks thin.

When gaps show up, treat them as content briefs — that is the product loop.`,
        `## Płatny ruch podnosi poprzeczkę

Ktoś, kto kliknął reklamę, wydał pieniądze zanim zadał pytanie. Jeśli chat wymyśli rabat, pakiet albo SLA, zapłaciłeś za leada, który Ci nie ufa.

UX cytatów utrzymuje tę sesję w uczciwości — bez zabierania self-serve FAQ.

## Jak wygląda dobry UX cytatów

- **Dowód w linii** — linki obok twierdzenia, nie schowane w stopce.
- **Prawdziwe cele** — klik ląduje na stronie, która uzasadniła odpowiedź.
- **Widoczny status** — potwierdzone / częściowe / nieznane, żeby niepewność nie dostała kosmetycznej promocji.
- **Miękki lead przy nieznanym** — zbierz intencję bez fałszywego akapitu polityki.

Widget GroundFAQ jest zbudowany wokół tych czterech punktów.

## Sparuj chat z właściwymi stronami

Zindeksuj landing, cennik, FAQ i regulamin, którym naprawdę chcesz, by ruch z Ads ufał. Jeśli kampania obiecuje coś, czego nie ma na stronie — najpierw popraw stronę. Bot nie powinien papierować luki na zawsze (i nie będzie).

## Odpal to w tym tygodniu

1. [Zacznij za darmo](/register) i zcrawluj główny URL landingu.
2. Osadź skrypt na tej stronie.
3. Zadaj trzy pytania, które sugerują Twoje reklamy.
4. Kliknij każdy cytat. Popraw wszystko, co wygląda cienko.

Gdy pojawią się luki — traktuj je jak briefy contentowe. To jest pętla produktu.`
      ),
      publishedAt: "2026-07-30T11:00:00.000Z",
    },
  ] as const;
}

async function ensureAdminUser(payload: Payload) {
  const email = process.env.PAYLOAD_SEED_EMAIL || DEFAULT_SEED_EMAIL;
  const password = process.env.PAYLOAD_SEED_PASSWORD || DEFAULT_SEED_PASSWORD;

  const existing = await payload.find({
    collection: "users",
    limit: 1,
  });

  if (existing.totalDocs > 0) {
    console.log(`Admin user already exists (${existing.docs[0]?.email}). Skipping create.`);
    return { created: false, email: existing.docs[0]?.email as string };
  }

  await payload.create({
    collection: "users",
    data: { email, password },
  });

  console.log(`Created admin user: ${email}`);
  return { created: true, email };
}

/** Recursively unwraps `{ en: value }` locale maps so data can be written with `locale: "en"`. */
function unwrapEn(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(unwrapEn);
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    const keys = Object.keys(record);
    if (keys.length === 1 && keys[0] === "en") return unwrapEn(record.en);
    return Object.fromEntries(keys.map((k) => [k, unwrapEn(record[k])]));
  }
  return value;
}

async function upsertPage(payload: Payload, slug: string, data: Record<string, unknown>) {
  const found = await payload.find({
    collection: "pages",
    where: { slug: { equals: slug } },
    limit: 1,
    locale: "en",
    pagination: false,
  });

  const enData = unwrapEn(data) as Record<string, unknown>;

  if (found.docs[0]) {
    await payload.update({
      collection: "pages",
      id: found.docs[0].id,
      data: enData,
      locale: "en",
    });
    return "updated";
  }

  await payload.create({
    collection: "pages",
    data: { slug, ...enData },
    locale: "en",
  });
  return "created";
}

async function upsertPost(payload: Payload, slug: string, data: Record<string, unknown>) {
  const found = await payload.find({
    collection: "posts",
    where: { slug: { equals: slug } },
    limit: 1,
    locale: "en",
    pagination: false,
  });

  const title = data.title as LocaleMap;
  const excerpt = data.excerpt as LocaleMap;
  const content = data.content as { en: unknown };
  const publishedAt = data.publishedAt as string;

  if (found.docs[0]) {
    const id = found.docs[0].id;
    // Per-locale update — `locale: "all"` often skips rich-text `content` on existing posts.
    await payload.update({
      collection: "posts",
      id,
      locale: "en",
      data: {
        title: title.en,
        excerpt: excerpt.en,
        content: content.en,
        publishedAt,
        _status: "published",
      },
      draft: false,
    });
    return "updated";
  }

  await payload.create({
    collection: "posts",
    data: { slug, ...data, _status: "published" },
    locale: "all",
    draft: false,
  });
  return "created";
}

async function main() {
  if (!process.env.PAYLOAD_SECRET) {
    throw new Error("PAYLOAD_SECRET is required. Set it in .env before running seed:cms.");
  }

  const payload = await getPayload({ config });
  editorConfig = await editorConfigFactory.default({ config: payload.config });

  await ensureAdminUser(payload);

  await payload.updateGlobal({
    slug: "siteSettings",
    data: siteSettingsData(),
    locale: "all",
  });
  console.log("Updated siteSettings (en)");

  let pagesCreated = 0;
  let pagesUpdated = 0;

  for (const { slug, data } of PAGE_DEFINITIONS) {
    const action = await upsertPage(payload, slug, data());
    if (action === "created") pagesCreated++;
    else pagesUpdated++;
  }

  console.log(`Seeded pages: ${PAGE_DEFINITIONS.length} (${pagesCreated} created, ${pagesUpdated} updated)`);

  const posts = postDefinitions();
  let postsCreated = 0;
  let postsUpdated = 0;

  for (const post of posts) {
    const { slug, ...data } = post;
    const action = await upsertPost(payload, slug, data);
    if (action === "created") postsCreated++;
    else postsUpdated++;
  }

  console.log(`Seeded posts: ${posts.length} (${postsCreated} created, ${postsUpdated} updated)`);
  console.log("✅ CMS seed complete");
}

main()
  .catch((err) => {
    console.error("❌ seed-cms failed:", err instanceof Error ? err.message : err);
    if (err instanceof Error && err.stack) console.error(err.stack);
    process.exitCode = 1;
  })
  .finally(async () => {
    process.exit(process.exitCode ?? 0);
  });
