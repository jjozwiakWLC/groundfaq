(function(){"use strict";const p=`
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
`;function u(){return(document.documentElement.lang||"").toLowerCase().startsWith("pl")}function h(){return u()?{aiDisclosure:"Rozmawiasz z asystentem AI",placeholder:"Napisz pytanie…",send:"Wyślij",close:"Zamknij",title:"GroundFAQ",leadTitle:"Zostaw kontakt — odezwiemy się",email:"E-mail",phone:"Telefon",note:"Wiadomość (opcjonalnie)",submitLead:"Wyślij dane",leadThanks:"Dziękujemy! Skontaktujemy się wkrótce.",leadError:"Nie udało się wysłać formularza. Spróbuj ponownie.",chatError:"Coś poszło nie tak. Spróbuj ponownie.",statusConfirmed:"potwierdzone",statusPartial:"częściowe",statusUnknown:"nieznane",citations:"Źródła"}:{aiDisclosure:"You are chatting with AI",placeholder:"Ask a question…",send:"Send",close:"Close",title:"GroundFAQ",leadTitle:"Leave your contact — we'll follow up",email:"Email",phone:"Phone",note:"Message (optional)",submitLead:"Submit",leadThanks:"Thanks! We'll be in touch soon.",leadError:"Could not submit the form. Please try again.",chatError:"Something went wrong. Please try again.",statusConfirmed:"confirmed",statusPartial:"partial",statusUnknown:"unknown",citations:"Sources"}}function m(){var i,a;const s=document.currentScript??document.querySelector("script[data-widget-key]");if(!s)return null;const e=(i=s.getAttribute("data-widget-key"))==null?void 0:i.trim();if(!e)return null;let t=(a=s.getAttribute("data-api-base"))==null?void 0:a.trim();if(!t)if(s.src)try{t=new URL(s.src).origin}catch{t=window.location.origin}else t=window.location.origin;return{widgetKey:e,apiBase:t.replace(/\/$/,"")}}function b(s,e){switch(s){case"confirmed":return e.statusConfirmed;case"partial":return e.statusPartial;default:return e.statusUnknown}}function o(s){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function x(){if(document.getElementById("gf-widget-styles"))return;const s=document.createElement("style");s.id="gf-widget-styles",s.textContent=p,document.head.appendChild(s)}class y{constructor(e){this.conversationId=null,this.messages=[],this.isLoading=!1,this.showLeadForm=!1,this.leadSubmitted=!1,this.config=e,this.strings=h(),x(),this.render()}render(){this.root=document.createElement("div"),this.root.className="gf-root",this.root.innerHTML=`
      <div class="gf-panel" hidden>
        <div class="gf-header">
          <span class="gf-header-title">${o(this.strings.title)}</span>
          <button type="button" class="gf-close" aria-label="${o(this.strings.close)}">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path fill="currentColor" d="M18.3 5.71a1 1 0 0 0-1.41 0L12 10.59 7.11 5.7A1 1 0 0 0 5.7 7.11L10.59 12l-4.9 4.89a1 1 0 1 0 1.41 1.42L12 13.41l4.89 4.9a1 1 0 0 0 1.42-1.42L13.41 12l4.9-4.89a1 1 0 0 0-.01-1.4z"/>
            </svg>
          </button>
        </div>
        <div class="gf-disclosure">${o(this.strings.aiDisclosure)}</div>
        <div class="gf-messages"></div>
        <form class="gf-lead" hidden>
          <div class="gf-lead-title">${o(this.strings.leadTitle)}</div>
          <div class="gf-lead-thanks" hidden></div>
          <label>${o(this.strings.email)}<input type="email" name="email" autocomplete="email" /></label>
          <label>${o(this.strings.phone)}<input type="tel" name="phone" autocomplete="tel" /></label>
          <label>${o(this.strings.note)}<textarea name="note"></textarea></label>
          <button type="submit" class="gf-lead-submit">${o(this.strings.submitLead)}</button>
        </form>
        <form class="gf-input-row">
          <input class="gf-input" type="text" placeholder="${o(this.strings.placeholder)}" maxlength="4000" autocomplete="off" />
          <button class="gf-send" type="submit">${o(this.strings.send)}</button>
        </form>
      </div>
      <button type="button" class="gf-launcher" aria-label="${o(this.strings.title)}">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H5.2L4 17.2V4h16v12z"/>
        </svg>
      </button>
    `,document.body.appendChild(this.root),this.panel=this.root.querySelector(".gf-panel"),this.messagesEl=this.root.querySelector(".gf-messages"),this.leadFormEl=this.root.querySelector(".gf-lead"),this.leadThanksEl=this.root.querySelector(".gf-lead-thanks"),this.inputEl=this.root.querySelector(".gf-input"),this.sendBtn=this.root.querySelector(".gf-send"),this.chatForm=this.root.querySelector(".gf-input-row");const e=this.root.querySelector(".gf-launcher"),t=this.root.querySelector(".gf-close");e.addEventListener("click",()=>this.togglePanel(!0)),t.addEventListener("click",()=>this.togglePanel(!1)),this.chatForm.addEventListener("submit",i=>{i.preventDefault(),this.sendMessage()}),this.leadFormEl.addEventListener("submit",i=>{i.preventDefault(),this.submitLead()})}togglePanel(e){this.panel.hidden=!e,e&&this.inputEl.focus()}setLoading(e){this.isLoading=e,this.inputEl.disabled=e,this.sendBtn.disabled=e,this.renderMessages()}renderMessages(){this.messagesEl.innerHTML="";for(const e of this.messages){const t=document.createElement("div");if(t.className=`gf-message gf-message-${e.role}`,t.textContent=e.content,e.role==="assistant"&&e.status){const i=document.createElement("span");if(i.className=`gf-badge gf-badge-${e.status}`,i.textContent=b(e.status,this.strings),t.appendChild(i),e.citations&&e.citations.length>0){const a=document.createElement("div");a.className="gf-citations";const r=document.createElement("div");r.style.fontSize="12px",r.style.fontWeight="600",r.style.marginTop="8px",r.textContent=this.strings.citations,a.appendChild(r);for(const n of e.citations){const l=document.createElement("details");l.className="gf-citation";const f=document.createElement("summary");f.textContent=`${n.title} — ${n.locator}`,l.appendChild(f);const c=document.createElement("div");if(c.className="gf-citation-body",c.textContent=n.excerpt,n.url){const d=document.createElement("a");d.className="gf-citation-link",d.href=n.url,d.target="_blank",d.rel="noopener noreferrer",d.textContent=n.url,c.appendChild(document.createElement("br")),c.appendChild(d)}l.appendChild(c),a.appendChild(l)}t.appendChild(a)}}this.messagesEl.appendChild(t)}if(this.isLoading){const e=document.createElement("div");e.className="gf-typing",e.textContent="…",this.messagesEl.appendChild(e)}this.messagesEl.scrollTop=this.messagesEl.scrollHeight,this.updateLeadFormVisibility()}updateLeadFormVisibility(){const e=this.showLeadForm&&!this.leadSubmitted;if(this.leadFormEl.hidden=!e,this.leadSubmitted){this.leadThanksEl.hidden=!1,this.leadThanksEl.textContent=this.strings.leadThanks,Array.from(this.leadFormEl.elements).forEach(i=>{i instanceof HTMLElement&&i!==this.leadThanksEl&&(i.hidden=!0)});const t=this.leadFormEl.querySelector(".gf-lead-submit");t instanceof HTMLElement&&(t.hidden=!0)}}async sendMessage(){const e=this.inputEl.value.trim();if(!(!e||this.isLoading)){this.inputEl.value="",this.messages.push({role:"user",content:e}),this.setLoading(!0);try{const t={widgetKey:this.config.widgetKey,message:e};this.conversationId&&(t.conversationId=this.conversationId);const i=await fetch(`${this.config.apiBase}/api/v1/chat`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(t)});if(!i.ok)throw new Error("chat_failed");const a=await i.json();this.conversationId=a.conversationId,this.showLeadForm=a.leadForm,this.messages.push({role:"assistant",content:a.answer,status:a.status,citations:a.citations})}catch{this.messages.push({role:"assistant",content:this.strings.chatError,status:"unknown"})}finally{this.setLoading(!1)}}}async submitLead(){if(!this.conversationId||this.leadSubmitted)return;const e=this.leadFormEl.querySelector(".gf-lead-submit");e.disabled=!0;const t=new FormData(this.leadFormEl),i=String(t.get("email")??"").trim(),a=String(t.get("phone")??"").trim(),r=String(t.get("note")??"").trim(),n={widgetKey:this.config.widgetKey,conversationId:this.conversationId};i&&(n.email=i),a&&(n.phone=a),r&&(n.note=r);try{if(!(await fetch(`${this.config.apiBase}/api/v1/leads`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(n)})).ok)throw new Error("lead_failed");this.leadSubmitted=!0,this.updateLeadFormVisibility()}catch{e.disabled=!1,alert(this.strings.leadError)}}}function g(){const s=m();s&&new y(s)}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",g):g()})();
