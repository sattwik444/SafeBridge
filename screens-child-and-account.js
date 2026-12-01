(function () {
  const DATA = window.SAFEBRIDGE_DATA;
  const I = DATA.icons;

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function t(key) {
    return window.SafeBridgeState.t(key);
  }

  window.SafeBridgeScreensChildAndAccount = {
    renderChildFlow() {
      const toneStyles = {
        blue: 'background:#E6F2FB;color:#1D5E8F;',
        coral: 'background:#FCEAEA;color:#B84242;',
        amber: 'background:#FDF2E4;color:#B8631F;',
        mint: 'background:#E5F6EE;color:#237453;'
      };

      return `
        <div class="screen-scroll child-scroll">
          <div class="child-hero-banner">
            <div style="display:inline-flex;width:40px;height:40px;border-radius:14px;background:#fff;align-items:center;justify-content:center;color:var(--child-blue);margin-bottom:4px;box-shadow:0 2px 8px rgba(35,107,158,0.12);">
              ${I.shield}
            </div>
            <h1 class="screen-title" style="font-size:21px;color:#15364F;">${esc(t('childPrompt'))}</h1>
            <p class="body-text" style="color:#2B506B;margin-top:2px;font-size:13.5px;">
              You are not in trouble. Tap any picture that feels right.
            </p>
          </div>

          <div class="child-grid" role="group" aria-label="Child safety choices">
            ${DATA.childChoices.map(ch => `
              <button type="button" class="child-choice-card" data-action="child-select-choice" data-choice="${esc(ch.label)}">
                <div class="child-emoji-badge" style="${toneStyles[ch.tone]}">
                  ${I[ch.icon] || I.heart}
                </div>
                <strong>${esc(ch.label)}</strong>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    },

    renderChildEmergency(state) {
      const ch = state.child;
      return `
        <div class="screen-scroll child-scroll">
          <div class="child-hero-banner" style="text-align:left;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
              <span class="badge" style="background:#fff;color:var(--child-blue);border:1px solid #C6E0F4;">Safe Helper</span>
            </div>
            <h1 class="screen-title" style="margin-top:10px;color:#15364F;">You're asking for help</h1>
            <p class="body-text" style="color:#2B506B;margin-top:6px;font-size:16px;">
              We will help connect you to someone who can help keep you safe.
            </p>
          </div>

          <div class="card" style="border:2px solid #D3E4F2;border-radius:20px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <div style="display:flex;align-items:center;gap:8px;font-weight:700;color:${ch.locationAvailable ? 'var(--sage-safe)' : 'var(--child-blue)'};">
                ${I.map}
                <span>${ch.locationAvailable ? 'Location available' : 'We can help you explain where you are.'}</span>
              </div>
              <button type="button" class="btn btn-secondary btn-sm" data-action="child-toggle-location">
                ${ch.locationAvailable ? 'Test no GPS' : 'Use location'}
              </button>
            </div>

            ${!ch.locationAvailable ? `
              <div style="margin-top:12px;">
                <div class="muted-text" style="margin-bottom:8px;">Pick what is near you (optional):</div>
                <div class="chip-row">
                  ${['At home', 'At school', 'On the street', 'In a shop', "I don't know"].map(p => `
                    <button type="button" class="choice-chip ${ch.placeHint === p ? 'selected' : ''}" data-action="child-pick-place" data-place="${esc(p)}">${esc(p)}</button>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          </div>

          ${ch.connected ? `
            <div class="card card-tint-sage" style="border-width:2px;border-radius:20px;">
              <div class="badge badge-sage" style="margin-bottom:6px;">Prototype Connection Active</div>
              <strong style="font-size:17px;display:block;">Child Protection Support — Prototype</strong>
              <p class="body-text" style="font-size:14.5px;margin-top:4px;">
                A kind helper knows you asked for support (Ref: ${esc(state.emergency.refId)}). Stay somewhere safe if you can.
              </p>
              <div style="font-size:12px;color:var(--ink-muted);margin-top:6px;">
                Prototype simulation notice: Real deployment connects to verified child-protection services; no external agency is called here.
              </div>
            </div>
          ` : ''}

          <div style="display:flex;flex-direction:column;gap:10px;">
            <button type="button" class="btn btn-primary" style="min-height:58px;font-size:18px;background:var(--child-blue);" data-action="child-get-help">
              Get help
            </button>
            <button type="button" class="btn btn-secondary" style="min-height:54px;font-size:17px;border-color:#B6D1E6;" data-nav="responder-chat">
              Talk to someone
            </button>
            <button type="button" class="btn btn-ghost" data-nav="child-flow">Go back</button>
          </div>
        </div>
      `;
    },

    renderTrustedContacts(state) {
      return `
        <div class="screen-scroll">
          <div>
            <h1 class="screen-title">Trusted contacts</h1>
            <p class="body-text" style="margin-top:4px;">People SafeBridge may reach only according to your chosen rules.</p>
          </div>

          <div class="card card-tint-amber" style="font-size:13.5px;">
            <strong>Safety reminder:</strong> Only add someone you trust and who is safe to contact.
          </div>

          <div class="option-list">
            ${state.trustedContacts.map(tc => `
              <div class="card" style="display:flex;flex-direction:column;gap:6px;">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <strong style="font-size:16px;">${esc(tc.name)}</strong>
                  <span class="badge badge-teal">${esc(tc.relationship)}</span>
                </div>
                <div style="font-size:13.5px;color:var(--ink-secondary);">Preferred method: <strong>${esc(tc.method)}</strong></div>
                <div style="font-size:13px;color:var(--ink-muted);">When to contact: ${esc(tc.when)}</div>
                <div style="display:flex;justify-content:flex-end;">
                  <button type="button" class="btn btn-ghost btn-sm" style="color:var(--urgent-red);" data-action="remove-contact" data-id="${esc(tc.id)}">Remove</button>
                </div>
              </div>
            `).join('')}
          </div>

          <button type="button" class="btn btn-primary" data-action="open-add-contact">Add trusted contact</button>
        </div>
      `;
    },

    renderRights(state) {
      return `
        <div class="screen-scroll">
          <div>
            <h1 class="screen-title">Know your rights</h1>
            <p class="body-text" style="margin-top:4px;">Simple, calm awareness guides.</p>
          </div>

          <div class="card card-tint-amber" style="font-size:13px;">
            This information is for general awareness and does not replace advice from a qualified legal professional.
          </div>

          <div class="option-list">
            ${DATA.rightsGuides.map(g => {
              const open = state.rightsExpandedId === g.id;
              return `
                <div class="card" style="padding:14px;">
                  <button type="button" style="width:100%;text-align:left;background:none;border:none;padding:0;display:flex;justify-content:space-between;align-items:center;gap:10px;" data-action="toggle-rights" data-id="${esc(g.id)}">
                    <div>
                      <div style="font-weight:700;font-size:15.5px;color:var(--ink-primary);">${esc(g.title)}</div>
                      <div style="font-size:13px;color:var(--ink-muted);">${esc(g.summary)}</div>
                    </div>
                    <span style="font-weight:800;color:var(--teal-primary);font-size:18px;">${open ? '−' : '+'}</span>
                  </button>
                  ${open ? `
                    <div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--border-soft);">
                      <ul style="margin:0 0 12px 18px;padding:0;font-size:14px;color:var(--ink-secondary);line-height:1.5;">
                        ${g.points.map(pt => `<li>${esc(pt)}</li>`).join('')}
                      </ul>
                      <button type="button" class="btn btn-soft-teal btn-sm" data-action="select-specific-category" data-category="${esc(g.relatedCategory)}">
                        Get help related to ${esc(g.title.toLowerCase())}
                      </button>
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    },

    renderProfile(state) {
      const isManager = window.SafeBridgeState.isManager();
      const lockBadge = state.security.lockType === 'none'
        ? 'Off — Tap to set PIN, Pattern, or Password'
        : `Active: ${state.security.lockType.toUpperCase()} lock enabled`;

      return `
        <div class="screen-scroll">
          <div>
            ${isManager ? `<span class="badge badge-amber" style="margin-bottom:6px;">Manager Interface</span>` : ''}
            <h1 class="screen-title">${isManager ? 'Manager Profile &amp; Security' : 'Profile &amp; Accessibility'}</h1>
            <p class="body-text" style="margin-top:4px;">
              ${state.user.loggedIn ? `Signed in as ${esc(state.user.name)} (${esc(state.user.role)})` : 'Using SafeBridge without an account'}
            </p>
          </div>

          <div class="option-list">
            <button type="button" class="option-card ${state.user.loggedIn && state.security.lockType !== 'none' ? 'selected' : ''}" data-nav="security-settings">
              <div class="option-icon">${I.lock}</div>
              <div class="option-text">
                <div class="option-title">App Lock &amp; Security</div>
                <div class="option-sub">
                  ${state.user.loggedIn ? lockBadge : 'Sign in required to set PIN, Pattern, or Password lock'}
                </div>
              </div>
              ${I.chevronRight}
            </button>

            ${!isManager ? `
              <button type="button" class="option-card ${state.user.loggedIn && state.disguise.mode !== 'none' ? 'selected' : ''}" data-nav="disguise-settings">
                <div class="option-icon">${I.shield}</div>
                <div class="option-text">
                  <div class="option-title">Adaptive Disguise &amp; Discreet Access</div>
                  <div class="option-sub">
                    ${state.user.loggedIn
                      ? (state.disguise.mode === 'none'
                          ? 'Off — Tap to disguise app as Clock, Calendar, Music, or Calculator'
                          : `Active: Disguised as ${esc(state.disguise.mode)} (Saved)`)
                      : 'Sign in required to save disguise & private access trigger'}
                  </div>
                </div>
                ${I.chevronRight}
              </button>
              <button type="button" class="option-card" data-nav="trusted-contacts">
                <div class="option-icon">${I.users}</div>
                <div class="option-text">
                  <div class="option-title">Trusted contacts</div>
                  <div class="option-sub">${state.trustedContacts.length} saved contacts</div>
                </div>
                ${I.chevronRight}
              </button>
              <button type="button" class="option-card" data-nav="safe-communication">
                <div class="option-icon">${I.chat}</div>
                <div class="option-text">
                  <div class="option-title">Communication preferences</div>
                  <div class="option-sub">${state.communication.cannotReceive ? 'Messages paused for safety' : `Safe time: ${state.communication.safeTime}`}</div>
                </div>
                ${I.chevronRight}
              </button>
            ` : ''}
          </div>

          <div class="card" style="display:flex;flex-direction:column;gap:10px;">
            <h2 class="section-title">Accessibility</h2>
            <button type="button" class="option-card ${state.largeText ? 'selected' : ''}" data-action="toggle-large-text">
              <div class="option-text">
                <div class="option-title">Larger text</div>
                <div class="option-sub">Increase font sizes across screens</div>
              </div>
              <strong>${state.largeText ? 'ON' : 'OFF'}</strong>
            </button>
            <button type="button" class="option-card ${state.highContrast ? 'selected' : ''}" data-action="toggle-contrast">
              <div class="option-text">
                <div class="option-title">High contrast</div>
                <div class="option-sub">Stronger text and border contrast</div>
              </div>
              <strong>${state.highContrast ? 'ON' : 'OFF'}</strong>
            </button>
          </div>

          ${state.user.loggedIn ? `
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${state.security.lockType !== 'none' ? `<button type="button" class="btn btn-soft-teal" data-action="lock-and-test">Lock App Now</button>` : ''}
              <button type="button" class="btn btn-secondary" data-nav="phone-home">Return to Phone Home</button>
              <button type="button" class="btn btn-secondary" data-action="logout">Sign out</button>
            </div>
          ` : `
            <button type="button" class="btn btn-primary" data-nav="login">Sign in or create account</button>
          `}
        </div>
      `;
    },

    renderResponderChat(state) {
      const activeCaseId = state.emergency.active ? state.emergency.refId : 'SB-4P12';
      return `
        <div class="screen-scroll">
          <div class="card card-tint-teal" style="padding:10px 12px;font-size:12.5px;">
            <strong>SafeBridge Support Guide:</strong> Connected to simulated trauma-informed assistant (Ref: ${esc(activeCaseId)}). Short replies like "yes", "need shelter", or "quiet" work fine.
          </div>

          <div class="chat-thread" id="chat-thread">
            ${state.chatMessages.map(m => {
              const isUser = m.sender === 'user' || m.from === 'user';
              const whoLabel = isUser ? 'You' : (m.sender === 'manager' ? 'Support Manager' : 'Support Guide (AI)');
              return `
                <div class="chat-msg ${isUser ? 'user' : 'responder'}">
                  <div>${esc(m.text)}</div>
                  <div class="chat-meta">${esc(whoLabel)} · ${esc(m.time || 'Just now')}</div>
                </div>
              `;
            }).join('')}
            ${state.chatLoading ? `
              <div class="chat-msg responder" style="opacity:0.75;">
                <div>Support Guide is typing…</div>
              </div>
            ` : ''}
          </div>

          <div class="chip-row">
            <button type="button" class="choice-chip" data-action="quick-chat" data-msg="I cannot speak safely">I cannot speak safely</button>
            <button type="button" class="choice-chip" data-action="quick-chat" data-msg="I need legal guidance">I need legal guidance</button>
            <button type="button" class="choice-chip" data-action="quick-chat" data-msg="I need a safe place">I need a safe place</button>
          </div>

          <div style="display:flex;gap:8px;margin-top:auto;">
            <input id="chat-input" class="input" type="text" placeholder="Write a short message…" />
            <button type="button" class="btn btn-primary btn-sm" style="min-height:46px;padding:0 16px;" data-action="send-chat">Send</button>
          </div>
        </div>
      `;
    }
  };
})();
