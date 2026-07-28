type AnswerStatus = "confirmed" | "partial" | "unknown";

type Citation = {
  sourceId: string;
  title: string;
  locator: string;
  url?: string | null;
  excerpt: string;
};

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  status?: AnswerStatus;
  citations?: Citation[];
};

type ChatResponse = {
  conversationId: string;
  status: AnswerStatus;
  answer: string;
  citations: Citation[];
  leadForm: boolean;
};

type WidgetConfig = {
  widgetKey: string;
  apiBase: string;
};

type Strings = {
  aiDisclosure: string;
  placeholder: string;
  send: string;
  close: string;
  title: string;
  leadTitle: string;
  email: string;
  phone: string;
  note: string;
  submitLead: string;
  leadThanks: string;
  leadError: string;
  chatError: string;
  statusConfirmed: string;
  statusPartial: string;
  statusUnknown: string;
  citations: string;
};

const CSS = `
.gf-root {
  --gf-primary: #0f172a;
  --gf-accent: #2563eb;
  --gf-bg: #ffffff;
  --gf-border: #e2e8f0;
  --gf-muted: #64748b;
  --gf-user-bg: #eff6ff;
  --gf-assistant-bg: #f8fafc;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  font-size: 14px;
  line-height: 1.5;
  color: var(--gf-primary);
  position: fixed;
  bottom: 20px;
  right: 20px;
  z-index: 2147483000;
}
.gf-launcher {
  width: 56px;
  height: 56px;
  border-radius: 9999px;
  border: none;
  background: var(--gf-accent);
  color: #fff;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.18);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.15s ease;
}
.gf-launcher:hover { transform: scale(1.05); }
.gf-launcher svg { width: 24px; height: 24px; fill: currentColor; }
.gf-panel {
  position: absolute;
  bottom: 72px;
  right: 0;
  width: min(380px, calc(100vw - 32px));
  height: min(560px, calc(100vh - 120px));
  background: var(--gf-bg);
  border: 1px solid var(--gf-border);
  border-radius: 16px;
  box-shadow: 0 16px 48px rgba(15, 23, 42, 0.16);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.gf-panel[hidden] { display: none !important; }
.gf-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid var(--gf-border);
  background: #fff;
}
.gf-header-title { font-weight: 600; font-size: 15px; }
.gf-close {
  border: none;
  background: transparent;
  color: var(--gf-muted);
  cursor: pointer;
  padding: 4px;
  border-radius: 6px;
  line-height: 0;
}
.gf-close:hover { background: #f1f5f9; color: var(--gf-primary); }
.gf-disclosure {
  padding: 8px 16px;
  font-size: 12px;
  color: var(--gf-muted);
  background: #f8fafc;
  border-bottom: 1px solid var(--gf-border);
}
.gf-messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.gf-message {
  max-width: 92%;
  padding: 10px 12px;
  border-radius: 12px;
  white-space: pre-wrap;
  word-break: break-word;
}
.gf-message-user {
  align-self: flex-end;
  background: var(--gf-user-bg);
  border-bottom-right-radius: 4px;
}
.gf-message-assistant {
  align-self: flex-start;
  background: var(--gf-assistant-bg);
  border: 1px solid var(--gf-border);
  border-bottom-left-radius: 4px;
}
.gf-badge {
  display: inline-block;
  margin-top: 6px;
  padding: 2px 8px;
  border-radius: 9999px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.02em;
}
.gf-badge-confirmed { background: #dcfce7; color: #166534; }
.gf-badge-partial { background: #fef9c3; color: #854d0e; }
.gf-badge-unknown { background: #fee2e2; color: #991b1b; }
.gf-citations { margin-top: 8px; }
.gf-citation {
  border: 1px solid var(--gf-border);
  border-radius: 8px;
  overflow: hidden;
  margin-top: 6px;
  background: #fff;
}
.gf-citation summary {
  cursor: pointer;
  padding: 8px 10px;
  font-size: 12px;
  font-weight: 500;
  list-style: none;
}
.gf-citation summary::-webkit-details-marker { display: none; }
.gf-citation-body {
  padding: 0 10px 10px;
  font-size: 12px;
  color: var(--gf-muted);
}
.gf-citation-link {
  color: var(--gf-accent);
  text-decoration: none;
  font-size: 12px;
}
.gf-citation-link:hover { text-decoration: underline; }
.gf-lead {
  padding: 12px 16px;
  border-top: 1px solid var(--gf-border);
  background: #fffbeb;
}
.gf-lead[hidden] { display: none !important; }
.gf-lead-title { font-size: 13px; font-weight: 600; margin-bottom: 8px; }
.gf-lead label {
  display: block;
  font-size: 12px;
  color: var(--gf-muted);
  margin-bottom: 4px;
}
.gf-lead input,
.gf-lead textarea {
  width: 100%;
  box-sizing: border-box;
  border: 1px solid var(--gf-border);
  border-radius: 8px;
  padding: 8px 10px;
  margin-bottom: 8px;
  font: inherit;
}
.gf-lead textarea { min-height: 64px; resize: vertical; }
.gf-lead-submit {
  width: 100%;
  border: none;
  border-radius: 8px;
  padding: 10px;
  background: var(--gf-accent);
  color: #fff;
  font-weight: 600;
  cursor: pointer;
}
.gf-lead-submit:disabled { opacity: 0.6; cursor: not-allowed; }
.gf-lead-thanks {
  font-size: 13px;
  color: #166534;
  padding: 8px 0;
}
.gf-input-row {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid var(--gf-border);
  background: #fff;
}
.gf-input {
  flex: 1;
  border: 1px solid var(--gf-border);
  border-radius: 9999px;
  padding: 10px 14px;
  font: inherit;
}
.gf-input:focus {
  outline: 2px solid #bfdbfe;
  border-color: var(--gf-accent);
}
.gf-send {
  border: none;
  border-radius: 9999px;
  padding: 0 16px;
  background: var(--gf-accent);
  color: #fff;
  font-weight: 600;
  cursor: pointer;
}
.gf-send:disabled { opacity: 0.6; cursor: not-allowed; }
.gf-typing {
  align-self: flex-start;
  color: var(--gf-muted);
  font-size: 13px;
  padding: 4px 0;
}
`;

function isPolish(): boolean {
  const lang = document.documentElement.lang || "";
  return lang.toLowerCase().startsWith("pl");
}

function getStrings(): Strings {
  if (isPolish()) {
    return {
      aiDisclosure: "Rozmawiasz z asystentem AI",
      placeholder: "Napisz pytanie…",
      send: "Wyślij",
      close: "Zamknij",
      title: "GroundFAQ",
      leadTitle: "Zostaw kontakt — odezwiemy się",
      email: "E-mail",
      phone: "Telefon",
      note: "Wiadomość (opcjonalnie)",
      submitLead: "Wyślij dane",
      leadThanks: "Dziękujemy! Skontaktujemy się wkrótce.",
      leadError: "Nie udało się wysłać formularza. Spróbuj ponownie.",
      chatError: "Coś poszło nie tak. Spróbuj ponownie.",
      statusConfirmed: "potwierdzone",
      statusPartial: "częściowe",
      statusUnknown: "nieznane",
      citations: "Źródła",
    };
  }
  return {
    aiDisclosure: "You are chatting with AI",
    placeholder: "Ask a question…",
    send: "Send",
    close: "Close",
    title: "GroundFAQ",
    leadTitle: "Leave your contact — we'll follow up",
    email: "Email",
    phone: "Phone",
    note: "Message (optional)",
    submitLead: "Submit",
    leadThanks: "Thanks! We'll be in touch soon.",
    leadError: "Could not submit the form. Please try again.",
    chatError: "Something went wrong. Please try again.",
    statusConfirmed: "confirmed",
    statusPartial: "partial",
    statusUnknown: "unknown",
    citations: "Sources",
  };
}

function getScriptConfig(): WidgetConfig | null {
  const script =
    (document.currentScript as HTMLScriptElement | null) ??
    document.querySelector<HTMLScriptElement>("script[data-widget-key]");
  if (!script) return null;

  const widgetKey = script.getAttribute("data-widget-key")?.trim();
  if (!widgetKey) return null;

  let apiBase = script.getAttribute("data-api-base")?.trim();
  if (!apiBase) {
    if (script.src) {
      try {
        apiBase = new URL(script.src).origin;
      } catch {
        apiBase = window.location.origin;
      }
    } else {
      apiBase = window.location.origin;
    }
  }

  return { widgetKey, apiBase: apiBase.replace(/\/$/, "") };
}

function statusLabel(status: AnswerStatus, strings: Strings): string {
  switch (status) {
    case "confirmed":
      return strings.statusConfirmed;
    case "partial":
      return strings.statusPartial;
    default:
      return strings.statusUnknown;
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function injectStyles(): void {
  if (document.getElementById("gf-widget-styles")) return;
  const style = document.createElement("style");
  style.id = "gf-widget-styles";
  style.textContent = CSS;
  document.head.appendChild(style);
}

class GroundFAQWidget {
  private config: WidgetConfig;
  private strings: Strings;
  private conversationId: string | null = null;
  private messages: ChatMessage[] = [];
  private isLoading = false;
  private showLeadForm = false;
  private leadSubmitted = false;

  private root!: HTMLDivElement;
  private panel!: HTMLDivElement;
  private messagesEl!: HTMLDivElement;
  private leadFormEl!: HTMLFormElement;
  private leadThanksEl!: HTMLDivElement;
  private inputEl!: HTMLInputElement;
  private sendBtn!: HTMLButtonElement;
  private chatForm!: HTMLFormElement;

  constructor(config: WidgetConfig) {
    this.config = config;
    this.strings = getStrings();
    injectStyles();
    this.render();
  }

  private render(): void {
    this.root = document.createElement("div");
    this.root.className = "gf-root";
    this.root.innerHTML = `
      <div class="gf-panel" hidden>
        <div class="gf-header">
          <span class="gf-header-title">${escapeHtml(this.strings.title)}</span>
          <button type="button" class="gf-close" aria-label="${escapeHtml(this.strings.close)}">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path fill="currentColor" d="M18.3 5.71a1 1 0 0 0-1.41 0L12 10.59 7.11 5.7A1 1 0 0 0 5.7 7.11L10.59 12l-4.9 4.89a1 1 0 1 0 1.41 1.42L12 13.41l4.89 4.9a1 1 0 0 0 1.42-1.42L13.41 12l4.9-4.89a1 1 0 0 0-.01-1.4z"/>
            </svg>
          </button>
        </div>
        <div class="gf-disclosure">${escapeHtml(this.strings.aiDisclosure)}</div>
        <div class="gf-messages"></div>
        <form class="gf-lead" hidden>
          <div class="gf-lead-title">${escapeHtml(this.strings.leadTitle)}</div>
          <div class="gf-lead-thanks" hidden></div>
          <label>${escapeHtml(this.strings.email)}<input type="email" name="email" autocomplete="email" /></label>
          <label>${escapeHtml(this.strings.phone)}<input type="tel" name="phone" autocomplete="tel" /></label>
          <label>${escapeHtml(this.strings.note)}<textarea name="note"></textarea></label>
          <button type="submit" class="gf-lead-submit">${escapeHtml(this.strings.submitLead)}</button>
        </form>
        <form class="gf-input-row">
          <input class="gf-input" type="text" placeholder="${escapeHtml(this.strings.placeholder)}" maxlength="4000" autocomplete="off" />
          <button class="gf-send" type="submit">${escapeHtml(this.strings.send)}</button>
        </form>
      </div>
      <button type="button" class="gf-launcher" aria-label="${escapeHtml(this.strings.title)}">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.2L4 17.2V4h16v12z"/>
        </svg>
      </button>
    `;

    document.body.appendChild(this.root);

    this.panel = this.root.querySelector(".gf-panel") as HTMLDivElement;
    this.messagesEl = this.root.querySelector(".gf-messages") as HTMLDivElement;
    this.leadFormEl = this.root.querySelector(".gf-lead") as HTMLFormElement;
    this.leadThanksEl = this.root.querySelector(".gf-lead-thanks") as HTMLDivElement;
    this.inputEl = this.root.querySelector(".gf-input") as HTMLInputElement;
    this.sendBtn = this.root.querySelector(".gf-send") as HTMLButtonElement;
    this.chatForm = this.root.querySelector(".gf-input-row") as HTMLFormElement;

    const launcher = this.root.querySelector(".gf-launcher") as HTMLButtonElement;
    const closeBtn = this.root.querySelector(".gf-close") as HTMLButtonElement;

    launcher.addEventListener("click", () => this.togglePanel(true));
    closeBtn.addEventListener("click", () => this.togglePanel(false));
    this.chatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      void this.sendMessage();
    });
    this.leadFormEl.addEventListener("submit", (e) => {
      e.preventDefault();
      void this.submitLead();
    });
  }

  private togglePanel(open: boolean): void {
    this.panel.hidden = !open;
    if (open) this.inputEl.focus();
  }

  private setLoading(loading: boolean): void {
    this.isLoading = loading;
    this.inputEl.disabled = loading;
    this.sendBtn.disabled = loading;
    this.renderMessages();
  }

  private renderMessages(): void {
    this.messagesEl.innerHTML = "";

    for (const msg of this.messages) {
      const el = document.createElement("div");
      el.className = `gf-message gf-message-${msg.role}`;
      el.textContent = msg.content;

      if (msg.role === "assistant" && msg.status) {
        const badge = document.createElement("span");
        badge.className = `gf-badge gf-badge-${msg.status}`;
        badge.textContent = statusLabel(msg.status, this.strings);
        el.appendChild(badge);

        if (msg.citations && msg.citations.length > 0) {
          const citationsWrap = document.createElement("div");
          citationsWrap.className = "gf-citations";

          const heading = document.createElement("div");
          heading.style.fontSize = "12px";
          heading.style.fontWeight = "600";
          heading.style.marginTop = "8px";
          heading.textContent = this.strings.citations;
          citationsWrap.appendChild(heading);

          for (const citation of msg.citations) {
            const details = document.createElement("details");
            details.className = "gf-citation";

            const summary = document.createElement("summary");
            summary.textContent = `${citation.title} — ${citation.locator}`;
            details.appendChild(summary);

            const body = document.createElement("div");
            body.className = "gf-citation-body";
            body.textContent = citation.excerpt;

            if (citation.url) {
              const link = document.createElement("a");
              link.className = "gf-citation-link";
              link.href = citation.url;
              link.target = "_blank";
              link.rel = "noopener noreferrer";
              link.textContent = citation.url;
              body.appendChild(document.createElement("br"));
              body.appendChild(link);
            }

            details.appendChild(body);
            citationsWrap.appendChild(details);
          }

          el.appendChild(citationsWrap);
        }
      }

      this.messagesEl.appendChild(el);
    }

    if (this.isLoading) {
      const typing = document.createElement("div");
      typing.className = "gf-typing";
      typing.textContent = "…";
      this.messagesEl.appendChild(typing);
    }

    this.messagesEl.scrollTop = this.messagesEl.scrollHeight;
    this.updateLeadFormVisibility();
  }

  private updateLeadFormVisibility(): void {
    const show = this.showLeadForm && !this.leadSubmitted;
    this.leadFormEl.hidden = !show;
    if (this.leadSubmitted) {
      this.leadThanksEl.hidden = false;
      this.leadThanksEl.textContent = this.strings.leadThanks;
      Array.from(this.leadFormEl.elements).forEach((el) => {
        if (el instanceof HTMLElement && el !== this.leadThanksEl) {
          el.hidden = true;
        }
      });
      const submit = this.leadFormEl.querySelector(".gf-lead-submit");
      if (submit instanceof HTMLElement) submit.hidden = true;
    }
  }

  private async sendMessage(): Promise<void> {
    const text = this.inputEl.value.trim();
    if (!text || this.isLoading) return;

    this.inputEl.value = "";
    this.messages.push({ role: "user", content: text });
    this.setLoading(true);

    try {
      const body: Record<string, string> = {
        widgetKey: this.config.widgetKey,
        message: text,
      };
      if (this.conversationId) body.conversationId = this.conversationId;

      const res = await fetch(`${this.config.apiBase}/api/v1/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error("chat_failed");

      const data = (await res.json()) as ChatResponse;
      this.conversationId = data.conversationId;
      this.showLeadForm = data.leadForm;
      this.messages.push({
        role: "assistant",
        content: data.answer,
        status: data.status,
        citations: data.citations,
      });
    } catch {
      this.messages.push({ role: "assistant", content: this.strings.chatError, status: "unknown" });
    } finally {
      this.setLoading(false);
    }
  }

  private async submitLead(): Promise<void> {
    if (!this.conversationId || this.leadSubmitted) return;

    const submitBtn = this.leadFormEl.querySelector(".gf-lead-submit") as HTMLButtonElement;
    submitBtn.disabled = true;

    const formData = new FormData(this.leadFormEl);
    const email = String(formData.get("email") ?? "").trim();
    const phone = String(formData.get("phone") ?? "").trim();
    const note = String(formData.get("note") ?? "").trim();

    const payload: Record<string, string> = {
      widgetKey: this.config.widgetKey,
      conversationId: this.conversationId,
    };
    if (email) payload.email = email;
    if (phone) payload.phone = phone;
    if (note) payload.note = note;

    try {
      const res = await fetch(`${this.config.apiBase}/api/v1/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("lead_failed");
      this.leadSubmitted = true;
      this.updateLeadFormVisibility();
    } catch {
      submitBtn.disabled = false;
      alert(this.strings.leadError);
    }
  }
}

function boot(): void {
  const config = getScriptConfig();
  if (!config) return;
  new GroundFAQWidget(config);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}

export {};
