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

  function teenHeroIllustration(kind) {
    if (kind === 'help') {
      // Stylish teen in zip-hoodie wearing headphones & holding phone with SOS alert
      return `
        <svg width="114" height="86" viewBox="0 0 120 92" aria-hidden="true">
          <rect x="6" y="6" width="108" height="80" rx="18" fill="#EEF7F8"/>
          <!-- Back Hair -->
          <path d="M26 42 C25 22, 34 12, 46 12 C58 12, 66 22, 65 42 Z" fill="#231815"/>
          <!-- Teen Hoodie & Jacket -->
          <path d="M20 86 C21 65, 31 57, 45 57 C59 57, 69 65, 70 86 Z" fill="#0F5C66"/>
          <path d="M36 58 L45 68 L54 58 L52 86 L38 86 Z" fill="#F8FAFC"/>
          <path d="M32 58 C36 65, 54 65, 58 58 L55 54 C50 59, 40 59, 35 54 Z" fill="#0B464E"/>
          <!-- Neck & Tapered Teen Face -->
          <rect x="41" y="48" width="8" height="10" rx="4" fill="#E6B38E"/>
          <path d="M32 34 C32 21, 58 21, 58 34 C58 45, 52 53, 45 53 C38 53, 32 45, 32 34 Z" fill="#F6C9A7"/>
          <!-- Layered Teen Hair -->
          <path d="M31 35 C30 19, 39 14, 48 14 C57 14, 61 21, 60 33 C56 24, 48 22, 40 25 C35 27, 32 31, 31 35 Z" fill="#231815"/>
          <path d="M36 18 C43 13, 53 14, 58 20 C52 17, 43 17, 36 18 Z" fill="#44302A"/>
          <!-- Modern Headphones -->
          <path d="M28 36 C28 18, 62 18, 62 36" fill="none" stroke="#1E293B" stroke-width="3.2" stroke-linecap="round"/>
          <rect x="24" y="31" width="5.5" height="11" rx="2.7" fill="#1E293B"/>
          <rect x="60.5" y="31" width="5.5" height="11" rx="2.7" fill="#1E293B"/>
          <!-- Eyes & Confident Expression -->
          <path d="M37.5 34.5 Q40 33 42.5 34.5" fill="none" stroke="#231815" stroke-width="1.3" stroke-linecap="round"/>
          <path d="M47.5 34.5 Q50 33 52.5 34.5" fill="none" stroke="#231815" stroke-width="1.3" stroke-linecap="round"/>
          <circle cx="40" cy="38" r="1.8" fill="#1E293B"/><circle cx="50" cy="38" r="1.8" fill="#1E293B"/>
          <path d="M41.5 45.5 Q45 48 48.5 45.5" fill="none" stroke="#8C4B3E" stroke-width="1.6" stroke-linecap="round"/>
          <!-- Sleek Smartphone Card -->
          <rect x="74" y="18" width="32" height="54" rx="7" fill="#1E293B"/>
          <rect x="77" y="23" width="26" height="42" rx="4" fill="#FFFFFF"/>
          <rect x="81" y="29" width="18" height="14" rx="5" fill="#DC2626"/>
          <text x="90" y="39" text-anchor="middle" font-size="8.5" font-weight="800" fill="#FFFFFF" font-family="sans-serif">SOS</text>
          <rect x="81" y="47" width="18" height="4" rx="2" fill="#CBD5E1"/>
          <rect x="81" y="54" width="12" height="4" rx="2" fill="#E2E8F0"/>
        </svg>`;
    }
    if (kind === 'specific') {
      // Teen wearing hoodie & backpack strap next to shield + checklist card
      return `
        <svg width="114" height="86" viewBox="0 0 120 92" aria-hidden="true">
          <rect x="6" y="6" width="108" height="80" rx="18" fill="#F2F0FA"/>
          <!-- Teen Hair -->
          <path d="M25 41 C24 21, 34 12, 45 12 C56 12, 65 21, 64 41 Z" fill="#2A1D18"/>
          <!-- Hoodie + Backpack Straps -->
          <path d="M20 86 C21 65, 31 57, 45 57 C59 57, 69 65, 70 86 Z" fill="#4F46E5"/>
          <rect x="29" y="59" width="5" height="27" rx="2" fill="#312E81"/>
          <rect x="56" y="59" width="5" height="27" rx="2" fill="#312E81"/>
          <path d="M36 58 C39 65, 51 65, 54 58 L52 67 C47 71, 43 71, 38 67 Z" fill="#4338CA"/>
          <!-- Neck & Tapered Teen Face -->
          <rect x="41" y="48" width="8" height="10" rx="4" fill="#E4B08A"/>
          <path d="M32 34 C32 21, 58 21, 58 34 C58 45, 52 53, 45 53 C38 53, 32 45, 32 34 Z" fill="#F3C5A2"/>
          <path d="M31 35 C30 20, 39 14, 48 14 C57 14, 60 21, 59 33 C54 25, 45 23, 38 26 C34 28, 32 31, 31 35 Z" fill="#2A1D18"/>
          <circle cx="40" cy="38" r="1.8" fill="#1E293B"/><circle cx="50" cy="38" r="1.8" fill="#1E293B"/>
          <path d="M42 45.5 Q45 47.8 48 45.5" fill="none" stroke="#8C4B3E" stroke-width="1.6" stroke-linecap="round"/>
          <!-- Sleek Shield Guide -->
          <path d="M90 19 L106 25 V42 C106 54 98 63 90 67 C82 63 74 54 74 42 V25 Z" fill="#FFFFFF" stroke="#4F46E5" stroke-width="2.2"/>
          <circle cx="90" cy="41" r="8.5" fill="#E0E7FF"/>
          <polygon points="94,37 91.5,43.5 86,45 88.5,38.5" fill="#4F46E5"/>
        </svg>`;
    }
    // Two distinct older teenagers supporting one another cleanly
    return `
      <svg width="114" height="86" viewBox="0 0 120 92" aria-hidden="true">
        <rect x="6" y="6" width="108" height="80" rx="18" fill="#F8F4EC"/>
        <!-- Teen A (Left, taller friend in teal jacket) -->
        <path d="M22 40 C21 23, 29 15, 38 15 C47 15, 54 23, 53 40 Z" fill="#241914"/>
        <path d="M16 86 C17 65, 25 57, 38 57 C50 57, 57 65, 58 86 Z" fill="#0F5C66"/>
        <rect x="34.5" y="48" width="7" height="10" rx="3.5" fill="#E4AF89"/>
        <path d="M27 34 C27 23, 49 23, 49 34 C49 44, 44 50, 38 50 C32 50, 27 44, 27 34 Z" fill="#F5C6A3"/>
        <path d="M26 35 C26 22, 33 17, 40 17 C47 17, 51 23, 50 33 C46 26, 39 24, 33 27 C29 29, 27 31, 26 35 Z" fill="#241914"/>
        <circle cx="34" cy="37" r="1.6" fill="#1E293B"/><circle cx="42" cy="37" r="1.6" fill="#1E293B"/>
        <path d="M35 43.5 Q38 45.8 41 43.5" fill="none" stroke="#8C4B3E" stroke-width="1.5" stroke-linecap="round"/>

        <!-- Supportive arm around peer -->
        <path d="M51 64 Q61 60 68 63" fill="none" stroke="#0F5C66" stroke-width="6.5" stroke-linecap="round"/>

        <!-- Teen B (Right, peer in hoodie with backpack strap) -->
        <path d="M67 43 C66 25, 73 17, 83 17 C93 17, 99 25, 98 43 Z" fill="#3B2316"/>
        <path d="M61 86 C62 66, 70 59, 82 59 C94 59, 102 66, 103 86 Z" fill="#D97706"/>
        <rect x="70" y="61" width="4" height="25" rx="2" fill="#92400E"/>
        <rect x="90" y="61" width="4" height="25" rx="2" fill="#92400E"/>
        <rect x="78.5" y="50" width="7" height="10" rx="3.5" fill="#EAB690"/>
        <path d="M71 36 C71 25, 93 25, 93 36 C93 46, 88 52, 82 52 C76 52, 71 46, 71 36 Z" fill="#FAD3B4"/>
        <path d="M70 36 C70 23, 77 19, 84 19 C91 19, 94 24, 94 35 C89 28, 82 26, 76 29 C73 30, 71 33, 70 36 Z" fill="#3B2316"/>
        <circle cx="78" cy="39" r="1.6" fill="#1E293B"/><circle cx="86" cy="39" r="1.6" fill="#1E293B"/>
        <path d="M79 45.5 Q82 47.5 85 45.5" fill="none" stroke="#8C4B3E" stroke-width="1.5" stroke-linecap="round"/>

        <!-- Small Care Badge -->
        <circle cx="60" cy="24" r="10" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1.5"/>
        <path d="M60 20.5 C57.8 18.2, 54 19.8, 54 22.8 C54 26.2, 60 29.8, 60 29.8 C60 29.8, 66 26.2, 66 22.8 C66 19.8, 62.2 18.2, 60 20.5 Z" fill="#DC2626"/>
      </svg>`;
  }

  function renderTeenHome(state) {
    const cb = state && state.victimIncomingCallback;
    return `
      <div class="screen-scroll teen-scroll" style="justify-content:center;gap:12px;">
        ${cb && cb.status === 'ringing' ? `
          <div class="incoming-call-card" style="text-align:left;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <div style="display:flex;align-items:center;gap:8px;">
                <span class="pulse-dot urgent"></span>
                <strong>SafeBridge Helper Calling Back</strong>
              </div>
              <span class="badge badge-urgent">${esc(cb.caseId)}</span>
            </div>
            <div style="display:flex;gap:8px;margin-top:8px;">
              <button type="button" class="btn btn-primary btn-sm" style="background:#15803D;border-color:#15803D;" data-action="victim-answer-callback" data-id="${esc(cb.id)}">Answer Voice Call</button>
              <button type="button" class="btn btn-secondary btn-sm" data-action="victim-decline-callback" data-id="${esc(cb.id)}">Decline</button>
            </div>
          </div>
        ` : ''}

        <div style="text-align:center;">
          <span class="badge" style="background:#FFFFFF;color:#0F5C66;border:1px solid #B7DCE0;font-size:12.5px;padding:4px 13px;">
            SafeSpace · Teen Support (11–17)
          </span>
          <h1 class="screen-title" style="font-size:23px;color:#12344D;margin-top:8px;">What kind of help do you need?</h1>
          <p class="body-text" style="color:#425B70;margin-top:3px;font-size:13.5px;">
            No login needed. Pick an option below.
          </p>
        </div>

        <div class="teen-home-cards" role="group" aria-label="Teen support options">
          <button type="button" class="teen-big-card teen-card-help" data-nav="immediate-help">
            <div class="teen-card-art">${teenHeroIllustration('help')}</div>
            <div class="teen-card-copy">
              <strong>I need help</strong>
              <span>Talk, chat silently, or send emergency SOS</span>
            </div>
          </button>

          <button type="button" class="teen-big-card teen-card-specific" data-nav="specific-help">
            <div class="teen-card-art">${teenHeroIllustration('specific')}</div>
            <div class="teen-card-copy">
              <strong>I need specific help</strong>
              <span>Home safety, bullying, cyber, legal, mental health</span>
            </div>
          </button>

          <button type="button" class="teen-big-card teen-card-other" data-action="start-someone-else">
            <div class="teen-card-art">${teenHeroIllustration('someone')}</div>
            <div class="teen-card-copy">
              <strong>Someone else needs help</strong>
              <span>Call, report safely, or chat for someone else</span>
            </div>
          </button>
        </div>
      </div>
    `;
  }

  window.SafeBridgeScreensSeeker = {
    renderHome(state) {
      const age = state.ageGate.selectedAge;
      if (age === '11-17') {
        return renderTeenHome(state);
      }
      const isYouth = age === '8-12' || age === '13-17';

      const ageBadge = age && age !== '18+' ? `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span class="badge badge-teal">
            ${isYouth ? 'Youth-Adapted View' : 'Guided View'}
          </span>
          <button type="button" class="btn btn-ghost btn-sm" style="min-height:30px;font-size:12px;" data-nav="age-gate">Change</button>
        </div>
      ` : '';

      return `
        <div class="screen-scroll">
          ${ageBadge}

          <section class="hero-actions" aria-label="Primary assistance options">
            <button type="button" class="hero-card primary-help" data-nav="immediate-help">
              <div class="hero-icon">${I.helpHand}</div>
              <div>
                <div class="hero-card-title">${esc(t('act1Title'))}</div>
                <div class="hero-card-desc">${esc(t('act1Desc'))}</div>
              </div>
              <span class="hero-chevron">${I.chevronRight}</span>
            </button>

            <button type="button" class="hero-card specific-help" data-nav="specific-help">
              <div class="hero-icon">${I.compass}</div>
              <div>
                <div class="hero-card-title">${esc(t('act2Title'))}</div>
                <div class="hero-card-desc">${isYouth ? 'School bullying, online safety, home stress, medical or legal help.' : esc(t('act2Desc'))}</div>
              </div>
              <span class="hero-chevron">${I.chevronRight}</span>
            </button>

            <button type="button" class="hero-card someone-else" data-action="start-someone-else">
              <div class="hero-icon">${I.users}</div>
              <div>
                <div class="hero-card-title">${esc(t('act3Title'))}</div>
                <div class="hero-card-desc">${isYouth ? 'Help a friend, sibling, or classmate safely.' : esc(t('act3Desc'))}</div>
              </div>
              <span class="hero-chevron">${I.chevronRight}</span>
            </button>
          </section>
        </div>
      `;
    },

    renderLogin(state) {
      const role = state.loginDraftRole || 'user';
      const demoEmail = role === 'manager' ? 'coordinator.nair@partner.org' : 'maya.sharma@example.org';
      return `
        <div class="screen-scroll">
          <div>
            <span class="badge badge-teal">Role-Based Account</span>
            <h1 class="screen-title" style="margin-top:8px;">Sign in or continue without an account</h1>
            <p class="body-text" style="margin-top:6px;">
              You never need an account to ask for immediate help, child protection, or rights guidance.
            </p>
          </div>

          <div>
            <div class="field-label" style="margin-bottom:8px;">Select Account Role</div>
            <div class="role-grid">
              <button type="button" class="role-card ${role === 'user' ? 'selected' : ''}" data-action="select-login-role" data-role="user">
                <strong style="font-size:15px;">User</strong>
                <span style="font-size:12px;color:var(--ink-secondary);line-height:1.35;">Personal safety, cases, contacts, disguise &amp; app lock.</span>
              </button>
              <button type="button" class="role-card manager-role ${role === 'manager' ? 'selected' : ''}" data-action="select-login-role" data-role="manager">
                <strong style="font-size:15px;">Manager</strong>
                <span style="font-size:12px;color:var(--ink-secondary);line-height:1.35;">Organization Response Center, triage &amp; escalations.</span>
              </button>
            </div>
          </div>

          <div class="card" style="display:flex;flex-direction:column;gap:12px;">
            <h2 class="section-title">${role === 'manager' ? 'Manager Login' : 'User Login'}</h2>
            <div class="field-group">
              <label class="field-label" for="login-email">Email or safe username</label>
              <input id="login-email" class="input" type="text" value="${esc(demoEmail)}" />
            </div>
            <div class="field-group">
              <label class="field-label" for="login-pass">Passcode</label>
              <input id="login-pass" class="input" type="password" value="••••••••" />
            </div>
            <button type="button" class="btn btn-primary" data-action="login-submit">
              ${role === 'manager' ? 'Login as Manager (Response Center)' : 'Login as User (Maya Sharma)'}
            </button>
            <button type="button" class="btn btn-secondary" data-action="create-account-open">Create account (${role === 'manager' ? 'Manager' : 'User'})</button>
          </div>

          <button type="button" class="btn btn-soft-teal" data-action="continue-guest">
            Continue without login (Guest)
          </button>

          <div class="card card-tint-amber" style="font-size:13px;">
            <strong>2 separate role interfaces:</strong>
            <ul style="margin:6px 0 0 18px;padding:0;color:var(--ink-secondary);line-height:1.45;">
              <li><strong>User:</strong> Personal assistance, trusted contacts, disguise &amp; security lock (no case history stored on your device, no Response Center access).</li>
              <li><strong>Manager:</strong> Dedicated Response Center with person case histories, repeat-case alerts, restricted notes &amp; escalation.</li>
              <li>Both roles can configure a <strong>PIN (4 or 6 digit), Pattern, or Password lock</strong>.</li>
            </ul>
          </div>
        </div>
      `;
    },

    renderImmediateHelp(state) {
      if (state && state.ageGate && state.ageGate.selectedAge === '11-17') {
        const te = state.teenEmergency || {};
        const ch = state.child || {};
        const MapLib = window.SafeBridgeMap;
        const coordsText = ch.lat != null && MapLib
          ? MapLib.formatCoords(ch.lat, ch.lng)
          : 'Fetching live GPS…';
        return `
          <div class="screen-scroll teen-scroll" style="gap:10px;padding-top:14px;">
            <div class="teen-imm-top">
              <button type="button" class="teen-talk-btn" data-action="teen-talk-now">
                <div class="teen-imm-ico white">${I.speaker}</div>
                <div class="teen-imm-txt">
                  <strong>I want to talk</strong>
                  <span>Connect with a human responder.</span>
                </div>
              </button>

              <button type="button" class="teen-silent-btn" data-action="teen-silent-chat">
                <div class="teen-imm-ico teal">${I.chat}</div>
                <div class="teen-imm-txt">
                  <strong>I can't talk</strong>
                  <span>Chat silently with a human responder.</span>
                </div>
              </button>
            </div>

            ${te.sosSent ? `
              <div class="card card-tint-urgent" style="padding:11px 13px;border-color:#EF4444;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                  <strong style="color:#991B1B;font-size:14px;">SOS Dispatched · ${esc(te.sosCaseId || '')}</strong>
                  <span class="badge badge-urgent">112 + SafeBridge</span>
                </div>
                <div style="font-size:12.5px;color:#7F1D1D;margin-top:4px;">
                  <strong>${esc(te.sosType)}</strong> — ${esc(te.subLabel || 'Live location updates sent')} (${esc(coordsText)}).
                </div>
                <div style="display:flex;gap:8px;margin-top:8px;">
                  <button type="button" class="btn btn-primary btn-sm" style="min-height:34px;font-size:12.5px;" data-action="teen-silent-chat">Open silent chat</button>
                </div>
              </div>
            ` : ''}

            <div style="margin-top:4px;">
              <h2 class="section-title" style="font-size:16px;color:#12344D;margin-bottom:8px;">I need emergency assistance now</h2>
              <div class="teen-sos-list">
                ${(DATA.teenSosOptions || []).map(opt => {
                  const isSel = te.sosSent && te.sosType === opt.id;
                  return `
                    <button type="button" class="teen-sos-card teen-sos-${esc(opt.color)} ${isSel ? 'selected' : ''}" data-action="teen-send-sos" data-sos="${esc(opt.id)}">
                      <span class="teen-sos-left">
                        <span class="teen-sos-ico">${I[opt.icon] || I.alert}</span>
                        <span class="teen-sos-copy">
                          <span class="teen-sos-title">${esc(opt.label)}</span>
                          <span class="teen-sos-sub">${esc(opt.sub)}</span>
                        </span>
                      </span>
                      <span class="teen-sos-pill">${isSel ? '✓ SENT' : 'SOS'}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          </div>
        `;
      }

      return `
        <div class="screen-scroll" style="justify-content:center;">
          <div style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:6px;margin-bottom:8px;">
            <span class="badge badge-urgent">Immediate Assistance</span>
            <h1 class="screen-title" style="margin-top:4px;">${esc(t('needImmediateTitle'))}</h1>
            <p class="body-text" style="margin-top:2px;">${esc(t('needImmediateSub'))}</p>
          </div>

          <div style="display:flex;flex-direction:column;gap:10px;">
            <button type="button" class="btn btn-primary" style="min-height:54px;font-size:16px;" data-action="initiate-emergency" data-silent="false">
              ${esc(t('getHelpNow'))}
            </button>
            <button type="button" class="btn btn-secondary" style="min-height:50px;" data-action="initiate-emergency" data-silent="true">
              ${esc(t('cannotSpeak'))}
            </button>
          </div>
        </div>
      `;
    },

    renderEmergencyConnecting(state) {
      const stage = state.emergency.connectStage;
      const done1 = stage >= 1;
      const done2 = stage >= 2;
      const done3 = stage >= 4;

      return `
        <div class="screen-scroll">
          <div class="card card-tint-amber" style="padding:10px 12px;font-size:12.5px;">
            <strong>Prototype Simulation:</strong> Demonstrates emergency routing &amp; status continuity. No real 112/911 or external emergency agency is connected.
          </div>

          <div>
            <h1 class="screen-title">Emergency assistance</h1>
            <p class="body-text" style="margin-top:4px;">Stay on this screen if it is safe to do so.</p>
          </div>

          <div class="ref-pill">
            <span>Reference</span>
            <span class="ref-code">${esc(state.emergency.refId)}</span>
          </div>

          ${state.emergency.silentMode ? `
            <div class="card card-tint-teal" style="padding:11px 14px;font-size:13.5px;">
              <strong>Silent mode active:</strong> No voice call or loud audio will be triggered. Text and discreet updates only.
            </div>
          ` : ''}

          <div class="card">
            <div class="timeline">
              <div class="tl-item">
                <div class="tl-dot ${done1 ? 'done' : 'pending'}">${done1 ? '✓' : '1'}</div>
                <div class="tl-content">
                  <strong>Request initiated ${done1 ? '✓' : ''}</strong>
                  <span>Started without requiring login or incident forms</span>
                </div>
              </div>
              <div class="tl-item">
                <div class="tl-dot ${done2 ? 'done' : 'active'}">${done2 ? '✓' : '…'}</div>
                <div class="tl-content">
                  <strong>Assistance route identified ${done2 ? '✓' : ''}</strong>
                  <span>${esc(state.emergency.partner)}</span>
                </div>
              </div>
              <div class="tl-item">
                <div class="tl-dot ${done3 ? 'done' : 'active'}">${done3 ? '✓' : '⏳'}</div>
                <div class="tl-content">
                  <strong>${done3 ? 'Human assistance available (Simulated) ✓' : 'Connecting to emergency support…'}</strong>
                  <span>${done3 ? 'A simulated responder is ready to assist quietly or by your chosen channel.' : 'Matching available support responder…'}</span>
                </div>
              </div>
            </div>
          </div>

          <div style="display:flex;flex-direction:column;gap:10px;">
            <button type="button" class="btn btn-primary" data-nav="request-status">
              View persistent assistance status
            </button>
            <button type="button" class="btn btn-soft-teal" data-nav="responder-chat">
              Message responder (Simulated)
            </button>
            <button type="button" class="btn btn-secondary" data-nav="safe-communication">
              Choose how we contact you
            </button>
            <button type="button" class="btn btn-ghost" style="color:var(--ink-muted);font-size:14px;" data-action="confirm-safe-now">
              I am safe now
            </button>
          </div>
        </div>
      `;
    },

    renderRequestStatus(state) {
      const lost = state.connectionLost;
      return `
        <div class="screen-scroll">
          <div>
            <span class="badge ${lost ? 'badge-amber' : 'badge-sage'}">
              ${lost ? 'Connection interrupted (Simulated)' : 'Request Active'}
            </span>
            <h1 class="screen-title" style="margin-top:8px;">Your assistance request</h1>
          </div>

          <div class="ref-pill">
            <span>Reference</span>
            <span class="ref-code">${esc(state.emergency.refId)}</span>
          </div>

          ${lost ? `
            <div class="card card-tint-amber" style="display:flex;flex-direction:column;gap:6px;">
              <strong style="font-size:16px;color:#7C3A12;">Connection interrupted</strong>
              <p class="body-text" style="color:#5E3418;">Your request was already received.</p>
              <div style="font-size:13.5px;color:#5E3418;">
                <div><strong>Last update:</strong> ${esc(state.emergency.lastUpdateTime)}</div>
                <div><strong>Status:</strong> Assistance request remains active</div>
              </div>
              <div style="font-size:12px;color:#7D4E2B;margin-top:4px;">
                Prototype simulation: demonstrates that a help request persists even if connectivity drops.
              </div>
            </div>
          ` : ''}

          <div class="card">
            <div class="timeline">
              <div class="tl-item">
                <div class="tl-dot done">✓</div>
                <div class="tl-content"><strong>Request received</strong><span>Saved with reference ${esc(state.emergency.refId)}</span></div>
              </div>
              <div class="tl-item">
                <div class="tl-dot done">✓</div>
                <div class="tl-content"><strong>Situation being assessed</strong><span>${esc(state.emergency.routeTitle)}</span></div>
              </div>
              <div class="tl-item">
                <div class="tl-dot done">✓</div>
                <div class="tl-content"><strong>Appropriate assistance identified</strong><span>${esc(state.emergency.partner)}</span></div>
              </div>
              <div class="tl-item">
                <div class="tl-dot active">⏳</div>
                <div class="tl-content"><strong>Connecting to responder</strong><span>${lost ? 'Will sync updates automatically when signal returns' : 'Human responder available (Simulated)'}</span></div>
              </div>
            </div>
          </div>

          <div class="card card-tint-teal" style="text-align:center;font-weight:700;color:var(--teal-primary);">
            You don't need to repeat your request.
          </div>

          <div style="display:flex;flex-direction:column;gap:8px;">
            <button type="button" class="btn btn-secondary" data-action="toggle-connection">
              ${lost ? 'Restore simulated connection' : 'Simulate connection interrupted'}
            </button>
            <button type="button" class="btn btn-primary" data-nav="responder-chat">
              Open responder messages (Simulated)
            </button>
            <button type="button" class="btn btn-soft-teal" data-action="confirm-safe-now">
              Situation stabilized — I am safe now
            </button>
          </div>
        </div>
      `;
    },

    renderPostEmergencyCase(state) {
      return `
        <div class="screen-scroll">
          <div>
            <span class="badge badge-sage">Immediate step stabilized</span>
            <h1 class="screen-title" style="margin-top:8px;">Would you like continued support?</h1>
            <p class="body-text" style="margin-top:6px;">
              Reference <strong>${esc(state.emergency.refId)}</strong> is safe to keep or close. You decide what happens next.
            </p>
          </div>

          <div class="option-list">
            <button type="button" class="option-card" data-action="post-create-case">
              <div class="option-icon">${I.folder}</div>
              <div class="option-text">
                <div class="option-title">Yes, send request to support team</div>
                <div class="option-sub">Recorded securely in the Manager Response Center. Nothing stays visible on your device.</div>
              </div>
              ${I.chevronRight}
            </button>

            <button type="button" class="option-card" data-action="post-immediate-only">
              <div class="option-icon">${I.check}</div>
              <div class="option-text">
                <div class="option-title">I only needed immediate help</div>
                <div class="option-sub">End this active session quietly and return to Home.</div>
              </div>
              ${I.chevronRight}
            </button>

            <button type="button" class="option-card" data-nav="responder-chat">
              <div class="option-icon">${I.chat}</div>
              <div class="option-text">
                <div class="option-title">I want to speak to someone first</div>
                <div class="option-sub">Message a simulated support guide before deciding.</div>
              </div>
              ${I.chevronRight}
            </button>
          </div>
        </div>
      `;
    },

    renderSpecificHelp(state) {
      if (state && state.ageGate && state.ageGate.selectedAge === '11-17') {
        const cats = DATA.teenSpecificCategories || [];
        return `
          <div class="screen-scroll teen-scroll" style="padding-top:14px;">
            <div>
              <h1 class="screen-title" style="font-size:21px;color:#12344D;">I need specific help</h1>
              <p class="body-text" style="margin-top:3px;font-size:13.5px;">
                Choose what feels closest. We connect you to official youth helplines or a human responder.
              </p>
            </div>

            <div class="teen-spec-list">
              ${cats.map(cat => `
                <button type="button" class="teen-spec-card teen-spec-${esc(cat.tone || 'teal')}" data-action="select-specific-category" data-category="${esc(cat.id)}">
                  <div class="teen-spec-icon">${I[cat.icon] || I.compass}</div>
                  <div class="option-text">
                    <div class="option-title" style="font-size:15.5px;">${esc(cat.title)}</div>
                    <div class="option-sub" style="font-size:12.5px;">${esc(cat.desc)}</div>
                  </div>
                  ${I.chevronRight}
                </button>
              `).join('')}
            </div>
          </div>
        `;
      }

      return `
        <div class="screen-scroll">
          <div>
            <h1 class="screen-title">What kind of help do you need?</h1>
            <p class="body-text" style="margin-top:4px;">
              Choose what feels closest. You don't need to know legal categories.
            </p>
          </div>

          <div class="category-grid">
            ${DATA.specificCategories.map(cat => `
              <button type="button" class="option-card" data-action="select-specific-category" data-category="${esc(cat.id)}">
                <div class="option-icon">${I[cat.icon] || I.compass}</div>
                <div class="option-text">
                  <div class="option-title">${esc(cat.title)}</div>
                  <div class="option-sub">${esc(cat.desc)}</div>
                </div>
                ${I.chevronRight}
              </button>
            `).join('')}
          </div>
        </div>
      `;
    },

    renderSpecificRoute(state) {
      if (state && state.ageGate && state.ageGate.selectedAge === '11-17') {
        const cats = DATA.teenSpecificCategories || [];
        const cat = cats.find(c => c.id === state.specific.categoryId) || cats[0];
        if (state.specific.step === 1) {
          return `
            <div class="screen-scroll teen-scroll" style="padding-top:14px;">
              <div>
                <span class="badge badge-teal">${esc(cat.officialNumber || 'Support')}</span>
                <h1 class="screen-title" style="margin-top:8px;font-size:22px;color:#12344D;">${esc(cat.title)}</h1>
                <p class="body-text" style="margin-top:3px;font-size:13.5px;">Select what fits what is happening right now:</p>
              </div>

              <div class="option-list">
                ${cat.questions.map(q => `
                  <button type="button" class="option-card" data-action="select-specific-question" data-question="${esc(q)}">
                    <div class="option-text">
                      <div class="option-title" style="font-size:15px;">${esc(q)}</div>
                    </div>
                    ${I.chevronRight}
                  </button>
                `).join('')}
              </div>
            </div>
          `;
        }

        return `
          <div class="screen-scroll teen-scroll" style="padding-top:14px;">
            <div>
              <span class="badge badge-sage">Available assistance</span>
              <h1 class="screen-title" style="margin-top:8px;font-size:21px;color:#12344D;">${esc(cat.title)}</h1>
              <p class="muted-text" style="margin-top:3px;">Selected: "${esc(state.specific.selectedQuestion || cat.questions[0])}"</p>
            </div>

            <div class="card card-tint-teal" style="padding:12px 14px;display:flex;flex-direction:column;gap:5px;">
              <strong style="font-size:14px;color:var(--teal-primary);">${esc(cat.partner)}</strong>
              <p class="body-text" style="font-size:13.5px;margin:0;">${esc(cat.why)}</p>
            </div>

            <div style="display:flex;flex-direction:column;gap:9px;">
              <button type="button" class="btn btn-primary" data-action="teen-call-helpline" data-cat-id="${esc(cat.id)}">
                ${esc(cat.officialLabel || 'Call Official Helpline')}
              </button>
              <button type="button" class="btn btn-soft-teal" data-action="teen-talk-now">
                Talk to a SafeBridge responder
              </button>
              <button type="button" class="btn btn-secondary" data-action="teen-silent-chat">
                Chat silently
              </button>
              <button type="button" class="btn btn-urgent-outline" data-nav="immediate-help">
                Emergency SOS
              </button>
            </div>
          </div>
        `;
      }

      const cat = DATA.specificCategories.find(c => c.id === state.specific.categoryId) || DATA.specificCategories[0];
      if (state.specific.step === 1) {
        return `
          <div class="screen-scroll">
            <div>
              <span class="badge badge-teal">Guided Support</span>
              <h1 class="screen-title" style="margin-top:8px;">${esc(cat.title)}</h1>
              <p class="body-text" style="margin-top:4px;">What do you need right now?</p>
            </div>

            <div class="option-list">
              ${cat.questions.map(q => `
                <button type="button" class="option-card" data-action="select-specific-question" data-question="${esc(q)}">
                  <div class="option-text">
                    <div class="option-title">${esc(q)}</div>
                  </div>
                  ${I.chevronRight}
                </button>
              `).join('')}
            </div>
          </div>
        `;
      }

      return `
        <div class="screen-scroll">
          <div>
            <span class="badge badge-sage">Recommended assistance</span>
            <h1 class="screen-title" style="margin-top:8px;">${esc(cat.routeTitle)}</h1>
            <p class="muted-text" style="margin-top:4px;">Selected need: "${esc(state.specific.selectedQuestion || cat.questions[0])}"</p>
          </div>

          <div class="card card-tint-teal" style="display:flex;flex-direction:column;gap:6px;">
            <strong style="font-size:15px;color:var(--teal-primary);">Why this route?</strong>
            <p class="body-text" style="font-size:14.5px;">${esc(cat.why)}</p>
          </div>

          <div class="card" style="display:flex;flex-direction:column;gap:8px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <span class="badge badge-neutral">Prototype Partner</span>
              <span style="font-size:12px;color:var(--sage-safe);font-weight:700;">Safe &amp; Confidential</span>
            </div>
            <strong style="font-size:16px;">${esc(cat.partner)}</strong>
            <p class="muted-text">Simulated partner card for competition demonstration — no external agency connected.</p>
          </div>

          <div style="display:flex;flex-direction:column;gap:10px;">
            <button type="button" class="btn btn-primary" data-action="connect-specific-route">
              Connect to ${esc(cat.title.toLowerCase())}
            </button>
            <button type="button" class="btn btn-soft-teal" data-nav="responder-chat">
              Talk to someone
            </button>
            <button type="button" class="btn btn-secondary" data-action="open-related-rights" data-rights-id="${esc(cat.rightsCategoryId || 'legal-aid')}">
              Learn what I can do
            </button>
            <button type="button" class="btn btn-ghost" data-action="specific-back-step">
              Choose another need
            </button>
          </div>
        </div>
      `;
    },

    renderAuthorityFlow(state) {
      if (state.authority.step === 1) {
        return `
          <div class="screen-scroll">
            <div class="card card-tint-teal" style="font-size:13.5px;">
              <strong>Independent Pathway:</strong> If the person you need protection from is also an authority figure, you should still have a pathway to independent assistance.
            </div>

            <div>
              <h1 class="screen-title">Do you need help with an authority-related situation?</h1>
              <p class="body-text" style="margin-top:4px;">Select what is happening. Stay calm and prioritize your physical safety.</p>
            </div>

            <div class="option-list">
              ${DATA.authoritySituations.map(sit => `
                <button type="button" class="option-card" data-action="select-authority-situation" data-situation="${esc(sit)}">
                  <div class="option-text">
                    <div class="option-title">${esc(sit)}</div>
                  </div>
                  ${I.chevronRight}
                </button>
              `).join('')}
            </div>
          </div>
        `;
      }

      return `
        <div class="screen-scroll">
          <div class="card card-tint-teal" style="font-size:13px;">
            If the person you need protection from is also an authority figure, you still have an independent pathway to help. Never engage in physical confrontation.
          </div>

          <div>
            <span class="badge badge-amber">Authority / Police-Related Support</span>
            <h1 class="screen-title" style="margin-top:8px;">What would you like help with?</h1>
            <p class="muted-text" style="margin-top:4px;">Situation: ${esc(state.authority.selectedSituation)}</p>
          </div>

          <div class="option-list">
            ${DATA.authorityActions.map(act => `
              <button type="button" class="option-card" data-action="trigger-authority-action" data-auth-action="${esc(act.id)}">
                <div class="option-icon">${I[act.icon] || I.shield}</div>
                <div class="option-text">
                  <div class="option-title">${esc(act.title)}</div>
                  <div class="option-sub">${esc(act.sub)}</div>
                </div>
                ${I.chevronRight}
              </button>
            `).join('')}
          </div>

          ${state.authority.incidentNotes.length ? `
            <div class="card">
              <strong style="font-size:14px;">Saved private notes (This session only)</strong>
              <ul style="margin:6px 0 0 18px;padding:0;font-size:13px;color:var(--ink-secondary);">
                ${state.authority.incidentNotes.map(n => `<li>${esc(n)}</li>`).join('')}
              </ul>
            </div>
          ` : ''}

          <button type="button" class="btn btn-ghost" data-action="authority-back-step">Change situation</button>
        </div>
      `;
    },

    renderSomeoneElse(state) {
      const se = state.someoneElse;
      if (state && state.ageGate && state.ageGate.selectedAge === '11-17') {
        if (se.teenView === 'report') {
          const types = [
            'Physical harm / threat',
            'Bullying / school harassment',
            'Online blackmail / cyber abuse',
            'Unsafe home / neglect',
            'Abduction / coercion concern',
            'Medical emergency',
            'Other'
          ];
          const ages = ['3–10', '11–17', '18+', 'Unsure'];
          return `
            <div class="screen-scroll teen-scroll" style="padding-top:14px;gap:12px;">
              <div>
                <span class="badge badge-amber">Confidential Incident Report</span>
                <h1 class="screen-title" style="margin-top:6px;font-size:20px;color:#12344D;">Report an incident</h1>
                <p class="muted-text" style="margin-top:3px;">Your own GPS location is NOT treated as the victim's location.</p>
              </div>

              <div class="card" style="display:flex;flex-direction:column;gap:11px;">
                <div class="field-group">
                  <label class="field-label" for="teen-rep-type">Incident type</label>
                  <select id="teen-rep-type" class="input" style="min-height:42px;">
                    ${types.map(tp => `<option value="${esc(tp)}" ${se.reportType === tp ? 'selected' : ''}>${esc(tp)}</option>`).join('')}
                  </select>
                </div>

                <div>
                  <div class="field-label" style="margin-bottom:5px;">Victim's approximate age</div>
                  <div class="chip-row">
                    ${ages.map(a => `<button type="button" class="choice-chip ${se.victimAge === a ? 'selected' : ''}" data-action="se-field" data-field="victimAge" data-val="${esc(a)}">${esc(a)}</button>`).join('')}
                  </div>
                </div>

                <div class="field-group">
                  <label class="field-label" for="teen-rep-desc">What happened? (Description)</label>
                  <textarea id="teen-rep-desc" class="textarea" style="min-height:76px;" placeholder="Describe only what you saw or know safely…">${esc(se.reportDesc)}</textarea>
                </div>

                <div class="field-group">
                  <label class="field-label" for="teen-rep-loc">Incident location (Where it happened)</label>
                  <input id="teen-rep-loc" class="input" type="text" value="${esc(se.incidentLocation)}" placeholder="School, street, landmark, or area (not your GPS)" />
                </div>

                <div class="field-group">
                  <label class="field-label" for="teen-rep-dt">Date and time</label>
                  <input id="teen-rep-dt" class="input" type="text" value="${esc(se.incidentDateTime)}" placeholder="e.g. Today around 4:15 PM" />
                </div>

                <div class="field-group">
                  <label class="field-label" for="teen-rep-file">Optional safe evidence (chat screenshots, audio notes, photos)</label>
                  <input id="teen-rep-file" class="input" type="file" accept="image/png,image/jpeg,text/plain,application/pdf,audio/*" style="padding:8px;" />
                  <div class="card card-tint-urgent" style="padding:8px 10px;font-size:12px;margin-top:4px;border-color:#FCA5A5;">
                    <strong>Strict Safety Rule:</strong> Never upload intimate or sexual images/videos of minors. Safe, non-intimate evidence only.
                  </div>
                  ${se.evidenceName ? `<div style="font-size:12px;color:var(--teal-primary);font-weight:700;margin-top:3px;">Attached: ${esc(se.evidenceName)}</div>` : ''}
                  <label style="display:flex;align-items:flex-start;gap:8px;font-size:12.5px;color:var(--ink-secondary);margin-top:4px;cursor:pointer;">
                    <input id="teen-rep-safe" type="checkbox" ${se.evidenceSafe ? 'checked' : ''} style="margin-top:2px;" />
                    <span>I confirm any optional attachment contains no intimate/sexual images of minors.</span>
                  </label>
                </div>

                <label style="display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:700;color:var(--ink-primary);cursor:pointer;">
                  <input id="teen-rep-anon" type="checkbox" ${se.anonymous ? 'checked' : ''} />
                  <span>Submit anonymously (hide my identity)</span>
                </label>
              </div>

              <button type="button" class="btn btn-primary" data-action="teen-se-submit-report">Submit Confidential Report</button>
            </div>
          `;
        }

        if (se.teenView === 'submitted') {
          return `
            <div class="screen-scroll teen-scroll" style="justify-content:center;gap:12px;">
              <div class="card card-tint-teal" style="padding:16px;">
                <span class="badge badge-sage">Report Submitted Safely</span>
                <h2 class="section-title" style="margin-top:8px;">Thank you for helping safely</h2>
                <p class="body-text" style="font-size:13.5px;margin-top:4px;">
                  Reference: <strong>${esc(se.submittedRefId || 'SB-REP')}</strong><br/>
                  Reporter GPS was <strong>not</strong> attached as the victim's location.
                  ${se.anonymous ? ' Submitted anonymously.' : ''}
                </p>
              </div>
              <button type="button" class="btn btn-primary" data-action="teen-se-chat">Chat silently with a responder</button>
              <button type="button" class="btn btn-secondary" data-nav="home">Back to Teen Home</button>
            </div>
          `;
        }

        return `
          <div class="screen-scroll teen-scroll" style="padding-top:16px;gap:12px;">
            <div>
              <h1 class="screen-title" style="font-size:22px;color:#12344D;text-align:center;">Help Someone Else</h1>
              <p class="body-text" style="text-align:center;margin-top:3px;font-size:13.5px;">Choose how you want to help right now.</p>
            </div>

            <div style="display:flex;flex-direction:column;gap:12px;margin-top:4px;">
              <button type="button" class="teen-se-primary" data-action="teen-se-call">
                <div class="teen-imm-ico white">${I.speaker}</div>
                <div class="teen-imm-txt">
                  <strong>Call for help</strong>
                  <span>Someone needs immediate assistance.</span>
                </div>
              </button>

              <button type="button" class="teen-se-card" data-action="teen-se-open-report">
                <div class="teen-imm-ico teal">${I.note}</div>
                <div class="teen-imm-txt">
                  <strong>Report an incident</strong>
                  <span>Provide details and evidence safely.</span>
                </div>
              </button>

              <button type="button" class="teen-se-card" data-action="teen-se-chat">
                <div class="teen-imm-ico teal">${I.chat}</div>
                <div class="teen-imm-txt">
                  <strong>Chat with a responder</strong>
                  <span>Report a situation without speaking.</span>
                </div>
              </button>
            </div>
          </div>
        `;
      }

      if (se.step === 1) {
        const whoOptions = ['A child', 'A woman', 'Another person', "I'm not sure"];
        return `
          <div class="screen-scroll">
            <div>
              <span class="badge badge-amber">Helping Someone Else</span>
              <h1 class="screen-title" style="margin-top:8px;">Who needs help?</h1>
              <p class="body-text" style="margin-top:4px;">We will ask only the minimum questions needed to guide the next step.</p>
            </div>

            <div class="option-list">
              ${whoOptions.map(w => `
                <button type="button" class="option-card" data-action="se-pick-who" data-who="${esc(w)}">
                  <div class="option-icon">${w === 'A child' ? I.child : I.users}</div>
                  <div class="option-text"><div class="option-title">${esc(w)}</div></div>
                  ${I.chevronRight}
                </button>
              `).join('')}
            </div>

            <div class="card card-tint-teal" style="font-size:13px;">
              <strong>Privacy protection:</strong> SafeBridge will never expose another person's private case history to a reporter.
            </div>
          </div>
        `;
      }

      if (se.step === 2) {
        return `
          <div class="screen-scroll">
            <div>
              <span class="badge badge-amber">For: ${esc(se.who)}</span>
              <h1 class="screen-title" style="margin-top:8px;">Are they in immediate danger?</h1>
              <p class="body-text" style="margin-top:4px;">If yes, we will start immediate emergency guidance right away.</p>
            </div>

            <div class="option-list">
              <button type="button" class="option-card" data-action="se-pick-danger" data-danger="yes">
                <div class="option-icon" style="background:var(--bg-tint-urgent);color:var(--urgent-red);">${I.alert}</div>
                <div class="option-text">
                  <div class="option-title">Yes</div>
                  <div class="option-sub">Immediate danger right now — start emergency route</div>
                </div>
                ${I.chevronRight}
              </button>

              <button type="button" class="option-card" data-action="se-pick-danger" data-danger="no">
                <div class="option-icon">${I.compass}</div>
                <div class="option-text">
                  <div class="option-title">No</div>
                  <div class="option-sub">Not in immediate physical danger — answer 4 brief questions</div>
                </div>
                ${I.chevronRight}
              </button>

              <button type="button" class="option-card" data-action="se-pick-danger" data-danger="unsure">
                <div class="option-icon">${I.spark}</div>
                <div class="option-text">
                  <div class="option-title">I'm not sure</div>
                  <div class="option-sub">Help me figure out the safest next step</div>
                </div>
                ${I.chevronRight}
              </button>
            </div>
          </div>
        `;
      }

      const helpKinds = ['Child protection', 'Domestic violence', 'Medical assistance', 'Legal assistance', 'Safe shelter', "I'm not sure"];
      return `
        <div class="screen-scroll">
          <div>
            <span class="badge badge-teal">For: ${esc(se.who)}</span>
            <h1 class="screen-title" style="margin-top:8px;">Quick safety check</h1>
            <p class="body-text" style="margin-top:4px;">Answer only what you know.</p>
          </div>

          <div class="card" style="display:flex;flex-direction:column;gap:14px;">
            <div>
              <div class="field-label" style="margin-bottom:6px;">Are you physically with them?</div>
              <div class="chip-row">
                ${['Yes', 'No'].map(v => `<button type="button" class="choice-chip ${se.withThem === v ? 'selected' : ''}" data-action="se-field" data-field="withThem" data-val="${v}">${v}</button>`).join('')}
              </div>
            </div>

            <div>
              <div class="field-label" style="margin-bottom:6px;">Do you know where they are?</div>
              <div class="chip-row">
                ${['Yes', 'Approximate area', 'No'].map(v => `<button type="button" class="choice-chip ${se.knowLocation === v ? 'selected' : ''}" data-action="se-field" data-field="knowLocation" data-val="${v}">${v}</button>`).join('')}
              </div>
            </div>

            <div>
              <div class="field-label" style="margin-bottom:6px;">Are they able to communicate safely?</div>
              <div class="chip-row">
                ${['Yes', 'No', 'Not sure'].map(v => `<button type="button" class="choice-chip ${se.canCommunicate === v ? 'selected' : ''}" data-action="se-field" data-field="canCommunicate" data-val="${v}">${v}</button>`).join('')}
              </div>
            </div>

            <div>
              <div class="field-label" style="margin-bottom:6px;">What kind of help might they need?</div>
              <div class="chip-row">
                ${helpKinds.map(v => `<button type="button" class="choice-chip ${se.helpType === v ? 'selected' : ''}" data-action="se-field" data-field="helpType" data-val="${esc(v)}">${esc(v)}</button>`).join('')}
              </div>
            </div>
          </div>

          <button type="button" class="btn btn-primary" data-action="se-submit-guided">
            Find appropriate guidance
          </button>
          ${se.danger === 'unsure' ? `
            <button type="button" class="btn btn-urgent-outline" data-action="se-pick-danger" data-danger="yes">
              Treat as urgent now
            </button>
          ` : ''}
        </div>
      `;
    },

    renderSafeCommunication(state) {
      const comm = state.communication;
      const methods = [
        { id: 'call', label: 'Phone call', sub: 'Voice call from verified responder' },
        { id: 'sms', label: 'SMS', sub: 'Plain text message' },
        { id: 'app', label: 'App notification', sub: 'Neutral discreet notification inside SafeBridge' },
        { id: 'trusted', label: 'Through a trusted person', sub: 'Reach out via your chosen safe contact' }
      ];
      const times = ['Anytime', 'Morning', 'Afternoon', 'Evening', 'Only when I initiate contact'];

      return `
        <div class="screen-scroll">
          <div>
            <span class="badge badge-teal">Your Safety Controls</span>
            <h1 class="screen-title" style="margin-top:8px;">How can we safely contact you?</h1>
            <p class="body-text" style="margin-top:4px;">Select one or more safe channels.</p>
          </div>

          <div class="option-list">
            ${methods.map(m => {
              const active = !comm.cannotReceive && comm.methods.includes(m.id);
              return `
                <button type="button" class="option-card ${active ? 'selected' : ''}" data-action="comm-toggle-method" data-method="${m.id}">
                  <div class="option-text">
                    <div class="option-title">${esc(m.label)}</div>
                    <div class="option-sub">${esc(m.sub)}</div>
                  </div>
                  <span style="font-weight:800;color:var(--teal-primary);">${active ? '✓' : ''}</span>
                </button>
              `;
            }).join('')}

            <button type="button" class="option-card ${comm.cannotReceive ? 'selected' : ''}" style="${comm.cannotReceive ? 'border-color:var(--urgent-red);background:var(--bg-tint-urgent);' : ''}" data-action="comm-toggle-none">
              <div class="option-text">
                <div class="option-title">I cannot safely receive messages</div>
                <div class="option-sub">Pause all outbound calls, SMS, and alerts.</div>
              </div>
              <span style="font-weight:800;color:var(--urgent-red);">${comm.cannotReceive ? '✓' : ''}</span>
            </button>
          </div>

          <div class="card">
            <div class="field-label" style="margin-bottom:8px;">Safe time to contact me</div>
            <div class="chip-row">
              ${times.map(tm => `
                <button type="button" class="choice-chip ${comm.safeTime === tm ? 'selected' : ''}" data-action="comm-pick-time" data-time="${esc(tm)}">${esc(tm)}</button>
              `).join('')}
            </div>
          </div>

          <div class="card card-tint-teal" style="font-size:13.5px;">
            We will use the communication methods you choose whenever possible. SafeBridge will never automatically switch from one channel to another without considering your safety preferences.
          </div>

          <button type="button" class="btn btn-primary" data-action="save-communication">Save preferences</button>
        </div>
      `;
    }
  };
})();
