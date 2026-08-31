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
  status: AnswerStatus | null;
  answer: string;
  citations: Citation[];
  leadForm: boolean;
  suggestedQuestions?: string[];
};

type RemoteWidgetConfig = {
  displayName?: string | null;
  brandColor?: string | null;
  logoUrl?: string | null;
  widgetPosition?: string | null;
  headerSubtitle?: string | null;
  welcomeMessage?: string | null;
  suggestedQuestions?: string[];
  leadFormEnabled?: boolean;
  languages?: string[];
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
  leadCta: string;
  leadDismiss: string;
  email: string;
  phone: string;
  note: string;
  noteToggle: string;
  submitLead: string;
  leadThanks: string;
  leadError: string;
  chatError: string;
  usageLimitExceeded: string;
  statusConfirmed: string;
  statusPartial: string;
  statusUnknown: string;
  citations: string;
};

const CSS = `
.gf-root {
  --gf-primary: #1c1610;
  --gf-accent: #b42318;
  --gf-bg: #faf6ee;
  --gf-paper: #f2ece0;
  --gf-border: #c9bda8;
  --gf-muted: #6a5f52;
  --gf-user-bg: #1c1610;
  --gf-assistant-bg: #faf6ee;
  font-family: "IBM Plex Sans", "Segoe UI", system-ui, sans-serif;
  font-size: 14px;
  line-height: 1.5;
  color: var(--gf-primary);
  position: fixed;
  bottom: 20px;
  right: 20px;
  z-index: 2147483000;
}
.gf-root.gf-pos-left {
  right: auto;
  left: 20px;
}
.gf-root.gf-pos-left .gf-panel {
  right: auto;
  left: 0;
}
.gf-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 8px 12px;
  border-top: 1px solid var(--gf-border);
  background: var(--gf-assistant-bg);
}
.gf-chip {
  border: 1px solid var(--gf-border);
  background: var(--gf-bg);
  border-radius: 0;
  padding: 4px 10px;
  font-size: 12px;
  cursor: pointer;
  color: var(--gf-primary);
  text-align: left;
}
.gf-chip:hover { border-color: var(--gf-primary); }
.gf-header-brand { display: flex; align-items: center; gap: 8px; min-width: 0; }
.gf-header-logo {
  width: 28px;
  height: 28px;
  border-radius: 9999px;
  object-fit: cover;
  background: rgba(255,255,255,0.2);
  flex-shrink: 0;
}
.gf-header-initial {
  width: 28px;
  height: 28px;
  border-radius: 9999px;
  background: rgba(255,255,255,0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  flex-shrink: 0;
}
.gf-header-text { min-width: 0; }
.gf-header-sub {
  font-size: 11px;
  opacity: 0.85;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.gf-citations summary {
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  color: var(--gf-muted);
  margin-top: 8px;
}
.gf-citations ol {
  margin: 6px 0 0;
  padding-left: 18px;
  font-size: 12px;
}
.gf-launcher {
  min-width: 52px;
  height: 52px;
  border-radius: 0;
  border: 1px solid #1c1610;
  background: #1c1610;
  color: #f2ece0;
  cursor: pointer;
  box-shadow: 3px 3px 0 rgba(28, 22, 16, 0.18);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.15s ease, background 0.15s ease;
}
.gf-launcher:hover { background: #b42318; transform: translateY(-1px); }
.gf-launcher svg { width: 22px; height: 22px; fill: currentColor; }
.gf-panel {
  position: absolute;
  bottom: 68px;
  right: 0;
  width: min(380px, calc(100vw - 32px));
  height: min(560px, calc(100vh - 120px));
  background: var(--gf-paper);
  border: 1px solid var(--gf-primary);
  border-radius: 0;
  box-shadow: 6px 6px 0 rgba(28, 22, 16, 0.12);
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
  background: #e6dcc8;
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
.gf-close:hover { background: #e6dcc8; color: var(--gf-primary); }
.gf-disclosure {
  padding: 8px 16px;
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--gf-muted);
  background: var(--gf-paper);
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
  border-radius: 0;
  white-space: pre-wrap;
  word-break: break-word;
}
.gf-message-user {
  align-self: flex-end;
  background: var(--gf-user-bg);
  color: #f2ece0;
}
.gf-message-assistant {
  align-self: flex-start;
  background: var(--gf-assistant-bg);
  border: 1px solid var(--gf-border);
}
.gf-badge {
  display: inline-block;
  margin-top: 6px;
  padding: 2px 6px;
  border-radius: 0;
  border: 1.5px solid currentColor;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.12em;
}
.gf-badge-confirmed { background: transparent; color: #1f4d3a; }
.gf-badge-partial { background: transparent; color: #9a6b16; }
.gf-badge-unknown { background: transparent; color: #9f1239; }
.gf-citations { margin-top: 8px; }
.gf-citation {
  border: 1px solid var(--gf-border);
  border-radius: 0;
  overflow: hidden;
  margin-top: 6px;
  background: var(--gf-bg);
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
.gf-lead-wrap {
  border-top: 1px solid var(--gf-border);
  background: #f3e6c8;
  flex-shrink: 0;
  max-height: 42%;
  overflow: auto;
}
.gf-lead-wrap[hidden] { display: none !important; }
.gf-lead-prompt {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 12px 10px 16px;
}
.gf-lead-prompt[hidden] { display: none !important; }
.gf-lead-prompt-text {
  font-size: 12px;
  font-weight: 600;
  color: var(--gf-primary);
  line-height: 1.35;
  min-width: 0;
}
.gf-lead-prompt-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}
.gf-lead-open {
  border: none;
  border-radius: 0;
  padding: 6px 12px;
  background: var(--gf-primary);
  color: #f2ece0;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}
.gf-lead-dismiss {
  border: none;
  background: transparent;
  color: var(--gf-muted);
  cursor: pointer;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  font-size: 18px;
  line-height: 1;
}
.gf-lead-dismiss:hover { background: #f1f5f9; color: var(--gf-primary); }
.gf-lead {
  padding: 10px 16px 12px;
}
.gf-lead[hidden] { display: none !important; }
.gf-lead-title {
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.gf-lead label {
  display: block;
  font-size: 11px;
  color: var(--gf-muted);
  margin-bottom: 3px;
}
.gf-lead input,
.gf-lead textarea {
  width: 100%;
  box-sizing: border-box;
  border: 1px solid var(--gf-border);
  border-radius: 0;
  padding: 7px 10px;
  margin-bottom: 8px;
  font: inherit;
  font-size: 13px;
  background: var(--gf-bg);
}
.gf-lead-fields {
  display: flex;
  flex-direction: column;
}
.gf-lead-note details {
  margin-bottom: 8px;
}
.gf-lead-note summary {
  cursor: pointer;
  font-size: 12px;
  color: var(--gf-muted);
  font-weight: 500;
  margin-bottom: 6px;
}
.gf-lead textarea { min-height: 48px; resize: vertical; }
.gf-lead-submit {
  width: 100%;
  border: none;
  border-radius: 0;
  padding: 8px;
  background: var(--gf-primary);
  color: #f2ece0;
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
}
.gf-lead-submit:disabled { opacity: 0.6; cursor: not-allowed; }
.gf-lead-thanks {
  font-size: 13px;
  color: #1f4d3a;
  padding: 10px 16px;
}
.gf-lead-thanks[hidden] { display: none !important; }
.gf-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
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
  border-radius: 0;
  padding: 10px 12px;
  font: inherit;
  background: var(--gf-bg);
}
.gf-input:focus {
  outline: 2px solid #b42318;
  border-color: var(--gf-primary);
}
.gf-send {
  border: none;
  border-radius: 0;
  padding: 0 16px;
  background: var(--gf-primary);
  color: #f2ece0;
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

function getStrings(): Strings {
  return {
    aiDisclosure: "You are chatting with AI",
    placeholder: "Ask a question…",
    send: "Send",
    close: "Close",
    title: "GroundFAQ",
    leadTitle: "Pass this to the team",
    leadCta: "Leave contact",
    leadDismiss: "Not now",
    email: "Email",
    phone: "Phone",
    note: "Message (optional)",
    noteToggle: "Add a message",
    submitLead: "Send",
    leadThanks: "Thanks! We'll be in touch soon.",
    leadError: "Could not submit the form. Please try again.",
    chatError: "Something went wrong. Please try again.",
    usageLimitExceeded:
      "This site has reached its free monthly message limit. Please try again later or contact the site owner.",
    statusConfirmed: "confirmed",
    statusPartial: "partial",
    statusUnknown: "outside FAQ",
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
  private remote: RemoteWidgetConfig | null = null;
  private strings: Strings;
  private conversationId: string | null = null;
  private messages: ChatMessage[] = [];
  private isLoading = false;
  private showLeadForm = false;
  private leadExpanded = false;
  private leadDismissed = false;
  private leadSubmitted = false;
  private leadFormEnabled = true;
  private idleChips: string[] = [];
  private guidanceChips: string[] = [];
  private chipsEl: HTMLDivElement | null = null;
  private usageLocked = false;

  private root!: HTMLDivElement;
  private panel!: HTMLDivElement;
  private messagesEl!: HTMLDivElement;
  private leadWrapEl!: HTMLDivElement;
  private leadPromptEl!: HTMLDivElement;
  private leadFormEl!: HTMLFormElement;
  private leadThanksEl!: HTMLDivElement;
  private inputEl!: HTMLInputElement;
  private sendBtn!: HTMLButtonElement;
  private chatForm!: HTMLFormElement;
  private headerBrandEl!: HTMLElement;

  constructor(config: WidgetConfig) {
    this.config = config;
    this.strings = getStrings();
    injectStyles();
    this.render();
    void this.loadRemoteConfig();
  }

  private async loadRemoteConfig(): Promise<void> {
    try {
      const res = await fetch(
        `${this.config.apiBase}/api/v1/widget-config?widgetKey=${encodeURIComponent(this.config.widgetKey)}`
      );
      if (!res.ok) return;
      this.remote = (await res.json()) as RemoteWidgetConfig;
      this.applyRemoteConfig();
    } catch {
      // Keep defaults if config endpoint is unavailable.
    }
  }

  private applyRemoteConfig(): void {
    if (!this.remote) return;
    this.strings = getStrings();

    const color = this.remote.brandColor?.trim();
    if (color) this.root.style.setProperty("--gf-accent", color);

    if (this.remote.widgetPosition === "bottom-left") {
      this.root.classList.add("gf-pos-left");
    } else {
      this.root.classList.remove("gf-pos-left");
    }

    this.leadFormEnabled = this.remote.leadFormEnabled !== false;

    const title = (this.remote.displayName || this.strings.title).trim();
    const subtitle = (this.remote.headerSubtitle || "").trim();
    const logo = (this.remote.logoUrl || "").trim();
    const initial = title.charAt(0).toUpperCase() || "G";

    this.headerBrandEl.innerHTML = "";
    if (logo) {
      const img = document.createElement("img");
      img.className = "gf-header-logo";
      img.src = logo;
      img.alt = "";
      this.headerBrandEl.appendChild(img);
    } else {
      const avatar = document.createElement("span");
      avatar.className = "gf-header-initial";
      avatar.textContent = initial;
      this.headerBrandEl.appendChild(avatar);
    }
    const textWrap = document.createElement("div");
    textWrap.className = "gf-header-text";
    const titleEl = document.createElement("div");
    titleEl.className = "gf-header-title";
    titleEl.textContent = title;
    textWrap.appendChild(titleEl);
    if (subtitle) {
      const sub = document.createElement("div");
      sub.className = "gf-header-sub";
      sub.textContent = subtitle;
      textWrap.appendChild(sub);
    }
    this.headerBrandEl.appendChild(textWrap);

    const welcome = (this.remote.welcomeMessage || "").trim();
    if (welcome && this.messages.length === 0) {
      this.messages.push({ role: "assistant", content: welcome });
    }
    this.idleChips = (this.remote.suggestedQuestions || []).filter(Boolean).slice(0, 5);
    this.renderMessages();
    this.renderChips();
  }

  private render(): void {
    this.root = document.createElement("div");
    this.root.className = "gf-root";
    this.root.innerHTML = `
      <div class="gf-panel" hidden>
        <div class="gf-header">
          <div class="gf-header-brand"></div>
          <button type="button" class="gf-close" aria-label="${escapeHtml(this.strings.close)}">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path fill="currentColor" d="M18.3 5.71a1 1 0 0 0-1.41 0L12 10.59 7.11 5.7A1 1 0 0 0 5.7 7.11L10.59 12l-4.9 4.89a1 1 0 1 0 1.41 1.42L12 13.41l4.89 4.9a1 1 0 0 0 1.42-1.42L13.41 12l4.9-4.89a1 1 0 0 0-.01-1.4z"/>
            </svg>
          </button>
        </div>
        <div class="gf-disclosure">${escapeHtml(this.strings.aiDisclosure)}</div>
        <div class="gf-messages"></div>
        <div class="gf-chips" hidden></div>
        <div class="gf-lead-wrap" hidden>
          <div class="gf-lead-prompt">
            <span class="gf-lead-prompt-text">${escapeHtml(this.strings.leadTitle)}</span>
            <div class="gf-lead-prompt-actions">
              <button type="button" class="gf-lead-open">${escapeHtml(this.strings.leadCta)}</button>
              <button type="button" class="gf-lead-dismiss" aria-label="${escapeHtml(this.strings.leadDismiss)}" title="${escapeHtml(this.strings.leadDismiss)}">×</button>
            </div>
          </div>
          <form class="gf-lead" hidden>
            <div class="gf-lead-title">
              <span>${escapeHtml(this.strings.leadTitle)}</span>
              <button type="button" class="gf-lead-dismiss gf-lead-collapse" aria-label="${escapeHtml(this.strings.close)}">×</button>
            </div>
            <div class="gf-lead-fields">
              <label class="gf-lead-email">${escapeHtml(this.strings.email)}<input type="email" name="email" autocomplete="email" required /></label>
              <label>${escapeHtml(this.strings.phone)}<input type="tel" name="phone" autocomplete="tel" /></label>
            </div>
            <div class="gf-lead-note">
              <details>
                <summary>${escapeHtml(this.strings.noteToggle)}</summary>
                <label class="gf-sr-only">${escapeHtml(this.strings.note)}</label>
                <textarea name="note" placeholder="${escapeHtml(this.strings.note)}"></textarea>
              </details>
            </div>
            <button type="submit" class="gf-lead-submit">${escapeHtml(this.strings.submitLead)}</button>
          </form>
          <div class="gf-lead-thanks" hidden></div>
        </div>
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
    this.leadWrapEl = this.root.querySelector(".gf-lead-wrap") as HTMLDivElement;
    this.leadPromptEl = this.root.querySelector(".gf-lead-prompt") as HTMLDivElement;
    this.leadFormEl = this.root.querySelector(".gf-lead") as HTMLFormElement;
    this.leadThanksEl = this.root.querySelector(".gf-lead-thanks") as HTMLDivElement;
    this.inputEl = this.root.querySelector(".gf-input") as HTMLInputElement;
    this.sendBtn = this.root.querySelector(".gf-send") as HTMLButtonElement;
    this.chatForm = this.root.querySelector(".gf-input-row") as HTMLFormElement;
    this.chipsEl = this.root.querySelector(".gf-chips") as HTMLDivElement;
    this.headerBrandEl = this.root.querySelector(".gf-header-brand") as HTMLElement;
    this.headerBrandEl.innerHTML = `<div class="gf-header-title">${escapeHtml(this.strings.title)}</div>`;

    const launcher = this.root.querySelector(".gf-launcher") as HTMLButtonElement;
    const closeBtn = this.root.querySelector(".gf-close") as HTMLButtonElement;
    const openLeadBtn = this.root.querySelector(".gf-lead-open") as HTMLButtonElement;
    const dismissBtns = this.root.querySelectorAll(".gf-lead-dismiss");

    launcher.addEventListener("click", () => this.togglePanel(true));
    closeBtn.addEventListener("click", () => this.togglePanel(false));
    openLeadBtn.addEventListener("click", () => {
      this.leadExpanded = true;
      this.updateLeadFormVisibility();
    });
    dismissBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        this.leadDismissed = true;
        this.leadExpanded = false;
        this.showLeadForm = false;
        this.updateLeadFormVisibility();
      });
    });
    this.chatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      void this.sendMessage();
    });
    this.leadFormEl.addEventListener("submit", (e) => {
      e.preventDefault();
      void this.submitLead();
    });
  }

  private renderChips(): void {
    if (!this.chipsEl) return;
    const hasUser = this.messages.some((m) => m.role === "user");
    const chips =
      this.guidanceChips.length > 0
        ? this.guidanceChips
        : !hasUser
          ? this.idleChips
          : [];

    if (this.usageLocked || chips.length === 0) {
      this.chipsEl.hidden = true;
      this.chipsEl.innerHTML = "";
      return;
    }
    this.chipsEl.hidden = false;
    this.chipsEl.innerHTML = "";
    for (const q of chips) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gf-chip";
      btn.textContent = q;
      btn.addEventListener("click", () => {
        this.inputEl.value = q;
        void this.sendMessage();
      });
      this.chipsEl.appendChild(btn);
    }
  }

  private togglePanel(open: boolean): void {
    this.panel.hidden = !open;
    if (open) this.inputEl.focus();
  }

  private setLoading(loading: boolean): void {
    this.isLoading = loading;
    this.inputEl.disabled = loading || this.usageLocked;
    this.sendBtn.disabled = loading || this.usageLocked;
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
          const details = document.createElement("details");
          details.className = "gf-citations";

          const summary = document.createElement("summary");
          summary.textContent = `${this.strings.citations} (${msg.citations.length})`;
          details.appendChild(summary);

          const list = document.createElement("ol");
          for (const citation of msg.citations) {
            const li = document.createElement("li");
            if (citation.url) {
              const link = document.createElement("a");
              link.className = "gf-citation-link";
              link.href = citation.url;
              link.target = "_blank";
              link.rel = "noopener noreferrer";
              link.textContent = citation.title;
              li.appendChild(link);
            } else {
              li.textContent = citation.title;
            }
            list.appendChild(li);
          }
          details.appendChild(list);
          el.appendChild(details);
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
    this.renderChips();
  }

  private updateLeadFormVisibility(): void {
    if (this.leadSubmitted) {
      this.leadWrapEl.hidden = false;
      this.leadPromptEl.hidden = true;
      this.leadFormEl.hidden = true;
      this.leadThanksEl.hidden = false;
      this.leadThanksEl.textContent = this.strings.leadThanks;
      return;
    }

    const show =
      this.leadFormEnabled && this.showLeadForm && !this.leadDismissed;
    this.leadWrapEl.hidden = !show;
    if (!show) {
      this.leadPromptEl.hidden = true;
      this.leadFormEl.hidden = true;
      this.leadThanksEl.hidden = true;
      return;
    }

    this.leadThanksEl.hidden = true;
    this.leadPromptEl.hidden = this.leadExpanded;
    this.leadFormEl.hidden = !this.leadExpanded;
  }

  private lockUsage(): void {
    this.usageLocked = true;
    this.inputEl.disabled = true;
    this.sendBtn.disabled = true;
    this.renderChips();
  }

  private async sendMessage(): Promise<void> {
    const text = this.inputEl.value.trim();
    if (!text || this.isLoading || this.usageLocked) return;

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

      if (!res.ok) {
        const err = (await res.json().catch(() => null)) as { error?: string } | null;
        if (err?.error === "usage_limit_exceeded") {
          this.messages.push({
            role: "assistant",
            content: this.strings.usageLimitExceeded,
            status: "unknown",
          });
          this.lockUsage();
          return;
        }
        throw new Error("chat_failed");
      }

      const data = (await res.json()) as ChatResponse;
      this.conversationId = data.conversationId;
      if (data.leadForm && !this.leadSubmitted && !this.leadDismissed) {
        this.showLeadForm = true;
        this.leadExpanded = false;
      } else if (!data.leadForm) {
        this.showLeadForm = false;
        this.leadExpanded = false;
      }
      this.guidanceChips = (data.suggestedQuestions ?? []).filter(Boolean).slice(0, 5);
      this.messages.push({
        role: "assistant",
        content: data.answer,
        status: data.status ?? undefined,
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
