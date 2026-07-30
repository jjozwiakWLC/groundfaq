/**
 * Seeds GroundFAQ Payload CMS with EN+PL marketing pages, blog posts, and site settings.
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

import config from "../payload.config.ts";

const DEFAULT_SEED_EMAIL = "admin@groundfaq.local";
const DEFAULT_SEED_PASSWORD = "changeme-admin";

type LocaleMap = { en: string; pl: string };

let editorConfig: SanitizedServerEditorConfig | undefined;

function loc(en: string, pl: string): LocaleMap {
  return { en, pl };
}

function cta(label: LocaleMap, href: string) {
  return { label, href };
}

function richTextParagraphs(enParagraphs: string[], plParagraphs: string[]) {
  const toMarkdown = (paragraphs: string[]) => paragraphs.join("\n\n");
  return {
    en: convertMarkdownToLexical({
      editorConfig: editorConfig!,
      markdown: toMarkdown(enParagraphs),
    }),
    pl: convertMarkdownToLexical({
      editorConfig: editorConfig!,
      markdown: toMarkdown(plParagraphs),
    }),
  };
}

const PROMISE = loc(
  "Answers only from your sources — with proof.",
  "Odpowiedzi tylko z Twoich źródeł — z dowodem."
);

const SUPPORT = loc(
  "Connect your site and docs. GroundFAQ answers with citations, refuses to invent when unsure, and turns unknowns into leads.",
  "Podłącz stronę i dokumenty. GroundFAQ odpowiada z cytatami, nie wymyśla, gdy nie wie, i zamienia luki w leady."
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
      {
        label: loc("Security", "Bezpieczeństwo"),
        href: "/security",
      },
      {
        label: loc("About", "O nas"),
        href: "/about",
      },
      {
        label: loc("Contact", "Kontakt"),
        href: "/contact",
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
        "GroundFAQ — Grounded answers with proof",
        "GroundFAQ — Odpowiedzi z dowodem"
      ),
      metaDescription: SUPPORT,
    },
  };
}

function homePage() {
  return {
    title: loc("GroundFAQ", "GroundFAQ"),
    seo: {
      metaTitle: PROMISE,
      metaDescription: SUPPORT,
    },
    sections: [
      {
        blockType: "hero" as const,
        headline: PROMISE,
        subcopy: SUPPORT,
        primaryCta: cta(loc("Start free", "Zacznij za darmo"), "/register"),
        secondaryCta: cta(loc("Try live demo", "Wypróbuj demo"), "/demo"),
        showLiveChat: true,
      },
      {
        blockType: "trustStrip" as const,
        heading: loc(
          "Built for service teams that cannot afford wrong answers",
          "Dla zespołów usługowych, które nie mogą pozwolić sobie na błędne odpowiedzi"
        ),
        items: [
          { label: loc("Cited answers", "Odpowiedzi z cytatami") },
          { label: loc("Strict grounding", "Ścisłe oparcie w źródłach") },
          { label: loc("Lead capture", "Przechwytywanie leadów") },
        ],
      },
      {
        blockType: "featureGrid" as const,
        heading: loc("Why teams choose GroundFAQ", "Dlaczego zespoły wybierają GroundFAQ"),
        items: [
          {
            title: loc("Proof in every reply", "Dowód w każdej odpowiedzi"),
            body: loc(
              "Every answer links back to the exact paragraph in your docs or site — visitors see where information comes from.",
              "Każda odpowiedź linkuje do konkretnego akapitu w dokumentacji lub na stronie — odwiedzający widzą źródło informacji."
            ),
            iconKey: "citations",
          },
          {
            title: loc("Refuses to invent", "Nie wymyśla faktów"),
            body: loc(
              "When your sources do not cover a question, GroundFAQ says so — and offers a path to contact your team instead of guessing.",
              "Gdy źródła nie obejmują pytania, GroundFAQ mówi to wprost — i proponuje kontakt z zespołem zamiast zgadywania."
            ),
            iconKey: "strict",
          },
          {
            title: loc("Unknowns become leads", "Luki stają się leadami"),
            body: loc(
              "Capture contact details when the bot cannot answer confidently — turn gaps in your knowledge base into sales opportunities.",
              "Zbieraj dane kontaktowe, gdy bot nie odpowie pewnie — zamieniaj luki w bazie wiedzy w szanse sprzedażowe."
            ),
            iconKey: "leads",
          },
        ],
      },
      {
        blockType: "steps" as const,
        heading: loc("How it works", "Jak to działa"),
        items: [
          {
            title: loc("Add your sources", "Dodaj źródła"),
            body: loc(
              "Point GroundFAQ at your website, help center, or PDFs. We index what you already publish.",
              "Wskaż GroundFAQ swoją stronę, centrum pomocy lub PDF-y. Indeksujemy to, co już publikujesz."
            ),
          },
          {
            title: loc("Visitors ask questions", "Odwiedzający zadają pytania"),
            body: loc(
              "Embed the widget on your site. Prospects get instant answers grounded in your content.",
              "Osadź widget na stronie. Potencjalni klienci dostają natychmiastowe odpowiedzi oparte na Twoich treściach."
            ),
          },
          {
            title: loc("Cited answer or lead", "Odpowiedź z cytatem lub lead"),
            body: loc(
              "GroundFAQ responds with citations, flags uncertainty, or routes the visitor to your team.",
              "GroundFAQ odpowiada z cytatami, sygnalizuje niepewność lub kieruje odwiedzającego do Twojego zespołu."
            ),
          },
        ],
      },
      {
        blockType: "pricing" as const,
        heading: loc("Simple, transparent pricing", "Prosty, przejrzysty cennik"),
        plans: [
          {
            name: loc("Free", "Darmowy"),
            price: "0",
            period: "/month",
            description: loc("Try GroundFAQ on one agent", "Wypróbuj GroundFAQ na jednym agencie"),
            features: [
              { feature: loc("500 answers / month", "500 odpowiedzi / mies.") },
              { feature: loc("1 source", "1 źródło") },
            ],
            cta: cta(loc("Start free", "Zacznij za darmo"), "/register"),
            highlighted: false,
          },
          {
            name: loc("Starter", "Starter"),
            price: "49",
            period: "/month",
            description: loc("For growing service teams", "Dla rosnących zespołów usługowych"),
            features: [
              { feature: loc("5,000 answers / month", "5 000 odpowiedzi / mies.") },
              { feature: loc("10 sources", "10 źródeł") },
              { feature: loc("Lead capture", "Przechwytywanie leadów") },
            ],
            cta: cta(loc("Get started", "Wybierz plan"), "/register"),
            highlighted: true,
          },
          {
            name: loc("Growth", "Growth"),
            price: "149",
            period: "/month",
            description: loc("Multiple brands and priority support", "Wiele marek i priorytetowe wsparcie"),
            features: [
              { feature: loc("Unlimited answers", "Nielimitowane odpowiedzi") },
              { feature: loc("Unlimited sources", "Nielimitowane źródła") },
              { feature: loc("Priority support", "Priorytetowe wsparcie") },
            ],
            cta: cta(loc("Contact sales", "Kontakt ze sprzedażą"), "/contact"),
            highlighted: false,
          },
        ],
      },
      {
        blockType: "ctaBand" as const,
        heading: PROMISE,
        subcopy: loc(
          "Start free today — no credit card required.",
          "Zacznij za darmo — bez karty kredytowej."
        ),
        primaryCta: cta(loc("Start free", "Zacznij za darmo"), "/register"),
        secondaryCta: cta(loc("Try live demo", "Wypróbuj demo"), "/demo"),
      },
    ],
  };
}

function featuresPage() {
  return {
    title: loc("Features", "Funkcje"),
    seo: {
      metaTitle: loc("Features — GroundFAQ", "Funkcje — GroundFAQ"),
      metaDescription: SUPPORT,
    },
    sections: [
      {
        blockType: "hero" as const,
        headline: loc("Everything you need to answer with proof", "Wszystko, by odpowiadać z dowodem"),
        subcopy: SUPPORT,
        primaryCta: cta(loc("Start free", "Zacznij za darmo"), "/register"),
        secondaryCta: cta(loc("See demo", "Zobacz demo"), "/demo"),
        showLiveChat: false,
      },
      {
        blockType: "featureGrid" as const,
        heading: loc("Core capabilities", "Kluczowe możliwości"),
        items: [
          {
            title: loc("Source-grounded answers", "Odpowiedzi oparte na źródłach"),
            body: loc(
              "Responses are generated only from indexed pages and documents you control — not the open web.",
              "Odpowiedzi powstają tylko z zindeksowanych stron i dokumentów, które kontrolujesz — nie z otwartej sieci."
            ),
            iconKey: "sources",
          },
          {
            title: loc("Inline citations", "Cytaty w treści"),
            body: loc(
              "Visitors see the exact source URL and snippet for every factual claim.",
              "Odwiedzający widzą dokładny URL źródła i fragment dla każdego stwierdzenia."
            ),
            iconKey: "citations",
          },
          {
            title: loc("Strict mode controls", "Kontrola trybu ścisłości"),
            body: loc(
              "Tune how conservative the bot is — from balanced FAQ help to maximum refusal when unsure.",
              "Dostosuj, jak ostro bot odmawia odpowiedzi — od zrównoważonej pomocy po maksymalną ostrożność."
            ),
            iconKey: "strict",
          },
          {
            title: loc("Embeddable widget", "Osadzalny widget"),
            body: loc(
              "Drop a lightweight chat widget on any page with a single script tag.",
              "Dodaj lekki widget czatu na dowolnej stronie jednym tagiem skryptu."
            ),
            iconKey: "widget",
          },
          {
            title: loc("Lead capture forms", "Formularze leadów"),
            body: loc(
              "When GroundFAQ cannot answer, collect email and question for your team to follow up.",
              "Gdy GroundFAQ nie może odpowiedzieć, zbierz e-mail i pytanie, by zespół mógł się odezwać."
            ),
            iconKey: "leads",
          },
          {
            title: loc("Multi-language ready", "Gotowość na wiele języków"),
            body: loc(
              "Serve visitors in English, Polish, and more as you expand your source content.",
              "Obsługuj odwiedzających po angielsku, polsku i w innych językach wraz z rozwojem treści."
            ),
            iconKey: "i18n",
          },
        ],
      },
      {
        blockType: "ctaBand" as const,
        heading: loc("Ready to answer with proof?", "Gotowy odpowiadać z dowodem?"),
        subcopy: loc("Set up your first agent in minutes.", "Skonfiguruj pierwszego agenta w kilka minut."),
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
      metaTitle: loc("How it works — GroundFAQ", "Jak to działa — GroundFAQ"),
      metaDescription: SUPPORT,
    },
    sections: [
      {
        blockType: "hero" as const,
        headline: loc("From sources to cited answers in three steps", "Ze źródeł do odpowiedzi z cytatem w trzech krokach"),
        subcopy: SUPPORT,
        primaryCta: cta(loc("Start free", "Zacznij za darmo"), "/register"),
        secondaryCta: cta(loc("Try live demo", "Wypróbuj demo"), "/demo"),
        showLiveChat: false,
      },
      {
        blockType: "steps" as const,
        heading: loc("The GroundFAQ workflow", "Przepływ pracy GroundFAQ"),
        items: [
          {
            title: loc("1. Connect sources", "1. Podłącz źródła"),
            body: loc(
              "Add URLs to your marketing site, help docs, or upload PDFs. GroundFAQ crawls and indexes them on a schedule.",
              "Dodaj URL-e strony marketingowej, dokumentacji lub wgraj PDF-y. GroundFAQ indeksuje je według harmonogramu."
            ),
          },
          {
            title: loc("2. Embed the widget", "2. Osadź widget"),
            body: loc(
              "Copy one script tag into your site. Customize colors to match your brand.",
              "Wklej jeden tag skryptu na stronę. Dostosuj kolory do swojej marki."
            ),
          },
          {
            title: loc("3. Answer with proof", "3. Odpowiadaj z dowodem"),
            body: loc(
              "Visitors ask natural-language questions. Every reply cites your content — or escalates to your team.",
              "Odwiedzający zadają pytania naturalnym językiem. Każda odpowiedź cytuje Twoje treści — lub eskaluje do zespołu."
            ),
          },
        ],
      },
      {
        blockType: "ctaBand" as const,
        heading: loc("See it live on the demo page", "Zobacz na żywo na stronie demo"),
        subcopy: loc(
          "Chat with our demo agent backed by real indexed FAQ content.",
          "Porozmawiaj z agentem demo opartym na prawdziwych zindeksowanych FAQ."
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
      metaTitle: loc("Pricing — GroundFAQ", "Cennik — GroundFAQ"),
      metaDescription: loc(
        "Simple plans for service businesses. Start free, upgrade when you need more sources and answers.",
        "Proste plany dla firm usługowych. Zacznij za darmo, rozszerzaj, gdy potrzebujesz więcej źródeł i odpowiedzi."
      ),
    },
    sections: [
      {
        blockType: "hero" as const,
        headline: loc("Pricing that scales with your FAQ volume", "Cennik rosnący z wolumenem FAQ"),
        subcopy: loc(
          "All plans include cited answers and strict grounding. No hidden per-seat fees.",
          "Wszystkie plany obejmują odpowiedzi z cytatami i ścisłe oparcie w źródłach. Bez ukrytych opłat za użytkownika."
        ),
        primaryCta: cta(loc("Start free", "Zacznij za darmo"), "/register"),
        secondaryCta: cta(loc("View plans", "Zobacz plany"), "/pricing"),
        showLiveChat: false,
      },
      {
        blockType: "pricing" as const,
        heading: loc("Choose your plan", "Wybierz plan"),
        plans: [
          {
            name: loc("Free", "Darmowy"),
            price: "0",
            period: "/month",
            description: loc("Evaluate GroundFAQ with real traffic", "Oceń GroundFAQ na prawdziwym ruchu"),
            features: [
              { feature: loc("500 answers / month", "500 odpowiedzi / mies.") },
              { feature: loc("1 agent", "1 agent") },
              { feature: loc("1 source", "1 źródło") },
              { feature: loc("Community support", "Wsparcie społeczności") },
            ],
            cta: cta(loc("Start free", "Zacznij za darmo"), "/register"),
          },
          {
            name: loc("Starter", "Starter"),
            price: "49",
            period: "/month",
            description: loc("For teams answering daily FAQ", "Dla zespołów odpowiadających codziennie na FAQ"),
            features: [
              { feature: loc("5,000 answers / month", "5 000 odpowiedzi / mies.") },
              { feature: loc("3 agents", "3 agentów") },
              { feature: loc("10 sources", "10 źródeł") },
              { feature: loc("Lead capture", "Przechwytywanie leadów") },
              { feature: loc("Email support", "Wsparcie e-mail") },
            ],
            cta: cta(loc("Get started", "Wybierz plan"), "/register"),
            highlighted: true,
          },
          {
            name: loc("Growth", "Growth"),
            price: "149",
            period: "/month",
            description: loc("Multiple brands and high volume", "Wiele marek i duży wolumen"),
            features: [
              { feature: loc("Unlimited answers", "Nielimitowane odpowiedzi") },
              { feature: loc("Unlimited agents", "Nielimitowani agenci") },
              { feature: loc("Unlimited sources", "Nielimitowane źródła") },
              { feature: loc("Priority support", "Priorytetowe wsparcie") },
              { feature: loc("Custom strict modes", "Niestandardowe tryby ścisłości") },
            ],
            cta: cta(loc("Contact sales", "Kontakt ze sprzedażą"), "/contact"),
          },
        ],
      },
      {
        blockType: "ctaBand" as const,
        heading: loc("Questions about pricing?", "Pytania o cennik?"),
        subcopy: loc(
          "We are happy to help you pick the right plan for your team.",
          "Chętnie pomożemy wybrać plan dopasowany do Twojego zespołu."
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
      metaTitle: loc("Live demo — GroundFAQ", "Demo na żywo — GroundFAQ"),
      metaDescription: loc(
        "Try GroundFAQ with a real widget backed by sample FAQ content.",
        "Wypróbuj GroundFAQ z prawdziwym widgetem opartym na przykładowych FAQ."
      ),
    },
    sections: [
      {
        blockType: "hero" as const,
        headline: loc("Ask our demo agent anything", "Zadaj pytanie naszemu agentowi demo"),
        subcopy: loc(
          "This widget uses real GroundFAQ infrastructure — grounded answers from indexed demo content.",
          "Ten widget korzysta z prawdziwej infrastruktury GroundFAQ — odpowiedzi oparte na zindeksowanych treściach demo."
        ),
        primaryCta: cta(loc("Start free", "Zacznij za darmo"), "/register"),
        secondaryCta: cta(loc("See features", "Zobacz funkcje"), "/features"),
        showLiveChat: true,
      },
      {
        blockType: "steps" as const,
        heading: loc("Try these demo questions", "Wypróbuj te pytania demo"),
        items: [
          {
            title: loc("Return policy", "Polityka zwrotów"),
            body: loc(
              "Ask: “What is your return policy?” and inspect the citation link.",
              "Zapytaj: „Jaka jest polityka zwrotów?” i sprawdź link cytatu."
            ),
          },
          {
            title: loc("Service pricing", "Cennik usług"),
            body: loc(
              "Ask: “How much does a service call cost?” — answers stay grounded in demo FAQ.",
              "Zapytaj: „Ile kosztuje wizyta serwisowa?” — odpowiedzi pochodzą z demo FAQ."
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
      metaTitle: loc("About — GroundFAQ", "O nas — GroundFAQ"),
      metaDescription: SUPPORT,
    },
    sections: [
      {
        blockType: "hero" as const,
        headline: loc("We build trust into every answer", "Budujemy zaufanie w każdej odpowiedzi"),
        subcopy: SUPPORT,
        primaryCta: cta(loc("Start free", "Zacznij za darmo"), "/register"),
        secondaryCta: cta(loc("Contact us", "Napisz do nas"), "/contact"),
        showLiveChat: false,
      },
      {
        blockType: "featureGrid" as const,
        heading: loc("Our story", "Nasza historia"),
        items: [
          {
            title: loc("Problem we saw", "Problem, który widzieliśmy"),
            body: loc(
              "Service businesses lose deals when chatbots invent prices, policies, or availability.",
              "Firmy usługowe tracą klientów, gdy chatboty wymyślają ceny, polityki lub dostępność."
            ),
            iconKey: "problem",
          },
          {
            title: loc("What we built", "Co zbudowaliśmy"),
            body: loc(
              "GroundFAQ treats your published content as the single source of truth — and shows visitors the proof.",
              "GroundFAQ traktuje opublikowane treści jako jedyne źródło prawdy — i pokazuje odwiedzającym dowód."
            ),
            iconKey: "product",
          },
          {
            title: loc("Who we serve", "Komu służymy"),
            body: loc(
              "B2B service companies across Europe who need FAQ automation without sacrificing accuracy.",
              "Firmom usługowym B2B w Europie, które potrzebują automatyzacji FAQ bez utraty dokładności."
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
      metaTitle: loc("Contact — GroundFAQ", "Kontakt — GroundFAQ"),
      metaDescription: loc(
        "Get in touch about GroundFAQ — sales, support, or partnerships.",
        "Skontaktuj się w sprawie GroundFAQ — sprzedaż, wsparcie lub partnerstwa."
      ),
    },
    sections: [
      {
        blockType: "hero" as const,
        headline: loc("Talk to our team", "Porozmawiaj z naszym zespołem"),
        subcopy: loc(
          "Questions about pricing, security, or a custom rollout? We typically reply within one business day.",
          "Pytania o cennik, bezpieczeństwo lub wdrożenie? Zwykle odpowiadamy w jeden dzień roboczy."
        ),
        primaryCta: cta(loc("Email us", "Napisz e-mail"), "mailto:hello@groundfaq.app"),
        secondaryCta: cta(loc("Try live demo", "Wypróbuj demo"), "/demo"),
        showLiveChat: false,
      },
      {
        blockType: "featureGrid" as const,
        heading: loc("Reach us", "Skontaktuj się"),
        items: [
          {
            title: loc("Sales", "Sprzedaż"),
            body: loc("hello@groundfaq.app", "hello@groundfaq.app"),
            iconKey: "email",
          },
          {
            title: loc("Support", "Wsparcie"),
            body: loc("support@groundfaq.app", "support@groundfaq.app"),
            iconKey: "support",
          },
          {
            title: loc("Location", "Lokalizacja"),
            body: loc(
              "Based in Poland, serving service businesses across Europe.",
              "Działamy z Polski, obsługując firmy usługowe w całej Europie."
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
      metaTitle: loc("Security — GroundFAQ", "Bezpieczeństwo — GroundFAQ"),
      metaDescription: loc(
        "How GroundFAQ protects your data, sources, and visitor conversations.",
        "Jak GroundFAQ chroni Twoje dane, źródła i rozmowy z odwiedzającymi."
      ),
    },
    sections: [
      {
        blockType: "hero" as const,
        headline: loc("Security you can explain to customers", "Bezpieczeństwo, które możesz wyjaśnić klientom"),
        subcopy: loc(
          "Your sources stay yours. Conversations are encrypted in transit. We do not train on your content.",
          "Twoje źródła pozostają Twoje. Rozmowy są szyfrowane w tranzycie. Nie trenujemy modeli na Twoich treściach."
        ),
        primaryCta: cta(loc("Contact security", "Kontakt ws. bezpieczeństwa"), "/contact"),
        secondaryCta: cta(loc("Read documentation", "Czytaj dokumentację"), "/blog"),
        showLiveChat: false,
      },
      {
        blockType: "featureGrid" as const,
        heading: loc("Our commitments", "Nasze zobowiązania"),
        items: [
          {
            title: loc("Data isolation", "Izolacja danych"),
            body: loc(
              "Each tenant's sources, chunks, and conversations are isolated at the database level.",
              "Źródła, fragmenty i rozmowy każdego tenant'a są izolowane na poziomie bazy danych."
            ),
            iconKey: "isolation",
          },
          {
            title: loc("Encryption in transit", "Szyfrowanie w tranzycie"),
            body: loc(
              "All API and widget traffic uses HTTPS/TLS.",
              "Cały ruch API i widgetu korzysta z HTTPS/TLS."
            ),
            iconKey: "encryption",
          },
          {
            title: loc("No training on your data", "Bez trenowania na Twoich danych"),
            body: loc(
              "Your indexed content is used only to answer your visitors — not to improve third-party models.",
              "Zindeksowane treści służą wyłącznie do odpowiadania odwiedzającym — nie do ulepszania modeli stron trzecich."
            ),
            iconKey: "privacy",
          },
          {
            title: loc("EU-friendly hosting", "Hosting przyjazny UE"),
            body: loc(
              "Infrastructure options suitable for European data residency requirements.",
              "Infrastruktura odpowiednia dla wymogów rezydencji danych w Europie."
            ),
            iconKey: "eu",
          },
        ],
      },
      {
        blockType: "ctaBand" as const,
        heading: loc("Need a security questionnaire?", "Potrzebujesz kwestionariusza bezpieczeństwa?"),
        subcopy: loc(
          "Request our security overview and data processing details.",
          "Poproś o przegląd bezpieczeństwa i informacje o przetwarzaniu danych."
        ),
        primaryCta: cta(loc("Contact us", "Napisz do nas"), "/contact"),
        secondaryCta: cta(loc("Read about security", "Przeczytaj o bezpieczeństwie"), "/security"),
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
] as const;

function postDefinitions() {
  return [
    {
      slug: "why-citations-matter",
      title: loc(
        "Why citations matter for service business chatbots",
        "Dlaczego cytaty mają znaczenie w chatbotach usługowych"
      ),
      excerpt: loc(
        "Generic AI chatbots invent policies and prices. Grounded answers with proof protect trust and conversions.",
        "Generyczne chatboty AI wymyślają polityki i ceny. Odpowiedzi z dowodem chronią zaufanie i konwersje."
      ),
      content: richTextParagraphs(
        [
          "When a prospect asks about your warranty or pricing, a wrong answer costs more than no answer at all.",
          "Citations turn every reply into verifiable proof — the visitor can click through to your own published terms.",
          "GroundFAQ was designed for teams where accuracy is a competitive advantage, not a nice-to-have.",
        ],
        [
          "Gdy potencjalny klient pyta o gwarancję lub cennik, błędna odpowiedź kosztuje więcej niż brak odpowiedzi.",
          "Cytaty zamieniają każdą odpowiedź w weryfikowalny dowód — odwiedzający może kliknąć do opublikowanych warunków.",
          "GroundFAQ powstało dla zespołów, gdzie dokładność to przewaga konkurencyjna, nie dodatek.",
        ]
      ),
      publishedAt: "2026-07-15T10:00:00.000Z",
    },
    {
      slug: "turn-unknown-questions-into-leads",
      title: loc("Turn unknown questions into leads", "Zamieniaj nieznane pytania w leady"),
      excerpt: loc(
        "The best FAQ bots do not guess — they capture contact details when your docs do not cover a topic.",
        "Najlepsze boty FAQ nie zgadują — zbierają kontakt, gdy dokumentacja nie obejmuje tematu."
      ),
      content: richTextParagraphs(
        [
          "Every business has gaps in documentation. New services, edge cases, and regional variations do not always make it into the help center.",
          "Instead of hallucinating an answer, GroundFAQ offers a lead form: name, email, and the original question routed to your inbox.",
          "Teams using lead capture report higher-quality follow-ups because sales already knows what the prospect asked.",
        ],
        [
          "Każda firma ma luki w dokumentacji. Nowe usługi, przypadki brzegowe i warianty regionalne nie zawsze trafiają do centrum pomocy.",
          "Zamiast zmyślać odpowiedź, GroundFAQ oferuje formularz leada: imię, e-mail i oryginalne pytanie trafiają do skrzynki.",
          "Zespoły z przechwytywaniem leadów zgłaszają lepsze follow-upy, bo sprzedaż wie, o co pytał prospect.",
        ]
      ),
      publishedAt: "2026-07-22T14:30:00.000Z",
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

async function upsertPage(payload: Payload, slug: string, data: Record<string, unknown>) {
  const found = await payload.find({
    collection: "pages",
    where: { slug: { equals: slug } },
    limit: 1,
    locale: "all",
    pagination: false,
  });

  if (found.docs[0]) {
    await payload.update({
      collection: "pages",
      id: found.docs[0].id,
      data,
      locale: "all",
    });
    return "updated";
  }

  await payload.create({
    collection: "pages",
    data: { slug, ...data },
    locale: "all",
  });
  return "created";
}

async function upsertPost(payload: Payload, slug: string, data: Record<string, unknown>) {
  const found = await payload.find({
    collection: "posts",
    where: { slug: { equals: slug } },
    limit: 1,
    locale: "all",
    pagination: false,
  });

  if (found.docs[0]) {
    await payload.update({
      collection: "posts",
      id: found.docs[0].id,
      data: { ...data, _status: "published" },
      locale: "all",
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
  console.log("Updated siteSettings (en + pl)");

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
