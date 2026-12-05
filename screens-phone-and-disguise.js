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

  function ageAvatarSvg(variant) {
    const p = {
      '3-7': {
        bg: '#FEF4D8', skin: '#FAD3B4', shade: '#EBB892',
        hair: '#6B4226', hairHi: '#8D5A38',
        top: '#F5C443', top2: '#DF9F1E',
        overalls: true, backpack: false, hoodie: false,
        scale: 0.90, yOff: 5
      },
      '8-12': {
        bg: '#E6F1FC', skin: '#F7CCA9', shade: '#E6B28B',
        hair: '#52321E', hairHi: '#744A30',
        top: '#4F8FD6', top2: '#3771B5',
        overalls: false, backpack: true, hoodie: false,
        scale: 0.94, yOff: 3
      },
      '13-17': {
        bg: '#F1EBFC', skin: '#F3C5A2', shade: '#E0AA83',
        hair: '#382217', hairHi: '#593929',
        top: '#8A6FD1', top2: '#6D52B6',
        overalls: false, backpack: false, hoodie: true,
        scale: 0.98, yOff: 1
      },
      '18+': {
        bg: '#F9EAEF', skin: '#EEC09D', shade: '#D9A37B',
        hair: '#321E15', hairHi: '#523427',
        top: '#B86278', top2: '#96485B',
        overalls: false, backpack: false, hoodie: false,
        scale: 1.0, yOff: 0
      }
    }[variant] || {
      bg: '#F9EAEF', skin: '#EEC09D', shade: '#D9A37B',
      hair: '#321E15', hairHi: '#523427', top: '#B86278', top2: '#96485B',
      overalls: false, backpack: false, hoodie: false, scale: 1.0, yOff: 0
    };

    const hairBack = variant === '3-7'
      ? `<ellipse cx="50" cy="31" rx="22" ry="18" fill="${p.hair}"/>`
      : variant === '8-12'
      ? `<path d="M27 42 C25 22, 37 11, 51 11 C64 11, 74 22, 73 42 Z" fill="${p.hair}"/>`
      : variant === '13-17'
      ? `<path d="M27 42 C25 23, 35 10, 52 9 C67 8, 74 22, 72 42 Z" fill="${p.hair}"/>`
      : `<path d="M28 42 C27 22, 36 12, 50 12 C64 12, 73 22, 72 42 Z" fill="${p.hair}"/>`;

    const hairFront = variant === '3-7'
      ? `<path d="M30 37 C30 22, 41 16, 51 16 C61 16, 70 22, 70 37 C66 30, 59 27, 53 31 C49 26, 42 26, 37 32 C34 30, 31 33, 30 37 Z" fill="${p.hair}"/>
         <path d="M40 21 C46 18, 55 18, 61 22 C55 20, 46 20, 40 21 Z" fill="${p.hairHi}"/>`
      : variant === '8-12'
      ? `<path d="M29 38 C29 21, 39 14, 51 14 C63 14, 71 21, 71 38 C67 31, 61 28, 55 31 C51 23, 44 24, 40 31 C35 28, 31 32, 29 38 Z" fill="${p.hair}"/>
         <path d="M41 15 L47 9 L52 15 L60 10 L58 18 Z" fill="${p.hair}"/>
         <path d="M38 19 C45 15, 55 15, 62 20 C55 18, 45 18, 38 19 Z" fill="${p.hairHi}"/>`
      : variant === '13-17'
      ? `<path d="M29 38 C29 21, 38 12, 52 12 C64 12, 71 20, 71 38 C68 29, 60 25, 51 26 C43 27, 34 30, 29 38 Z" fill="${p.hair}"/>
         <path d="M37 16 C45 9, 60 10, 66 17 C58 14, 46 14, 37 16 Z" fill="${p.hairHi}"/>`
      : `<path d="M29 38 C29 21, 38 14, 50 14 C62 14, 71 21, 71 38 C67 28, 58 25, 49 26 C40 27, 33 29, 29 38 Z" fill="${p.hair}"/>
         <path d="M36 19 C44 15, 56 15, 63 20 C56 18, 44 18, 36 19 Z" fill="${p.hairHi}"/>`;

    return `
      <svg width="90" height="96" viewBox="0 0 100 106" aria-hidden="true">
        <circle cx="50" cy="54" r="44" fill="${p.bg}"/>
        <g transform="translate(50 99) scale(${p.scale}) translate(-50 -99) translate(0 ${p.yOff})">
          <!-- Back Hair Volume -->
          ${hairBack}
          <!-- Shoulders & Torso -->
          <path d="M22 99 C23 76, 34 68, 50 68 C66 68, 77 76, 78 99 Z" fill="${p.top}"/>
          ${p.hoodie ? `
            <path d="M42 69 L58 69 L54 99 L46 99 Z" fill="#F8FAFC"/>
            <path d="M35 69 C38 76, 44 79, 50 79 C56 79, 62 76, 65 69 L61 66 C56 71, 44 71, 39 66 Z" fill="${p.top2}"/>
            <line x1="45" y1="78" x2="45" y2="90" stroke="#E2E8F0" stroke-width="2" stroke-linecap="round"/>
            <line x1="55" y1="78" x2="55" y2="90" stroke="#E2E8F0" stroke-width="2" stroke-linecap="round"/>
          ` : ''}
          ${p.overalls ? `
            <rect x="35" y="70" width="6" height="29" rx="2" fill="${p.top2}"/>
            <rect x="59" y="70" width="6" height="29" rx="2" fill="${p.top2}"/>
            <path d="M35 81 L65 81 L67 99 L33 99 Z" fill="${p.top2}"/>
            <circle cx="38" cy="83" r="1.5" fill="#FEF4D8"/>
            <circle cx="62" cy="83" r="1.5" fill="#FEF4D8"/>
          ` : ''}
          ${p.backpack ? `
            <rect x="29" y="70" width="7" height="29" rx="3.5" fill="#475569"/>
            <rect x="64" y="70" width="7" height="29" rx="3.5" fill="#475569"/>
          ` : ''}
          <!-- Neck & Collar -->
          <rect x="44" y="57" width="12" height="15" rx="6" fill="${p.shade}"/>
          <path d="M40 68 Q50 76 60 68" fill="none" stroke="${p.top2}" stroke-width="2.4" stroke-linecap="round"/>
          <!-- Ears -->
          <circle cx="29.5" cy="43" r="4.8" fill="${p.shade}"/>
          <circle cx="70.5" cy="43" r="4.8" fill="${p.shade}"/>
          <!-- Head / Jaw Contour -->
          <path d="M30.5 37 C30.5 22, 69.5 22, 69.5 37 C69.5 54, 60 63, 50 63 C40 63, 30.5 54, 30.5 37 Z" fill="${p.skin}"/>
          <ellipse cx="37.5" cy="48.5" rx="4.2" ry="2.3" fill="#F29D8B" opacity="0.45"/>
          <ellipse cx="62.5" cy="48.5" rx="4.2" ry="2.3" fill="#F29D8B" opacity="0.45"/>
          <!-- Sculpted Front Hair -->
          ${hairFront}
          <!-- Brows & Expressive Eyes -->
          <path d="M36.5 36.5 Q40.5 34.5 44.5 36.2" fill="none" stroke="${p.hair}" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M55.5 36.2 Q59.5 34.5 63.5 36.5" fill="none" stroke="${p.hair}" stroke-width="1.8" stroke-linecap="round"/>
          <circle cx="40.8" cy="42.5" r="3.1" fill="#231F20"/>
          <circle cx="59.2" cy="42.5" r="3.1" fill="#231F20"/>
          <circle cx="41.8" cy="41.3" r="1.1" fill="#FFFFFF"/>
          <circle cx="60.2" cy="41.3" r="1.1" fill="#FFFFFF"/>
          <path d="M49 46.8 Q50 48.3 51.2 46.8" fill="none" stroke="${p.shade}" stroke-width="1.6" stroke-linecap="round"/>
          <path d="M43.5 52.5 Q50 57.5 56.5 52.5" fill="none" stroke="#8C4B3E" stroke-width="2.1" stroke-linecap="round"/>
        </g>
      </svg>
    `;
  }

  function renderPatternBox(selectedNodes, scope) {
    const coords = [
      [43, 43], [117, 43], [191, 43],
      [43, 117], [117, 117], [191, 117],
      [43, 191], [117, 191], [191, 191]
    ];
    const points = selectedNodes.map(idx => coords[idx]).filter(Boolean).map(p => `${p[0]},${p[1]}`).join(' ');
    return `
      <div class="pattern-box" data-pattern-scope="${scope}">
        <svg class="pattern-svg" viewBox="0 0 234 234" aria-hidden="true">
          ${selectedNodes.length >= 2
            ? `<polyline points="${points}" fill="none" stroke="#0F5C66" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity="0.72" />`
            : ''}
        </svg>
        <div class="pattern-nodes">
          ${Array.from({ length: 9 }).map((_, idx) => `
            <button type="button" class="pattern-node-btn ${selectedNodes.includes(idx) ? 'active' : ''}" data-pattern-dot="${idx}" data-pattern-scope="${scope}" aria-label="Pattern dot ${idx + 1}">
              <span class="pattern-node-dot"></span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
  }

  window.SafeBridgeScreensPhoneAndDisguise = {
    renderAppLock(state) {
      const sec = state.security;
      const roleLabel = state.user.role === 'manager' ? 'Manager Workspace' : 'Personal Workspace';
      const lockNames = {
        pin4: '4-digit PIN',
        pin6: '6-digit PIN',
        password: 'Password',
        pattern: 'Pattern lock'
      };

      let inputUi = '';
      if (sec.lockType === 'pin4' || sec.lockType === 'pin6') {
        const len = sec.lockType === 'pin4' ? 4 : 6;
        inputUi = `
          <div class="pin-dots" aria-label="PIN progress">
            ${Array.from({ length: len }).map((_, i) => `<span class="pin-dot ${i < sec.unlockInput.length ? 'filled' : ''}"></span>`).join('')}
          </div>
          <div class="keypad-grid">
            ${['1','2','3','4','5','6','7','8','9'].map(d => `
              <button type="button" class="keypad-btn" data-action="unlock-pin-digit" data-digit="${d}">${d}</button>
            `).join('')}
            <button type="button" class="keypad-btn" style="font-size:14px;" data-action="unlock-pin-clear">Clear</button>
            <button type="button" class="keypad-btn" data-action="unlock-pin-digit" data-digit="0">0</button>
            <button type="button" class="keypad-btn" style="font-size:16px;" data-action="unlock-pin-back">⌫</button>
          </div>
        `;
      } else if (sec.lockType === 'password') {
        inputUi = `
          <div class="card" style="display:flex;flex-direction:column;gap:12px;">
            <div class="field-group">
              <label class="field-label" for="unlock-pass-inp">Enter password</label>
              <input id="unlock-pass-inp" class="input" type="password" placeholder="Enter your password" value="${esc(sec.unlockInput)}" />
            </div>
            <button type="button" class="btn btn-primary" data-action="unlock-password-submit">Unlock</button>
          </div>
        `;
      } else if (sec.lockType === 'pattern') {
        inputUi = `
          <div style="text-align:center;">
            <div class="muted-text">Draw or tap dots in order (${sec.unlockPattern.length} selected)</div>
            ${renderPatternBox(sec.unlockPattern, 'unlock')}
            <div style="display:flex;gap:8px;max-width:234px;margin:8px auto 0;">
              <button type="button" class="btn btn-secondary btn-sm" style="flex:1;" data-action="unlock-pattern-clear">Clear</button>
              <button type="button" class="btn btn-primary btn-sm" style="flex:1;" data-action="unlock-pattern-submit">Unlock</button>
            </div>
          </div>
        `;
      }

      return `
        <div class="screen-scroll" style="justify-content:center;">
          <div style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:6px;">
            <div class="option-icon" style="width:52px;height:52px;border-radius:16px;">${I.lock}</div>
            <span class="badge ${state.user.role === 'manager' ? 'badge-amber' : 'badge-teal'}">${esc(roleLabel)}</span>
            <h1 class="screen-title" style="font-size:22px;margin-top:4px;">Enter ${esc(lockNames[sec.lockType] || 'Passcode')}</h1>
            <p class="muted-text">Signed in as ${esc(state.user.name)}</p>
          </div>

          ${sec.lockError ? `
            <div class="card card-tint-urgent" style="padding:10px 12px;font-size:13px;text-align:center;color:var(--urgent-red);font-weight:700;">
              ${esc(sec.lockError)}
            </div>
          ` : ''}

          ${inputUi}

          <div style="display:flex;justify-content:center;gap:10px;margin-top:6px;">
            <button type="button" class="btn btn-ghost btn-sm" data-nav="phone-home">Phone Home</button>
            <button type="button" class="btn btn-ghost btn-sm" data-action="logout">Sign out to Guest</button>
          </div>
        </div>
      `;
    },

    renderSecuritySettings(state) {
      if (!state.user.loggedIn) {
        return `
          <div class="screen-scroll">
            <div class="card" style="text-align:center;padding:24px 18px;display:flex;flex-direction:column;gap:12px;align-items:center;">
              <div class="option-icon">${I.lock}</div>
              <h1 class="screen-title" style="font-size:21px;">Sign in to set an App Lock</h1>
              <p class="body-text">PIN, Pattern, and Password locks are available once you sign in as a User or Manager.</p>
              <button type="button" class="btn btn-primary" data-nav="login">Sign in</button>
            </div>
          </div>
        `;
      }

      const sec = state.security;
      const types = [
        { id: 'none', title: 'No lock', sub: 'Open directly after signing in' },
        { id: 'pin4', title: '4-digit PIN', sub: 'Quick 4-number passcode on next open' },
        { id: 'pin6', title: '6-digit PIN', sub: 'Stronger 6-number passcode on next open' },
        { id: 'password', title: 'Password', sub: 'Custom letters & numbers password' },
        { id: 'pattern', title: 'Pattern lock', sub: 'Draw or tap a 3×3 dot pattern' }
      ];

      let setupPanel = '';
      if (sec.setupType === 'pin4' || sec.setupType === 'pin6') {
        const reqLen = sec.setupType === 'pin4' ? 4 : 6;
        setupPanel = `
          <div class="card" style="display:flex;flex-direction:column;gap:10px;">
            <strong style="font-size:14.5px;">Set ${reqLen}-digit PIN</strong>
            <div class="pin-dots">
              ${Array.from({ length: reqLen }).map((_, i) => `<span class="pin-dot ${i < sec.setupPin.length ? 'filled' : ''}"></span>`).join('')}
            </div>
            <div class="keypad-grid">
              ${['1','2','3','4','5','6','7','8','9'].map(d => `
                <button type="button" class="keypad-btn" data-action="setup-pin-digit" data-digit="${d}">${d}</button>
              `).join('')}
              <button type="button" class="keypad-btn" style="font-size:14px;" data-action="setup-pin-clear">Clear</button>
              <button type="button" class="keypad-btn" data-action="setup-pin-digit" data-digit="0">0</button>
              <button type="button" class="keypad-btn" style="font-size:16px;" data-action="setup-pin-back">⌫</button>
            </div>
            <button type="button" class="btn btn-primary" data-action="save-pin-lock">Save ${reqLen}-digit PIN</button>
          </div>
        `;
      } else if (sec.setupType === 'password') {
        setupPanel = `
          <div class="card" style="display:flex;flex-direction:column;gap:10px;">
            <label class="field-label" for="setup-pass-inp">Set password (4+ characters)</label>
            <input id="setup-pass-inp" class="input" type="password" placeholder="Enter new password" />
            <button type="button" class="btn btn-primary" data-action="save-password-lock">Save Password Lock</button>
          </div>
        `;
      } else if (sec.setupType === 'pattern') {
        setupPanel = `
          <div class="card" style="display:flex;flex-direction:column;gap:10px;text-align:center;">
            <strong style="font-size:14.5px;">Draw or tap at least 4 dots (${sec.setupPattern.length} selected)</strong>
            ${renderPatternBox(sec.setupPattern, 'setup')}
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn btn-secondary btn-sm" style="flex:1;" data-action="setup-pattern-clear">Clear</button>
              <button type="button" class="btn btn-primary btn-sm" style="flex:1;" data-action="save-pattern-lock">Save Pattern</button>
            </div>
          </div>
        `;
      } else {
        setupPanel = `
          <button type="button" class="btn btn-primary" data-action="disable-app-lock">Disable App Lock</button>
        `;
      }

      return `
        <div class="screen-scroll">
          <div>
            <span class="badge badge-teal">Security Layer</span>
            <h1 class="screen-title" style="margin-top:8px;">App Lock &amp; Security</h1>
            <p class="body-text" style="margin-top:4px;">
              Current lock: <strong>${esc(sec.lockType === 'none' ? 'None' : sec.lockType.toUpperCase())}</strong>. Next time you open the app, it will ask for this lock first.
            </p>
          </div>

          <div class="option-list">
            ${types.map(tp => `
              <button type="button" class="option-card ${sec.setupType === tp.id ? 'selected' : ''}" data-action="select-setup-lock-type" data-type="${tp.id}">
                <div class="option-text">
                  <div class="option-title">${esc(tp.title)}</div>
                  <div class="option-sub">${esc(tp.sub)}</div>
                </div>
                <strong style="color:var(--teal-primary);">${sec.setupType === tp.id ? '✓' : ''}</strong>
              </button>
            `).join('')}
          </div>

          ${setupPanel}

          ${sec.lockType !== 'none' ? `
            <button type="button" class="btn btn-soft-teal" data-action="lock-and-test">
              Lock App &amp; Test from Phone Home
            </button>
          ` : ''}
        </div>
      `;
    },

    renderPhoneHome(state) {
      const activeMode = window.SafeBridgeState.getActiveDisguiseMode();
      const installed = state.phone.appInstalled;

      const appMeta = {
        none: { label: 'SafeBridge', cls: 'app-safebridge', svg: I.shield },
        clock: {
          label: 'Clock',
          cls: 'app-clock',
          svg: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>'
        },
        calendar: {
          label: 'Calendar',
          cls: 'app-calendar',
          svg: (() => {
            const now = new Date();
            const mStr = now.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
            return `<div style="text-align:center;line-height:1;"><div style="font-size:9px;font-weight:800;color:#DC2626;">${mStr}</div><div style="font-size:20px;font-weight:800;color:#1E293B;">${now.getDate()}</div></div>`;
          })()
        },
        music: {
          label: 'Music',
          cls: 'app-music',
          svg: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>'
        },
        calculator: {
          label: 'Calculator',
          cls: 'app-calculator',
          svg: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="3"/><line x1="8" y1="7" x2="16" y2="7"/><line x1="8" y1="12" x2="10" y2="12"/><line x1="14" y1="12" x2="16" y2="12"/><line x1="8" y1="16" x2="10" y2="16"/><line x1="14" y1="16" x2="16" y2="16"/></svg>'
        }
      }[activeMode];

      return `
        <div class="phone-home-surface" role="region" aria-label="Phone home screen">
          <!-- Clickable Play Store icon overlay -->
          <button type="button" class="phone-hitbox-playstore" data-nav="play-store" aria-label="Open Play Store" title="Open Play Store"></button>

          <!-- Installed App (SafeBridge or Disguised Utility) -->
          ${installed ? `
            <button type="button" class="phone-app-slot" data-action="launch-installed-app" aria-label="Open ${esc(appMeta.label)}">
              <div class="phone-squircle ${appMeta.cls}">${appMeta.svg}</div>
              <span class="phone-app-label">${esc(appMeta.label)}</span>
            </button>
          ` : ''}
        </div>
      `;
    },

    renderPlayStore(state) {
      const p = state.phone;
      const activeMode = window.SafeBridgeState.getActiveDisguiseMode();
      return `
        <div class="playstore-scroll">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <button type="button" class="back-btn" data-nav="phone-home">${I.chevronLeft} <span>Phone</span></button>
            <span style="font-weight:700;font-size:14px;color:#374151;">Google Play (Simulated)</span>
            <span style="width:40px;"></span>
          </div>

          <div class="ps-app-hero">
            <div class="ps-icon-box">${I.shield}</div>
            <div>
              <h1 style="margin:0;font-size:21px;font-weight:800;color:#111827;">SafeBridge</h1>
              <div style="font-size:13.5px;color:#01875F;font-weight:600;margin-top:2px;">SafeBridge Support Initiative (Prototype)</div>
              <div style="font-size:12px;color:#6B7280;margin-top:2px;">Guided help · Safety tools</div>
            </div>
          </div>

          <div class="ps-stats-row">
            <div class="ps-stat"><strong>4.9 ★</strong><span>Prototype demo</span></div>
            <div class="ps-stat"><strong>14 MB</strong><span>Lightweight</span></div>
            <div class="ps-stat"><strong>3+</strong><span>Age accessible</span></div>
          </div>

          ${p.installing ? `
            <div style="display:flex;flex-direction:column;gap:8px;">
              <div style="font-size:13px;font-weight:600;color:#01875F;">Installing SafeBridge… ${p.installProgress}%</div>
              <div class="ps-progress-track"><div class="ps-progress-fill" style="width:${p.installProgress}%"></div></div>
            </div>
          ` : p.appInstalled ? `
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
              <button type="button" class="btn btn-secondary" data-action="ps-uninstall">Uninstall</button>
              <button type="button" class="btn btn-primary" style="background:#01875F;" data-action="launch-installed-app">Open</button>
            </div>
          ` : `
            <button type="button" class="btn btn-primary" style="background:#01875F;" data-action="ps-install">Install</button>
          `}

          ${p.appInstalled && activeMode !== 'none' ? `
            <div class="card card-tint-teal" style="font-size:13px;">
              <strong>Active Disguise Note:</strong> Because you are signed in with disguise enabled, this app appears as <strong>${esc(activeMode)}</strong> on your phone home screen.
            </div>
          ` : ''}

          <div class="card" style="background:#F9FAFB;display:flex;flex-direction:column;gap:8px;">
            <strong style="font-size:15px;">About this app</strong>
            <p class="body-text" style="font-size:13.5px;">
              SafeBridge helps women, children, and trusted helpers reach guided support without requiring login or legal knowledge first.
            </p>
            <div style="font-size:12.5px;color:#4B5563;">
              • Works immediately as guest with visual age guidance<br/>
              • Optional login unlocks case tracking, trusted contacts &amp; Adaptive Disguise
            </div>
          </div>
        </div>
      `;
    },

    renderAgeGate() {
      const groups = [
        { id: '3-7', label: '3–7 years', accent: '#F3D07A' },
        { id: '8-12', label: '8–12 years', accent: '#8EB5E3' },
        { id: '13-17', label: '13–17 years', accent: '#B6A2DE' },
        { id: '18+', label: '18+ years', accent: '#D69AA9' }
      ];

      return `
        <div class="screen-scroll" style="background:#F3F5F8;padding-top:14px;">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <span style="font-weight:700;font-size:16px;color:var(--ink-primary);">SafeBridge</span>
            <button type="button" class="icon-pill-btn" data-nav="login" style="font-size:12px;">Sign in</button>
          </div>

          <h1 class="screen-title" style="text-align:center;font-size:21px;margin:4px 0 8px;">Which one is like you?</h1>

          <div class="age-grid" role="group" aria-label="Visual age identification">
            ${groups.map(g => `
              <button type="button" class="age-card" style="border-color:${g.accent};" data-action="select-age-group" data-age="${g.id}">
                ${ageAvatarSvg(g.id)}
                <span class="age-card-label">${esc(g.label)}</span>
              </button>
            `).join('')}
          </div>

          <button type="button" class="age-help-now-btn" data-action="age-help-now">
            <span style="color:#9B2C2C;">${I.hand}</span>
            <span>HELP ME NOW</span>
          </button>
        </div>
      `;
    },

    renderDisguiseSettings(state) {
      if (!state.user.loggedIn) {
        return `
          <div class="screen-scroll">
            <div class="card" style="text-align:center;padding:24px 18px;display:flex;flex-direction:column;gap:12px;align-items:center;">
              <div class="option-icon">${I.lock}</div>
              <h1 class="screen-title" style="font-size:21px;">Sign in to configure Disguise</h1>
              <p class="body-text">
                Adaptive Disguise and Discreet Access is available only after signing in so your preference and private trigger are saved safely.
              </p>
              <button type="button" class="btn btn-primary" data-nav="login">Sign in / Create account</button>
              <button type="button" class="btn btn-ghost" data-action="go-back">Go back</button>
            </div>
          </div>
        `;
      }

      const d = state.disguise;
      const modes = [
        { id: 'none', title: 'Standard SafeBridge', sub: 'Normal SafeBridge icon and screen (no disguise).' },
        { id: 'clock', title: 'Clock', sub: 'Working analog & digital clock, world clock, alarm & timer.' },
        { id: 'calendar', title: 'Calendar', sub: 'Working monthly calendar with ordinary reminders.' },
        { id: 'music', title: 'Music', sub: 'Working audio player with calming tracks and controls.' },
        { id: 'calculator', title: 'Calculator', sub: 'Working standard calculator for everyday math.' }
      ];

      const triggerOptionsByMode = {
        clock: [
          { id: 'star', label: 'Tap the Star (☆) symbol next to Kolkata Local time' },
          { id: 'ampm', label: 'Tap "AM / PM" next to the digital clock' },
          { id: 'title3', label: 'Tap "Clock" title 3 times' },
          { id: 'tap5', label: 'Tap "Clock" title 5 times' },
          { id: 'swipe3', label: 'Swipe left or right across the Clock screen 3 times' },
          { id: 'hold2', label: 'Press & hold anywhere on screen 2 times' },
          { id: 'holdlong', label: 'Long press & hold (1.5 seconds) on Clock screen' }
        ],
        calendar: [
          { id: 'star', label: 'Tap the Star (☆) bookmark icon in the header' },
          { id: 'title3', label: 'Tap the Month title 3 times' },
          { id: 'tap5', label: 'Tap the Month title 5 times' },
          { id: 'swipe3', label: 'Swipe across the Calendar screen 3 times' },
          { id: 'hold2', label: 'Press & hold anywhere on Calendar 2 times' },
          { id: 'holdlong', label: 'Long press & hold (1.5 seconds) on Calendar' }
        ],
        music: [
          { id: 'star', label: 'Tap the Star (☆) favorite icon beside the header' },
          { id: 'title3', label: 'Tap "Music" header 3 times' },
          { id: 'tap5', label: 'Tap "Music" header 5 times' },
          { id: 'swipe3', label: 'Swipe across the Music screen 3 times' },
          { id: 'hold2', label: 'Press & hold anywhere on Music 2 times' },
          { id: 'holdlong', label: 'Long press & hold (1.5 seconds) on Music' }
        ],
        calculator: [
          { id: 'code1122', label: 'Enter 1122 and press = (or tap ★)' },
          { id: 'star', label: 'Tap the ★ key on the keypad' },
          { id: 'title3', label: 'Tap "Calculator" header 3 times' },
          { id: 'swipe3', label: 'Swipe across the Calculator screen 3 times' },
          { id: 'hold2', label: 'Press & hold anywhere on Calculator 2 times' },
          { id: 'holdlong', label: 'Long press & hold (1.5 seconds) on Calculator' }
        ]
      };

      const triggers = triggerOptionsByMode[d.mode] || [];

      return `
        <div class="screen-scroll">
          <div>
            <span class="badge badge-teal">Adaptive Disguise (Signed-in Only)</span>
            <h1 class="screen-title" style="margin-top:8px;">App Appearance &amp; Discreet Access</h1>
            <p class="body-text" style="margin-top:4px;">
              Choose an everyday utility app. Anyone opening your phone sees a working tool; only your private trigger opens SafeBridge.
            </p>
          </div>

          <div class="option-list">
            ${modes.map(m => `
              <button type="button" class="option-card ${d.mode === m.id ? 'selected' : ''}" data-action="set-disguise-mode" data-mode="${m.id}">
                <div class="option-text">
                  <div class="option-title">${esc(m.title)}</div>
                  <div class="option-sub">${esc(m.sub)}</div>
                </div>
                <strong style="color:var(--teal-primary);">${d.mode === m.id ? '✓' : ''}</strong>
              </button>
            `).join('')}
          </div>

          ${d.mode !== 'none' ? `
            <div class="card" style="display:flex;flex-direction:column;gap:8px;">
              <h2 class="section-title">Private access trigger inside ${esc(d.mode)}</h2>
              ${triggers.map(tr => `
                <button type="button" class="option-card ${d.trigger === tr.id ? 'selected' : ''}" data-action="set-disguise-trigger" data-trigger="${tr.id}">
                  <div class="option-text"><div class="option-title" style="font-size:14px;">${esc(tr.label)}</div></div>
                  <strong style="color:var(--teal-primary);">${d.trigger === tr.id ? '✓' : ''}</strong>
                </button>
              `).join('')}
            </div>

            <div style="display:flex;flex-direction:column;gap:8px;">
              <button type="button" class="btn btn-primary" data-action="preview-disguise">Preview &amp; Test ${esc(d.mode)} Disguise</button>
              <button type="button" class="btn btn-soft-teal" data-nav="phone-home">Save &amp; Go to Phone Home</button>
            </div>
          ` : `
            <button type="button" class="btn btn-primary" data-nav="phone-home">Save &amp; Go to Phone Home</button>
          `}
        </div>
      `;
    },

    renderDisguiseClock(state) {
      const clk = state.utilities.clock;
      const now = new Date();
      const h24 = now.getHours();
      const h12 = h24 % 12 || 12;
      const mins = now.getMinutes();
      const secs = now.getSeconds();
      const ampm = h24 >= 12 ? 'PM' : 'AM';
      const timeStr = `${h12}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

      const fmtZone = (tz) => {
        try {
          return new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit', hour12: true }).format(now);
        } catch (_) {
          return '--:--';
        }
      };

      const hourDeg = ((h12 % 12) + mins / 60) * 30;
      const minDeg = (mins + secs / 60) * 6;
      const secDeg = secs * 6;

      let tabContent = '';
      if (clk.tab === 'world') {
        tabContent = `
          <svg width="166" height="166" viewBox="0 0 180 180" aria-hidden="true">
            <circle cx="90" cy="90" r="82" fill="#1D2228" stroke="#313842" stroke-width="2"/>
            ${Array.from({ length: 12 }).map((_, idx) => {
              const ang = (idx * 30) * Math.PI / 180;
              const x1 = 90 + Math.sin(ang) * 70;
              const y1 = 90 - Math.cos(ang) * 70;
              const x2 = 90 + Math.sin(ang) * 78;
              const y2 = 90 - Math.cos(ang) * 78;
              const tx = 90 + Math.sin(ang) * 57;
              const ty = 90 - Math.cos(ang) * 57 + 4;
              const num = idx === 0 ? 12 : idx;
              return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#6B7280" stroke-width="1.8"/><text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" fill="#D1D5DB" font-size="11" font-weight="600">${num}</text>`;
            }).join('')}
            <line x1="90" y1="90" x2="${(90 + Math.sin(hourDeg * Math.PI / 180) * 42).toFixed(1)}" y2="${(90 - Math.cos(hourDeg * Math.PI / 180) * 42).toFixed(1)}" stroke="#F9FAFB" stroke-width="4.5" stroke-linecap="round"/>
            <line x1="90" y1="90" x2="${(90 + Math.sin(minDeg * Math.PI / 180) * 60).toFixed(1)}" y2="${(90 - Math.cos(minDeg * Math.PI / 180) * 60).toFixed(1)}" stroke="#E5E7EB" stroke-width="2.5" stroke-linecap="round"/>
            <line x1="90" y1="90" x2="${(90 + Math.sin(secDeg * Math.PI / 180) * 64).toFixed(1)}" y2="${(90 - Math.cos(secDeg * Math.PI / 180) * 64).toFixed(1)}" stroke="#F59E0B" stroke-width="1.4" stroke-linecap="round"/>
            <circle cx="90" cy="90" r="4" fill="#F59E0B"/>
          </svg>

          <div class="clock-digital-time">
            <span>${timeStr}</span>
            <button type="button" class="clock-ampm-btn" data-action="clock-trigger-ampm">${ampm}</button>
          </div>
          <div class="clock-date-sub">${esc(dateStr)}</div>

          <div class="clock-city-row">
            <div>
              <div style="font-weight:700;font-size:15.5px;color:#F9FAFB;">Kolkata · ${esc(fmtZone('Asia/Kolkata'))}</div>
              <div style="font-size:12.5px;color:#9CA3AF;">IST (Live)</div>
            </div>
            <button type="button" class="clock-star-btn" data-action="clock-trigger-star" aria-label="Favorite city">☆</button>
          </div>

          <div class="clock-city-row" style="margin-top:8px;">
            <div>
              <div style="font-weight:600;font-size:14.5px;color:#D1D5DB;">London</div>
              <div style="font-size:12px;color:#9CA3AF;">GMT / BST</div>
            </div>
            <span style="font-weight:600;color:#D1D5DB;">${esc(fmtZone('Europe/London'))}</span>
          </div>

          <div class="clock-city-row" style="margin-top:8px;">
            <div>
              <div style="font-weight:600;font-size:14.5px;color:#D1D5DB;">New York</div>
              <div style="font-size:12px;color:#9CA3AF;">EST / EDT</div>
            </div>
            <span style="font-weight:600;color:#D1D5DB;">${esc(fmtZone('America/New_York'))}</span>
          </div>
        `;
      } else if (clk.tab === 'alarm') {
        tabContent = `
          <div style="width:100%;display:flex;flex-direction:column;gap:10px;margin-top:8px;">
            ${clk.alarms.map(al => `
              <div style="background:#1F242B;border-radius:16px;padding:14px 16px;display:flex;justify-content:space-between;align-items:center;">
                <div>
                  <div style="font-size:22px;font-weight:700;">${esc(al.time)}</div>
                  <div style="font-size:12.5px;color:#9CA3AF;">${esc(al.label)}</div>
                </div>
                <button type="button" class="choice-chip ${al.enabled ? 'selected' : ''}" style="min-height:36px;padding:4px 12px;" data-action="clock-toggle-alarm" data-id="${al.id}">
                  ${al.enabled ? 'On' : 'Off'}
                </button>
              </div>
            `).join('')}
          </div>
        `;
      } else {
        const m = Math.floor(clk.timerLeft / 60);
        const s = String(clk.timerLeft % 60).padStart(2, '0');
        tabContent = `
          <div style="width:100%;display:flex;flex-direction:column;align-items:center;gap:16px;margin-top:24px;">
            <div style="font-size:52px;font-weight:700;font-family:ui-monospace,monospace;">${String(m).padStart(2, '0')}:${s}</div>
            <div style="display:flex;gap:10px;">
              <button type="button" class="btn btn-primary btn-sm" data-action="clock-timer-toggle">${clk.timerRunning ? 'Pause' : 'Start'}</button>
              <button type="button" class="btn btn-secondary btn-sm" style="background:#1F242B;color:#fff;border-color:#374151;" data-action="clock-timer-reset">Reset</button>
            </div>
          </div>
        `;
      }

      return `
        <div class="disguise-clock-shell" data-disguise-surface="clock">
          <div class="clock-topbar">
            <button type="button" class="clock-title" data-action="clock-trigger-title">Clock</button>
            <button type="button" class="clock-star-btn" style="font-size:18px;width:36px;height:36px;" data-action="clock-menu-hint" aria-label="Clock options">⋮</button>
          </div>

          <div class="clock-body">${tabContent}</div>

          <div class="clock-bottom-tabs">
            <button type="button" class="clock-tab-btn ${clk.tab === 'world' ? 'active' : ''}" data-action="clock-tab" data-tab="world">
              <span>🌐</span><span>World clock</span>
            </button>
            <button type="button" class="clock-tab-btn ${clk.tab === 'alarm' ? 'active' : ''}" data-action="clock-tab" data-tab="alarm">
              <span>⏰</span><span>Alarm</span>
            </button>
            <button type="button" class="clock-tab-btn ${clk.tab === 'timer' ? 'active' : ''}" data-action="clock-tab" data-tab="timer">
              <span>⏱</span><span>Timer</span>
            </button>
          </div>
        </div>
      `;
    },

    renderDisguiseCalendar(state) {
      const cal = state.utilities.calendar;
      const now = new Date();
      const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
      const daysInMonth = new Date(cal.year, cal.month + 1, 0).getDate();
      const firstDow = new Date(cal.year, cal.month, 1).getDay();
      const key = `${cal.year}-${String(cal.month + 1).padStart(2, '0')}-${String(cal.selectedDay).padStart(2, '0')}`;
      const dayEvents = cal.events[key] || [];

      return `
        <div style="flex:1;background:#FFFFFF;display:flex;flex-direction:column;overflow:hidden;" data-disguise-surface="calendar">
          <div style="padding:12px 14px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #E5E7EB;">
            <button type="button" style="background:none;border:none;font-size:18px;font-weight:800;color:#111827;padding:0;" data-action="cal-trigger-title">
              ${monthNames[cal.month]} ${cal.year}
            </button>
            <div style="display:flex;align-items:center;gap:5px;">
              <button type="button" class="icon-pill-btn" style="font-size:11.5px;min-height:32px;padding:0 8px;" data-action="cal-today">Today</button>
              <button type="button" class="icon-pill-btn" style="min-height:32px;min-width:32px;padding:0;" data-action="cal-prev-month">‹</button>
              <button type="button" class="icon-pill-btn" style="min-height:32px;min-width:32px;padding:0;" data-action="cal-next-month">›</button>
              <button type="button" class="icon-pill-btn" style="min-height:32px;min-width:32px;padding:0;" data-action="cal-trigger-star" aria-label="Bookmarks">☆</button>
            </div>
          </div>

          <div class="screen-scroll" style="background:#FFFFFF;">
            <div class="cal-grid">
              ${['S','M','T','W','T','F','S'].map(d => `<div class="cal-dow">${d}</div>`).join('')}
              ${Array.from({ length: firstDow }).map(() => `<div></div>`).join('')}
              ${Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1;
                const dKey = `${cal.year}-${String(cal.month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const hasEv = (cal.events[dKey] || []).length > 0;
                const isToday = cal.year === now.getFullYear() && cal.month === now.getMonth() && day === now.getDate();
                const todayStyle = isToday && cal.selectedDay !== day ? 'border:1.5px solid var(--teal-primary);color:var(--teal-primary);font-weight:700;' : '';
                return `
                  <button type="button" class="cal-day ${cal.selectedDay === day ? 'selected' : ''} ${hasEv ? 'has-event' : ''}" style="${todayStyle}" data-action="cal-pick-day" data-day="${day}">
                    ${day}
                  </button>
                `;
              }).join('')}
            </div>

            <div class="card" style="background:#F8FAFC;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                <strong>Events for ${monthNames[cal.month]} ${cal.selectedDay}</strong>
                <button type="button" class="btn btn-secondary btn-sm" data-action="cal-add-event">+ Add</button>
              </div>
              ${dayEvents.length
                ? `<ul style="margin:0 0 0 18px;padding:0;font-size:13.5px;">${dayEvents.map(ev => `<li>${esc(ev)}</li>`).join('')}</ul>`
                : `<p class="muted-text">No reminders scheduled.</p>`}
            </div>
          </div>
        </div>
      `;
    },

    renderDisguiseMusic(state) {
      const mu = state.utilities.music;
      const track = mu.tracks[mu.trackIndex] || mu.tracks[0];
      const elapsed = mu.elapsedSecs || 0;
      const total = track.durationSecs || 210;
      const pct = Math.min(100, Math.round((elapsed / total) * 100));
      const fmtSec = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      const langs = ['All', 'English', 'Hindi', 'Bengali'];
      const filtered = mu.tracks
        .map((tr, i) => ({ tr, idx: i }))
        .filter(item => mu.langFilter === 'All' || item.tr.lang === mu.langFilter);

      return `
        <div class="music-shell" data-disguise-surface="music">
          <div style="padding:12px 16px 6px;display:flex;align-items:center;justify-content:space-between;">
            <button type="button" style="background:none;border:none;color:#fff;font-size:18px;font-weight:700;padding:0;" data-action="music-trigger-title">Music</button>
            <button type="button" class="clock-star-btn" style="color:#E5E7EB;" data-action="music-trigger-star" aria-label="Favorite track">☆</button>
          </div>

          <div class="screen-scroll" style="background:transparent;padding-top:6px;">
            <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;">
              ${langs.map(lg => `
                <button type="button" style="border:none;border-radius:999px;padding:5px 11px;font-size:12px;font-weight:600;background:${mu.langFilter === lg ? '#EC4899' : 'rgba(255,255,255,0.12)'};color:#fff;" data-action="music-filter-lang" data-lang="${lg}">${lg}</button>
              `).join('')}
            </div>

            <div class="music-art" style="width:118px;height:118px;margin:2px auto;">
              <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
            </div>
            <div style="text-align:center;">
              <div style="font-size:18px;font-weight:700;">${esc(track.title)}</div>
              <div style="font-size:12.5px;color:#A5B4FC;margin-top:2px;">${esc(track.artist)} · ${esc(track.lang)}</div>
            </div>

            <div style="width:100%;padding:2px 0;">
              <div style="height:5px;border-radius:999px;background:rgba(255,255,255,0.16);overflow:hidden;">
                <div style="height:100%;width:${pct}%;background:#EC4899;"></div>
              </div>
              <div style="display:flex;justify-content:space-between;font-size:11.5px;color:#9CA3AF;margin-top:4px;">
                <span>${fmtSec(elapsed)}</span><span>${esc(track.duration)}</span>
              </div>
            </div>

            <div style="display:flex;align-items:center;justify-content:center;gap:18px;">
              <button type="button" class="icon-pill-btn" style="background:rgba(255,255,255,0.1);border:none;color:#fff;" data-action="music-prev">⏮</button>
              <button type="button" class="icon-pill-btn" style="width:54px;height:54px;background:#EC4899;border:none;color:#fff;font-size:19px;" data-action="music-toggle-play">
                ${mu.playing ? '❚❚' : '▶'}
              </button>
              <button type="button" class="icon-pill-btn" style="background:rgba(255,255,255,0.1);border:none;color:#fff;" data-action="music-next">⏭</button>
            </div>

            <div style="display:flex;flex-direction:column;gap:5px;margin-top:4px;">
              <div style="font-size:11px;text-transform:uppercase;color:#9CA3AF;letter-spacing:0.06em;">Playlist (${esc(mu.langFilter)})</div>
              ${filtered.map(({ tr, idx }) => `
                <button type="button" style="text-align:left;padding:8px 11px;border-radius:11px;border:none;background:${idx === mu.trackIndex ? 'rgba(236,72,153,0.22)' : 'rgba(255,255,255,0.06)'};color:#fff;display:flex;justify-content:space-between;align-items:center;" data-action="music-pick" data-idx="${idx}">
                  <span><strong>${esc(tr.title)}</strong> <span style="opacity:0.72;font-size:11.5px;">· ${esc(tr.artist)} (${esc(tr.lang)})</span></span>
                  <span style="font-size:11.5px;opacity:0.78;">${esc(tr.duration)}</span>
                </button>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    },

    renderDisguiseCalculator(state) {
      const calc = state.utilities.calculator;
      const keys = [
        { lbl: 'C', cls: 'fn', act: 'calc-clear' },
        { lbl: '⌫', cls: 'op', act: 'calc-backspace' },
        { lbl: '%', cls: 'op', act: 'calc-pct' },
        { lbl: '÷', cls: 'op', act: 'calc-op', val: '/' },
        { lbl: '7', cls: '', act: 'calc-num', val: '7' },
        { lbl: '8', cls: '', act: 'calc-num', val: '8' },
        { lbl: '9', cls: '', act: 'calc-num', val: '9' },
        { lbl: '×', cls: 'op', act: 'calc-op', val: '*' },
        { lbl: '4', cls: '', act: 'calc-num', val: '4' },
        { lbl: '5', cls: '', act: 'calc-num', val: '5' },
        { lbl: '6', cls: '', act: 'calc-num', val: '6' },
        { lbl: '−', cls: 'op', act: 'calc-op', val: '-' },
        { lbl: '1', cls: '', act: 'calc-num', val: '1' },
        { lbl: '2', cls: '', act: 'calc-num', val: '2' },
        { lbl: '3', cls: '', act: 'calc-num', val: '3' },
        { lbl: '+', cls: 'op', act: 'calc-op', val: '+' },
        { lbl: '±', cls: '', act: 'calc-sign' },
        { lbl: '0', cls: '', act: 'calc-num', val: '0' },
        { lbl: '.', cls: '', act: 'calc-dot' },
        { lbl: '=', cls: 'eq', act: 'calc-eq' }
      ];

      return `
        <div class="calc-shell" data-disguise-surface="calculator">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:14px;color:#94A3B8;padding:4px 4px 0;">
            <button type="button" style="background:none;border:none;color:#94A3B8;font-weight:700;padding:0;" data-action="calc-trigger-title">Calculator</button>
            <button type="button" style="background:none;border:none;color:#94A3B8;font-size:16px;padding:0 4px;" data-action="calc-star" aria-label="Memory star">★</button>
          </div>
          <div class="calc-display" style="display:flex;flex-direction:column;align-items:flex-end;gap:2px;">
            <div style="font-size:14px;min-height:18px;color:#94A3B8;">${esc(calc.expr || '')}</div>
            <div>${esc(calc.display)}</div>
          </div>
          <div class="calc-grid">
            ${keys.map(k => `
              <button type="button" class="calc-key ${k.cls}" data-action="${k.act}" ${k.val ? `data-val="${k.val}"` : ''}>${k.lbl}</button>
            `).join('')}
          </div>
        </div>
      `;
    },

    renderPhoneRecents(state) {
      const recents = state.phone.recentApps || [];
      const activeMode = window.SafeBridgeState.getActiveDisguiseMode();
      const hasLock = state.user.loggedIn && state.security.lockType !== 'none';

      const buildCard = (appId) => {
        if (appId === 'playstore') {
          return `
            <div class="recent-card">
              <div class="recent-card-head">
                <span class="recent-card-title">▶ Google Play Store</span>
                <button type="button" class="recent-card-close" data-action="close-recent-app" data-id="playstore" aria-label="Close Play Store">✕</button>
              </div>
              <button type="button" class="recent-card-preview" data-action="open-recent-app" data-id="playstore">
                <strong>SafeBridge · Support Initiative</strong>
                <span class="muted-text">${state.phone.appInstalled ? 'Installed on phone' : 'Ready to install'}</span>
              </button>
            </div>
          `;
        }

        // Disguised card if disguise is active
        if (activeMode !== 'none') {
          const nowCal = new Date();
          const curMonthLabel = nowCal.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
          const curTrack = state.utilities.music.tracks[state.utilities.music.trackIndex] || state.utilities.music.tracks[0];
          const disguiseCards = {
            clock: { title: 'Clock', icon: '🕒', dark: true, line1: 'Local time · Kolkata', line2: 'World clock · Alarm · Timer' },
            calendar: { title: 'Calendar', icon: '📅', dark: false, line1: curMonthLabel, line2: 'Everyday schedule & reminders' },
            music: { title: 'Music', icon: '🎵', dark: true, line1: curTrack.title, line2: `${curTrack.artist} · ${curTrack.lang}` },
            calculator: { title: 'Calculator', icon: '🧮', dark: true, line1: 'Standard Calculator', line2: state.utilities.calculator.display || '0' }
          };
          const dc = disguiseCards[activeMode] || disguiseCards.clock;
          return `
            <div class="recent-card">
              <div class="recent-card-head">
                <span class="recent-card-title">${dc.icon} ${esc(dc.title)}</span>
                <button type="button" class="recent-card-close" data-action="close-recent-app" data-id="safebridge" aria-label="Close ${esc(dc.title)}">✕</button>
              </div>
              <button type="button" class="recent-card-preview ${dc.dark ? 'dark-preview' : ''}" data-action="open-recent-app" data-id="safebridge">
                <strong style="font-size:16px;">${esc(dc.line1)}</strong>
                <span style="font-size:13px;opacity:0.78;">${esc(dc.line2)}</span>
              </button>
            </div>
          `;
        }

        // Standard SafeBridge / Manager card
        const appName = window.SafeBridgeState.isManager() ? 'SafeBridge Manager' : 'SafeBridge';
        return `
          <div class="recent-card">
            <div class="recent-card-head">
              <span class="recent-card-title">${I.shield} ${esc(appName)}</span>
              <button type="button" class="recent-card-close" data-action="close-recent-app" data-id="safebridge" aria-label="Close ${esc(appName)}">✕</button>
            </div>
            <button type="button" class="recent-card-preview" data-action="open-recent-app" data-id="safebridge">
              ${hasLock ? `
                <div style="display:flex;align-items:center;gap:8px;color:var(--teal-primary);font-weight:700;">
                  ${I.lock} <span>Protected (${esc(state.security.lockType.toUpperCase())})</span>
                </div>
                <span class="muted-text">Tap to open — PIN, Pattern, or Password required</span>
              ` : `
                <strong>${esc(appName)}</strong>
                <span class="muted-text">${state.user.loggedIn ? 'Signed-in workspace · Tap to resume' : 'Guided help when you need it'}</span>
              `}
            </button>
          </div>
        `;
      };

      return `
        <div class="recents-shell" role="region" aria-label="Recent apps">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-weight:700;font-size:14px;opacity:0.9;">Recent Apps</span>
            <span style="font-size:12px;opacity:0.7;">${recents.length} open</span>
          </div>

          <div class="recents-list">
            ${recents.length
              ? recents.map(id => buildCard(id)).join('')
              : `
                <div style="text-align:center;opacity:0.85;display:flex;flex-direction:column;gap:12px;align-items:center;">
                  <div>No recently used apps</div>
                  <button type="button" class="recents-close-all" data-nav="phone-home">Return to Phone Home</button>
                </div>
              `}
          </div>

          ${recents.length ? `
            <button type="button" class="recents-close-all" data-action="close-all-recents">Close all</button>
          ` : ''}
        </div>
      `;
    }
  };
})();
