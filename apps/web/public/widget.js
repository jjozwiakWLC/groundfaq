(function(){"use strict";const f=`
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
`;function p(){return{aiDisclosure:"You are chatting with AI",placeholder:"Ask a question…",send:"Send",close:"Close",title:"GroundFAQ",leadTitle:"Pass this to the team",leadCta:"Leave contact",leadDismiss:"Not now",email:"Email",phone:"Phone",note:"Message (optional)",noteToggle:"Add a message",submitLead:"Send",leadThanks:"Thanks! We'll be in touch soon.",leadError:"Could not submit the form. Please try again.",chatError:"Something went wrong. Please try again.",usageLimitExceeded:"This site has reached its free monthly message limit. Please try again later or contact the site owner.",statusConfirmed:"confirmed",statusPartial:"partial",statusUnknown:"outside FAQ",citations:"Sources"}}function u(){var s,t;const r=document.currentScript??document.querySelector("script[data-widget-key]");if(!r)return null;const e=(s=r.getAttribute("data-widget-key"))==null?void 0:s.trim();if(!e)return null;let i=(t=r.getAttribute("data-api-base"))==null?void 0:t.trim();if(!i)if(r.src)try{i=new URL(r.src).origin}catch{i=window.location.origin}else i=window.location.origin;return{widgetKey:e,apiBase:i.replace(/\/$/,"")}}function m(r,e){switch(r){case"confirmed":return e.statusConfirmed;case"partial":return e.statusPartial;default:return e.statusUnknown}}function a(r){return r.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function b(){if(document.getElementById("gf-widget-styles"))return;const r=document.createElement("style");r.id="gf-widget-styles",r.textContent=f,document.head.appendChild(r)}class x{constructor(e){this.remote=null,this.conversationId=null,this.messages=[],this.isLoading=!1,this.showLeadForm=!1,this.leadExpanded=!1,this.leadDismissed=!1,this.leadSubmitted=!1,this.leadFormEnabled=!0,this.idleChips=[],this.guidanceChips=[],this.chipsEl=null,this.usageLocked=!1,this.config=e,this.strings=p(),b(),this.render(),this.loadRemoteConfig()}async loadRemoteConfig(){try{const e=await fetch(`${this.config.apiBase}/api/v1/widget-config?widgetKey=${encodeURIComponent(this.config.widgetKey)}`);if(!e.ok)return;this.remote=await e.json(),this.applyRemoteConfig()}catch{}}applyRemoteConfig(){var g;if(!this.remote)return;this.strings=p();const e=(g=this.remote.brandColor)==null?void 0:g.trim();e&&this.root.style.setProperty("--gf-accent",e),this.remote.widgetPosition==="bottom-left"?this.root.classList.add("gf-pos-left"):this.root.classList.remove("gf-pos-left"),this.leadFormEnabled=this.remote.leadFormEnabled!==!1;const i=(this.remote.displayName||this.strings.title).trim(),s=(this.remote.headerSubtitle||"").trim(),t=(this.remote.logoUrl||"").trim(),o=i.charAt(0).toUpperCase()||"G";if(this.headerBrandEl.innerHTML="",t){const d=document.createElement("img");d.className="gf-header-logo",d.src=t,d.alt="",this.headerBrandEl.appendChild(d)}else{const d=document.createElement("span");d.className="gf-header-initial",d.textContent=o,this.headerBrandEl.appendChild(d)}const n=document.createElement("div");n.className="gf-header-text";const l=document.createElement("div");if(l.className="gf-header-title",l.textContent=i,n.appendChild(l),s){const d=document.createElement("div");d.className="gf-header-sub",d.textContent=s,n.appendChild(d)}this.headerBrandEl.appendChild(n);const c=(this.remote.welcomeMessage||"").trim();c&&this.messages.length===0&&this.messages.push({role:"assistant",content:c}),this.idleChips=(this.remote.suggestedQuestions||[]).filter(Boolean).slice(0,5),this.renderMessages(),this.renderChips()}render(){this.root=document.createElement("div"),this.root.className="gf-root",this.root.innerHTML=`
      <div class="gf-panel" hidden>
        <div class="gf-header">
          <div class="gf-header-brand"></div>
          <button type="button" class="gf-close" aria-label="${a(this.strings.close)}">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path fill="currentColor" d="M18.3 5.71a1 1 0 0 0-1.41 0L12 10.59 7.11 5.7A1 1 0 0 0 5.7 7.11L10.59 12l-4.9 4.89a1 1 0 1 0 1.41 1.42L12 13.41l4.89 4.9a1 1 0 0 0 1.42-1.42L13.41 12l4.9-4.89a1 1 0 0 0-.01-1.4z"/>
            </svg>
          </button>
        </div>
        <div class="gf-disclosure">${a(this.strings.aiDisclosure)}</div>
        <div class="gf-messages"></div>
        <div class="gf-chips" hidden></div>
        <div class="gf-lead-wrap" hidden>
          <div class="gf-lead-prompt">
            <span class="gf-lead-prompt-text">${a(this.strings.leadTitle)}</span>
            <div class="gf-lead-prompt-actions">
              <button type="button" class="gf-lead-open">${a(this.strings.leadCta)}</button>
              <button type="button" class="gf-lead-dismiss" aria-label="${a(this.strings.leadDismiss)}" title="${a(this.strings.leadDismiss)}">×</button>
            </div>
          </div>
          <form class="gf-lead" hidden>
            <div class="gf-lead-title">
              <span>${a(this.strings.leadTitle)}</span>
              <button type="button" class="gf-lead-dismiss gf-lead-collapse" aria-label="${a(this.strings.close)}">×</button>
            </div>
            <div class="gf-lead-fields">
              <label class="gf-lead-email">${a(this.strings.email)}<input type="email" name="email" autocomplete="email" required /></label>
              <label>${a(this.strings.phone)}<input type="tel" name="phone" autocomplete="tel" /></label>
            </div>
            <div class="gf-lead-note">
              <details>
                <summary>${a(this.strings.noteToggle)}</summary>
                <label class="gf-sr-only">${a(this.strings.note)}</label>
                <textarea name="note" placeholder="${a(this.strings.note)}"></textarea>
              </details>
            </div>
            <button type="submit" class="gf-lead-submit">${a(this.strings.submitLead)}</button>
          </form>
          <div class="gf-lead-thanks" hidden></div>
        </div>
        <form class="gf-input-row">
          <input class="gf-input" type="text" placeholder="${a(this.strings.placeholder)}" maxlength="4000" autocomplete="off" />
          <button class="gf-send" type="submit">${a(this.strings.send)}</button>
        </form>
      </div>
      <button type="button" class="gf-launcher" aria-label="${a(this.strings.title)}">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.2L4 17.2V4h16v12z"/>
        </svg>
      </button>
    `,document.body.appendChild(this.root),this.panel=this.root.querySelector(".gf-panel"),this.messagesEl=this.root.querySelector(".gf-messages"),this.leadWrapEl=this.root.querySelector(".gf-lead-wrap"),this.leadPromptEl=this.root.querySelector(".gf-lead-prompt"),this.leadFormEl=this.root.querySelector(".gf-lead"),this.leadThanksEl=this.root.querySelector(".gf-lead-thanks"),this.inputEl=this.root.querySelector(".gf-input"),this.sendBtn=this.root.querySelector(".gf-send"),this.chatForm=this.root.querySelector(".gf-input-row"),this.chipsEl=this.root.querySelector(".gf-chips"),this.headerBrandEl=this.root.querySelector(".gf-header-brand"),this.headerBrandEl.innerHTML=`<div class="gf-header-title">${a(this.strings.title)}</div>`;const e=this.root.querySelector(".gf-launcher"),i=this.root.querySelector(".gf-close"),s=this.root.querySelector(".gf-lead-open"),t=this.root.querySelectorAll(".gf-lead-dismiss");e.addEventListener("click",()=>this.togglePanel(!0)),i.addEventListener("click",()=>this.togglePanel(!1)),s.addEventListener("click",()=>{this.leadExpanded=!0,this.updateLeadFormVisibility()}),t.forEach(o=>{o.addEventListener("click",()=>{this.leadDismissed=!0,this.leadExpanded=!1,this.showLeadForm=!1,this.updateLeadFormVisibility()})}),this.chatForm.addEventListener("submit",o=>{o.preventDefault(),this.sendMessage()}),this.leadFormEl.addEventListener("submit",o=>{o.preventDefault(),this.submitLead()})}renderChips(){if(!this.chipsEl)return;const e=this.messages.some(s=>s.role==="user"),i=this.guidanceChips.length>0?this.guidanceChips:e?[]:this.idleChips;if(this.usageLocked||i.length===0){this.chipsEl.hidden=!0,this.chipsEl.innerHTML="";return}this.chipsEl.hidden=!1,this.chipsEl.innerHTML="";for(const s of i){const t=document.createElement("button");t.type="button",t.className="gf-chip",t.textContent=s,t.addEventListener("click",()=>{this.inputEl.value=s,this.sendMessage()}),this.chipsEl.appendChild(t)}}togglePanel(e){this.panel.hidden=!e,e&&this.inputEl.focus()}setLoading(e){this.isLoading=e,this.inputEl.disabled=e||this.usageLocked,this.sendBtn.disabled=e||this.usageLocked,this.renderMessages()}renderMessages(){this.messagesEl.innerHTML="";for(const e of this.messages){const i=document.createElement("div");if(i.className=`gf-message gf-message-${e.role}`,i.textContent=e.content,e.role==="assistant"&&e.status){const s=document.createElement("span");if(s.className=`gf-badge gf-badge-${e.status}`,s.textContent=m(e.status,this.strings),i.appendChild(s),e.citations&&e.citations.length>0){const t=document.createElement("details");t.className="gf-citations";const o=document.createElement("summary");o.textContent=`${this.strings.citations} (${e.citations.length})`,t.appendChild(o);const n=document.createElement("ol");for(const l of e.citations){const c=document.createElement("li");if(l.url){const g=document.createElement("a");g.className="gf-citation-link",g.href=l.url,g.target="_blank",g.rel="noopener noreferrer",g.textContent=l.title,c.appendChild(g)}else c.textContent=l.title;n.appendChild(c)}t.appendChild(n),i.appendChild(t)}}this.messagesEl.appendChild(i)}if(this.isLoading){const e=document.createElement("div");e.className="gf-typing",e.textContent="…",this.messagesEl.appendChild(e)}this.messagesEl.scrollTop=this.messagesEl.scrollHeight,this.updateLeadFormVisibility(),this.renderChips()}updateLeadFormVisibility(){if(this.leadSubmitted){this.leadWrapEl.hidden=!1,this.leadPromptEl.hidden=!0,this.leadFormEl.hidden=!0,this.leadThanksEl.hidden=!1,this.leadThanksEl.textContent=this.strings.leadThanks;return}const e=this.leadFormEnabled&&this.showLeadForm&&!this.leadDismissed;if(this.leadWrapEl.hidden=!e,!e){this.leadPromptEl.hidden=!0,this.leadFormEl.hidden=!0,this.leadThanksEl.hidden=!0;return}this.leadThanksEl.hidden=!0,this.leadPromptEl.hidden=this.leadExpanded,this.leadFormEl.hidden=!this.leadExpanded}lockUsage(){this.usageLocked=!0,this.inputEl.disabled=!0,this.sendBtn.disabled=!0,this.renderChips()}async sendMessage(){const e=this.inputEl.value.trim();if(!(!e||this.isLoading||this.usageLocked)){this.inputEl.value="",this.messages.push({role:"user",content:e}),this.setLoading(!0);try{const i={widgetKey:this.config.widgetKey,message:e};this.conversationId&&(i.conversationId=this.conversationId);const s=await fetch(`${this.config.apiBase}/api/v1/chat`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(i)});if(!s.ok){const o=await s.json().catch(()=>null);if((o==null?void 0:o.error)==="usage_limit_exceeded"){this.messages.push({role:"assistant",content:this.strings.usageLimitExceeded,status:"unknown"}),this.lockUsage();return}throw new Error("chat_failed")}const t=await s.json();this.conversationId=t.conversationId,t.leadForm&&!this.leadSubmitted&&!this.leadDismissed?(this.showLeadForm=!0,this.leadExpanded=!1):t.leadForm||(this.showLeadForm=!1,this.leadExpanded=!1),this.guidanceChips=(t.suggestedQuestions??[]).filter(Boolean).slice(0,5),this.messages.push({role:"assistant",content:t.answer,status:t.status??void 0,citations:t.citations})}catch{this.messages.push({role:"assistant",content:this.strings.chatError,status:"unknown"})}finally{this.setLoading(!1)}}}async submitLead(){if(!this.conversationId||this.leadSubmitted)return;const e=this.leadFormEl.querySelector(".gf-lead-submit");e.disabled=!0;const i=new FormData(this.leadFormEl),s=String(i.get("email")??"").trim(),t=String(i.get("phone")??"").trim(),o=String(i.get("note")??"").trim(),n={widgetKey:this.config.widgetKey,conversationId:this.conversationId};s&&(n.email=s),t&&(n.phone=t),o&&(n.note=o);try{if(!(await fetch(`${this.config.apiBase}/api/v1/leads`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(n)})).ok)throw new Error("lead_failed");this.leadSubmitted=!0,this.updateLeadFormVisibility()}catch{e.disabled=!1,alert(this.strings.leadError)}}}function h(){const r=u();r&&new x(r)}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",h):h()})();
