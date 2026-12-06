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
    renderChildFlow(state) {
      const cb = state && state.victimIncomingCallback;
      const loggedAge = state.user && state.user.loggedIn ? window.SafeBridgeState.computeAgeFromDob(state.user.dob) : null;
      return `
        <div class="screen-scroll child-scroll" style="justify-content:center;gap:14px;">
          ${state.user && state.user.loggedIn && state.user.role === 'user' ? `
            <div style="display:flex;justify-content:flex-end;">
              <button type="button" class="badge badge-teal" style="cursor:pointer;background:#FFFFFF;border:1px solid #B6DCE2;" data-nav="profile">
                ${esc(state.user.name)}${loggedAge != null ? ` · Age ${loggedAge}` : ''} · Profile
              </button>
            </div>
          ` : ''}
          ${cb && cb.status === 'ringing' ? `
            <div class="incoming-call-card" style="text-align:left;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                <div style="display:flex;align-items:center;gap:8px;">
                  <span class="pulse-dot urgent"></span>
                  <strong>SafeBridge Helper Calling Back</strong>
                </div>
                <span class="badge badge-urgent">${esc(cb.caseId)}</span>
              </div>
              <div style="font-size:13px;color:var(--ink-secondary);margin-top:4px;">
                A helper from SafeBridge is calling you back right now.
              </div>
              <div style="display:flex;gap:8px;margin-top:10px;">
                <button type="button" class="btn btn-primary btn-sm" style="background:#15803D;border-color:#15803D;" data-action="victim-answer-callback" data-id="${esc(cb.id)}">Answer Voice Call</button>
                <button type="button" class="btn btn-secondary btn-sm" data-action="victim-decline-callback" data-id="${esc(cb.id)}">Decline</button>
              </div>
            </div>
          ` : ''}
          <div style="text-align:center;">
            <span class="badge" style="background:#FFFFFF;color:#235789;border:1px solid #C8DDF0;font-size:13px;padding:5px 14px;">
              Safe Helper
            </span>
            <h1 class="screen-title" style="font-size:24px;color:#163854;margin-top:8px;">Do you need help?</h1>
            <p class="body-text" style="color:#385B78;margin-top:4px;font-size:14px;">
              You are safe here and not in trouble. Pick one below.
            </p>
          </div>

          <div class="child-two-cards" role="group" aria-label="Safe Helper choices">
            <button type="button" class="child-big-card child-card-talk" data-action="child-talk-now">
              <svg width="144" height="104" viewBox="0 0 132 96" aria-hidden="true">
                <circle cx="46" cy="50" r="36" fill="#CDEED5"/>
                <ellipse cx="46" cy="41" rx="18" ry="16" fill="#5A3620"/>
                <path d="M26 86 C27 68, 35 61, 46 61 C57 61, 65 68, 66 86 Z" fill="#46995B"/>
                <rect x="41.5" y="53" width="9" height="11" rx="4.5" fill="#EBB892"/>
                <circle cx="31.5" cy="43" r="3.6" fill="#EBB892"/>
                <circle cx="60.5" cy="43" r="3.6" fill="#EBB892"/>
                <path d="M32 39 C32 25, 60 25, 60 39 C60 51, 53 58, 46 58 C39 58, 32 51, 32 39 Z" fill="#FAD3B4"/>
                <path d="M31 38 C31 24, 39 20, 47 20 C56 20, 61 26, 61 38 C57 31, 51 29, 46 32 C41 29, 35 31, 31 38 Z" fill="#5A3620"/>
                <circle cx="40.5" cy="41.5" r="2.2" fill="#231F20"/>
                <circle cx="51.5" cy="41.5" r="2.2" fill="#231F20"/>
                <circle cx="41.2" cy="40.6" r="0.8" fill="#FFFFFF"/>
                <circle cx="52.2" cy="40.6" r="0.8" fill="#FFFFFF"/>
                <ellipse cx="37" cy="46" rx="3" ry="1.7" fill="#F09A88" opacity="0.48"/>
                <ellipse cx="55" cy="46" rx="3" ry="1.7" fill="#F09A88" opacity="0.48"/>
                <path d="M41.5 48.5 Q46 52.5 50.5 48.5" fill="none" stroke="#8C4B3E" stroke-width="1.9" stroke-linecap="round"/>
                <!-- Friendly Speech Bubble -->
                <rect x="69" y="18" width="48" height="31" rx="15.5" fill="#FFFFFF" stroke="#89CD99" stroke-width="2.2"/>
                <path d="M76 46 L67 55 L83 48 Z" fill="#FFFFFF" stroke="#89CD99" stroke-width="2.2" stroke-linejoin="round"/>
                <rect x="72" y="42" width="16" height="7" fill="#FFFFFF"/>
                <circle cx="83" cy="33.5" r="3" fill="#46995B"/>
                <circle cx="93" cy="33.5" r="3" fill="#46995B"/>
                <circle cx="103" cy="33.5" r="3" fill="#46995B"/>
              </svg>
              <strong style="font-size:18px;color:#18452A;">I want to talk to someone</strong>
            </button>

            <button type="button" class="child-big-card child-card-silent" data-action="child-select-choice" data-choice="I can't talk, but I need help">
              <svg width="144" height="104" viewBox="0 0 132 96" aria-hidden="true">
                <circle cx="48" cy="50" r="36" fill="#CEE5FA"/>
                <ellipse cx="45" cy="40" rx="17.5" ry="15.5" fill="#52321E"/>
                <path d="M24 86 C25 68, 33 61, 45 61 C56 61, 63 68, 64 86 Z" fill="#4681C4"/>
                <rect x="40.5" y="53" width="9" height="10" rx="4.5" fill="#E8B690"/>
                <circle cx="31" cy="42.5" r="3.5" fill="#E8B690"/>
                <circle cx="59" cy="42.5" r="3.5" fill="#E8B690"/>
                <path d="M31.5 39 C31.5 25, 58.5 25, 58.5 39 C58.5 51, 52 57, 45 57 C38 57, 31.5 51, 31.5 39 Z" fill="#FAD2B2"/>
                <path d="M30.5 37.5 C30.5 24, 38.5 20, 46 20 C54.5 20, 59.5 25.5, 59.5 37.5 C55.5 30.5, 50 29, 45 31.5 C40 29, 34 31, 30.5 37.5 Z" fill="#52321E"/>
                <circle cx="39.8" cy="41" r="2.1" fill="#231F20"/>
                <circle cx="50.2" cy="41" r="2.1" fill="#231F20"/>
                <circle cx="40.4" cy="40.1" r="0.75" fill="#FFFFFF"/>
                <circle cx="50.8" cy="40.1" r="0.75" fill="#FFFFFF"/>
                <ellipse cx="36.5" cy="45.2" rx="2.8" ry="1.6" fill="#F09A88" opacity="0.48"/>
                <ellipse cx="53.5" cy="45.2" rx="2.8" ry="1.6" fill="#F09A88" opacity="0.48"/>
                <path d="M41 48 Q45 51.5 49 48" fill="none" stroke="#8C4B3E" stroke-width="1.8" stroke-linecap="round"/>
                <!-- Friendly Child Phone -->
                <rect x="74" y="18" width="34" height="62" rx="9" fill="#3B6EA5"/>
                <rect x="78" y="24" width="26" height="46" rx="5" fill="#EFF7FE"/>
                <circle cx="91" cy="74.5" r="2.6" fill="#F6B951"/>
                <rect x="83" y="34" width="16" height="5" rx="2.5" fill="#5D9FD8"/>
                <rect x="83" y="43" width="11" height="5" rx="2.5" fill="#92C3EC"/>
                <rect x="83" y="54" width="16" height="9" rx="4.5" fill="#4681C4"/>
                <!-- Subtle Finger Tap -->
                <path d="M58 64 Q69 57 80 51" fill="none" stroke="#FAD2B2" stroke-width="6.5" stroke-linecap="round"/>
                <circle cx="80" cy="51" r="3.6" fill="#FAD2B2"/>
              </svg>
              <strong style="font-size:18px;color:#173B61;">I can't talk, but I need help</strong>
            </button>
          </div>
        </div>
      `;
    },

    renderChildCall(state) {
      const cc = state.childCall || {};
      const isConnecting = cc.status === 'connecting';
      const isLive = cc.status === 'connected-live';
      const isMissed = cc.status === 'missed';
      const mins = String(Math.floor((cc.seconds || 0) / 60)).padStart(2, '0');
      const secs = String((cc.seconds || 0) % 60).padStart(2, '0');
      const cb = state && state.victimIncomingCallback;

      return `
        <div class="child-call-shell">
          <div class="call-top-pill">
            <span class="pulse-dot ${isConnecting || isMissed ? 'urgent' : ''}" style="${isLive ? 'background:#22C55E;' : ''}"></span>
            <span>
              ${isLive
                ? 'Live 2-Way Voice Connected'
                : isMissed
                ? 'No Responder Available · SMS Sent'
                : (cc.targetUnit ? `Ringing Unit ${cc.targetUnit}…` : 'Connecting…')}
            </span>
          </div>

          <div class="call-center-stage">
            <div class="call-avatar-ring ${isConnecting ? 'ringing' : (isLive ? 'connected' : '')}">
              <div class="call-avatar-core">
                <svg width="64" height="64" viewBox="0 0 80 80" aria-hidden="true">
                  <circle cx="40" cy="40" r="36" fill="#E6F4EC"/>
                  <path d="M22 68 C23 52, 30 46, 40 46 C50 46, 57 52, 58 68 Z" fill="#0F5C66"/>
                  <circle cx="40" cy="31" r="12" fill="#F8D0B0"/>
                  <path d="M28 30 C28 19, 52 19, 52 30 C49 24, 43 23, 40 24 C37 23, 31 24, 28 30 Z" fill="#4B3222"/>
                  <circle cx="35.5" cy="31.5" r="1.7" fill="#1F2937"/>
                  <circle cx="44.5" cy="31.5" r="1.7" fill="#1F2937"/>
                  <path d="M36 37 Q40 40.5 44 37" fill="none" stroke="#8C4B3E" stroke-width="1.8" stroke-linecap="round"/>
                </svg>
              </div>
            </div>

            <h1 class="call-agent-name">SafeBridge Helper</h1>
            <p class="call-status-sub">
              ${isLive
                ? 'You are connected live. Speak freely — we can hear you.'
                : isMissed
                ? 'All responders were busy. An urgent SMS alert was sent to the Manager Portal so a helper can call you back.'
                : (cc.stageText || 'Connecting you with our nearest responder unit…')}
            </p>

            ${isLive ? `
              <div class="call-timer">${mins}:${secs}</div>
              <div class="call-wave" aria-hidden="true">
                <span></span><span></span><span></span><span></span><span></span>
              </div>
            ` : ''}

            ${isMissed ? `
              <div class="card card-tint-amber" style="margin-top:6px;padding:10px 14px;font-size:12.5px;max-width:290px;">
                <strong>Missed Call Logged (${esc(cc.caseId || '')}):</strong> Automated SMS sent to SafeBridge Manager Portal. Stay near your phone if a helper calls back.
              </div>
            ` : ''}

            ${cb && cb.status === 'ringing' ? `
              <div class="incoming-call-card" style="width:100%;max-width:300px;text-align:left;margin-top:6px;">
                <strong>Helper Calling Back!</strong>
                <div style="display:flex;gap:8px;margin-top:8px;">
                  <button type="button" class="btn btn-primary btn-sm" style="background:#15803D;border-color:#15803D;" data-action="victim-answer-callback" data-id="${esc(cb.id)}">Answer Now</button>
                  <button type="button" class="btn btn-secondary btn-sm" data-action="victim-decline-callback" data-id="${esc(cb.id)}">Decline</button>
                </div>
              </div>
            ` : ''}
          </div>

          <div class="call-controls-row">
            <button type="button" class="call-action-btn ${cc.muted ? 'active' : ''}" data-action="call-toggle-mute" aria-label="${cc.muted ? 'Unmute' : 'Mute'}">
              <span class="call-btn-circle">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                  ${cc.muted ? '<line x1="2" y1="2" x2="22" y2="22"/>' : '<line x1="12" y1="19" x2="12" y2="23"/>'}
                </svg>
              </span>
              <span>${cc.muted ? 'Muted' : 'Mute'}</span>
            </button>

            <button type="button" class="call-end-btn" data-action="call-end" aria-label="End call">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" transform="rotate(135 12 12)"/>
              </svg>
            </button>

            <button type="button" class="call-action-btn ${cc.speaker ? 'active' : ''}" data-action="call-toggle-speaker" aria-label="Speaker">
              <span class="call-btn-circle">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
                </svg>
              </span>
              <span>Speaker</span>
            </button>
          </div>
        </div>
      `;
    },

    renderChildEmergency(state) {
      const ch = state.child;
      const status = ch.gpsStatus || 'fetching';
      const MapLib = window.SafeBridgeMap;
      const lat = ch.lat != null ? ch.lat : (MapLib ? MapLib.KOLKATA.lat : 22.5726);
      const lng = ch.lng != null ? ch.lng : (MapLib ? MapLib.KOLKATA.lng : 88.3639);
      const coordsText = MapLib ? MapLib.formatCoords(lat, lng) : `${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E`;

      const statusLabel =
        status === 'live'
          ? `Live GPS Tracking Active${ch.accuracy ? ` (±${Math.round(ch.accuracy)}m)` : ''}`
          : status === 'fallback'
          ? 'Kolkata Map (Enable GPS for your exact pin)'
          : 'Fetching your live location…';

      const sosOptions = [
        {
          id: 'Someone is chasing me',
          title: 'Someone is chasing me',
          sub: 'Immediate danger · Send live location now',
          tone: 'purple'
        },
        {
          id: "I'm lost",
          title: "I'm lost",
          sub: 'Need safe pickup & live tracking',
          tone: 'yellow'
        },
        {
          id: "I'm being kidnapped",
          title: "I'm being kidnapped",
          sub: 'Critical SOS · Silent continuous tracking',
          tone: 'red'
        },
        {
          id: 'I need an ambulance',
          title: 'I need an ambulance',
          sub: 'Urgent medical emergency at my location',
          tone: 'green'
        }
      ];

      return `
        <div class="screen-scroll child-scroll sos-tracker-shell">
          <div class="sos-gps-bar ${status === 'live' ? 'live' : (status === 'fallback' ? 'fallback' : 'fetching')}" id="sos-gps-badge">
            <span class="pulse-dot ${status === 'live' ? '' : 'urgent'}" style="${status === 'live' ? 'background:#16A34A;' : ''}"></span>
            <span>${esc(statusLabel)}</span>
          </div>

          <div class="sos-map-card">
            <div id="user-sos-map" class="sos-map-box"></div>
            <div class="sos-coords-bar">
              <span style="display:inline-flex;align-items:center;gap:6px;">
                ${I.map}
                <strong id="sos-coords-txt">${esc(coordsText)}</strong>
              </span>
              <span class="sos-live-tag">${status === 'live' ? 'LIVE GPS' : (status === 'fallback' ? 'KOLKATA DEMO' : 'LOCATING')}</span>
            </div>
          </div>

          ${ch.sosSent ? `
            <div class="sos-sent-banner">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                <strong style="font-size:15.5px;color:#991B1B;">SOS Sent to Response Center</strong>
                <span class="badge badge-urgent">${esc(ch.sosCaseId || state.emergency.refId)}</span>
              </div>
              <div style="font-size:13px;color:#7F1D1D;margin-top:4px;">
                Alert: <strong>${esc(ch.sosType)}</strong> · Your live location is streaming automatically. Stay quiet and safe.
              </div>
            </div>
          ` : `
            <div style="font-size:13.5px;font-weight:700;color:#15364F;margin-top:2px;">
              Tap what you need — SOS goes straight to SafeBridge Response Center:
            </div>
          `}

          <div class="sos-grid" role="group" aria-label="Silent SOS options">
            ${sosOptions.map(opt => {
              const selected = ch.sosSent && ch.sosType === opt.id;
              return `
                <button
                  type="button"
                  class="sos-card sos-tone-${opt.tone} ${selected ? 'selected' : ''}"
                  data-action="child-send-sos"
                  data-sos="${esc(opt.id)}"
                >
                  <div class="sos-card-main">
                    <span class="sos-card-title">${esc(opt.title)}</span>
                    <span class="sos-card-sub">${esc(opt.sub)}</span>
                  </div>
                  <span class="sos-pill">${selected ? 'SENT' : 'SOS'}</span>
                </button>
              `;
            }).join('')}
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
      const age = state.user.loggedIn ? window.SafeBridgeState.computeAgeFromDob(state.user.dob) : null;
      const band = window.SafeBridgeState.ageBandForAge(age);
      const bandLabel = band === '3-10' ? 'Child Interface (3–10 yrs)' : band === '11-17' ? 'Teenager Interface (11–17 yrs)' : 'Adult Interface (18+ yrs)';
      const regUsersCount = ((state.authDirectory && state.authDirectory.counts && state.authDirectory.counts.users) || 3);
      const lockBadge = state.security.lockType === 'none'
        ? 'Off — Tap to set PIN, Pattern, or Password'
        : `Active: ${state.security.lockType.toUpperCase()} lock enabled`;

      return `
        <div class="screen-scroll">
          <div>
            ${isManager ? `<span class="badge badge-amber" style="margin-bottom:6px;">Responder Interface</span>` : ''}
            <h1 class="screen-title">${isManager ? 'Responder Profile &amp; Security' : 'Profile &amp; Accessibility'}</h1>
            <p class="body-text" style="margin-top:4px;">
              ${state.user.loggedIn ? `Signed in as ${esc(state.user.name)} (${isManager ? 'responder' : esc(state.user.role)})` : 'Using SafeBridge without an account'}
            </p>
          </div>

          ${state.user.loggedIn ? `
            <div class="card card-tint-teal" style="display:flex;flex-direction:column;gap:7px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
                <strong style="font-size:14.5px;color:var(--teal-primary);">Verified Identity &amp; Age Counter</strong>
                ${age != null && !isManager ? `<span class="badge badge-teal" id="profile-age-counter">Age Counter: ${age} yrs</span>` : ''}
              </div>
              <div style="font-size:13px;color:var(--ink-secondary);line-height:1.45;">
                <div><strong>Name:</strong> ${esc(state.user.name)} · <strong>Email:</strong> ${esc(state.user.email)}</div>
                <div><strong>Aadhaar ID:</strong> ${esc(state.user.aadhaarMasked || 'XXXX-XXXX-0000')} · <strong>DOB:</strong> ${esc(state.user.dob || 'Not set')}</div>
                ${isManager
                  ? `<div><strong>Government ID:</strong> <span class="ref-code">${esc(state.user.govtId || 'GOV-SB-1001')}</span></div>`
                  : `<div><strong>Auto Interface Tier:</strong> ${esc(bandLabel)} · <strong>Registered Users:</strong> ${regUsersCount}</div>`
                }
              </div>
              ${!isManager ? `
                <div style="margin-top:4px;padding-top:8px;border-top:1px solid rgba(15,92,102,0.16);display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                  <input id="profile-dob-input" class="input" type="date" value="${esc(state.user.dob || '2018-05-10')}" style="flex:1;min-width:130px;min-height:36px;padding:6px 8px;font-size:13px;" />
                  <button type="button" class="btn btn-primary btn-sm" style="min-height:36px;padding:6px 10px;font-size:12px;" data-action="profile-update-dob">Update DOB</button>
                  ${band === '3-10' ? `<button type="button" class="btn btn-soft-teal btn-sm" style="min-height:36px;padding:6px 10px;font-size:12px;" data-action="profile-age-pass-teen">Age Passed → 11+</button>` : ''}
                </div>
              ` : ''}
            </div>
          ` : ''}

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
