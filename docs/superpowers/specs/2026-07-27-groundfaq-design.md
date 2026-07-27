# GroundFAQ — Design Spec (Podprojekt 1)

**Date:** 2026-07-27  
**Status:** Draft for user review  
**Working name:** GroundFAQ (temporary; was TrustReply — domains too expensive; pending domain check for groundfaq.com/.io/.app)  
**Codename / repo:** chatbotex

## 1. Goal

Build a B2B SaaS **Verified Answer Engine** for **service businesses**, sold globally (EN + PL UI). The agent answers **only from approved company sources**, shows **citations**, uses **strict refusal** when evidence is insufficient, captures **leads** when it cannot answer, and surfaces **knowledge gaps, contradictions, health scores, and regression evals**.

Long-term vision (out of this sub-project, ordered later): helpdesk/inbox → WhatsApp/Messenger/voice → Agency white-label + SSO + integrations marketplace.

## 2. Decisions locked in

| Topic | Decision |
| --- | --- |
| Segment | Service firms (horizontal within services; no single vertical niche for GTM copy) |
| Geography | Global GTM; product UI EN + PL |
| JTBD | Hybrid: trusted FAQ + lead when unknown; also deflection and citation trust |
| Approach | Full engine from day 1 (not demo-stub-first) |
| End-state scope | Full platform ambition (C), but **sequenced**; this spec = sub-project 1 only |
| Sub-project order | 1) Answer Engine + moat → 2) Helpdesk light → 3) Channels → 4) Agency/SSO |
| Hosting app | Vercel (Next.js) |
| Data | Own Postgres + pgvector (managed host e.g. Neon/Railway; Docker for local) |
| Jobs | Separate Docker worker (not Vercel-only) + queue |
| Billing | Stripe in v1 (Free / Starter / Growth) |
| Validation reality | No warm lead list; landing + public demo + outbound/inbound from scratch |
| Product name | GroundFAQ (temporary; was TrustReply) |

## 3. Product promise

> AI that answers only from your materials, shows proof for every answer, and turns unanswered questions into leads.

Not: “Build a chatbot in two minutes.”

Visitor-facing AI disclosure is required (EU transparency; product feature, not only legal footer).

## 4. In scope (Sub-project 1)

### Core
- Auth (email/password or magic link), tenants, memberships
- Agent per tenant (start with **one agent in Free/Starter**; Growth may allow more later — schema supports multiple)
- Add domain → crawl (sitemap + links)
- Import PDF, DOCX, TXT
- Clean, chunk, embed; hybrid retrieval (FTS + vector) + rerank
- Answer statuses: `confirmed` | `partial` | `unknown`
- Citations on answers (source title, section/locator, URL or document id)
- Strict mode levels: `loose` | `balanced` | `strict` | `quotes_only`
- Embeddable widget + basic branding
- Conversation history
- Lead form on `unknown` (and optionally on `partial`) with email/phone + conversation summary
- Dashboard: conversations, unanswered / knowledge gaps
- Usage limits + Stripe (Free / Starter / Growth)
- PL + EN app/marketing strings
- “You are chatting with AI” disclosure in widget

### Moat pack (included in this sub-project)
- Contradiction detection across sources + admin alerts + safe visitor response (“sources conflict — contact us”)
- Knowledge Health Score (coverage, stale pages, missing topics, broken links, low-trust content)
- Automated eval / regression suite (generate control questions; re-run after re-index; report correctness, grounding, hallucinations, answer drift)
- Knowledge gap loop (aggregate unanswered intents → one-click add answer / source)

### Explicitly out of Sub-project 1
- WhatsApp, Messenger, voice
- Full helpdesk / live agent inbox (comes in sub-project 2)
- Agency white-label, partner billing, SSO, integrations marketplace
- Custom LLM training / own model weights
- Graph RAG as default architecture

## 5. Architecture

```
[Visitor site] --widget--> [Next.js API on Vercel] --> [Postgres+pgvector]
                                      |                        ^
                                      v                        |
                               [Queue] --> [Worker Docker] ----+
                                            crawl/parse/embed/
                                            contradictions/
                                            health/evals
[Admin browser] ----------> [Next.js App on Vercel]
[Stripe] <----------------> webhooks on Vercel
[Object storage] <--------- PDFs/DOCX (R2 or S3-compatible)
[LLM providers] <---------- abstracted client (OpenAI/Anthropic)
```

### Components
- **Web:** Next.js App Router — marketing, auth, dashboard, billing
- **API:** Route handlers / server actions — chat, sources, leads, health, evals
- **DB:** PostgreSQL + pgvector; multi-tenant `tenant_id` on all tenant-owned rows
- **Worker:** long-running jobs (crawl, OCR/parse, embeddings, contradiction scan, health, evals)
- **Queue:** BullMQ (Redis) or Inngest — pick one in implementation plan; default recommendation **Inngest** if minimizing Redis ops, else **BullMQ** with Redis for local Docker parity
- **Widget:** separate JS bundle loaded via script tag
- **LLM abstraction:** swappable providers; never train on customer data; disclose providers in settings

### Answer pipeline
1. Classify question (language, intent bucket)
2. Filter sources by agent visibility / language
3. Full-text search + vector search
4. Merge + rerank
5. Sufficiency check (enough evidence?)
6. Generate answer constrained to retrieved chunks
7. Grounding check (claims supported?)
8. Attach citations; set status `confirmed` | `partial` | `unknown`
9. If contradictions among top chunks → refuse + flag; do not pick arbitrarily
10. If `unknown` → offer lead capture

### Multi-tenancy & security
- Every chunk/document/conversation/lead/job scoped by `tenant_id`
- Prefer Postgres RLS **or** mandatory repository-layer filters + automated isolation tests (both ideal; at least repository filters + tests in v1)
- Widget public key / site allowlist per agent
- No cross-tenant vector results

## 6. Data model (logical)

- `tenants`, `users`, `memberships`
- `agents` — domain, `strict_mode`, branding, languages, widget key
- `sources` — type url|pdf|docx|txt, status, last_crawled_at
- `documents` — extracted text metadata, `content_hash`, `trust_level`, `updated_at`
- `chunks` — text, embedding, locators, `source_id`, `document_id`, language
- `conversations`, `messages` — role, content, status, citations JSON
- `leads` — contact fields, summary, `conversation_id`
- `knowledge_gaps` — intent key, count, sample questions, resolved_at
- `contradictions` — topic, chunk_ids, status open|resolved
- `health_scores` — scores + breakdown JSON, computed_at
- `eval_suites`, `eval_runs`, `eval_results`
- `jobs` — type, status, payload, error
- `usage_events`, `subscriptions` — Stripe customer/subscription ids, plan limits

## 7. User flows

### Admin
1. Sign up → tenant + default agent
2. Enter website URL → crawl job → review discovered pages
3. Upload PDFs/DOCX → index
4. Set strict mode → preview sample Q&A
5. Copy widget snippet → publish
6. Monitor conversations, gaps, contradictions, health, eval runs
7. Hit plan limits → Stripe upgrade

### Visitor
1. Open widget (AI disclosure visible)
2. Ask question → answer + citations **or** partial **or** unknown + contact form
3. Lead appears in admin dashboard with summary

### Error / edge cases
- Crawl failures (JS-heavy sites, 403): source status + admin guidance; do not silently invent coverage
- Strict mode + insufficient evidence: `unknown`, never invent
- Conflicting sources: visitor told to contact human; admin alert created
- Plan limits: soft block + upgrade CTA

## 8. UI surfaces

- **Marketing:** EN/PL landing, pricing, public demo on a sample service-business knowledge base
- **App:** onboarding wizard, sources, preview Q&A, settings, conversations, leads, gaps, contradictions, health, evals, billing
- **Widget:** lightweight, accessible; answer status; expandable citations; lead form; AI disclosure

Visual direction for marketing/app will follow GroundFAQ brand (to be set at implementation; avoid generic purple-AI clichés). Prefer clarity and “evidence” metaphor over chatbot gimmicks.

## 9. Pricing (v1 targets, PLN)

Aligned with original business analysis; exact Stripe price IDs set at implementation:

| Plan | Price | Intent |
| --- | --- | --- |
| Free | 0 | Demo: 1 agent, low page/message caps, branding on, no PDF, short history |
| Starter | ~149 PLN/mo | Small service firms |
| Growth | ~399 PLN/mo | Primary plan — multi-agent/domains later, gaps analytics, webhooks |
| Pro / Agency / Enterprise | Later (sub-projects 1+ / 4) | Not required to ship sub-project 1 core loop |

Usage metering: messages/conversations + pages indexed; enforce in API.

## 10. Testing strategy

- **Unit:** chunking, citation attachment, sufficiency/strict gates, contradiction pairing heuristics
- **Integration:** crawl→chunks; chat API against fixture KB; Stripe webhook; tenant isolation tests
- **Eval harness:** golden Q&A for demo tenant; regression after re-index
- **Manual:** widget on ≥2 demo sites before public launch

## 11. Success metrics (pre-MRR)

- Agents published (widget live)
- Conversations / week
- % confirmed vs unknown
- Leads created
- 60- and 90-day retention
- Eval grounding score trend

## 12. Roadmap after Sub-project 1

1. **Sub-project 2 — Helpdesk light:** human inbox, handoff with transcript summary, basic live take-over  
2. **Sub-project 3 — Channels:** WhatsApp, Messenger, voice  
3. **Sub-project 4 — Agency / Enterprise:** white-label, partner panel, SSO, marketplace integrations  

## 13. Open items (non-blocking)

- Final brand domain for GroundFAQ
- Exact queue choice: Inngest vs BullMQ+Redis (default lean: Inngest on Vercel + worker where needed)
- Auth provider: NextAuth/Auth.js vs custom magic link
- Managed Postgres region: prefer EU if cost-comparable with Vercel

These are decided during implementation plan / first sprint without changing product scope.
