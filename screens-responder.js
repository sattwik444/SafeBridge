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

  window.SafeBridgeScreensResponder = {
    renderDashboard(state) {
      const cases = state.responder.cases;
      const filter = state.responder.filter;
      const filtered = cases.filter(c => {
        if (filter === 'all') return true;
        if (filter === 'immediate') return c.priority === 'Immediate';
        if (filter === 'high') return c.priority === 'High priority';
        if (filter === 'followup') return c.status.toLowerCase().includes('follow');
        if (filter === 'awaiting') return c.status.toLowerCase().includes('awaiting');
        return true;
      });

      const prioBadge = (p) => {
        if (p === 'Immediate') return 'badge-urgent';
        if (p === 'High priority') return 'badge-amber';
        return 'badge-teal';
      };

      const incCall = state.responder.incomingCall;
      const unitId = state.responder.activeUnitId || 'R1';
      const responders = state.responder.responders || [];
      const showIncoming = incCall && (
        incCall.status === 'ringing' ||
        (incCall.status === 'accepted' && state.responder.activeCallId === incCall.id)
      );
      const missedCalls = state.responder.missedCalls || [];
      const liveSosCase = cases.find(c => c.liveLocation && c.liveLocation.lat != null);
      const MapLib = window.SafeBridgeMap;
      const distTxt = (liveSosCase && MapLib && state.responder.myLat != null)
        ? MapLib.formatDistance(liveSosCase.liveLocation.lat, liveSosCase.liveLocation.lng, state.responder.myLat, state.responder.myLng)
        : null;
      const routedToMe = incCall && incCall.targetResponderId === unitId;

      return `
        <div class="screen-scroll responder-scroll">
          <div class="card" style="padding:10px 12px;background:#F8FAFC;border-color:#CBD5E1;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
              <strong style="font-size:12.5px;color:#0F172A;">Field Responder Unit</strong>
              <button type="button" class="btn btn-ghost btn-sm" style="min-height:26px;font-size:11.5px;" data-action="resp-sync-unit-gps">Update Unit GPS</button>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${(responders.length ? responders : [
                { id: 'R1', name: 'Thakurpukur Unit' },
                { id: 'R2', name: 'Silpara Unit' }
              ]).map(r => `
                <button type="button" class="choice-chip ${unitId === r.id ? 'selected' : ''}" data-action="set-responder-unit" data-rid="${esc(r.id)}">
                  ${esc(r.id)}: ${esc(r.zone ? r.zone.replace(', Kolkata', '') : r.name)}
                </button>
              `).join('')}
            </div>
          </div>

          ${showIncoming ? `
            <div class="incoming-call-card ${incCall.status === 'accepted' ? 'live' : ''}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <div style="display:flex;align-items:center;gap:8px;">
                  <span class="pulse-dot ${incCall.status === 'ringing' ? 'urgent' : ''}" style="${incCall.status === 'accepted' ? 'background:#16A34A;' : ''}"></span>
                  <strong>${incCall.status === 'ringing' ? (routedToMe ? 'Incoming Nearest Call (Your Unit)' : `Call Ringing (${incCall.targetResponderId})`) : 'Live Voice Call Connected'}</strong>
                </div>
                <span class="badge ${incCall.status === 'ringing' ? 'badge-urgent' : 'badge-sage'}">${esc(incCall.caseId)}</span>
              </div>
              <div style="font-size:12.5px;color:var(--ink-secondary);margin-top:4px;">
                ${esc(incCall.callerLabel || 'Child (3–10 years)')}
                ${incCall.escalated ? ' · <strong>Escalated to Backup Unit</strong>' : ' · Nearest responder route'}
              </div>
              <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
                ${incCall.status === 'ringing' ? `
                  <button type="button" class="btn btn-primary btn-sm" style="background:#15803D;border-color:#15803D;" data-action="resp-accept-call" data-id="${esc(incCall.id)}">Accept Live Call</button>
                  <button type="button" class="btn btn-secondary btn-sm" data-action="resp-decline-call" data-id="${esc(incCall.id)}">Decline</button>
                ` : `
                  <button type="button" class="btn btn-secondary btn-sm" data-action="resp-toggle-call-mute">${state.responder.callMuted ? 'Unmute Mic' : 'Mute Mic'}</button>
                  <button type="button" class="btn btn-primary btn-sm" style="background:#B91C1C;border-color:#B91C1C;" data-action="resp-end-call" data-id="${esc(incCall.id)}">End Call</button>
                `}
              </div>
            </div>
          ` : ''}

          ${missedCalls.length ? `
            <div class="card card-tint-amber" style="padding:10px 12px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <strong style="font-size:13.5px;color:#92400E;">Missed Call (${esc(missedCalls[0].caseId)}) · SMS Sent</strong>
                <button type="button" class="btn btn-primary btn-sm" data-action="pc-callback-victim" data-case-id="${esc(missedCalls[0].caseId)}" data-call-id="${esc(missedCalls[0].id)}">Call Back Victim</button>
              </div>
            </div>
          ` : ''}

          ${liveSosCase ? `
            <div class="mgr-map-card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <div style="display:flex;align-items:center;gap:7px;">
                  <span class="pulse-dot urgent"></span>
                  <strong style="font-size:14.5px;color:#991B1B;">Live SOS Location · ${esc(liveSosCase.id)}</strong>
                </div>
                <span class="badge badge-urgent">${esc(distTxt || 'Live Pin')}</span>
              </div>
              <div style="font-size:12.5px;color:var(--ink-secondary);margin:3px 0 8px;">
                <strong>${esc(liveSosCase.liveLocation.sosType || liveSosCase.category)}</strong>
                ${MapLib ? ` · ${esc(MapLib.formatCoords(liveSosCase.liveLocation.lat, liveSosCase.liveLocation.lng))}` : ''}
                ${state.responder.myLat != null ? ' · Showing both Caller (red) &amp; Your pin (teal)' : ' · Allow browser location to see distance from you'}
              </div>
              <div id="mgr-live-map" class="sos-map-box mgr-map"></div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;gap:8px;">
                <button type="button" class="btn btn-secondary btn-sm" data-action="resp-open-case" data-id="${esc(liveSosCase.id)}">Open SOS Case</button>
                <a class="btn btn-ghost btn-sm" href="https://maps.google.com/?q=${liveSosCase.liveLocation.lat},${liveSosCase.liveLocation.lng}" target="_blank" rel="noopener">Open in Maps ↗</a>
              </div>
            </div>
          ` : ''}

          <div class="card card-tint-teal" style="padding:10px 12px;font-size:12.5px;">
            <strong>Verified Partner Portal — Prototype:</strong> Fictional prototype cases showing role-based access, safe-contact rules, and escalation accountability.
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <div>
              <span class="badge badge-amber" style="margin-bottom:4px;">Responder Interface</span>
              <h1 class="screen-title" style="font-size:22px;">Response Center</h1>
              <p class="muted-text">Role: ${esc(state.user.name || 'Duty Coordinator')} (Access Logged)</p>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" data-nav="security-settings">Security</button>
          </div>

          <div class="kpi-grid">
            <button type="button" class="kpi-card full ${filter === 'all' ? 'active' : ''}" data-action="resp-filter" data-filter="all">
              <span class="kpi-label">Active cases (${cases.length} live in queue)</span>
              <span class="kpi-num">${(state.responder.summary && state.responder.summary.active) || (cases.length + 21)}</span>
            </button>
            <button type="button" class="kpi-card ${filter === 'immediate' ? 'active' : ''}" data-action="resp-filter" data-filter="immediate">
              <div class="kpi-num" style="color:var(--urgent-red);">${cases.filter(c => c.priority === 'Immediate').length}</div>
              <div class="kpi-label">Immediate</div>
            </button>
            <button type="button" class="kpi-card ${filter === 'high' ? 'active' : ''}" data-action="resp-filter" data-filter="high">
              <div class="kpi-num" style="color:var(--amber-accent);">${cases.filter(c => c.priority === 'High priority').length}</div>
              <div class="kpi-label">High priority</div>
            </button>
            <button type="button" class="kpi-card ${filter === 'followup' ? 'active' : ''}" data-action="resp-filter" data-filter="followup">
              <div class="kpi-num">${cases.filter(c => c.status.toLowerCase().includes('follow') || c.status.toLowerCase().includes('previously')).length}</div>
              <div class="kpi-label">Follow-up</div>
            </button>
            <button type="button" class="kpi-card ${filter === 'awaiting' ? 'active' : ''}" data-action="resp-filter" data-filter="awaiting">
              <div class="kpi-num">${cases.filter(c => c.status.toLowerCase().includes('awaiting')).length}</div>
              <div class="kpi-label">Awaiting response</div>
            </button>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong style="font-size:14.5px;">Priority Queue (${filtered.length} shown)</strong>
            ${filter !== 'all' ? `<button type="button" class="btn btn-ghost btn-sm" data-action="resp-filter" data-filter="all">Show all</button>` : ''}
          </div>

          <div class="option-list">
            ${filtered.map(c => {
              const person = (state.responder.people || []).find(p => p.id === c.personId);
              const count = person ? person.history.length : 1;
              return `
                <button type="button" class="card" style="width:100%;text-align:left;display:flex;flex-direction:column;gap:6px;" data-action="resp-open-case" data-id="${esc(c.id)}">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                    <strong style="font-size:16px;">${esc(c.id)} · ${esc(c.personName || c.personType)}</strong>
                    <span class="badge ${prioBadge(c.priority)}">${esc(c.priority)}</span>
                  </div>
                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                    <span style="font-size:13.5px;color:var(--ink-secondary);">${esc(c.category)} · ${esc(c.status)}</span>
                    ${count > 1 ? `<span class="badge badge-amber">Repeat (${count} cases)</span>` : ''}
                  </div>
                  <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--ink-muted);">
                    <span>${esc(c.locationStatus)}</span>
                    ${c.delayed ? `<span style="color:var(--urgent-red);font-weight:700;">Response delayed</span>` : `<span>${esc(c.responder)}</span>`}
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;
    },

    renderCaseDetail(state) {
      const c = state.responder.cases.find(x => x.id === state.responder.selectedCaseId) || state.responder.cases[0];
      const unlocked = !!state.responder.unlockedSensitiveIds[c.id];
      const person = (state.responder.people || []).find(p => p.id === c.personId);
      const caseCount = person ? person.history.length : 1;

      return `
        <div class="screen-scroll responder-scroll">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <div>
              <span class="badge ${c.priority === 'Immediate' ? 'badge-urgent' : 'badge-amber'}">${esc(c.priority)}</span>
              <h1 class="screen-title" style="margin-top:6px;">Case ${esc(c.id)}</h1>
            </div>
            ${c.delayed ? `<button type="button" class="btn btn-urgent-outline btn-sm" data-nav="responder-escalation">Delayed Alert</button>` : ''}
          </div>

          <div class="card" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:13.5px;">
            <div><span class="muted-text">Person</span><div><strong>${esc(c.personName || c.personType)}</strong></div></div>
            <div><span class="muted-text">Assistance requested</span><div><strong>${esc(c.category)}</strong></div></div>
            <div><span class="muted-text">Current status</span><div><strong>${esc(c.status)}</strong></div></div>
            <div><span class="muted-text">Responder</span><div><strong>${esc(c.responder)}</strong></div></div>
          </div>

          ${person ? `
            <button type="button" class="card ${caseCount > 1 ? 'card-tint-amber' : 'card-tint-teal'}" style="width:100%;text-align:left;display:flex;justify-content:space-between;align-items:center;gap:10px;" data-action="resp-open-person" data-person-id="${esc(person.id)}">
              <div>
                <div style="font-weight:800;font-size:14.5px;color:var(--ink-primary);">
                  Person Profile: ${esc(person.name)} (${caseCount} ${caseCount === 1 ? 'case' : 'cases'})
                </div>
                <div style="font-size:12.5px;color:var(--ink-secondary);margin-top:2px;">
                  ${caseCount > 1
                    ? `Repeat request — previously assisted on earlier case. Tap to view full history.`
                    : `1st recorded case for this person. Tap to view profile.`}
                </div>
              </div>
              ${I.chevronRight}
            </button>
          ` : ''}

          <div class="card card-tint-amber" style="font-size:13.5px;">
            <strong>Safe Contact Rule:</strong> ${esc(c.commPreference)}
          </div>

          ${c.liveLocation ? `
            <div class="mgr-map-card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
                <strong style="font-size:14px;color:#991B1B;">Live Tracked Location</strong>
                <span class="badge badge-urgent">
                  ${esc((window.SafeBridgeMap && state.responder.myLat != null && window.SafeBridgeMap.formatDistance(c.liveLocation.lat, c.liveLocation.lng, state.responder.myLat, state.responder.myLng)) || 'Live GPS')}
                </span>
              </div>
              <div id="mgr-case-map" class="sos-map-box mgr-map"></div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;font-size:12px;color:var(--ink-secondary);">
                <span>${esc(window.SafeBridgeMap ? window.SafeBridgeMap.formatCoords(c.liveLocation.lat, c.liveLocation.lng) : c.locationStatus)}</span>
                <a href="https://maps.google.com/?q=${c.liveLocation.lat},${c.liveLocation.lng}" target="_blank" rel="noopener" style="color:var(--teal-primary);font-weight:700;">Directions ↗</a>
              </div>
            </div>
          ` : ''}

          <div class="card">
            <h2 class="section-title" style="margin-bottom:10px;">Case Timeline</h2>
            <div class="timeline">
              ${c.timeline.map(t => `
                <div class="tl-item">
                  <div class="tl-dot ${t.done ? 'done' : 'active'}">${t.done ? '✓' : '⏳'}</div>
                  <div class="tl-content">
                    <strong>${esc(t.label)}</strong>
                    <span>${esc(t.time)}</span>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="card" style="border:1.5px solid #B6CBD1;background:#F8FBFC;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <div style="display:flex;align-items:center;gap:6px;font-weight:700;font-size:14px;">
                ${I.lock} Restricted Sensitive Information
              </div>
              <button type="button" class="btn btn-secondary btn-sm" data-action="resp-toggle-sensitive" data-id="${esc(c.id)}">
                ${unlocked ? 'Lock view' : 'Unlock (Logged)'}
              </button>
            </div>
            ${unlocked ? `
              <p class="body-text" style="font-size:13.5px;margin-top:8px;">${esc(c.sensitiveSummary)}</p>
            ` : `
              <p class="muted-text" style="margin-top:6px;">Separated &amp; access-controlled. Viewing sensitive notes writes an entry to the audit log.</p>
            `}
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button type="button" class="btn btn-primary btn-sm" style="width:100%;min-height:44px;" data-action="resp-contact" data-id="${esc(c.id)}">Contact</button>
            <button type="button" class="btn btn-soft-teal btn-sm" style="width:100%;min-height:44px;" data-action="resp-update-status" data-id="${esc(c.id)}">Update status</button>
            <button type="button" class="btn btn-secondary btn-sm" style="width:100%;min-height:44px;" data-action="resp-assign" data-id="${esc(c.id)}">Assign responder</button>
            <button type="button" class="btn btn-urgent-outline btn-sm" style="width:100%;min-height:44px;" data-nav="responder-escalation">Escalate</button>
          </div>
          <button type="button" class="btn btn-secondary" data-action="resp-add-note" data-id="${esc(c.id)}">Add internal note</button>

          <div class="card">
            <strong style="font-size:13.5px;">Support Chat Log (${(c.messages || []).length})</strong>
            <div class="chat-thread" style="margin-top:8px;max-height:180px;overflow-y:auto;">
              ${(c.messages && c.messages.length)
                ? c.messages.map(m => `
                  <div class="chat-msg ${m.sender === 'user' ? 'user' : 'responder'}" style="font-size:13px;">
                    <div>${esc(m.text)}</div>
                    <div class="chat-meta">${esc(m.sender === 'user' ? 'Caller' : m.sender === 'manager' ? 'Manager' : 'AI Support')} · ${esc(m.time || '')}</div>
                  </div>
                `).join('')
                : `<p class="muted-text">No chat messages yet for this case.</p>`}
            </div>
            <div style="display:flex;gap:6px;margin-top:10px;">
              <input id="resp-chat-inp" class="input" style="min-height:40px;font-size:13.5px;" type="text" placeholder="Send Manager reply to caller…" />
              <button type="button" class="btn btn-primary btn-sm" data-action="resp-send-chat" data-id="${esc(c.id)}">Send</button>
            </div>
          </div>

          <div class="card">
            <strong style="font-size:13.5px;">Audit / Activity Log</strong>
            <ul style="margin:6px 0 0 18px;padding:0;font-size:12.5px;color:var(--ink-secondary);line-height:1.45;">
              ${c.auditLog.map(item => `<li>${esc(item)}</li>`).join('')}
            </ul>
          </div>
        </div>
      `;
    },

    renderEscalation(state) {
      const c = state.responder.cases.find(x => x.id === state.responder.selectedCaseId) || state.responder.cases[0];
      return `
        <div class="screen-scroll responder-scroll">
          <div class="card card-tint-urgent" style="display:flex;flex-direction:column;gap:6px;">
            <span class="badge badge-urgent" style="align-self:flex-start;">Accountability Check</span>
            <h1 class="screen-title" style="font-size:22px;color:#7D1D1D;">Response delayed</h1>
            <p class="body-text" style="color:#5B1F1F;">
              Assigned responder for <strong>${esc(c.id)}</strong> has not acknowledged the case within the expected response window.
            </p>
          </div>

          <div class="card" style="font-size:13.5px;">
            <strong>Current assignment:</strong> ${esc(c.responder)}<br/>
            <strong>Priority:</strong> ${esc(c.priority)}<br/>
            <strong>Safe contact rule:</strong> ${esc(c.commPreference)}
          </div>

          <div class="card card-tint-teal" style="font-size:13px;">
            <strong>Prototype Scope Note:</strong> This workflow demonstrates internal escalation and audit accountability. Software cannot force an external organization to act.
          </div>

          <div class="option-list">
            <button type="button" class="btn btn-primary" data-action="esc-action" data-type="reminder">Send reminder</button>
            <button type="button" class="btn btn-amber" data-action="esc-action" data-type="supervisor">Escalate to supervisor</button>
            <button type="button" class="btn btn-soft-teal" data-action="esc-action" data-type="reassign">Reassign case</button>
            <button type="button" class="btn btn-secondary" data-action="esc-action" data-type="received">Mark response received</button>
          </div>
        </div>
      `;
    },

    renderPeopleList(state) {
      const people = state.responder.people || [];
      return `
        <div class="screen-scroll responder-scroll">
          <div>
            <span class="badge badge-amber">Manager Directory</span>
            <h1 class="screen-title" style="font-size:22px;margin-top:6px;">Person Profiles &amp; History</h1>
            <p class="body-text" style="margin-top:4px;font-size:14px;">
              Recorded only in the Manager Response Center so repeat requests are recognized even when nothing is stored on the user's phone.
            </p>
          </div>

          <div class="option-list">
            ${people.map(p => `
              <button type="button" class="card" style="width:100%;text-align:left;display:flex;flex-direction:column;gap:6px;" data-action="resp-open-person" data-person-id="${esc(p.id)}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <strong style="font-size:16px;">${esc(p.name)}</strong>
                  <span class="badge ${p.history.length > 1 ? 'badge-amber' : 'badge-teal'}">
                    ${p.history.length} ${p.history.length === 1 ? 'case' : 'cases'}
                  </span>
                </div>
                <div style="font-size:13px;color:var(--ink-secondary);">${esc(p.personType)} · ID: ${esc(p.id)}</div>
                <div style="font-size:12.5px;color:var(--ink-muted);">
                  Latest: ${esc(p.history[0]?.caseId || '—')} (${esc(p.history[0]?.category || '')}) · Tap to open profile →
                </div>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    },

    renderPersonProfile(state) {
      const people = state.responder.people || [];
      const p = people.find(x => x.id === state.responder.selectedPersonId) || people[0];
      const count = p.history.length;

      return `
        <div class="screen-scroll responder-scroll">
          <div>
            <span class="badge ${count > 1 ? 'badge-amber' : 'badge-teal'}">
              ${count > 1 ? `Repeat Contact (${count} Cases Recorded)` : '1 Case Recorded'}
            </span>
            <h1 class="screen-title" style="margin-top:6px;">${esc(p.name)}</h1>
            <p class="muted-text">${esc(p.personType)} · Profile ID ${esc(p.id)}</p>
          </div>

          ${count > 1 ? `
            <div class="card card-tint-amber" style="font-size:13.5px;">
              <strong>Repeat Assistance Notice:</strong> This person has reached out <strong>${count} times</strong>. Earlier case (${esc(p.history[p.history.length - 1].caseId)}) was assisted by <strong>${esc(p.history[p.history.length - 1].assistedBy)}</strong>.
            </div>
          ` : ''}

          <div class="card" style="font-size:13.5px;">
            <strong>Manager Safety Notes:</strong>
            <div style="margin-top:4px;color:var(--ink-secondary);">${esc(p.notes)}</div>
          </div>

          <div style="font-weight:700;font-size:14.5px;">Recorded Cases from ${esc(p.name)}</div>

          <div class="option-list">
            ${p.history.map(h => `
              <button type="button" class="card" style="width:100%;text-align:left;display:flex;flex-direction:column;gap:5px;" data-action="resp-open-case" data-id="${esc(h.caseId)}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <strong>${esc(h.occurrence)}: ${esc(h.caseId)}</strong>
                  <span class="badge ${h.status.includes('Previously') ? 'badge-sage' : 'badge-amber'}">${esc(h.status)}</span>
                </div>
                <div style="font-size:13.5px;color:var(--ink-secondary);">${esc(h.category)} · ${esc(h.date)}</div>
                <div style="font-size:12.5px;color:var(--ink-muted);">Handled by: ${esc(h.assistedBy)}</div>
              </button>
            `).join('')}
          </div>

          <div class="card card-tint-teal" style="font-size:12.5px;">
            <strong>Zero Device Footprint:</strong> Case records are stored only here in the Manager interface—never shown on the user's SafeBridge app.
          </div>
        </div>
      `;
    },

    renderPcPortal(state) {
      const cases = state.responder.cases || [];
      const responders = state.responder.responders || [];
      const missedCalls = state.responder.missedCalls || [];
      const smsAlerts = state.responder.smsAlerts || [];
      const incCall = state.responder.incomingCall;
      const MapLib = window.SafeBridgeMap;
      const selCase = cases.find(c => c.id === state.responder.selectedCaseId) || cases[0];

      return `
        <div class="pc-portal">
          <div class="pc-topbar">
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span class="badge badge-amber">Government Command Portal (PC)</span>
                <span class="badge badge-teal">Kolkata South Cluster: Thakurpukur &amp; Silpara</span>
              </div>
              <h1 style="margin:6px 0 0;font-family:var(--font-display);font-size:22px;color:#0F172A;">
                SafeBridge Central Response Dashboard
              </h1>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-secondary btn-sm" data-action="reset-demo">Reset Live Data</button>
              <button type="button" class="btn btn-primary btn-sm" data-action="view-single">Back to Phone</button>
            </div>
          </div>

          <div class="pc-kpi-strip">
            <div class="pc-kpi-box">
              <div class="pc-kpi-num">${cases.length}</div>
              <div class="pc-kpi-lbl">Live Cases</div>
            </div>
            <div class="pc-kpi-box urgent">
              <div class="pc-kpi-num">${cases.filter(c => c.priority === 'Immediate').length}</div>
              <div class="pc-kpi-lbl">Immediate SOS</div>
            </div>
            <div class="pc-kpi-box amber">
              <div class="pc-kpi-num">${missedCalls.length}</div>
              <div class="pc-kpi-lbl">Missed Calls</div>
            </div>
            <div class="pc-kpi-box teal">
              <div class="pc-kpi-num">${smsAlerts.length}</div>
              <div class="pc-kpi-lbl">SMS Alerts Sent</div>
            </div>
            <div class="pc-kpi-box">
              <div class="pc-kpi-num">${responders.filter(r => r.available).length}/${responders.length}</div>
              <div class="pc-kpi-lbl">Responders Online</div>
            </div>
          </div>

          <div class="pc-grid">
            <div class="pc-col">
              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                  <h2 class="section-title">Live Kolkata Command Map (Victim + Thakurpukur &amp; Silpara Units)</h2>
                  <span class="badge badge-teal">Auto-Routing Active</span>
                </div>
                <div id="pc-command-map" class="pc-map-box"></div>
                <div style="display:flex;gap:14px;font-size:12px;color:var(--ink-secondary);margin-top:8px;flex-wrap:wrap;">
                  <span><strong style="color:#DC2626;">● Red Pin:</strong> Victim SOS / Live Call</span>
                  <span><strong style="color:#0F5C66;">● Teal Pin:</strong> Field Responders (Thakurpukur &amp; Silpara)</span>
                </div>
              </div>

              ${incCall ? `
                <div class="incoming-call-card ${incCall.status === 'accepted' ? 'live' : ''}">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                    <strong>Active Voice Channel · ${esc(incCall.caseId)} (${esc(incCall.status.toUpperCase())})</strong>
                    <span class="badge ${incCall.status === 'accepted' ? 'badge-sage' : 'badge-urgent'}">Target: ${esc(incCall.targetResponderId)}</span>
                  </div>
                  <div style="font-size:13px;color:var(--ink-secondary);margin-top:4px;">
                    ${esc(incCall.callerLabel)} ${incCall.escalated ? '· Escalated from nearest unit to backup' : '· Auto-matched to nearest responder'}
                  </div>
                  <div style="display:flex;gap:8px;margin-top:8px;">
                    ${incCall.status === 'ringing' ? `
                      <button type="button" class="btn btn-primary btn-sm" style="background:#15803D;border-color:#15803D;" data-action="resp-accept-call" data-id="${esc(incCall.id)}">Answer on PC Mic</button>
                    ` : `
                      <button type="button" class="btn btn-secondary btn-sm" data-action="resp-toggle-call-mute">${state.responder.callMuted ? 'Unmute Mic' : 'Mute Mic'}</button>
                      <button type="button" class="btn btn-primary btn-sm" style="background:#B91C1C;border-color:#B91C1C;" data-action="resp-end-call" data-id="${esc(incCall.id)}">End Call</button>
                    `}
                  </div>
                </div>
              ` : ''}

              <div class="card">
                <h2 class="section-title" style="margin-bottom:8px;">Field Responders (Location-Aware Units)</h2>
                <div style="display:flex;flex-direction:column;gap:8px;">
                  ${responders.map(r => {
                    const activeDist = (incCall && incCall.callerLat != null && MapLib)
                      ? MapLib.formatDistance(incCall.callerLat, incCall.callerLng, r.lat, r.lng)
                      : null;
                    return `
                      <div class="pc-resp-row">
                        <div>
                          <strong style="font-size:14px;">${esc(r.id)} · ${esc(r.name)}</strong>
                          <div class="muted-text">${esc(r.zone)} · ${MapLib ? esc(MapLib.formatCoords(r.lat, r.lng)) : ''}${activeDist ? ` · <strong>${esc(activeDist)}</strong>` : ''}</div>
                        </div>
                        <button type="button" class="btn btn-secondary btn-sm" data-action="pc-toggle-resp-avail" data-rid="${esc(r.id)}" data-avail="${r.available ? '1' : '0'}">
                          ${r.available ? 'Available ●' : 'Busy ○'}
                        </button>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            </div>

            <div class="pc-col">
              <div class="card" style="border:2px solid #FDE68A;background:#FFFDF5;">
                <h2 class="section-title" style="margin-bottom:8px;color:#92400E;">Missed Calls &amp; Callback Dispatch</h2>
                ${missedCalls.length ? `
                  <div style="display:flex;flex-direction:column;gap:8px;">
                    ${missedCalls.map(mc => `
                      <div class="pc-missed-row">
                        <div>
                          <strong style="font-size:14px;">${esc(mc.caseId)} · ${esc(mc.callerLabel)}</strong>
                          <div class="muted-text">Target tried: ${esc(mc.targetResponderId)} · ${mc.smsSent ? 'SMS alert sent' : 'Missed'}</div>
                        </div>
                        <button type="button" class="btn btn-primary btn-sm" data-action="pc-callback-victim" data-case-id="${esc(mc.caseId)}" data-call-id="${esc(mc.id)}">
                          Call Back Victim
                        </button>
                      </div>
                    `).join('')}
                  </div>
                ` : `
                  <p class="muted-text">No missed calls right now. Unanswered 3–10 child calls automatically appear here after 3.mp4 + SMS.</p>
                `}
              </div>

              <div class="card">
                <h2 class="section-title" style="margin-bottom:8px;">All Cases &amp; Manual Assignment</h2>
                <div style="display:flex;flex-direction:column;gap:8px;max-height:290px;overflow-y:auto;">
                  ${cases.map(c => `
                    <div class="pc-case-row ${selCase && selCase.id === c.id ? 'selected' : ''}">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                        <strong style="font-size:14px;">${esc(c.id)} · ${esc(c.personName || c.personType)}</strong>
                        <span class="badge ${c.priority === 'Immediate' ? 'badge-urgent' : 'badge-amber'}">${esc(c.priority)}</span>
                      </div>
                      <div style="font-size:12.5px;color:var(--ink-secondary);margin-top:2px;">
                        ${esc(c.category)} · <strong>${esc(c.status)}</strong>
                      </div>
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:6px;flex-wrap:wrap;">
                        <span class="muted-text">Unit: ${esc(c.responder)}</span>
                        <div style="display:flex;gap:4px;">
                          ${responders.map(r => `
                            <button type="button" class="choice-chip" style="padding:3px 8px;font-size:11px;" data-action="pc-assign-resp" data-case-id="${esc(c.id)}" data-name="${esc(r.name)}">
                              Assign ${esc(r.id)}
                            </button>
                          `).join('')}
                        </div>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>

              <div class="card">
                <h2 class="section-title" style="margin-bottom:8px;">Automated SMS Dispatch Log (Simulated)</h2>
                ${smsAlerts.length ? `
                  <div style="display:flex;flex-direction:column;gap:6px;max-height:170px;overflow-y:auto;">
                    ${smsAlerts.map(s => `
                      <div style="font-size:12px;padding:7px 9px;background:#F8FAFC;border:1px solid var(--border-soft);border-radius:10px;">
                        <div><strong>To:</strong> ${esc(s.recipient)} · <span class="muted-text">${esc(s.time)}</span></div>
                        <div style="color:var(--ink-secondary);margin-top:2px;">${esc(s.message)}</div>
                      </div>
                    `).join('')}
                  </div>
                ` : `
                  <p class="muted-text">No SMS alerts sent yet.</p>
                `}
              </div>

              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
                  <h2 class="section-title" style="margin:0;">Authorized Responders &amp; Govt IDs</h2>
                  <button type="button" class="btn btn-primary btn-sm" style="min-height:32px;font-size:12px;" data-action="pre-reg-govt-open">Register &amp; Issue Govt ID</button>
                </div>
                <div style="display:flex;flex-direction:column;gap:5px;max-height:130px;overflow-y:auto;">
                  ${((state.authDirectory && state.authDirectory.govtIds) || []).map(g => `
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:12px;padding:6px 8px;background:#F8FAFC;border:1px solid var(--border-soft);border-radius:8px;">
                      <span><strong>${esc(g.govtId)}</strong> · ${esc(g.name)} (${esc(g.aadhaarMasked)})</span>
                      <span class="badge ${g.claimed ? 'badge-sage' : 'badge-amber'}">${g.claimed ? 'Registered' : 'Pending Registration'}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    }
  };
})();
