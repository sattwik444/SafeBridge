(function () {
  const DATA = window.SAFEBRIDGE_DATA;
  const I = DATA.icons;
  const Store = window.SafeBridgeState;
  const PhoneDisguise = window.SafeBridgeScreensPhoneAndDisguise;
  const Seeker = window.SafeBridgeScreensSeeker;
  const ChildAcc = window.SafeBridgeScreensChildAndAccount;
  const Responder = window.SafeBridgeScreensResponder;

  const appRoot = document.getElementById('app-root');
  const phoneSysNav = document.getElementById('phone-sysnav');
  const modalRoot = document.getElementById('modal-root');
  const toastRoot = document.getElementById('toast-root');
  const deviceFrame = document.getElementById('device-frame');
  const studioShell = document.getElementById('studio-shell');
  const dualPhonesStage = document.getElementById('dual-phones-stage');
  const pcPortalStage = document.getElementById('pc-portal-stage');
  const storyboardView = document.getElementById('storyboard-view');

  const HAS_HTTP = window.location.protocol.startsWith('http');
  let emergencyTimer = null;
  let callSeqToken = 0;
  let callPollTimer = null;
  let userGeoWatchId = null;
  let userGeoFallbackTimer = null;
  let mgrGeoWatchId = null;
  let lastLocPushAt = 0;
  let knownRemoteIceCount = 0;
  let knownCallerIceCount = 0;
  let lastSyncSnapshot = '';
  let lastRenderedScreen = null;
  let isEmbedMode = false;
  let isDualView = false;
  let isPcView = false;

  function genRefId() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let s = 'SB-';
    for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return s;
  }

  async function apiJson(url, opts = {}) {
    if (!HAS_HTTP) return null;
    try {
      const res = await fetch(url, {
        headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
        ...opts
      });
      if (!res.ok) return null;
      return await res.json();
    } catch (_) {
      return null;
    }
  }

  async function apiPostAccount(payload) {
    if (!HAS_HTTP) return { _offline: true };
    try {
      const res = await fetch('/api/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return { error: data.error || data.detail || 'Request failed' };
      return data;
    } catch (_) {
      return { _offline: true };
    }
  }

  async function syncAccountsDirectory(forceRender = false) {
    const data = await apiJson('/api/accounts');
    if (data && data.accounts) {
      Store.state.authDirectory = data;
      if (forceRender) render();
    }
  }

  async function syncFromServer(forceRender = false) {
    const st = Store.state;
    const isMgrOrPc = isPcView || st.screen.startsWith('responder-') || Store.isManager();
    const callUrl = isMgrOrPc ? '/api/calls?direction=victim-to-responder' : '/api/calls?direction=manager-to-victim';
    const [data, callData] = await Promise.all([
      apiJson('/api/cases'),
      apiJson(callUrl)
    ]);
    if (!data || !data.cases) return;
    const incomingCall = callData ? callData.call : (isMgrOrPc ? st.responder.incomingCall : null);
    const snap = JSON.stringify({
      cases: data.cases,
      people: data.people,
      summary: data.summary,
      responders: data.responders,
      missedCalls: data.missedCalls,
      smsAlerts: data.smsAlerts,
      incomingCall
    });
    if (snap === lastSyncSnapshot && !forceRender) return;
    lastSyncSnapshot = snap;

    st.responder.cases = data.cases;
    st.responder.people = data.people || st.responder.people;
    st.responder.summary = data.summary || st.responder.summary;
    st.responder.responders = data.responders || st.responder.responders;
    st.responder.missedCalls = data.missedCalls || [];
    st.responder.smsAlerts = data.smsAlerts || [];

    if (isMgrOrPc && callData) {
      st.responder.incomingCall = callData.call || null;
      if (st.responder.incomingCall && st.responder.activeCallId === st.responder.incomingCall.id) {
        if (st.responder.incomingCall.status === 'ended') {
          window.SafeBridgeAudio.closeCallPeer();
          st.responder.activeCallId = null;
        } else if (st.responder.incomingCall.callerIce && st.responder.incomingCall.callerIce.length > knownCallerIceCount) {
          const fresh = st.responder.incomingCall.callerIce.slice(knownCallerIceCount);
          knownCallerIceCount = st.responder.incomingCall.callerIce.length;
          window.SafeBridgeAudio.addRemoteIceCandidates(fresh);
        }
      } else if (!st.responder.incomingCall && st.responder.activeCallId) {
        window.SafeBridgeAudio.closeCallPeer();
        st.responder.activeCallId = null;
      }
    } else if (!isMgrOrPc && callData) {
      const cb = callData.call;
      st.victimIncomingCallback = (cb && cb.direction === 'manager-to-victim' && cb.status === 'ringing') ? cb : null;
      if (cb && cb.direction === 'manager-to-victim' && cb.status === 'accepted' && st.childCall.callId === cb.id) {
        if (cb.callerIce && cb.callerIce.length > knownRemoteIceCount) {
          const fresh = cb.callerIce.slice(knownRemoteIceCount);
          knownRemoteIceCount = cb.callerIce.length;
          window.SafeBridgeAudio.addRemoteIceCandidates(fresh);
        }
      }
    }

    // Avoid interrupting active typing in inputs
    const activeEl = document.activeElement;
    const isTyping = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA');
    if (isPcView && pcPortalStage) {
      pcPortalStage.innerHTML = Responder.renderPcPortal(st);
      mountActiveMaps(st);
    } else if (!isTyping && (st.screen.startsWith('responder-') || st.screen === 'child-flow' || st.screen === 'child-call' || forceRender)) {
      render();
    }
  }

  async function submitLiveCaseToServer({ id, category, priority = 'Immediate', status = 'Awaiting response', isActiveEmergency = true, lat = null, lng = null, accuracy = null, locationSource = 'gps', sosType = '', locationLabel = '' }) {
    const st = Store.state;
    const personId = st.user.loggedIn ? 'USR-2041' : 'USR-GUEST';
    const personName = st.user.loggedIn ? (st.user.name || 'Maya Sharma') : 'Anonymous Caller';
    const personType = (st.ageGate.selectedAge === '3-10' || st.ageGate.selectedAge === '11-17' || st.screen.startsWith('child')) ? 'Child' : 'Adult';
    const commPref = st.communication.cannotReceive
      ? 'I cannot safely receive messages'
      : `Channels: ${st.communication.methods.join(', ') || 'app'} · ${st.communication.safeTime}`;

    const locText = locationLabel || (lat != null && lng != null && window.SafeBridgeMap
      ? `${window.SafeBridgeMap.formatCoords(lat, lng)} (${locationSource === 'live' ? 'Live GPS' : 'Kolkata Demo'})`
      : (st.emergency.locationAvailable ? 'Location available (Simulated)' : 'Location not shared'));

    const payload = {
      id,
      personId,
      personName,
      personType,
      category,
      priority,
      status,
      isActiveEmergency,
      locationStatus: locText,
      locationHint: locText,
      commPreference: commPref,
      lat,
      lng,
      accuracy,
      locationSource,
      sosType: sosType || category,
      locationLabel: locText
    };

    const res = await apiJson('/api/cases', { method: 'POST', body: JSON.stringify(payload) });
    if (res && res.case) {
      st.emergency.refId = res.case.id;
      await syncFromServer(false);
    } else {
      // Offline / file:// fallback
      let person = st.responder.people.find(p => p.id === personId);
      if (!person) {
        person = { id: personId, name: personName, personType, notes: commPref, history: [] };
        st.responder.people.unshift(person);
      }
      const occNum = person.history.length + 1;
      const occLabel = occNum === 1 ? '1st case' : occNum === 2 ? '2nd case' : occNum === 3 ? '3rd case' : `${occNum}th case`;
      if (!st.responder.cases.some(c => c.id === id)) {
        st.responder.cases.unshift({
          id, personId, personName, personType, category, priority,
          locationStatus: payload.locationStatus,
          status, responder: 'Unassigned — Triage Queue', delayed: false,
          commPreference: commPref,
          sensitiveSummary: `Recorded in Manager Response Center (${occLabel} from ${personName}).`,
          timeline: [{ label: 'Request received', time: 'Just now', done: true }],
          auditLog: [`Just now — ${occLabel} ${id} received from ${personName}`],
          messages: []
        });
        person.history.unshift({
          caseId: id, occurrence: occLabel, date: 'Just now',
          category, status, assistedBy: 'Awaiting manager assignment'
        });
      }
    }
  }

  function sleepMs(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function quickGeoFix(timeoutMs = 1200) {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve({ lat: 22.4660, lng: 88.3095 });
        return;
      }
      let done = false;
      const finish = (pos) => {
        if (done) return;
        done = true;
        clearTimeout(t);
        resolve(pos);
      };
      const t = setTimeout(() => finish({ lat: 22.4660, lng: 88.3095 }), timeoutMs);
      try {
        navigator.geolocation.getCurrentPosition(
          (p) => finish({ lat: p.coords.latitude, lng: p.coords.longitude }),
          () => finish({ lat: 22.4660, lng: 88.3095 }),
          { enableHighAccuracy: true, maximumAge: 10000, timeout: timeoutMs }
        );
      } catch (_) {
        finish({ lat: 22.4660, lng: 88.3095 });
      }
    });
  }

  function stopCallTimers() {
    callSeqToken += 1;
    clearInterval(callPollTimer);
    callPollTimer = null;
  }

  async function runChildCallSequence(token, callId) {
    const stillWaiting = () => (
      token === callSeqToken &&
      Store.state.childCall.active &&
      Store.state.childCall.status === 'connecting'
    );

    // Stage 1: Play 1.mp4 ("Yes, we are connecting you with an agent")
    Store.state.childCall.stageText = 'Connecting you with our nearest responder…';
    if (Store.state.screen === 'child-call') render();
    await window.SafeBridgeAudio.playClipOnce('assets/1.mp4');
    if (!stillWaiting()) return;

    // 2s pause while nearest unit continues ringing
    await sleepMs(2000);
    if (!stillWaiting()) return;

    // Stage 2: Escalate to backup responder & loop 2.mp4 3 times with 2s gaps
    if (HAS_HTTP && callId) {
      const escRes = await apiJson(`/api/calls/${encodeURIComponent(callId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ escalate: true })
      });
      if (escRes && escRes.call) {
        Store.state.childCall.targetUnit = escRes.call.targetResponderId;
      }
    }
    for (let i = 0; i < 3; i++) {
      if (!stillWaiting()) return;
      Store.state.childCall.stageText = "Please don't worry — connecting you to another responder…";
      if (Store.state.screen === 'child-call') render();
      await window.SafeBridgeAudio.playClipOnce('assets/2.mp4');
      if (!stillWaiting()) return;
      await sleepMs(2000);
    }
    if (!stillWaiting()) return;

    // Stage 3: No responder answered -> play 3.mp4 once + log Missed Call + Automated SMS
    Store.state.childCall.stageText = 'No responder available right now. Sending urgent SMS to Manager Portal…';
    if (Store.state.screen === 'child-call') render();
    await window.SafeBridgeAudio.playClipOnce('assets/3.mp4');
    if (!stillWaiting()) return;

    window.SafeBridgeAudio.stopRingback();
    Store.state.childCall.status = 'missed';
    Store.state.childCall.smsSent = true;
    clearInterval(callPollTimer);
    callPollTimer = null;
    if (HAS_HTTP && callId) {
      await apiJson(`/api/calls/${encodeURIComponent(callId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'missed' })
      });
    }
    if (Store.state.screen === 'child-call') render();
  }

  async function endChildVoiceCall(goToScreen = null) {
    stopCallTimers();
    const st = Store.state;
    const targetScreen = goToScreen || st.childCall.returnScreen || (st.ageGate.selectedAge === '11-17' ? 'immediate-help' : 'child-flow');
    const callId = st.childCall.callId;
    const wasMissed = st.childCall.status === 'missed';
    window.SafeBridgeAudio.closeCallPeer();
    st.childCall = {
      active: false, callId: null, caseId: null,
      status: 'idle', stageText: '', targetUnit: 'R1', seconds: 0, muted: false, speaker: true, smsSent: false,
      returnScreen: 'child-flow'
    };
    if (callId && HAS_HTTP && !wasMissed) {
      apiJson(`/api/calls/${encodeURIComponent(callId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'ended' })
      });
    }
    if (targetScreen) navigate(targetScreen, false);
  }

  async function startChildVoiceCall(opts = {}) {
    window.SafeBridgeAudio.unlockCallAudio();
    stopCallTimers();
    const myToken = callSeqToken;
    const st = Store.state;
    const isTeen = st.ageGate.selectedAge === '11-17';
    const returnScreen = opts.returnScreen || (isTeen ? st.screen : 'child-flow');
    const callerLabel = opts.callerLabel || (isTeen ? 'Teen (11–17 years) — I want to talk' : 'Child (3–10 years) — I want to talk to someone');
    const caseCategory = opts.category || (isTeen ? 'Teen Voice Call (11–17 yrs)' : 'Child Voice Call (3–10 yrs)');
    const caseId = genRefId();
    const callId = `CALL-${caseId.slice(3)}`;
    knownRemoteIceCount = 0;
    st.child.selectedChoice = 'I want to talk to someone';
    st.childCall = {
      active: true,
      callId,
      caseId,
      status: 'connecting',
      stageText: 'Connecting you with our nearest responder…',
      targetUnit: 'R1',
      seconds: 0,
      muted: false,
      speaker: true,
      smsSent: false,
      returnScreen
    };

    navigate('child-call', false);

    // Run audio sequence immediately while GPS + WebRTC offer prepare in parallel
    const seqPromise = runChildCallSequence(myToken, callId);

    const pos = st.child.lat != null ? { lat: st.child.lat, lng: st.child.lng } : await quickGeoFix(1200);
    if (myToken !== callSeqToken || !Store.state.childCall.active) return;

    // Log voice request case with caller coordinates
    submitLiveCaseToServer({
      id: caseId,
      category: caseCategory,
      priority: 'Immediate',
      status: 'Awaiting response',
      isActiveEmergency: true,
      lat: pos.lat,
      lng: pos.lng,
      locationSource: 'live',
      sosType: isTeen ? 'Voice Call (11–17 yrs)' : 'Voice Call (3–10 yrs)'
    });

    if (HAS_HTTP) {
      const offerRes = await window.SafeBridgeAudio.startCallerPeer(
        (cand) => {
          apiJson(`/api/calls/${encodeURIComponent(callId)}`, {
            method: 'PATCH',
            body: JSON.stringify({ callerIce: [cand] })
          });
        },
        (rtcState) => {
          if (rtcState === 'connected' && Store.state.childCall.active && Store.state.childCall.status !== 'connected-live') {
            callSeqToken += 1;
            window.SafeBridgeAudio.stopRingback();
            window.SafeBridgeAudio.stopClip();
            Store.state.childCall.status = 'connected-live';
            Store.state.childCall.seconds = 0;
            if (Store.state.screen === 'child-call') render();
          }
        }
      );

      if (myToken !== callSeqToken || !Store.state.childCall.active) return;

      const createdRes = await apiJson('/api/calls', {
        method: 'POST',
        body: JSON.stringify({
          id: callId,
          caseId,
          direction: 'victim-to-responder',
          callerLabel: callerLabel,
          callerLat: pos.lat,
          callerLng: pos.lng,
          offerSdp: offerRes ? offerRes.sdp : '',
          callerIce: offerRes ? offerRes.ice : []
        })
      });
      if (createdRes && createdRes.call) {
        Store.state.childCall.targetUnit = createdRes.call.targetResponderId;
      }

      callPollTimer = setInterval(async () => {
        const cur = Store.state.childCall;
        if (!cur.active || cur.callId !== callId) {
          clearInterval(callPollTimer);
          return;
        }
        const res = await apiJson(`/api/calls?id=${encodeURIComponent(callId)}`);
        const call = res && res.call;
        if (!call) return;
        if (call.status === 'ended') {
          endChildVoiceCall();
          return;
        }
        if (call.status === 'accepted') {
          callSeqToken += 1;
          window.SafeBridgeAudio.stopRingback();
          window.SafeBridgeAudio.stopClip();
          if (call.answerSdp) {
            const newIce = (call.calleeIce || []).slice(knownRemoteIceCount);
            knownRemoteIceCount = (call.calleeIce || []).length;
            await window.SafeBridgeAudio.applyCallerAnswer(call.answerSdp, newIce);
          }
          if (cur.status !== 'connected-live') {
            cur.status = 'connected-live';
            cur.seconds = 0;
            if (Store.state.screen === 'child-call') render();
          }
        }
      }, 1200);
    }
    await seqPromise;
  }

  async function acceptIncomingCallAsManager(callId) {
    window.SafeBridgeAudio.unlockCallAudio();
    const st = Store.state;
    const call = st.responder.incomingCall;
    if (!call || call.id !== callId) return;
    knownCallerIceCount = (call.callerIce || []).length;

    let answerSdp = '';
    let calleeIce = [];
    if (call.offerSdp) {
      const ans = await window.SafeBridgeAudio.answerIncomingCall(
        call.offerSdp,
        call.callerIce || [],
        (cand) => {
          apiJson(`/api/calls/${encodeURIComponent(callId)}`, {
            method: 'PATCH',
            body: JSON.stringify({ calleeIce: [cand] })
          });
        },
        () => {}
      );
      if (ans) {
        answerSdp = ans.sdp || '';
        calleeIce = ans.ice || [];
      }
    }

    st.responder.activeCallId = callId;
    st.responder.callMuted = false;
    if (st.responder.incomingCall && st.responder.incomingCall.id === callId) {
      st.responder.incomingCall.status = 'accepted';
    }
    if (isPcView && pcPortalStage) {
      pcPortalStage.innerHTML = Responder.renderPcPortal(st);
      mountActiveMaps(st);
    } else {
      render();
    }
    await apiJson(`/api/calls/${encodeURIComponent(callId)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'accepted', answerSdp, calleeIce })
    });
    await syncFromServer(true);
  }

  async function startManagerCallbackToVictim(caseId) {
    window.SafeBridgeAudio.unlockCallAudio();
    const st = Store.state;
    const callId = `CB-${genRefId().slice(3)}`;
    knownCallerIceCount = 0;
    const offerRes = await window.SafeBridgeAudio.startCallerPeer(
      (cand) => {
        apiJson(`/api/calls/${encodeURIComponent(callId)}`, {
          method: 'PATCH',
          body: JSON.stringify({ callerIce: [cand] })
        });
      },
      () => {}
    );
    const created = await apiJson('/api/calls', {
      method: 'POST',
      body: JSON.stringify({
        id: callId,
        caseId,
        direction: 'manager-to-victim',
        callerLabel: 'SafeBridge Helper Calling Back',
        offerSdp: offerRes ? offerRes.sdp : '',
        callerIce: offerRes ? offerRes.ice : []
      })
    });
    st.responder.activeCallId = callId;
    if (created && created.call) st.responder.incomingCall = created.call;

    const cbPoll = setInterval(async () => {
      if (Store.state.responder.activeCallId !== callId) {
        clearInterval(cbPoll);
        return;
      }
      const res = await apiJson(`/api/calls?id=${encodeURIComponent(callId)}`);
      const c = res && res.call;
      if (!c || c.status === 'ended') {
        clearInterval(cbPoll);
        window.SafeBridgeAudio.closeCallPeer();
        Store.state.responder.activeCallId = null;
        if (isPcView && pcPortalStage) { pcPortalStage.innerHTML = Responder.renderPcPortal(Store.state); mountActiveMaps(Store.state); }
        else render();
        return;
      }
      if (c.status === 'accepted' && c.answerSdp) {
        const newIce = (c.calleeIce || []).slice(knownCallerIceCount);
        knownCallerIceCount = (c.calleeIce || []).length;
        await window.SafeBridgeAudio.applyCallerAnswer(c.answerSdp, newIce);
      }
    }, 1200);
    await syncFromServer(true);
  }

  async function answerVictimCallback(callId) {
    window.SafeBridgeAudio.unlockCallAudio();
    const st = Store.state;
    const cb = st.victimIncomingCallback;
    if (!cb || cb.id !== callId) return;
    stopCallTimers();
    knownRemoteIceCount = (cb.callerIce || []).length;
    st.childCall = {
      active: true,
      callId,
      caseId: cb.caseId,
      status: 'connected-live',
      stageText: 'Helper callback connected',
      targetUnit: cb.targetResponderId || 'Manager',
      seconds: 0,
      muted: false,
      speaker: true,
      smsSent: false
    };
    st.victimIncomingCallback = null;
    navigate('child-call', false);

    let answerSdp = '';
    let calleeIce = [];
    if (cb.offerSdp) {
      const ans = await window.SafeBridgeAudio.answerIncomingCall(
        cb.offerSdp,
        cb.callerIce || [],
        (cand) => {
          apiJson(`/api/calls/${encodeURIComponent(callId)}`, {
            method: 'PATCH',
            body: JSON.stringify({ calleeIce: [cand] })
          });
        },
        () => {}
      );
      if (ans) {
        answerSdp = ans.sdp || '';
        calleeIce = ans.ice || [];
      }
    }
    await apiJson(`/api/calls/${encodeURIComponent(callId)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'accepted', answerSdp, calleeIce })
    });
    callPollTimer = setInterval(async () => {
      const cur = Store.state.childCall;
      if (!cur.active || cur.callId !== callId) { clearInterval(callPollTimer); return; }
      const res = await apiJson(`/api/calls?id=${encodeURIComponent(callId)}`);
      const c = res && res.call;
      if (!c || c.status === 'ended') {
        endChildVoiceCall('child-flow');
        return;
      }
      if (c.callerIce && c.callerIce.length > knownRemoteIceCount) {
        const fresh = c.callerIce.slice(knownRemoteIceCount);
        knownRemoteIceCount = c.callerIce.length;
        window.SafeBridgeAudio.addRemoteIceCandidates(fresh);
      }
    }, 1200);
  }

  function pushSosLocationUpdate() {
    const st = Store.state;
    const ch = st.child;
    if (!ch.sosSent || !ch.sosCaseId || ch.lat == null || ch.lng == null || !HAS_HTTP) return;
    const now = Date.now();
    if (now - lastLocPushAt < 2500) return;
    lastLocPushAt = now;
    const coordsLabel = window.SafeBridgeMap
      ? `${window.SafeBridgeMap.formatCoords(ch.lat, ch.lng)} (${ch.gpsStatus === 'live' ? 'Live GPS' : 'Kolkata Demo'})`
      : `${ch.lat.toFixed(4)}, ${ch.lng.toFixed(4)}`;
    apiJson('/api/locations', {
      method: 'POST',
      body: JSON.stringify({
        caseId: ch.sosCaseId,
        lat: ch.lat,
        lng: ch.lng,
        accuracy: ch.accuracy || 0,
        label: coordsLabel,
        sosType: ch.sosType || 'Silent SOS',
        source: ch.gpsStatus === 'live' ? 'gps' : 'fallback'
      })
    });
  }

  function applyUserGpsFix(lat, lng, accuracy, source = 'live') {
    const st = Store.state;
    const ch = st.child;
    const prevStatus = ch.gpsStatus;
    ch.lat = lat;
    ch.lng = lng;
    ch.accuracy = accuracy;
    ch.locationSource = source;
    ch.gpsStatus = source === 'live' ? 'live' : 'fallback';
    clearTimeout(userGeoFallbackTimer);
    userGeoFallbackTimer = null;

    if (st.screen === 'child-emergency') {
      if (prevStatus !== ch.gpsStatus) {
        render();
      } else {
        const txt = document.getElementById('sos-coords-txt');
        if (txt && window.SafeBridgeMap) {
          txt.textContent = window.SafeBridgeMap.formatCoords(lat, lng);
        }
        const badge = document.getElementById('sos-gps-badge');
        if (badge && ch.gpsStatus === 'live') {
          badge.innerHTML = `<span class="pulse-dot" style="background:#16A34A;"></span><span>Live GPS Tracking Active${accuracy ? ` (±${Math.round(accuracy)}m)` : ''}</span>`;
        }
        if (window.SafeBridgeMap) {
          window.SafeBridgeMap.renderUserMap('user-sos-map', lat, lng, accuracy || 30);
        }
      }
      if (ch.sosSent) pushSosLocationUpdate();
    }
  }

  function startUserLocationWatch() {
    stopUserLocationWatch();
    const st = Store.state;
    const MapLib = window.SafeBridgeMap;
    st.child.gpsStatus = 'fetching';

    // Graceful Kolkata fallback if browser GPS takes >4.5s or permission is denied
    userGeoFallbackTimer = setTimeout(() => {
      if (Store.state.child.gpsStatus === 'fetching') {
        const k = MapLib ? MapLib.KOLKATA : { lat: 22.5726, lng: 88.3639 };
        applyUserGpsFix(k.lat, k.lng, 120, 'fallback');
      }
    }, 4500);

    if (navigator.geolocation) {
      try {
        userGeoWatchId = navigator.geolocation.watchPosition(
          (pos) => {
            applyUserGpsFix(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy, 'live');
          },
          () => {
            if (Store.state.child.gpsStatus === 'fetching') {
              const k = MapLib ? MapLib.KOLKATA : { lat: 22.5726, lng: 88.3639 };
              applyUserGpsFix(k.lat, k.lng, 120, 'fallback');
            }
          },
          { enableHighAccuracy: true, maximumAge: 4000, timeout: 10000 }
        );
      } catch (_) {}
    } else {
      const k = MapLib ? MapLib.KOLKATA : { lat: 22.5726, lng: 88.3639 };
      applyUserGpsFix(k.lat, k.lng, 120, 'fallback');
    }
  }

  function stopUserLocationWatch() {
    clearTimeout(userGeoFallbackTimer);
    userGeoFallbackTimer = null;
    if (userGeoWatchId !== null && navigator.geolocation) {
      try { navigator.geolocation.clearWatch(userGeoWatchId); } catch (_) {}
      userGeoWatchId = null;
    }
  }

  function startManagerLocationWatch() {
    if (mgrGeoWatchId !== null || !navigator.geolocation) return;
    try {
      mgrGeoWatchId = navigator.geolocation.watchPosition(
        (pos) => {
          const st = Store.state;
          const had = st.responder.myLat != null;
          st.responder.myLat = pos.coords.latitude;
          st.responder.myLng = pos.coords.longitude;
          st.responder.myAccuracy = pos.coords.accuracy;
          if (!had && (st.screen === 'responder-dashboard' || st.screen === 'responder-case')) {
            render();
          } else if (st.screen === 'responder-dashboard' || st.screen === 'responder-case') {
            mountActiveMaps(st);
          }
        },
        () => {},
        { enableHighAccuracy: true, maximumAge: 6000, timeout: 10000 }
      );
    } catch (_) {}
  }

  function mountActiveMaps(st) {
    const MapLib = window.SafeBridgeMap;
    if (!MapLib) return;
    if (st.screen === 'child-emergency') {
      const ch = st.child;
      const lat = ch.lat != null ? ch.lat : MapLib.KOLKATA.lat;
      const lng = ch.lng != null ? ch.lng : MapLib.KOLKATA.lng;
      MapLib.renderUserMap('user-sos-map', lat, lng, ch.accuracy || 40);
    } else if (st.screen === 'responder-dashboard') {
      const sosCase = (st.responder.cases || []).find(c => c.liveLocation && c.liveLocation.lat != null);
      if (sosCase) {
        const mgrLoc = st.responder.myLat != null ? { lat: st.responder.myLat, lng: st.responder.myLng } : null;
        MapLib.renderManagerMap('mgr-live-map', sosCase.liveLocation, mgrLoc);
      }
    } else if (st.screen === 'responder-case') {
      const c = (st.responder.cases || []).find(x => x.id === st.responder.selectedCaseId) || st.responder.cases[0];
      if (c && c.liveLocation) {
        const mgrLoc = st.responder.myLat != null ? { lat: st.responder.myLat, lng: st.responder.myLng } : null;
        MapLib.renderManagerMap('mgr-case-map', c.liveLocation, mgrLoc);
      }
    }
    if (isPcView && pcPortalStage && !pcPortalStage.hidden) {
      MapLib.renderCommandMap('pc-command-map', st.responder.responders || [], st.responder.cases || [], st.responder.incomingCall);
    }
  }

  async function patchCaseOnServer(caseId, patch) {
    const res = await apiJson(`/api/cases/${encodeURIComponent(caseId)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch)
    });
    if (res && res.case) {
      await syncFromServer(true);
    }
  }

  async function sendChatToServer(text) {
    const st = Store.state;
    const caseId = st.emergency.active ? st.emergency.refId : 'SB-4P12';
    st.chatMessages.push({ sender: 'user', text, time: 'Just now' });
    st.chatLoading = true;
    render();

    const res = await apiJson('/api/chat', {
      method: 'POST',
      body: JSON.stringify({
        caseId,
        text,
        context: {
          language: st.lang,
          silentMode: st.emergency.silentMode,
          ageGroup: st.ageGate.selectedAge,
          category: st.emergency.routeTitle
        }
      })
    });

    st.chatLoading = false;
    if (res && res.messages) {
      st.chatMessages = res.messages;
      st.chatProvider = res.provider || 'backend';
    } else {
      st.chatMessages.push({
        sender: 'llm',
        text: 'Your message is noted safely. Take your time—you do not need to repeat details, and a simulated support guide is here.',
        time: 'Just now'
      });
    }
    render();
  }

  function setDisplayMode(mode) {
    isDualView = mode === 'dual';
    isPcView = mode === 'pc';
    const singleBtn = document.getElementById('view-single-btn');
    const dualBtn = document.getElementById('view-dual-btn');
    const pcBtn = document.getElementById('view-pc-btn');
    if (singleBtn) {
      singleBtn.classList.toggle('p-btn-primary', !isDualView && !isPcView);
      singleBtn.classList.toggle('active', !isDualView && !isPcView);
    }
    if (dualBtn) {
      dualBtn.classList.toggle('p-btn-primary', isDualView);
      dualBtn.classList.toggle('active', isDualView);
    }
    if (pcBtn) {
      pcBtn.classList.toggle('p-btn-primary', isPcView);
      pcBtn.classList.toggle('active', isPcView);
    }
    studioShell.classList.toggle('dual-active', isDualView || isPcView);

    if (isDualView && dualPhonesStage) {
      const base = window.location.pathname || 'index.html';
      dualPhonesStage.innerHTML = `
        <div class="dual-pane">
          <div class="dual-pane-label">Phone 1 (Victim)</div>
          <iframe class="dual-iframe" allow="microphone; geolocation; autoplay" src="${base}?embed=1&slot=1&screen=phone-home" title="Phone 1"></iframe>
        </div>
        <div class="dual-pane">
          <div class="dual-pane-label">Phone 2 (Responder)</div>
          <iframe class="dual-iframe" allow="microphone; geolocation; autoplay" src="${base}?embed=1&slot=2&screen=responder-dashboard&role=manager" title="Phone 2"></iframe>
        </div>
      `;
      deviceFrame.hidden = true;
      if (pcPortalStage) pcPortalStage.hidden = true;
      dualPhonesStage.hidden = false;
    } else if (isPcView && pcPortalStage) {
      if (dualPhonesStage) {
        dualPhonesStage.hidden = true;
        dualPhonesStage.innerHTML = '';
      }
      deviceFrame.hidden = true;
      Store.state.user.loggedIn = true;
      Store.state.user.role = 'manager';
      pcPortalStage.hidden = false;
      pcPortalStage.innerHTML = Responder.renderPcPortal(Store.state);
      mountActiveMaps(Store.state);
      syncFromServer(true);
    } else {
      if (dualPhonesStage) {
        dualPhonesStage.hidden = true;
        dualPhonesStage.innerHTML = '';
      }
      if (pcPortalStage) {
        pcPortalStage.hidden = true;
        pcPortalStage.innerHTML = '';
      }
      deviceFrame.hidden = false;
    }
    syncPresenterUI();
  }

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function toast() {
    // Visual toast notifications disabled to keep mobile screens clean without popup bars.
  }

  function openModal(html) {
    modalRoot.innerHTML = `<div class="modal-sheet" role="dialog" aria-modal="true">${html}</div>`;
    modalRoot.hidden = false;
  }

  function closeModal() {
    modalRoot.hidden = true;
    modalRoot.innerHTML = '';
  }

  function lockSessionIfConfigured() {
    const st = Store.state;
    if (st.user.loggedIn && st.security.lockType !== 'none') {
      st.security.locked = true;
      st.security.unlockInput = '';
      st.security.unlockPattern = [];
      st.security.lockError = '';
    }
  }

  function applyLoggedInUserAccount(acc, announceShift = false) {
    const st = Store.state;
    const prevBand = st.ageGate.selectedAge;
    st.user.id = acc.id || '';
    st.user.loggedIn = true;
    st.user.role = acc.role || 'user';
    st.user.name = acc.name || 'Maya Sharma';
    st.user.email = acc.email || '';
    st.user.dob = acc.dob || '';
    st.user.aadhaarMasked = acc.aadhaarMasked || Store.maskAadhaar(acc.aadhaar || '');
    st.user.govtId = acc.govtId || '';
    st.security.locked = false;

    if (st.user.role === 'user' && st.user.dob) {
      const age = Store.computeAgeFromDob(st.user.dob);
      const nextBand = Store.ageBandForAge(age);
      st.ageGate.selectedAge = nextBand;
      if (announceShift && prevBand && prevBand !== nextBand) {
        const tierName = nextBand === '3-10' ? 'Child (3–10)' : nextBand === '11-17' ? 'Teenager (11–17)' : 'Adult (18+)';
        toast(`Age is now ${age} — automatically transferred to ${tierName} interface`);
      }
    }
    Store.persistAll();
  }

  function openWorkspaceForRole() {
    const st = Store.state;
    st.history = [];
    if (Store.isManager()) {
      navigate('responder-dashboard', false);
      return;
    }
    if (st.user.loggedIn && st.user.dob) {
      const age = Store.computeAgeFromDob(st.user.dob);
      const band = Store.ageBandForAge(age);
      st.ageGate.selectedAge = band;
      if (band === '3-10') {
        navigate('child-flow', false);
        return;
      }
    }
    navigate('home', false);
  }

  function unlockDisguiseOrOpen() {
    const st = Store.state;
    if (st.security.lockType !== 'none' && st.security.locked) {
      st.security.unlockInput = '';
      st.security.unlockPattern = [];
      st.security.lockError = '';
      navigate('app-lock', false);
    } else {
      openWorkspaceForRole();
      toast('Unlocked SafeBridge');
    }
  }

  function recordRecentApp(id) {
    const list = Store.state.phone.recentApps;
    const idx = list.indexOf(id);
    if (idx >= 0) list.splice(idx, 1);
    list.unshift(id);
  }

  function navigate(screen, pushHistory = true) {
    const st = Store.state;
    if (screen.startsWith('responder-') && screen !== 'responder-chat' && !Store.isManager()) {
      toast('Response Center is available only for Manager accounts');
      return;
    }
    if (screen === 'play-store') {
      recordRecentApp('playstore');
    } else if (screen !== 'phone-home' && screen !== 'phone-recents') {
      recordRecentApp('safebridge');
    }
    if (screen === 'phone-home') {
      lockSessionIfConfigured();
    }
    if (screen !== 'disguise-music' && st.utilities.music.playing) {
      st.utilities.music.playing = false;
      window.SafeBridgeAudio.stopMusic();
    }
    if (screen.startsWith('disguise-') && screen !== 'disguise-settings') {
      st.disguise.clockTitleTaps = 0;
      st.disguise.gestureCount = 0;
      st.disguise.holdCount = 0;
    }
    if (pushHistory && st.screen !== screen) {
      st.history.push(st.screen);
    }
    st.screen = screen;
    closeModal();
    window.SafeBridgeAudio.stop();
    render();
  }

  function goBack() {
    const st = Store.state;
    if (st.screen === 'specific-route' && st.specific.step === 2) {
      st.specific.step = 1;
      render();
      return;
    }
    if (st.screen === 'authority-flow' && st.authority.step === 2) {
      st.authority.step = 1;
      render();
      return;
    }
    if (st.screen === 'someone-else' && st.ageGate.selectedAge === '11-17' && (st.someoneElse.teenView === 'report' || st.someoneElse.teenView === 'submitted')) {
      st.someoneElse.teenView = 'menu';
      render();
      return;
    }
    if (st.screen === 'someone-else' && st.someoneElse.step > 1) {
      st.someoneElse.step -= 1;
      render();
      return;
    }
    if (st.screen === 'child-flow' && st.ageGate.selectedAge === '3-10') {
      st.ageGate.selectedAge = null;
      st.history = st.history.filter(s => s !== 'child-flow' && s !== 'child-emergency' && s !== 'age-gate');
      navigate('age-gate', false);
      return;
    }
    if (st.screen === 'home' && st.ageGate.selectedAge === '11-17') {
      st.ageGate.selectedAge = null;
      st.history = [];
      navigate('age-gate', false);
      return;
    }
    const prev = st.history.pop();
    navigate(prev || 'home', false);
  }

  function startEmergencyFlow({ silent = false, routeTitle = 'Emergency Support', partner = 'Verified Emergency Support Desk — Prototype', forSomeoneElse = null } = {}) {
    const st = Store.state;
    const newId = genRefId();
    st.emergency.active = true;
    st.emergency.refId = newId;
    st.emergency.silentMode = silent;
    st.emergency.routeTitle = routeTitle;
    st.emergency.partner = partner;
    st.emergency.forSomeoneElse = forSomeoneElse;
    st.emergency.connectStage = 1;
    st.emergency.lastUpdateTime = 'Just now';
    if (silent) {
      st.communication.cannotReceive = true;
      st.communication.safeTime = 'Only when I initiate contact';
    }
    submitLiveCaseToServer({
      id: newId,
      category: forSomeoneElse ? `${routeTitle} (${forSomeoneElse})` : routeTitle,
      priority: 'Immediate',
      status: 'Awaiting response',
      isActiveEmergency: true
    });
    navigate('emergency-connecting');
    clearTimeout(emergencyTimer);
    emergencyTimer = setTimeout(() => {
      if (Store.state.screen === 'emergency-connecting') {
        Store.state.emergency.connectStage = 2;
        render();
        emergencyTimer = setTimeout(() => {
          if (Store.state.screen === 'emergency-connecting') {
            Store.state.emergency.connectStage = 4;
            render();
          }
        }, 1000);
      }
    }, 850);
  }

  function renderHeader(st) {
    if (
      Store.isShelllessScreen() ||
      (st.ageGate.selectedAge === '11-17' && !Store.isManager()) ||
      st.screen === 'home' ||
      st.screen === 'play-store' ||
      st.screen === 'age-gate' ||
      st.screen === 'child-flow' ||
      st.screen === 'child-call' ||
      st.screen === 'child-emergency' ||
      st.screen === 'immediate-help' ||
      st.screen === 'app-lock'
    ) {
      return '';
    }
    const isChild = st.screen === 'child-flow' || st.screen === 'child-emergency';
    const isResponder = st.screen.startsWith('responder-');
    const isEmergency = Store.isEmergencyScreen();
    const isManager = Store.isManager();
    const activeDisguise = Store.getActiveDisguiseMode();

    let headerCls = 'app-header';
    if (isChild) headerCls += ' child-header';
    else if (isResponder || isManager) headerCls += ' responder-header';
    else if (isEmergency) headerCls += ' emergency-header';

    const screenLabels = {
      'login': 'Account',
      'immediate-help': 'Immediate Help',
      'emergency-connecting': 'Emergency Support',
      'request-status': 'Request Status',
      'post-emergency-case': 'Continued Support',
      'specific-help': 'Specific Help',
      'specific-route': 'Guided Route',
      'authority-flow': 'Independent Support',
      'child-flow': 'Safe Helper',
      'child-emergency': 'Child Protection',
      'someone-else': 'Help Someone Else',
      'safe-communication': 'Safe Contact',
      'trusted-contacts': 'Trusted Contacts',
      'rights': 'Know Your Rights',
      'profile': isManager ? 'Manager Profile' : 'Profile & Settings',
      'disguise-settings': 'Disguise & Access',
      'security-settings': 'App Lock & Security',
      'responder-chat': 'Support Guide',
      'responder-dashboard': 'Manager Center',
      'responder-people': 'Person Profiles',
      'responder-person': 'Person History',
      'responder-case': 'Case Review',
      'responder-escalation': 'Escalation'
    };

    const backTargetAction = isResponder && st.screen === 'responder-dashboard' ? 'data-nav="phone-home"' : 'data-action="go-back"';

    return `
      <header class="${headerCls}">
        <button type="button" class="back-btn" ${backTargetAction}>
          ${I.chevronLeft} <span>${isResponder && st.screen === 'responder-dashboard' ? 'Phone' : 'Back'}</span>
        </button>
        <div style="font-weight:700;font-size:14.5px;color:var(--ink-primary);">${esc(screenLabels[st.screen] || DATA.brand.name)}</div>
        ${st.user.loggedIn && st.security.lockType !== 'none'
          ? `<button type="button" class="icon-pill-btn" data-action="lock-and-test" title="Lock app">${I.lock}</button>`
          : '<span style="width:38px;"></span>'}
      </header>
    `;
  }

  function renderFooter(st) {
    if (Store.isShelllessScreen() || st.screen === 'play-store' || st.screen === 'age-gate' || st.screen === 'app-lock' || st.screen === 'login') {
      return '';
    }
    if (Store.isManager()) {
      const mActive = (id) => {
        if (id === 'queue' && (st.screen === 'responder-dashboard' || st.screen === 'responder-case')) return 'active';
        if (id === 'people' && (st.screen === 'responder-people' || st.screen === 'responder-person')) return 'active';
        if (id === 'esc' && st.screen === 'responder-escalation') return 'active';
        if (id === 'sec' && (st.screen === 'profile' || st.screen === 'security-settings')) return 'active';
        return '';
      };
      return `
        <nav class="manager-bottom-nav" aria-label="Manager navigation">
          <button type="button" class="nav-item ${mActive('queue')}" data-nav="responder-dashboard">${I.folder}<span>Queue</span></button>
          <button type="button" class="nav-item ${mActive('people')}" data-nav="responder-people">${I.users}<span>People</span></button>
          <button type="button" class="nav-item ${mActive('esc')}" data-nav="responder-escalation">${I.alert}<span>Escalations</span></button>
          <button type="button" class="nav-item ${mActive('sec')}" data-nav="profile">${I.lock}<span>Security</span></button>
        </nav>
      `;
    }

    if (
      (st.ageGate.selectedAge === '11-17' && !Store.isManager()) ||
      ((st.screen === 'child-flow' || st.screen === 'child-emergency' || st.screen === 'child-call') &&
      (!st.ageGate.selectedAge || st.ageGate.selectedAge === '3-10'))
    ) {
      return '';
    }

    if (Store.isEmergencyScreen()) {
      return `
        <footer class="emergency-footer">
          <div class="emergency-footer-text">
            <span class="pulse-dot ${st.emergency.active ? 'urgent' : ''}"></span>
            <span>${st.emergency.active ? `Active: ${esc(st.emergency.refId)}` : 'Focused assistance mode'}</span>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" data-nav="home">Home</button>
        </footer>
      `;
    }

    const activeTab = (id) => {
      if (id === 'home' && st.screen === 'home') return 'active';
      if (id === 'rights' && st.screen === 'rights') return 'active';
      if (id === 'profile' && (st.screen === 'profile' || st.screen === 'trusted-contacts' || st.screen === 'disguise-settings' || st.screen === 'security-settings')) return 'active';
      if (id === 'safe-communication' && st.screen === 'safe-communication') return 'active';
      if (id === 'login' && st.screen === 'login') return 'active';
      return '';
    };

    if (st.user.loggedIn) {
      return `
        <nav class="bottom-nav" style="grid-template-columns:repeat(3,1fr);" aria-label="Main navigation">
          <button type="button" class="nav-item ${activeTab('home')}" data-nav="home">${I.home}<span>${esc(Store.t('navHome'))}</span></button>
          <button type="button" class="nav-item ${st.screen === 'disguise-settings' ? 'active' : ''}" data-nav="disguise-settings">${I.shield}<span>Disguise</span></button>
          <button type="button" class="nav-item ${activeTab('profile')}" data-nav="profile">${I.user}<span>${esc(Store.t('navProfile'))}</span></button>
        </nav>
      `;
    }

    return `
      <nav class="bottom-nav" style="grid-template-columns:repeat(2,1fr);" aria-label="Main navigation">
        <button type="button" class="nav-item ${activeTab('home')}" data-nav="home">${I.home}<span>${esc(Store.t('navHome'))}</span></button>
        <button type="button" class="nav-item ${activeTab('login')}" data-nav="login">${I.user}<span>${esc(Store.t('navSignIn'))}</span></button>
      </nav>
    `;
  }

  function renderScreenBody(st) {
    switch (st.screen) {
      case 'phone-home': return PhoneDisguise.renderPhoneHome(st);
      case 'phone-recents': return PhoneDisguise.renderPhoneRecents(st);
      case 'play-store': return PhoneDisguise.renderPlayStore(st);
      case 'age-gate': return PhoneDisguise.renderAgeGate(st);
      case 'app-lock': return PhoneDisguise.renderAppLock(st);
      case 'security-settings': return PhoneDisguise.renderSecuritySettings(st);
      case 'disguise-settings': return PhoneDisguise.renderDisguiseSettings(st);
      case 'disguise-clock': return PhoneDisguise.renderDisguiseClock(st);
      case 'disguise-calendar': return PhoneDisguise.renderDisguiseCalendar(st);
      case 'disguise-music': return PhoneDisguise.renderDisguiseMusic(st);
      case 'disguise-calculator': return PhoneDisguise.renderDisguiseCalculator(st);
      case 'home': return Seeker.renderHome(st);
      case 'login': return Seeker.renderLogin(st);
      case 'immediate-help': return Seeker.renderImmediateHelp(st);
      case 'emergency-connecting': return Seeker.renderEmergencyConnecting(st);
      case 'request-status': return Seeker.renderRequestStatus(st);
      case 'post-emergency-case': return Seeker.renderPostEmergencyCase(st);
      case 'specific-help': return Seeker.renderSpecificHelp(st);
      case 'specific-route': return Seeker.renderSpecificRoute(st);
      case 'authority-flow': return Seeker.renderAuthorityFlow(st);
      case 'someone-else': return Seeker.renderSomeoneElse(st);
      case 'safe-communication': return Seeker.renderSafeCommunication(st);
      case 'child-flow': return ChildAcc.renderChildFlow(st);
      case 'child-call': return ChildAcc.renderChildCall(st);
      case 'child-emergency': return ChildAcc.renderChildEmergency(st);
      case 'trusted-contacts': return ChildAcc.renderTrustedContacts(st);
      case 'rights': return ChildAcc.renderRights(st);
      case 'profile': return ChildAcc.renderProfile(st);
      case 'responder-chat': return ChildAcc.renderResponderChat(st);
      case 'responder-dashboard': return Responder.renderDashboard(st);
      case 'responder-people': return Responder.renderPeopleList(st);
      case 'responder-person': return Responder.renderPersonProfile(st);
      case 'responder-case': return Responder.renderCaseDetail(st);
      case 'responder-escalation': return Responder.renderEscalation(st);
      default: return Seeker.renderHome(st);
    }
  }

  function syncPresenterUI() {
    const st = Store.state;
    deviceFrame.classList.toggle('a11y-large', st.largeText);
    deviceFrame.classList.toggle('a11y-contrast', st.highContrast);
    studioShell.classList.toggle('clean-frame', st.cleanFrame);
    studioShell.classList.toggle('embed-mode', isEmbedMode);

    const netPill = document.getElementById('sb-net-pill');
    if (netPill) {
      netPill.textContent = st.connectionLost ? 'No Signal' : '5G';
      netPill.classList.toggle('offline', st.connectionLost);
    }

    const statusBar = document.querySelector('.device-statusbar');
    if (statusBar) {
      statusBar.style.display = st.screen === 'phone-home' ? 'none' : 'flex';
    }
    const sbClock = document.getElementById('sb-clock');
    if (sbClock) {
      sbClock.textContent = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    }
    const authBtn = document.getElementById('toggle-auth-btn');
    if (authBtn) {
      authBtn.textContent = st.user.loggedIn ? 'Auth: Signed in' : 'Auth: Signed out';
      authBtn.classList.toggle('active', st.user.loggedIn);
    }
    const connBtn = document.getElementById('toggle-conn-btn');
    if (connBtn) {
      connBtn.textContent = st.connectionLost ? 'Network: Dropped' : 'Network: Online';
      connBtn.classList.toggle('warn', st.connectionLost);
    }
    const restoreBtn = document.getElementById('restore-presenter-btn');
    if (restoreBtn) {
      restoreBtn.hidden = isEmbedMode || isDualView || st.demoMode === 'user' || st.demoMode === 'manager' || !st.cleanFrame;
    }
  }

  function renderPhoneSysNav(st) {
    if (!phoneSysNav) return;
    const isWallpaper = st.screen === 'phone-home';
    const isDark = ['disguise-clock', 'disguise-music', 'disguise-calculator', 'phone-recents'].includes(st.screen);
    phoneSysNav.className = 'phone-sysnav' + (isWallpaper ? ' on-wallpaper' : (isDark ? ' dark' : ''));
    phoneSysNav.innerHTML = `
      <button type="button" class="sysnav-btn" data-action="sys-recents" aria-label="Recent apps">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
          <line x1="6" y1="5" x2="6" y2="19"/><line x1="12" y1="5" x2="12" y2="19"/><line x1="18" y1="5" x2="18" y2="19"/>
        </svg>
      </button>
      <button type="button" class="sysnav-btn" data-action="sys-home" aria-label="Phone Home">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1">
          <rect x="5.5" y="5.5" width="13" height="13" rx="4.5"/>
        </svg>
      </button>
      <button type="button" class="sysnav-btn" data-action="sys-back" aria-label="Phone Back">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
      </button>
    `;
  }

  function render() {
    const st = Store.state;
    const prevScroll = appRoot.querySelector('.screen-scroll, .playstore-scroll, .clock-body, .recents-shell');
    const keepScroll = st.screen === lastRenderedScreen && prevScroll;
    const savedScrollTop = keepScroll ? prevScroll.scrollTop : 0;

    appRoot.innerHTML = `
      ${renderHeader(st)}
      ${renderScreenBody(st)}
      ${renderFooter(st)}
    `;

    if (keepScroll && savedScrollTop > 0) {
      const nextScroll = appRoot.querySelector('.screen-scroll, .playstore-scroll, .clock-body, .recents-shell');
      if (nextScroll) nextScroll.scrollTop = savedScrollTop;
    }
    lastRenderedScreen = st.screen;

    renderPhoneSysNav(st);
    syncPresenterUI();
    mountActiveMaps(st);
    if (st.screen === 'responder-dashboard' || st.screen === 'responder-case') {
      startManagerLocationWatch();
    }
  }

  function openStoryboard() {
    const snapshot = JSON.parse(JSON.stringify(Store.state));
    const shots = [
      { title: '1. Phone Home Screen (Installed App & Play Store)', setup: s => { s.screen = 'phone-home'; s.user.loggedIn = false; s.phone.appInstalled = true; } },
      { title: '2. Phone Recent Apps (Disguised / Locked Card)', setup: s => { s.screen = 'phone-recents'; s.user.loggedIn = true; s.user.role = 'user'; s.disguise.mode = 'clock'; s.phone.recentApps = ['safebridge', 'playstore']; } },
      { title: '3. Play Store (Uninstall / Install SafeBridge)', setup: s => { s.screen = 'play-store'; s.phone.appInstalled = true; } },
      { title: '4. Guest Visual Age Identification', setup: s => { s.screen = 'age-gate'; s.user.loggedIn = false; } },
      { title: '5. User Interface — Home (No Response Center)', setup: s => { s.screen = 'home'; s.user.loggedIn = true; s.user.role = 'user'; s.emergency.active = false; } },
      { title: '6. Role Login (User vs Manager)', setup: s => { s.screen = 'login'; s.loginDraftRole = 'manager'; } },
      { title: '7. App Lock Setup (PIN 4/6, Pattern, Password)', setup: s => { s.screen = 'security-settings'; s.user.loggedIn = true; s.security.setupType = 'pattern'; s.security.setupPattern = [0,1,2,4,6]; } },
      { title: '8. App Lock Gate on Reopen (Pattern / PIN / Password)', setup: s => { s.screen = 'app-lock'; s.user.loggedIn = true; s.security.lockType = 'pin4'; s.security.unlockInput = '12'; } },
      { title: '9. Adaptive Disguise Settings (User Only)', setup: s => { s.screen = 'disguise-settings'; s.user.loggedIn = true; s.user.role = 'user'; s.disguise.mode = 'clock'; s.disguise.trigger = 'star'; } },
      { title: '10. Working Clock Disguise (Tap ☆ to Unlock)', setup: s => { s.screen = 'disguise-clock'; s.user.loggedIn = true; s.user.role = 'user'; s.disguise.mode = 'clock'; } },
      { title: '11. Working Calendar Disguise', setup: s => { s.screen = 'disguise-calendar'; s.user.loggedIn = true; s.user.role = 'user'; s.disguise.mode = 'calendar'; } },
      { title: '12. I Need Help (No Forms First)', setup: s => { s.screen = 'immediate-help'; } },
      { title: '13. Emergency Connecting (Simulated)', setup: s => { s.screen = 'emergency-connecting'; s.emergency.active = true; s.emergency.connectStage = 4; } },
      { title: '14. Persistent Status (Connection Dropped)', setup: s => { s.screen = 'request-status'; s.emergency.active = true; s.connectionLost = true; } },
      { title: '15. Post-Emergency Case Creation', setup: s => { s.screen = 'post-emergency-case'; } },
      { title: '16. Specific Help Categories', setup: s => { s.screen = 'specific-help'; s.connectionLost = false; } },
      { title: '17. Specific Assistance Routing', setup: s => { s.screen = 'specific-route'; s.specific.categoryId = 'domestic'; s.specific.selectedQuestion = 'I need a safe place to go right now'; s.specific.step = 2; } },
      { title: '18. Authority / Police-Related Support', setup: s => { s.screen = 'authority-flow'; s.authority.selectedSituation = 'I am being prevented from leaving'; s.authority.step = 2; } },
      { title: '19. Child Protection (Age 5+ Friendly)', setup: s => { s.screen = 'child-flow'; } },
      { title: '20. Child Emergency Connection', setup: s => { s.screen = 'child-emergency'; s.child.connected = true; } },
      { title: '21. Someone Else Needs Help', setup: s => { s.screen = 'someone-else'; s.someoneElse.step = 2; s.someoneElse.who = 'A child'; } },
      { title: '22. Safe Communication Preferences', setup: s => { s.screen = 'safe-communication'; } },
      { title: '23. Trusted Contacts', setup: s => { s.screen = 'trusted-contacts'; } },
      { title: '24. Know Your Rights', setup: s => { s.screen = 'rights'; s.rightsExpandedId = 'police-interaction'; } },
      { title: '25. Manager Interface — Response Center', setup: s => { s.screen = 'responder-dashboard'; s.user.loggedIn = true; s.user.role = 'manager'; s.user.name = 'A. Nair'; } },
      { title: '26. Manager Interface — Person Profile & Repeat Cases', setup: s => { s.screen = 'responder-person'; s.user.loggedIn = true; s.user.role = 'manager'; s.responder.selectedPersonId = 'USR-2041'; } },
      { title: '27. Manager Interface — Case Review', setup: s => { s.screen = 'responder-case'; s.user.loggedIn = true; s.user.role = 'manager'; s.responder.selectedCaseId = 'SB-4P12'; } },
      { title: '28. Manager Interface — Accountability & Escalation', setup: s => { s.screen = 'responder-escalation'; s.user.loggedIn = true; s.user.role = 'manager'; s.responder.selectedCaseId = 'SB-7X42'; } }
    ];

    const cardsHtml = shots.map(shot => {
      Store.reset(false);
      shot.setup(Store.state);
      const st = Store.state;
      return `
        <div class="sb-shot-card">
          <div class="sb-shot-label">${esc(shot.title)}</div>
          <div class="sb-mini-frame">
            ${renderHeader(st)}
            ${renderScreenBody(st)}
            ${renderFooter(st)}
          </div>
        </div>
      `;
    }).join('');

    Store.state = snapshot;
    render();

    storyboardView.innerHTML = `
      <div class="storyboard-header">
        <div>
          <h1 style="margin:0;font-family:var(--font-display);font-size:24px;">SafeBridge — Competition Prototype Screens</h1>
          <p style="margin:4px 0 0;color:var(--ink-secondary);font-size:14px;">Guided help when you need it. · Simulated prototype screens for live demo &amp; PDF export</p>
        </div>
        <div class="storyboard-toolbar" style="display:flex;gap:8px;">
          <button type="button" class="btn btn-secondary btn-sm" id="sb-back-btn">Back to Interactive App</button>
          <button type="button" class="btn btn-primary btn-sm" id="sb-print-btn">Print / Save as prototype.pdf</button>
        </div>
      </div>
      <div class="storyboard-grid">${cardsHtml}</div>
    `;

    studioShell.hidden = true;
    storyboardView.hidden = false;

    document.getElementById('sb-back-btn').onclick = () => {
      storyboardView.hidden = true;
      studioShell.hidden = false;
    };
    document.getElementById('sb-print-btn').onclick = () => window.print();
  }

  function runFlow(flow) {
    if (isDualView || isPcView) setDisplayMode('single');
    const st = Store.state;
    if (flow === 'PHONE') {
      Store.reset(true);
      navigate('phone-home', false);
      toast('Phone Home: Tap SafeBridge or Play Store');
    } else if (flow === 'AGE') {
      Store.reset(true);
      navigate('age-gate');
      toast('Guest Entry: Visual age identification');
    } else if (flow === 'LOCK') {
      Store.reset(true);
      st.user.loggedIn = true;
      st.user.role = 'user';
      navigate('security-settings');
      toast('Set a 4/6-digit PIN, Pattern, or Password lock');
    } else if (flow === 'DISGUISE') {
      Store.reset(true);
      st.user.loggedIn = true;
      st.user.role = 'user';
      if (st.disguise.mode === 'none') st.disguise.mode = 'clock';
      navigate('disguise-settings');
      toast('User Role: Configure Adaptive Disguise');
    } else if (flow === 'MANAGER') {
      Store.reset(true);
      st.user.loggedIn = true;
      st.user.role = 'manager';
      st.user.name = 'A. Nair';
      navigate('responder-dashboard', false);
      toast('Manager Role: Dedicated Response Center interface');
    } else if (flow === 'A') {
      Store.reset(true);
      navigate('immediate-help');
      toast('Flow A: Tap "Get help now" → Status → Drop connection → Case creation');
    } else if (flow === 'B') {
      Store.reset(true);
      st.specific.categoryId = 'domestic';
      st.specific.step = 1;
      navigate('specific-route');
      toast('Flow B: Domestic violence guided options → Route');
    } else if (flow === 'C') {
      Store.reset(true);
      st.authority.step = 1;
      navigate('authority-flow');
      toast('Flow C: Authority / police-related independent pathway');
    } else if (flow === 'D') {
      Store.reset(true);
      navigate('child-flow');
      toast('Flow D: Child-friendly interface (ages 5+, audio-guided)');
    } else if (flow === 'E') {
      Store.reset(true);
      st.someoneElse.step = 1;
      navigate('someone-else');
      toast('Flow E: Helping someone else → Child → Immediate danger');
    } else if (flow === 'F') {
      Store.reset(true);
      st.user.loggedIn = true;
      st.user.role = 'manager';
      st.user.name = 'A. Nair';
      st.responder.selectedPersonId = 'USR-2041';
      navigate('responder-person', false);
      toast('Flow F: Manager viewing Maya Sharma repeat-case history');
    }
  }

  // Event Delegation
  document.addEventListener('click', (e) => {
    const navEl = e.target.closest('[data-nav]');
    if (navEl) {
      const target = navEl.getAttribute('data-nav');
      if (target === 'home') Store.state.history = [];
      navigate(target, target !== 'home');
      return;
    }

    const flowEl = e.target.closest('[data-flow]');
    if (flowEl) {
      runFlow(flowEl.getAttribute('data-flow'));
      return;
    }

    const actEl = e.target.closest('[data-action]');
    if (!actEl) return;

    const action = actEl.getAttribute('data-action');
    const st = Store.state;

    switch (action) {
      case 'go-back':
        goBack();
        break;
      case 'sys-home':
        if (st.childCall.active) endChildVoiceCall(null);
        stopUserLocationWatch();
        lockSessionIfConfigured();
        navigate('phone-home', false);
        break;
      case 'sys-recents':
        if (st.screen === 'phone-recents') {
          navigate(st.phone.beforeRecentsScreen || 'phone-home', false);
          break;
        }
        st.phone.beforeRecentsScreen = st.screen;
        lockSessionIfConfigured();
        navigate('phone-recents', false);
        break;
      case 'sys-back': {
        if (!modalRoot.hidden) {
          closeModal();
          break;
        }
        if (st.screen === 'phone-recents') {
          const prev = st.phone.beforeRecentsScreen || 'phone-home';
          if (prev === 'phone-home') navigate('phone-home', false);
          else if (st.user.loggedIn && st.security.lockType !== 'none' && st.security.locked) {
            if (Store.getActiveDisguiseMode() !== 'none') navigate(`disguise-${Store.getActiveDisguiseMode()}`, false);
            else navigate('app-lock', false);
          } else {
            navigate(prev, false);
          }
          break;
        }
        if (st.screen === 'phone-home') break;
        if (st.screen === 'child-call') {
          endChildVoiceCall();
          break;
        }
        if (st.screen === 'child-emergency') {
          stopUserLocationWatch();
          navigate('child-flow', false);
          break;
        }
        if (st.screen === 'home' && !st.user.loggedIn) {
          st.ageGate.selectedAge = null;
          st.history = [];
          navigate('age-gate', false);
          break;
        }
        if (st.screen === 'child-flow' && !st.user.loggedIn) {
          st.ageGate.selectedAge = null;
          st.history = [];
          navigate('age-gate', false);
          break;
        }
        const appRoots = ['home', 'child-flow', 'age-gate', 'responder-dashboard', 'play-store', 'app-lock', 'disguise-clock', 'disguise-calendar', 'disguise-music', 'disguise-calculator'];
        if (appRoots.includes(st.screen) || st.history.length === 0) {
          lockSessionIfConfigured();
          navigate('phone-home', false);
        } else {
          goBack();
        }
        break;
      }
      case 'open-recent-app': {
        const appId = actEl.getAttribute('data-id');
        if (appId === 'playstore') {
          navigate('play-store', false);
          break;
        }
        const mode = Store.getActiveDisguiseMode();
        if (mode !== 'none') {
          st.disguise.clockTitleTaps = 0;
          navigate(`disguise-${mode}`, false);
        } else if (!st.user.loggedIn) {
          navigate(st.ageGate.selectedAge ? 'home' : 'age-gate', false);
        } else if (st.security.lockType !== 'none' && st.security.locked) {
          st.security.unlockInput = '';
          st.security.unlockPattern = [];
          st.security.lockError = '';
          navigate('app-lock', false);
        } else {
          openWorkspaceForRole();
        }
        break;
      }
      case 'close-recent-app': {
        const appId = actEl.getAttribute('data-id');
        st.phone.recentApps = st.phone.recentApps.filter(x => x !== appId);
        render();
        break;
      }
      case 'close-all-recents':
        st.phone.recentApps = [];
        navigate('phone-home', false);
        break;
      case 'mode-phone':
        if (isDualView || isPcView) setDisplayMode('single');
        navigate('phone-home', false);
        break;
      case 'mode-seeker':
        if (isDualView || isPcView) setDisplayMode('single');
        if (st.user.loggedIn && st.user.role === 'manager') {
          st.user.role = 'user';
          st.user.name = 'Maya Sharma';
        }
        navigate('home', false);
        break;
      case 'launch-installed-app': {
        const mode = Store.getActiveDisguiseMode();
        if (mode !== 'none') {
          st.disguise.clockTitleTaps = 0;
          navigate(`disguise-${mode}`);
        } else if (!st.user.loggedIn) {
          navigate('age-gate');
        } else if (st.security.lockType !== 'none' && st.security.locked) {
          st.security.unlockInput = '';
          st.security.unlockPattern = [];
          st.security.lockError = '';
          navigate('app-lock', false);
        } else {
          openWorkspaceForRole();
        }
        break;
      }
      case 'ps-uninstall':
        st.phone.appInstalled = false;
        st.phone.recentApps = st.phone.recentApps.filter(x => x !== 'safebridge');
        render();
        toast('SafeBridge uninstalled from Phone Home (Simulated)');
        break;
      case 'ps-install': {
        if (st.phone.installing) return;
        st.phone.installing = true;
        st.phone.installProgress = 25;
        render();
        const t1 = setInterval(() => {
          if (!Store.state.phone.installing) { clearInterval(t1); return; }
          Store.state.phone.installProgress += 25;
          if (Store.state.phone.installProgress >= 100) {
            clearInterval(t1);
            Store.state.phone.installing = false;
            Store.state.phone.appInstalled = true;
            toast('SafeBridge installed on Phone Home');
          }
          render();
        }, 260);
        break;
      }
      case 'select-age-group': {
        const age = actEl.getAttribute('data-age');
        st.ageGate.selectedAge = age;
        st.ageGate.simplifiedMode = false;
        if (age === '3-10') {
          navigate('child-flow');
        } else {
          navigate('home');
        }
        break;
      }
      case 'age-help-now':
        navigate('immediate-help');
        break;
      case 'show-full-home':
        st.ageGate.simplifiedMode = false;
        st.ageGate.selectedAge = '18+';
        render();
        break;
      case 'set-disguise-mode': {
        const m = actEl.getAttribute('data-mode');
        st.disguise.mode = m;
        if (m === 'calculator') st.disguise.trigger = 'code1122';
        else if (st.disguise.trigger === 'code1122') st.disguise.trigger = 'star';
        Store.persistDisguise();
        render();
        toast(`Disguise saved: ${m === 'none' ? 'Standard SafeBridge' : m}`);
        break;
      }
      case 'set-disguise-trigger':
        st.disguise.trigger = actEl.getAttribute('data-trigger');
        Store.persistDisguise();
        render();
        toast('Private access trigger saved');
        break;
      case 'preview-disguise':
        st.disguise.clockTitleTaps = 0;
        navigate(`disguise-${st.disguise.mode}`);
        break;
      case 'quick-hide-disguise': {
        lockSessionIfConfigured();
        const mode = Store.getActiveDisguiseMode();
        navigate(mode !== 'none' ? `disguise-${mode}` : 'phone-home', false);
        break;
      }
      case 'clock-tab':
        st.utilities.clock.tab = actEl.getAttribute('data-tab');
        render();
        break;
      case 'clock-toggle-alarm': {
        const al = st.utilities.clock.alarms.find(a => a.id === actEl.getAttribute('data-id'));
        if (al) al.enabled = !al.enabled;
        render();
        break;
      }
      case 'clock-timer-toggle':
        st.utilities.clock.timerRunning = !st.utilities.clock.timerRunning;
        render();
        break;
      case 'clock-timer-reset':
        st.utilities.clock.timerRunning = false;
        st.utilities.clock.timerLeft = st.utilities.clock.timerTotal;
        render();
        break;
      case 'clock-trigger-star':
        if (st.disguise.trigger === 'star') unlockDisguiseOrOpen();
        break;
      case 'clock-trigger-ampm':
        if (st.disguise.trigger === 'ampm') unlockDisguiseOrOpen();
        break;
      case 'clock-trigger-title':
      case 'cal-trigger-title':
      case 'music-trigger-title':
      case 'calc-trigger-title': {
        const needed = st.disguise.trigger === 'tap5' ? 5 : st.disguise.trigger === 'title3' ? 3 : 0;
        if (needed > 0) {
          st.disguise.clockTitleTaps += 1;
          if (st.disguise.clockTitleTaps >= needed) {
            st.disguise.clockTitleTaps = 0;
            unlockDisguiseOrOpen();
          }
        }
        break;
      }
      case 'clock-menu-hint':
        break;
      case 'cal-today': {
        const now = new Date();
        st.utilities.calendar.year = now.getFullYear();
        st.utilities.calendar.month = now.getMonth();
        st.utilities.calendar.selectedDay = now.getDate();
        render();
        break;
      }
      case 'cal-prev-month':
        if (st.utilities.calendar.month === 0) { st.utilities.calendar.month = 11; st.utilities.calendar.year -= 1; }
        else st.utilities.calendar.month -= 1;
        st.utilities.calendar.selectedDay = 1;
        render();
        break;
      case 'cal-next-month':
        if (st.utilities.calendar.month === 11) { st.utilities.calendar.month = 0; st.utilities.calendar.year += 1; }
        else st.utilities.calendar.month += 1;
        st.utilities.calendar.selectedDay = 1;
        render();
        break;
      case 'cal-pick-day':
        st.utilities.calendar.selectedDay = Number(actEl.getAttribute('data-day'));
        render();
        break;
      case 'cal-add-event': {
        const cal = st.utilities.calendar;
        const key = `${cal.year}-${String(cal.month + 1).padStart(2, '0')}-${String(cal.selectedDay).padStart(2, '0')}`;
        openModal(`
          <h2 class="section-title">New calendar reminder</h2>
          <input id="cal-ev-inp" class="input" type="text" placeholder="e.g., Library return · 4:00 PM" />
          <button type="button" class="btn btn-primary" data-action="cal-save-event" data-key="${key}">Save reminder</button>
          <button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button>
        `);
        break;
      }
      case 'cal-save-event': {
        const key = actEl.getAttribute('data-key');
        const txt = (document.getElementById('cal-ev-inp')?.value || '').trim();
        if (txt) {
          if (!st.utilities.calendar.events[key]) st.utilities.calendar.events[key] = [];
          st.utilities.calendar.events[key].push(txt);
          Store.persistAll();
          closeModal();
          render();
        }
        break;
      }
      case 'cal-trigger-star':
        if (st.disguise.trigger === 'star') unlockDisguiseOrOpen();
        break;
      case 'music-filter-lang': {
        const mu = st.utilities.music;
        mu.langFilter = actEl.getAttribute('data-lang') || 'All';
        if (mu.langFilter !== 'All') {
          const firstMatch = mu.tracks.findIndex(t => t.lang === mu.langFilter);
          if (firstMatch >= 0 && mu.tracks[mu.trackIndex].lang !== mu.langFilter) {
            mu.trackIndex = firstMatch;
            mu.elapsedSecs = 0;
            if (mu.playing) window.SafeBridgeAudio.startMusic(mu.tracks[mu.trackIndex]);
          }
        }
        render();
        break;
      }
      case 'music-toggle-play': {
        const mu = st.utilities.music;
        mu.playing = !mu.playing;
        if (mu.playing) {
          window.SafeBridgeAudio.startMusic(mu.tracks[mu.trackIndex]);
        } else {
          window.SafeBridgeAudio.stopMusic();
        }
        render();
        break;
      }
      case 'music-prev': {
        const mu = st.utilities.music;
        mu.trackIndex = (mu.trackIndex - 1 + mu.tracks.length) % mu.tracks.length;
        mu.elapsedSecs = 0;
        if (mu.playing) window.SafeBridgeAudio.startMusic(mu.tracks[mu.trackIndex]);
        render();
        break;
      }
      case 'music-next': {
        const mu = st.utilities.music;
        mu.trackIndex = (mu.trackIndex + 1) % mu.tracks.length;
        mu.elapsedSecs = 0;
        if (mu.playing) window.SafeBridgeAudio.startMusic(mu.tracks[mu.trackIndex]);
        render();
        break;
      }
      case 'music-pick': {
        const mu = st.utilities.music;
        mu.trackIndex = Number(actEl.getAttribute('data-idx'));
        mu.playing = true;
        mu.elapsedSecs = 0;
        window.SafeBridgeAudio.startMusic(mu.tracks[mu.trackIndex]);
        render();
        break;
      }
      case 'music-trigger-star':
        if (st.disguise.trigger === 'star') unlockDisguiseOrOpen();
        break;
      case 'calc-num': {
        const calc = st.utilities.calculator;
        const v = actEl.getAttribute('data-val');
        calc.rawSequence += v;
        if (calc.display === '0' || calc.display === 'Error' || calc.resetNext) {
          calc.display = v;
          calc.resetNext = false;
        } else {
          calc.display += v;
        }
        render();
        break;
      }
      case 'calc-dot': {
        const calc = st.utilities.calculator;
        if (calc.resetNext || calc.display === 'Error') {
          calc.display = '0.';
          calc.resetNext = false;
        } else if (!calc.display.includes('.')) {
          calc.display += '.';
        }
        render();
        break;
      }
      case 'calc-clear':
        st.utilities.calculator = { display: '0', expr: '', prev: null, op: null, resetNext: false, rawSequence: '' };
        render();
        break;
      case 'calc-backspace': {
        const calc = st.utilities.calculator;
        if (calc.resetNext || calc.display === 'Error' || calc.display.length <= 1) {
          calc.display = '0';
          calc.resetNext = false;
        } else {
          calc.display = calc.display.slice(0, -1) || '0';
        }
        render();
        break;
      }
      case 'calc-sign': {
        const calc = st.utilities.calculator;
        if (calc.display !== 'Error') {
          calc.display = String(Number(calc.display) * -1);
          render();
        }
        break;
      }
      case 'calc-pct': {
        const calc = st.utilities.calculator;
        if (calc.display !== 'Error') {
          calc.display = String(Number((Number(calc.display) / 100).toFixed(8)));
          render();
        }
        break;
      }
      case 'calc-op': {
        const calc = st.utilities.calculator;
        const symMap = { '+': '+', '-': '−', '*': '×', '/': '÷' };
        const nextOp = actEl.getAttribute('data-val');
        const curNum = Number(calc.display);
        if (calc.op && calc.prev !== null && !calc.resetNext && calc.display !== 'Error') {
          if (calc.op === '/' && curNum === 0) {
            calc.display = 'Error';
            calc.prev = null;
            calc.op = null;
            calc.expr = '';
            calc.resetNext = true;
            render();
            break;
          }
          const ops = { '+': calc.prev + curNum, '-': calc.prev - curNum, '*': calc.prev * curNum, '/': calc.prev / curNum };
          const res = Number((ops[calc.op] ?? curNum).toFixed(8));
          calc.prev = res;
          calc.display = String(res);
        } else {
          calc.prev = isNaN(curNum) ? 0 : curNum;
        }
        calc.op = nextOp;
        calc.expr = `${calc.prev} ${symMap[nextOp] || nextOp}`;
        calc.resetNext = true;
        render();
        break;
      }
      case 'calc-eq': {
        const calc = st.utilities.calculator;
        const symMap = { '+': '+', '-': '−', '*': '×', '/': '÷' };
        if (st.disguise.trigger === 'code1122' && calc.display === '1122') {
          calc.display = '0';
          calc.expr = '';
          unlockDisguiseOrOpen();
          break;
        }
        if (calc.op && calc.prev !== null) {
          const cur = Number(calc.display);
          calc.expr = `${calc.prev} ${symMap[calc.op] || calc.op} ${cur} =`;
          if (calc.op === '/' && cur === 0) {
            calc.display = 'Error';
          } else {
            const ops = { '+': calc.prev + cur, '-': calc.prev - cur, '*': calc.prev * cur, '/': calc.prev / cur };
            calc.display = String(Number((ops[calc.op] ?? cur).toFixed(8)));
          }
          calc.prev = null;
          calc.op = null;
          calc.resetNext = true;
        }
        render();
        break;
      }
      case 'calc-star':
        if (st.disguise.trigger === 'star' || st.disguise.trigger === 'code1122') {
          unlockDisguiseOrOpen();
        }
        break;
      case 'mode-child':
        if (isDualView || isPcView) setDisplayMode('single');
        navigate('child-flow');
        break;
      case 'mode-responder':
        if (isDualView || isPcView) setDisplayMode('single');
        st.user.loggedIn = true;
        st.user.role = 'manager';
        st.user.name = 'A. Nair';
        st.security.locked = false;
        Store.persistAll();
        navigate('responder-dashboard', false);
        toast('Switched to Manager Response Center');
        break;
      case 'view-single':
        setDisplayMode('single');
        break;
      case 'view-dual':
        setDisplayMode('dual');
        break;
      case 'view-pc':
        setDisplayMode('pc');
        break;
      case 'toggle-clean-frame':
        st.cleanFrame = !st.cleanFrame;
        syncPresenterUI();
        break;
      case 'open-storyboard':
        openStoryboard();
        break;
      case 'reset-demo':
        Store.reset(true);
        apiJson('/api/reset', { method: 'POST' }).then(() => {
          syncFromServer(true);
          if (isDualView) setDisplayMode('dual');
          else if (isPcView) setDisplayMode('pc');
        });
        render();
        toast('Prototype reset to initial state');
        break;
      case 'toggle-auth':
        st.user.loggedIn = !st.user.loggedIn;
        render();
        toast(st.user.loggedIn ? 'Signed in as Maya Sharma (Demo)' : 'Signed out — Emergency help still open');
        break;
      case 'toggle-connection':
        st.connectionLost = !st.connectionLost;
        render();
        toast(st.connectionLost ? 'Simulated connection dropped — request stays active' : 'Simulated connection restored');
        break;
      case 'toggle-large-text':
        st.largeText = !st.largeText;
        render();
        break;
      case 'toggle-contrast':
        st.highContrast = !st.highContrast;
        render();
        break;
      case 'select-login-role':
        st.loginDraftRole = actEl.getAttribute('data-role');
        st.loginDraft = { identifier: '', passcode: '', govtId: '' };
        render();
        break;
      case 'pick-demo-login': {
        const dRole = actEl.getAttribute('data-role') || 'user';
        st.loginDraftRole = dRole;
        st.loginDraft = {
          identifier: actEl.getAttribute('data-email') || '',
          passcode: '••••••••',
          govtId: actEl.getAttribute('data-govtid') || ''
        };
        render();
        break;
      }
      case 'login-submit': {
        const role = st.loginDraftRole || 'user';
        const identifier = (document.getElementById('login-email')?.value || '').trim();
        const passcode = (document.getElementById('login-pass')?.value || '').trim();
        const govtId = (document.getElementById('login-govtid')?.value || '').trim().toUpperCase();
        apiPostAccount({ action: 'login', role, identifier, passcode, govtId }).then((res) => {
          if (res && res.error) {
            toast(res.error);
            return;
          }
          let acc = res && res.account;
          if (!acc) {
            const list = (st.authDirectory && st.authDirectory.accounts) || [];
            acc = list.find(a => a.role === role && (a.email.toLowerCase() === identifier.toLowerCase() || a.name.toLowerCase() === identifier.toLowerCase()));
            if (!acc) {
              toast(`No ${role} account found matching "${identifier}"`);
              return;
            }
            if (role === 'manager' && (acc.govtId || '').toUpperCase() !== govtId) {
              toast('Government ID does not match this Manager account.');
              return;
            }
          } else {
            syncAccountsDirectory(false);
          }
          applyLoggedInUserAccount(acc, false);
          openWorkspaceForRole();
          if (acc.role === 'manager') {
            toast(`Signed in as Manager ${acc.name} (${acc.govtId})`);
          } else {
            const age = Store.computeAgeFromDob(acc.dob);
            const band = Store.ageBandForAge(age);
            const tierName = band === '3-10' ? 'Child Interface' : band === '11-17' ? 'Teenager Interface' : 'Adult Interface';
            toast(`Signed in as ${acc.name} (Age ${age}) → ${tierName}`);
          }
        });
        break;
      }
      case 'logout':
        st.user.loggedIn = false;
        st.user.role = 'user';
        st.user.dob = '';
        st.user.govtId = '';
        st.ageGate.selectedAge = null;
        st.security.locked = false;
        Store.persistAll();
        navigate('age-gate', false);
        toast('Signed out to Guest mode');
        break;
      case 'continue-guest':
        st.user.loggedIn = false;
        st.user.role = 'user';
        st.security.locked = false;
        Store.persistAll();
        navigate('home', false);
        toast('Continuing without login');
        break;
      case 'pre-reg-govt-open': {
        openModal(`
          <h2 class="section-title">1. Pre-Register Manager in System</h2>
          <p class="body-text" style="font-size:13px;">
            System authorizes the officer first and generates a unique Government ID needed for registration &amp; login.
          </p>
          <div class="field-group">
            <label class="field-label" for="gov-name">Full Name</label>
            <input id="gov-name" class="input" type="text" placeholder="e.g. R. Banerjee" />
          </div>
          <div class="field-group">
            <label class="field-label" for="gov-email">Official Email</label>
            <input id="gov-email" class="input" type="email" placeholder="officer@safebridge.gov.in" />
          </div>
          <div class="field-group">
            <label class="field-label" for="gov-aadhaar">Aadhaar Card ID (12 digits)</label>
            <input id="gov-aadhaar" class="input" type="text" maxlength="14" placeholder="1234-5678-9012" />
          </div>
          <div class="field-group">
            <label class="field-label" for="gov-dob">Date of Birth</label>
            <input id="gov-dob" class="input" type="date" value="1991-06-15" />
          </div>
          <button type="button" class="btn btn-primary" data-action="issue-govt-submit">Authorize &amp; Generate Govt ID</button>
          <button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button>
        `);
        break;
      }
      case 'issue-govt-submit': {
        const name = (document.getElementById('gov-name')?.value || '').trim();
        const email = (document.getElementById('gov-email')?.value || '').trim();
        const aadhaar = (document.getElementById('gov-aadhaar')?.value || '').trim();
        const dob = (document.getElementById('gov-dob')?.value || '').trim();
        apiPostAccount({ action: 'issue-govt-id', name, email, aadhaar, dob }).then((res) => {
          if (res && res.error) {
            toast(res.error);
            return;
          }
          let gid = res && res.govtId;
          if (!gid) {
            const d = aadhaar.replace(/\D/g, '');
            if (!name || !email || !dob || d.length !== 12) {
              toast('Name, Email, 12-digit Aadhaar ID, and Date of Birth are required.');
              return;
            }
            gid = `GOV-SB-${Math.floor(1000 + Math.random() * 9000)}`;
            st.authDirectory.govtIds.unshift({ govtId: gid, name, email, dob, aadhaarMasked: Store.maskAadhaar(aadhaar), claimed: false });
          } else {
            syncAccountsDirectory(true);
          }
          st.loginDraft = { identifier: email, passcode: '', govtId: gid };
          openModal(`
            <h2 class="section-title">Government ID Generated</h2>
            <div class="card card-tint-teal" style="text-align:center;padding:14px;">
              <div style="font-size:12px;color:var(--ink-secondary);">Unique System-Issued Government ID</div>
              <div style="font-size:22px;font-weight:800;color:var(--teal-primary);letter-spacing:0.06em;margin-top:4px;">${esc(gid)}</div>
              <div style="font-size:12px;color:var(--ink-secondary);margin-top:4px;">Assigned to ${esc(name)} · Aadhaar ${esc(Store.maskAadhaar(aadhaar))}</div>
            </div>
            <p class="body-text" style="font-size:13px;">Now use this Government ID to complete Manager Registration or log in.</p>
            <button type="button" class="btn btn-primary" data-action="create-account-open" data-prefill-name="${esc(name)}" data-prefill-email="${esc(email)}" data-prefill-aadhaar="${esc(aadhaar)}" data-prefill-dob="${esc(dob)}" data-prefill-govtid="${esc(gid)}">2. Continue to Create Manager Account</button>
            <button type="button" class="btn btn-ghost" data-action="close-modal">Done</button>
          `);
        });
        break;
      }
      case 'create-account-open': {
        const role = st.loginDraftRole || 'user';
        const pName = actEl.getAttribute('data-prefill-name') || '';
        const pEmail = actEl.getAttribute('data-prefill-email') || '';
        const pAadhaar = actEl.getAttribute('data-prefill-aadhaar') || '';
        const pDob = actEl.getAttribute('data-prefill-dob') || (role === 'manager' ? '1991-06-15' : '2017-05-10');
        const pGid = actEl.getAttribute('data-prefill-govtid') || '';
        const initAge = Store.computeAgeFromDob(pDob);
        const initBand = Store.ageBandForAge(initAge);
        const initTierLbl = initBand === '3-10' ? 'Child Interface (3–10)' : initBand === '11-17' ? 'Teenager Interface (11–17)' : 'Adult Interface (18+)';
        const userCount = (st.authDirectory && st.authDirectory.counts && st.authDirectory.counts.users) || 3;
        openModal(`
          <h2 class="section-title">Create ${role === 'manager' ? 'Manager' : 'User'} Account</h2>
          <p class="body-text" style="font-size:13px;">
            ${role === 'manager'
              ? 'Enter the Government ID generated from pre-registration along with your Aadhaar & Date of Birth.'
              : `Registered Users: <strong>${userCount}</strong> · Age Counter automatically selects your Child, Teen, or Adult interface.`}
          </p>
          <div class="field-group">
            <label class="field-label" for="reg-name">Name</label>
            <input id="reg-name" class="input" type="text" value="${esc(pName)}" placeholder="${role === 'manager' ? 'Officer Name' : 'Your Name (e.g. Swastika)'}" />
          </div>
          <div class="field-group">
            <label class="field-label" for="reg-email">Email</label>
            <input id="reg-email" class="input" type="email" value="${esc(pEmail)}" placeholder="name@example.org" />
          </div>
          <div class="field-group">
            <label class="field-label" for="reg-aadhaar">Aadhaar Card ID (12 digits)</label>
            <input id="reg-aadhaar" class="input" type="text" maxlength="14" value="${esc(pAadhaar)}" placeholder="XXXX-XXXX-XXXX" />
          </div>
          <div class="field-group">
            <label class="field-label" for="reg-dob">Date of Birth</label>
            <input id="reg-dob" class="input" type="date" value="${esc(pDob)}" />
            ${role === 'user' ? `
              <div id="reg-age-counter" class="badge badge-teal" style="margin-top:4px;align-self:flex-start;">
                Age Counter: ${initAge != null ? initAge + ' yrs' : '--'} · Auto-routes to ${esc(initTierLbl)}
              </div>
            ` : ''}
          </div>
          ${role === 'manager' ? `
            <div class="field-group">
              <label class="field-label" for="reg-govtid">Government ID (From System Pre-Registration)</label>
              <input id="reg-govtid" class="input" type="text" value="${esc(pGid)}" placeholder="e.g. GOV-SB-2048" style="text-transform:uppercase;" />
            </div>
          ` : ''}
          <div class="field-group">
            <label class="field-label" for="reg-pass">${role === 'manager' ? 'Passcode' : 'Password / PIN (Optional — can also set inside Security)'}</label>
            <input id="reg-pass" class="input" type="password" placeholder="${role === 'manager' ? 'Create manager passcode' : 'Optional passcode'}" />
          </div>
          <button type="button" class="btn btn-primary" data-action="reg-confirm">Register &amp; Sign In</button>
          <button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button>
        `);
        break;
      }
      case 'reg-confirm': {
        const role = st.loginDraftRole || 'user';
        const name = (document.getElementById('reg-name')?.value || '').trim();
        const email = (document.getElementById('reg-email')?.value || '').trim();
        const aadhaar = (document.getElementById('reg-aadhaar')?.value || '').trim();
        const dob = (document.getElementById('reg-dob')?.value || '').trim();
        const govtId = (document.getElementById('reg-govtid')?.value || '').trim().toUpperCase();
        const passcode = (document.getElementById('reg-pass')?.value || '').trim();
        apiPostAccount({ action: 'register', role, name, email, aadhaar, dob, govtId, passcode }).then((res) => {
          if (res && res.error) {
            toast(res.error);
            return;
          }
          let acc = res && res.account;
          if (!acc) {
            const d = aadhaar.replace(/\D/g, '');
            if (!name || !email || !dob || d.length !== 12) {
              toast('Name, Email, 12-digit Aadhaar ID, and Date of Birth are required.');
              return;
            }
            if (role === 'manager') {
              const found = (st.authDirectory.govtIds || []).find(g => g.govtId.toUpperCase() === govtId);
              if (!found) {
                toast(`Government ID '${govtId}' not found in pre-registration roster.`);
                return;
              }
            }
            acc = {
              id: `ACC-${Math.floor(1000 + Math.random() * 9000)}`,
              role, name, email, dob, aadhaarMasked: Store.maskAadhaar(aadhaar), govtId
            };
            st.authDirectory.accounts.push(acc);
          } else {
            syncAccountsDirectory(false);
          }
          applyLoggedInUserAccount(acc, false);
          closeModal();
          openWorkspaceForRole();
          if (role === 'manager') {
            toast(`Manager ${acc.name} registered & signed in (${acc.govtId})`);
          } else {
            const age = Store.computeAgeFromDob(acc.dob);
            toast(`${acc.name} registered (Age ${age}) — routed by Date of Birth`);
          }
        });
        break;
      }
      case 'profile-update-dob': {
        const newDob = (document.getElementById('profile-dob-input')?.value || '').trim();
        if (!newDob) {
          toast('Select a valid Date of Birth');
          break;
        }
        apiPostAccount({ action: 'update-dob', id: st.user.id || 'ACC-USR1', dob: newDob }).then(() => {
          st.user.dob = newDob;
          applyLoggedInUserAccount(st.user, true);
          openWorkspaceForRole();
        });
        break;
      }
      case 'profile-age-pass-teen': {
        // Simulates birthday passing so a child (<=10) reaches age 11 and auto-transfers to 11-17 Teenager interface
        const now = new Date();
        const elevenYrsAgo = `${now.getFullYear() - 11}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(Math.min(now.getDate(), 28)).padStart(2, '0')}`;
        apiPostAccount({ action: 'update-dob', id: st.user.id || 'ACC-USR1', dob: elevenYrsAgo }).then(() => {
          st.user.dob = elevenYrsAgo;
          applyLoggedInUserAccount(st.user, true);
          openWorkspaceForRole();
        });
        break;
      }
      case 'select-setup-lock-type':
        st.security.setupType = actEl.getAttribute('data-type');
        st.security.setupPin = '';
        st.security.setupPattern = [];
        render();
        break;
      case 'setup-pin-digit': {
        const maxLen = st.security.setupType === 'pin6' ? 6 : 4;
        if (st.security.setupPin.length < maxLen) {
          st.security.setupPin += actEl.getAttribute('data-digit');
          render();
        }
        break;
      }
      case 'setup-pin-back':
        st.security.setupPin = st.security.setupPin.slice(0, -1);
        render();
        break;
      case 'setup-pin-clear':
        st.security.setupPin = '';
        render();
        break;
      case 'save-pin-lock': {
        const reqLen = st.security.setupType === 'pin6' ? 6 : 4;
        if (st.security.setupPin.length !== reqLen) {
          toast(`Please enter all ${reqLen} digits`);
          break;
        }
        st.security.lockType = st.security.setupType;
        st.security.lockValue = st.security.setupPin;
        st.security.setupPin = '';
        st.security.locked = false;
        Store.persistAll();
        render();
        toast(`${reqLen}-digit PIN saved for next open`);
        break;
      }
      case 'save-password-lock': {
        const pwd = (document.getElementById('setup-pass-inp')?.value || '').trim();
        if (pwd.length < 4) {
          toast('Password must be at least 4 characters');
          break;
        }
        st.security.lockType = 'password';
        st.security.lockValue = pwd;
        st.security.locked = false;
        Store.persistAll();
        render();
        toast('Password lock saved for next open');
        break;
      }
      case 'setup-pattern-clear':
        st.security.setupPattern = [];
        render();
        break;
      case 'save-pattern-lock':
        if (st.security.setupPattern.length < 4) {
          toast('Connect at least 4 dots for your pattern');
          break;
        }
        st.security.lockType = 'pattern';
        st.security.lockValue = st.security.setupPattern.join('-');
        st.security.setupPattern = [];
        st.security.locked = false;
        Store.persistAll();
        render();
        toast('Pattern lock saved for next open');
        break;
      case 'disable-app-lock':
        st.security.lockType = 'none';
        st.security.lockValue = '';
        st.security.locked = false;
        Store.persistAll();
        render();
        toast('App lock disabled');
        break;
      case 'lock-and-test':
        if (st.security.lockType === 'none') {
          toast('Choose a PIN, Pattern, or Password first');
          break;
        }
        st.security.locked = true;
        Store.persistAll();
        navigate('phone-home', false);
        toast('App locked — open the app again to verify your lock');
        break;
      case 'unlock-pin-digit': {
        const reqLen = st.security.lockType === 'pin6' ? 6 : 4;
        if (st.security.unlockInput.length < reqLen) {
          st.security.unlockInput += actEl.getAttribute('data-digit');
          st.security.lockError = '';
          if (st.security.unlockInput.length === reqLen) {
            if (st.security.unlockInput === st.security.lockValue) {
              st.security.locked = false;
              st.security.unlockInput = '';
              openWorkspaceForRole();
              toast('Unlocked');
              break;
            } else {
              st.security.lockError = 'Incorrect PIN. Please try again.';
              st.security.unlockInput = '';
            }
          }
          render();
        }
        break;
      }
      case 'unlock-pin-back':
        st.security.unlockInput = st.security.unlockInput.slice(0, -1);
        render();
        break;
      case 'unlock-pin-clear':
        st.security.unlockInput = '';
        st.security.lockError = '';
        render();
        break;
      case 'unlock-password-submit': {
        const val = (document.getElementById('unlock-pass-inp')?.value || '').trim();
        if (val === st.security.lockValue) {
          st.security.locked = false;
          st.security.unlockInput = '';
          st.security.lockError = '';
          openWorkspaceForRole();
          toast('Unlocked');
        } else {
          st.security.lockError = 'Incorrect password. Please try again.';
          render();
        }
        break;
      }
      case 'unlock-pattern-clear':
        st.security.unlockPattern = [];
        st.security.lockError = '';
        render();
        break;
      case 'unlock-pattern-submit': {
        const attempt = st.security.unlockPattern.join('-');
        if (attempt && attempt === st.security.lockValue) {
          st.security.locked = false;
          st.security.unlockPattern = [];
          st.security.lockError = '';
          openWorkspaceForRole();
          toast('Unlocked');
        } else {
          st.security.lockError = 'Pattern does not match. Please try again.';
          st.security.unlockPattern = [];
          render();
        }
        break;
      }
      case 'close-modal':
        closeModal();
        break;
      case 'initiate-emergency': {
        const silent = actEl.getAttribute('data-silent') === 'true';
        startEmergencyFlow({ silent });
        break;
      }
      case 'confirm-safe-now':
        openModal(`
          <h2 class="section-title">Are you in a safe place now?</h2>
          <p class="body-text" style="font-size:14px;">
            Ending urgent escalation cannot be undone accidentally. If someone is forcing you to close this, tap "No, keep request active".
          </p>
          <button type="button" class="btn btn-primary" data-action="safe-confirmed">Yes, I am safe now</button>
          <button type="button" class="btn btn-secondary" data-action="close-modal">No, keep request active</button>
        `);
        break;
      case 'safe-confirmed':
        closeModal();
        st.emergency.active = false;
        st.connectionLost = false;
        navigate('post-emergency-case');
        break;
      case 'post-create-case': {
        const newCaseId = st.emergency.refId || genRefId();
        submitLiveCaseToServer({
          id: newCaseId,
          category: st.emergency.routeTitle,
          priority: 'High priority',
          status: 'Awaiting response',
          isActiveEmergency: false
        });
        st.emergency.active = false;
        navigate('home', false);
        toast('Sent securely to support team. No case history kept on your phone.');
        break;
      }
      case 'post-immediate-only':
        st.emergency.active = false;
        navigate('home', false);
        toast('Session closed quietly. You can return anytime.');
        break;
      case 'select-specific-category': {
        const catId = actEl.getAttribute('data-category');
        const list = st.ageGate.selectedAge === '11-17' ? (DATA.teenSpecificCategories || []) : DATA.specificCategories;
        const cat = list.find(c => c.id === catId);
        if (cat && cat.specialFlow) {
          if (cat.specialFlow === 'authority-flow') st.authority.step = 1;
          navigate(cat.specialFlow);
        } else {
          st.specific.categoryId = catId;
          st.specific.step = 1;
          navigate('specific-route');
        }
        break;
      }
      case 'select-specific-question':
        st.specific.selectedQuestion = actEl.getAttribute('data-question');
        st.specific.step = 2;
        render();
        break;
      case 'specific-back-step':
        st.specific.step = 1;
        render();
        break;
      case 'connect-specific-route': {
        const cat = DATA.specificCategories.find(c => c.id === st.specific.categoryId) || DATA.specificCategories[0];
        const newId = genRefId();
        st.emergency.active = true;
        st.emergency.refId = newId;
        st.emergency.routeTitle = cat.routeTitle;
        st.emergency.partner = cat.partner;
        submitLiveCaseToServer({
          id: newId,
          category: cat.title,
          priority: 'High priority',
          status: 'Awaiting response',
          isActiveEmergency: false
        });
        navigate('request-status');
        toast(`Simulated connection started: ${cat.routeTitle}`);
        break;
      }
      case 'open-related-rights':
        st.rightsExpandedId = actEl.getAttribute('data-rights-id');
        navigate('rights');
        break;
      case 'select-authority-situation':
        st.authority.selectedSituation = actEl.getAttribute('data-situation');
        st.authority.step = 2;
        render();
        break;
      case 'authority-back-step':
        st.authority.step = 1;
        render();
        break;
      case 'trigger-authority-action': {
        const aType = actEl.getAttribute('data-auth-action');
        if (aType === 'immediate') {
          startEmergencyFlow({
            routeTitle: 'Independent Authority Escalation',
            partner: 'Verified Independent Oversight Desk — Prototype'
          });
        } else if (aType === 'legal') {
          st.specific.categoryId = 'legal';
          st.specific.selectedQuestion = st.authority.selectedSituation;
          st.specific.step = 2;
          navigate('specific-route');
        } else if (aType === 'rights') {
          st.rightsExpandedId = 'police-interaction';
          navigate('rights');
        } else if (aType === 'trusted') {
          navigate('trusted-contacts');
        } else if (aType === 'escalate') {
          st.emergency.active = true;
          st.emergency.routeTitle = 'Independent Oversight Escalation';
          st.emergency.partner = 'Independent Oversight & Ombudsman Route — Prototype';
          navigate('request-status');
        } else if (aType === 'document') {
          openModal(`
            <h2 class="section-title">Document what happened</h2>
            <p class="body-text" style="font-size:13.5px;">Only write notes if your device is private and safe. Stored in prototype memory for this demo.</p>
            <textarea id="auth-note-input" class="textarea" placeholder="Time, place, badge/name if known, what was said…"></textarea>
            <button type="button" class="btn btn-primary" data-action="save-auth-note">Save note</button>
            <button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button>
          `);
        }
        break;
      }
      case 'save-auth-note': {
        const val = (document.getElementById('auth-note-input')?.value || '').trim();
        if (val) {
          st.authority.incidentNotes.push(val);
          closeModal();
          render();
          toast('Private session note saved');
        }
        break;
      }
      case 'child-talk-now':
        startChildVoiceCall();
        break;
      case 'teen-talk-now':
        startChildVoiceCall({
          returnScreen: st.screen,
          callerLabel: 'Teen (11–17 years) — Talk to Responder',
          category: 'Teen Voice Call (11–17 yrs)'
        });
        break;
      case 'teen-silent-chat':
        st.communication.cannotReceive = true;
        st.communication.safeTime = 'Only when I initiate contact';
        st.emergency.silentMode = true;
        navigate('responder-chat');
        break;
      case 'teen-send-sos': {
        const sosId = actEl.getAttribute('data-sos') || 'Emergency SOS';
        const opt = (DATA.teenSosOptions || []).find(o => o.id === sosId) || {};
        const posPromise = st.child.lat != null
          ? Promise.resolve({ lat: st.child.lat, lng: st.child.lng })
          : quickGeoFix(1200);
        posPromise.then((pos) => {
          const caseId = genRefId();
          st.child.lat = pos.lat;
          st.child.lng = pos.lng;
          st.teenEmergency = {
            sosSent: true,
            sosType: sosId,
            sosCaseId: caseId,
            subLabel: opt.sub || 'Urgent SOS dispatched'
          };
          st.emergency.active = true;
          st.emergency.refId = caseId;
          st.emergency.silentMode = Boolean(opt.silent);
          st.emergency.routeTitle = `Teen SOS (11–17): ${sosId}`;
          st.emergency.partner = '112 + SafeBridge Simultaneous Coordination (Simulated)';
          submitLiveCaseToServer({
            id: caseId,
            category: `Teen SOS (11–17) · ${sosId}`,
            priority: 'Immediate',
            status: 'Awaiting response',
            isActiveEmergency: true,
            lat: pos.lat,
            lng: pos.lng,
            locationSource: 'live',
            sosType: `112 + SafeBridge · ${sosId}`
          });
          startUserLocationWatch();
          render();
          toast(`SOS sent to 112 & SafeBridge (${sosId})`);
        });
        break;
      }
      case 'teen-call-helpline': {
        const catId = actEl.getAttribute('data-cat-id');
        const cat = (DATA.teenSpecificCategories || []).find(c => c.id === catId) || {};
        openModal(`
          <h2 class="section-title">${esc(cat.officialLabel || 'Official Helpline')}</h2>
          <p class="body-text" style="font-size:13.5px;">
            Prototype dialer for <strong>${esc(cat.title || '')}</strong> (${esc(cat.officialNumber || '1098')}).
          </p>
          <button type="button" class="btn btn-primary" data-action="teen-helpline-connected" data-cat-id="${esc(catId)}">Simulate Call Connected</button>
          <button type="button" class="btn btn-secondary" data-action="teen-helpline-failed" data-cat-id="${esc(catId)}">Simulate No Answer / Failed</button>
          <button type="button" class="btn btn-ghost" data-action="close-modal">Close</button>
        `);
        break;
      }
      case 'teen-helpline-connected': {
        const catId = actEl.getAttribute('data-cat-id');
        const cat = (DATA.teenSpecificCategories || []).find(c => c.id === catId) || {};
        closeModal();
        toast(`Connected to ${cat.officialLabel || 'helpline'} (Simulated)`);
        break;
      }
      case 'teen-helpline-failed': {
        const catId = actEl.getAttribute('data-cat-id');
        const cat = (DATA.teenSpecificCategories || []).find(c => c.id === catId) || {};
        const isDanger = Boolean(cat.urgentDanger);
        openModal(`
          <h2 class="section-title">Helpline Unreachable</h2>
          <p class="body-text" style="font-size:13.5px;">
            ${isDanger
              ? 'Because this concern may involve active safety risk, SafeBridge offers immediate human support or SOS right away.'
              : 'No emergency SOS was triggered automatically. You can connect with a SafeBridge responder or close anytime if this was informational.'}
          </p>
          <button type="button" class="btn btn-primary" data-action="close-modal-talk">Talk to a SafeBridge responder</button>
          <button type="button" class="btn btn-soft-teal" data-action="close-modal-chat">Chat silently</button>
          ${isDanger ? '<button type="button" class="btn btn-urgent-outline" data-action="close-modal-sos">Open Emergency SOS</button>' : ''}
          <button type="button" class="btn btn-ghost" data-action="close-modal">Close</button>
        `);
        break;
      }
      case 'close-modal-talk':
        closeModal();
        startChildVoiceCall({ returnScreen: st.screen, callerLabel: 'Teen (11–17 years) — Helpline Failover', category: 'Teen Voice Call (11–17 yrs)' });
        break;
      case 'close-modal-chat':
        closeModal();
        st.communication.cannotReceive = true;
        navigate('responder-chat');
        break;
      case 'close-modal-sos':
        closeModal();
        navigate('immediate-help');
        break;
      case 'teen-se-call':
        startChildVoiceCall({
          returnScreen: 'someone-else',
          callerLabel: 'Teen (11–17) — Calling for Someone Else',
          category: 'Third-Party Call (Teen 11–17)'
        });
        break;
      case 'teen-se-open-report':
        st.someoneElse.teenView = 'report';
        render();
        break;
      case 'teen-se-chat':
        st.communication.cannotReceive = true;
        st.emergency.silentMode = true;
        navigate('responder-chat');
        break;
      case 'teen-se-submit-report': {
        const se = st.someoneElse;
        syncTeenReportDraftInputs();
        se.reportDesc = (se.reportDesc || '').trim();
        se.incidentLocation = (se.incidentLocation || '').trim();
        se.incidentDateTime = (se.incidentDateTime || '').trim();

        const lowName = (se.evidenceName || '').toLowerCase();
        if (se.evidenceName && /(nude|nudity|intimate|sexual|explicit|csam|nsfw)/.test(lowName)) {
          toast('Blocked: Intimate or sexual images of minors are strictly prohibited.');
          se.evidenceName = '';
          render();
          break;
        }
        if (se.evidenceName && !se.evidenceSafe) {
          toast('Please confirm any attached evidence contains no intimate/sexual images of minors.');
          break;
        }
        const repId = genRefId();
        se.submittedRefId = repId;
        se.teenView = 'submitted';
        submitLiveCaseToServer({
          id: repId,
          category: `3rd-Party Report · ${se.reportType} (Victim ~${se.victimAge})`,
          priority: 'High priority',
          status: 'Awaiting response',
          isActiveEmergency: false,
          lat: null,
          lng: null,
          locationSource: 'manual-incident',
          locationLabel: se.incidentLocation
            ? `Incident at: ${se.incidentLocation}${se.incidentDateTime ? ' · ' + se.incidentDateTime : ''} (Reporter GPS withheld)`
            : 'Incident location not entered (Reporter GPS withheld)'
        });
        render();
        break;
      }
      case 'call-toggle-mute':
        st.childCall.muted = !st.childCall.muted;
        window.SafeBridgeAudio.setMicMuted(st.childCall.muted);
        render();
        break;
      case 'call-toggle-speaker':
        st.childCall.speaker = !st.childCall.speaker;
        window.SafeBridgeAudio.setAudioOutputMuted(!st.childCall.speaker);
        render();
        break;
      case 'call-end':
        endChildVoiceCall();
        break;
      case 'victim-answer-callback':
        answerVictimCallback(actEl.getAttribute('data-id'));
        break;
      case 'victim-decline-callback': {
        const cbId = actEl.getAttribute('data-id');
        st.victimIncomingCallback = null;
        if (cbId) apiJson(`/api/calls/${encodeURIComponent(cbId)}`, { method: 'PATCH', body: JSON.stringify({ status: 'ended' }) });
        render();
        break;
      }
      case 'set-responder-unit':
        st.responder.activeUnitId = actEl.getAttribute('data-rid') || 'R1';
        render();
        break;
      case 'resp-sync-unit-gps':
        quickGeoFix(4000).then((p) => {
          const rid = st.responder.activeUnitId || 'R1';
          apiJson('/api/responders', {
            method: 'POST',
            body: JSON.stringify({ id: rid, lat: p.lat, lng: p.lng })
          }).then(() => syncFromServer(true));
        });
        break;
      case 'pc-toggle-resp-avail': {
        const rid = actEl.getAttribute('data-rid');
        const curAvail = actEl.getAttribute('data-avail') === '1';
        apiJson('/api/responders', {
          method: 'POST',
          body: JSON.stringify({ id: rid, available: !curAvail })
        }).then(() => syncFromServer(true));
        break;
      }
      case 'pc-assign-resp': {
        const cid = actEl.getAttribute('data-case-id');
        const rName = actEl.getAttribute('data-name');
        patchCaseOnServer(cid, { responder: rName, status: 'Responder assigned' });
        break;
      }
      case 'pc-callback-victim':
        startManagerCallbackToVictim(actEl.getAttribute('data-case-id'));
        break;
      case 'resp-accept-call':
        acceptIncomingCallAsManager(actEl.getAttribute('data-id'));
        break;
      case 'resp-decline-call':
      case 'resp-end-call': {
        const cid = actEl.getAttribute('data-id');
        window.SafeBridgeAudio.closeCallPeer();
        st.responder.activeCallId = null;
        st.responder.incomingCall = null;
        apiJson(`/api/calls/${encodeURIComponent(cid)}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: 'ended' })
        }).then(() => syncFromServer(true));
        render();
        toast('Call ended');
        break;
      }
      case 'resp-toggle-call-mute':
        st.responder.callMuted = !st.responder.callMuted;
        window.SafeBridgeAudio.setMicMuted(st.responder.callMuted);
        render();
        break;
      case 'child-select-choice':
        st.child.selectedChoice = actEl.getAttribute('data-choice');
        st.child.connected = false;
        st.child.sosSent = false;
        st.child.sosType = null;
        st.child.sosCaseId = null;
        navigate('child-emergency');
        startUserLocationWatch();
        break;
      case 'child-send-sos': {
        const sosType = actEl.getAttribute('data-sos') || 'Silent SOS';
        const ch = st.child;
        const MapLib = window.SafeBridgeMap;
        const lat = ch.lat != null ? ch.lat : (MapLib ? MapLib.KOLKATA.lat : 22.5726);
        const lng = ch.lng != null ? ch.lng : (MapLib ? MapLib.KOLKATA.lng : 88.3639);
        const caseId = genRefId();
        ch.lat = lat;
        ch.lng = lng;
        ch.sosSent = true;
        ch.sosType = sosType;
        ch.sosCaseId = caseId;
        ch.connected = true;
        st.emergency.active = true;
        st.emergency.refId = caseId;
        st.emergency.routeTitle = `SOS: ${sosType}`;
        st.emergency.partner = 'SafeBridge Rapid Response — Live Location';
        lastLocPushAt = Date.now();
        submitLiveCaseToServer({
          id: caseId,
          category: `Child SOS · ${sosType}`,
          priority: 'Immediate',
          status: 'Awaiting response',
          isActiveEmergency: true,
          lat,
          lng,
          accuracy: ch.accuracy || 0,
          locationSource: ch.gpsStatus === 'live' ? 'live' : 'fallback',
          sosType
        });
        render();
        break;
      }
      case 'start-someone-else':
        st.someoneElse.step = 1;
        st.someoneElse.teenView = 'menu';
        navigate('someone-else');
        break;
      case 'se-pick-who':
        st.someoneElse.who = actEl.getAttribute('data-who');
        st.someoneElse.step = 2;
        render();
        break;
      case 'se-pick-danger': {
        const d = actEl.getAttribute('data-danger');
        st.someoneElse.danger = d;
        if (d === 'yes') {
          startEmergencyFlow({
            routeTitle: `Urgent Assistance (${st.someoneElse.who || 'Another person'})`,
            partner: st.someoneElse.who === 'A child'
              ? 'Child Protection Support — Prototype'
              : 'Verified Emergency Support Desk — Prototype',
            forSomeoneElse: st.someoneElse.who
          });
        } else {
          st.someoneElse.step = 3;
          render();
        }
        break;
      }
      case 'se-field':
        syncTeenReportDraftInputs();
        st.someoneElse[actEl.getAttribute('data-field')] = actEl.getAttribute('data-val');
        render();
        break;
      case 'se-submit-guided': {
        const mapCat = {
          'Child protection': 'child',
          'Domestic violence': 'domestic',
          'Medical assistance': 'medical',
          'Legal assistance': 'legal',
          'Safe shelter': 'shelter',
          "I'm not sure": 'unsure'
        };
        const catId = mapCat[st.someoneElse.helpType] || 'unsure';
        if (catId === 'child') {
          st.emergency.active = true;
          st.emergency.routeTitle = 'Child Protection Referral (Third-Party)';
          st.emergency.partner = 'Child Protection Support — Prototype';
          navigate('request-status');
        } else {
          st.specific.categoryId = catId;
          st.specific.selectedQuestion = `Assisting ${st.someoneElse.who || 'someone'} (${st.someoneElse.helpType || 'General'})`;
          st.specific.step = 2;
          navigate('specific-route');
        }
        break;
      }
      case 'comm-toggle-method': {
        const m = actEl.getAttribute('data-method');
        st.communication.cannotReceive = false;
        const idx = st.communication.methods.indexOf(m);
        if (idx >= 0) st.communication.methods.splice(idx, 1);
        else st.communication.methods.push(m);
        render();
        break;
      }
      case 'comm-toggle-none':
        st.communication.cannotReceive = !st.communication.cannotReceive;
        render();
        break;
      case 'comm-pick-time':
        st.communication.safeTime = actEl.getAttribute('data-time');
        render();
        break;
      case 'save-communication':
        toast('Safe communication preferences saved');
        goBack();
        break;
      case 'open-add-contact':
        openModal(`
          <h2 class="section-title">Add trusted contact</h2>
          <p class="muted-text">Only add someone you trust and who is safe to contact.</p>
          <div class="field-group">
            <label class="field-label" for="tc-name">Name</label>
            <input id="tc-name" class="input" type="text" placeholder="e.g., Meera Rao" />
          </div>
          <div class="field-group">
            <label class="field-label" for="tc-rel">Relationship</label>
            <select id="tc-rel" class="select">
              <option>Mother</option><option>Friend</option><option>Sibling</option><option>Teacher</option><option>Support worker</option>
            </select>
          </div>
          <div class="field-group">
            <label class="field-label" for="tc-method">Preferred communication method</label>
            <select id="tc-method" class="select">
              <option>Phone call</option><option>SMS / App message</option><option>App notification</option>
            </select>
          </div>
          <div class="field-group">
            <label class="field-label" for="tc-when">When they may be contacted</label>
            <input id="tc-when" class="input" type="text" value="Urgent or missed check-in" />
          </div>
          <button type="button" class="btn btn-primary" data-action="save-contact">Save contact</button>
          <button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button>
        `);
        break;
      case 'save-contact': {
        const name = (document.getElementById('tc-name')?.value || '').trim();
        if (!name) return;
        st.trustedContacts.push({
          id: `tc-${Date.now()}`,
          name,
          relationship: document.getElementById('tc-rel').value,
          method: document.getElementById('tc-method').value,
          when: document.getElementById('tc-when').value.trim() || 'Anytime'
        });
        closeModal();
        render();
        toast(`${name} added to Trusted Contacts`);
        break;
      }
      case 'remove-contact': {
        const id = actEl.getAttribute('data-id');
        st.trustedContacts = st.trustedContacts.filter(tc => tc.id !== id);
        render();
        toast('Trusted contact removed');
        break;
      }
      case 'toggle-rights': {
        const rid = actEl.getAttribute('data-id');
        st.rightsExpandedId = st.rightsExpandedId === rid ? null : rid;
        render();
        break;
      }
      case 'quick-chat': {
        const msg = actEl.getAttribute('data-msg');
        sendChatToServer(msg);
        break;
      }
      case 'send-chat': {
        const inp = document.getElementById('chat-input');
        const msg = (inp?.value || '').trim();
        if (!msg) return;
        inp.value = '';
        sendChatToServer(msg);
        break;
      }
      case 'resp-filter':
        st.responder.filter = actEl.getAttribute('data-filter');
        render();
        break;
      case 'resp-open-case':
        st.responder.selectedCaseId = actEl.getAttribute('data-id');
        navigate('responder-case');
        break;
      case 'resp-open-person':
        st.responder.selectedPersonId = actEl.getAttribute('data-person-id');
        navigate('responder-person');
        break;
      case 'resp-toggle-sensitive': {
        const id = actEl.getAttribute('data-id');
        const c = st.responder.cases.find(x => x.id === id);
        st.responder.unlockedSensitiveIds[id] = !st.responder.unlockedSensitiveIds[id];
        if (st.responder.unlockedSensitiveIds[id] && c) {
          const note = 'Duty Coordinator unlocked restricted notes (access logged)';
          c.auditLog.push(`Just now — ${note}`);
          patchCaseOnServer(id, { auditNote: note });
        }
        render();
        break;
      }
      case 'resp-contact': {
        const id = actEl.getAttribute('data-id');
        const c = st.responder.cases.find(x => x.id === id);
        openModal(`
          <h2 class="section-title">Respect Safe Communication</h2>
          <div class="card card-tint-amber" style="font-size:13.5px;">
            <strong>User preference:</strong> ${esc(c.commPreference)}
          </div>
          <p class="body-text" style="font-size:14px;">SafeBridge prevents accidental voice calls when a user selects silent or time-windowed contact.</p>
          <button type="button" class="btn btn-primary" data-action="resp-confirm-contact" data-id="${esc(id)}">Send allowed message (Simulated)</button>
          <button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button>
        `);
        break;
      }
      case 'resp-confirm-contact': {
        const id = actEl.getAttribute('data-id');
        const c = st.responder.cases.find(x => x.id === id);
        if (c) {
          const note = `Simulated outreach sent via approved rule: ${c.commPreference}`;
          c.auditLog.push(`Just now — ${note}`);
          patchCaseOnServer(id, { auditNote: note });
        }
        closeModal();
        render();
        toast('Outreach logged respecting safety rule');
        break;
      }
      case 'resp-update-status': {
        const id = actEl.getAttribute('data-id');
        const c = st.responder.cases.find(x => x.id === id);
        if (c) {
          c.status = c.status === 'Responder assigned' ? 'Follow-up scheduled' : 'Responder assigned';
          c.auditLog.push(`Just now — Status updated to "${c.status}"`);
          patchCaseOnServer(id, { status: c.status });
          render();
          toast(`Status updated: ${c.status}`);
        }
        break;
      }
      case 'resp-assign': {
        const id = actEl.getAttribute('data-id');
        const c = st.responder.cases.find(x => x.id === id);
        if (c) {
          c.responder = 'K. Menon — Senior Specialist (Prototype)';
          c.status = 'Responder assigned';
          c.auditLog.push(`Just now — Reassigned to ${c.responder}`);
          patchCaseOnServer(id, { responder: c.responder, status: c.status });
          render();
          toast('Responder assigned');
        }
        break;
      }
      case 'resp-add-note': {
        const id = actEl.getAttribute('data-id');
        openModal(`
          <h2 class="section-title">Add internal note</h2>
          <textarea id="resp-note-inp" class="textarea" placeholder="Add internal coordination note (logged)…"></textarea>
          <button type="button" class="btn btn-primary" data-action="resp-save-note" data-id="${esc(id)}">Save internal note</button>
          <button type="button" class="btn btn-ghost" data-action="close-modal">Cancel</button>
        `);
        break;
      }
      case 'resp-save-note': {
        const id = actEl.getAttribute('data-id');
        const c = st.responder.cases.find(x => x.id === id);
        const txt = (document.getElementById('resp-note-inp')?.value || '').trim();
        if (c && txt) {
          const note = `Internal note: ${txt}`;
          c.auditLog.push(`Just now — ${note}`);
          patchCaseOnServer(id, { auditNote: note });
          closeModal();
          render();
          toast('Internal note logged');
        }
        break;
      }
      case 'resp-send-chat': {
        const id = actEl.getAttribute('data-id');
        const inp = document.getElementById('resp-chat-inp');
        const txt = (inp?.value || '').trim();
        if (!txt) return;
        const c = st.responder.cases.find(x => x.id === id);
        if (c) {
          if (!c.messages) c.messages = [];
          c.messages.push({ sender: 'manager', text: txt, time: 'Just now' });
          patchCaseOnServer(id, { managerMessage: txt });
          render();
          toast('Reply recorded in case chat');
        }
        break;
      }
      case 'esc-action': {
        const type = actEl.getAttribute('data-type');
        const c = st.responder.cases.find(x => x.id === st.responder.selectedCaseId);
        const labels = {
          reminder: 'Reminder sent to assigned responder (Simulated)',
          supervisor: 'Escalated to Duty Supervisor (Simulated)',
          reassign: 'Case moved to backup responder queue (Simulated)',
          received: 'Responder acknowledgment recorded (Simulated)'
        };
        if (c) {
          c.auditLog.push(`Just now — ${labels[type]}`);
          const patch = { auditNote: labels[type] };
          if (type === 'received') {
            c.delayed = false;
            patch.delayed = false;
          }
          if (type === 'reassign') {
            c.responder = 'Backup Child Protection Team — Prototype';
            patch.responder = c.responder;
          }
          patchCaseOnServer(c.id, patch);
        }
        toast(labels[type]);
        navigate('responder-case');
        break;
      }
    }
  });

  // Interactive Pattern Lock drag + tap support
  let patternDraggingScope = null;

  function addPatternDot(scope, idx) {
    const st = Store.state;
    const arr = scope === 'unlock' ? st.security.unlockPattern : st.security.setupPattern;
    if (!arr.includes(idx)) {
      arr.push(idx);
      if (scope === 'unlock') st.security.lockError = '';
      render();
    }
  }

  // Universal Disguise Gestures (swipe3, hold2, holdlong) + Pattern Lock Drag
  let disguiseGesture = null;
  let longHoldTimer = null;

  document.addEventListener('pointerdown', (e) => {
    const dotBtn = e.target.closest('[data-pattern-dot]');
    if (dotBtn) {
      patternDraggingScope = dotBtn.getAttribute('data-pattern-scope');
      addPatternDot(patternDraggingScope, Number(dotBtn.getAttribute('data-pattern-dot')));
      return;
    }
    const surf = e.target.closest('[data-disguise-surface]');
    if (surf) {
      disguiseGesture = { x: e.clientX, y: e.clientY, t: Date.now() };
      clearTimeout(longHoldTimer);
      if (Store.state.disguise.trigger === 'holdlong') {
        longHoldTimer = setTimeout(() => {
          disguiseGesture = null;
          unlockDisguiseOrOpen();
        }, 1500);
      }
    }
  });

  document.addEventListener('pointermove', (e) => {
    if (patternDraggingScope) {
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const dotBtn = el && el.closest('[data-pattern-dot]');
      if (dotBtn && dotBtn.getAttribute('data-pattern-scope') === patternDraggingScope) {
        addPatternDot(patternDraggingScope, Number(dotBtn.getAttribute('data-pattern-dot')));
      }
      return;
    }
    if (disguiseGesture && (Math.abs(e.clientX - disguiseGesture.x) > 18 || Math.abs(e.clientY - disguiseGesture.y) > 18)) {
      clearTimeout(longHoldTimer);
    }
  });

  document.addEventListener('pointerup', (e) => {
    clearTimeout(longHoldTimer);
    if (disguiseGesture) {
      const dx = Math.abs(e.clientX - disguiseGesture.x);
      const dy = Math.abs(e.clientY - disguiseGesture.y);
      const elapsed = Date.now() - disguiseGesture.t;
      disguiseGesture = null;
      const st = Store.state;
      if (st.disguise.trigger === 'swipe3' && (dx >= 42 || dy >= 42)) {
        st.disguise.gestureCount = (st.disguise.gestureCount || 0) + 1;
        if (st.disguise.gestureCount >= 3) {
          st.disguise.gestureCount = 0;
          unlockDisguiseOrOpen();
          return;
        }
      } else if (st.disguise.trigger === 'hold2' && dx < 20 && dy < 20 && elapsed >= 420) {
        st.disguise.holdCount = (st.disguise.holdCount || 0) + 1;
        if (st.disguise.holdCount >= 2) {
          st.disguise.holdCount = 0;
          unlockDisguiseOrOpen();
          return;
        }
      }
    }
    if (!patternDraggingScope) return;
    const scope = patternDraggingScope;
    patternDraggingScope = null;
    const st = Store.state;
    if (scope === 'unlock' && st.security.unlockPattern.length >= 4 && st.security.unlockPattern.join('-') === st.security.lockValue) {
      st.security.locked = false;
      st.security.unlockPattern = [];
      st.security.lockError = '';
      openWorkspaceForRole();
    }
  });

  // Clock utility, Status Bar clock, and Music utility live ticks
  setInterval(() => {
    const st = Store.state;
    const sbClock = document.getElementById('sb-clock');
    if (sbClock) {
      sbClock.textContent = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    }
    let shouldRender = false;
    const clk = st.utilities.clock;
    if (clk.timerRunning && clk.timerLeft > 0) {
      clk.timerLeft -= 1;
      if (clk.timerLeft === 0) {
        clk.timerRunning = false;
      }
      if (st.screen === 'disguise-clock') shouldRender = true;
    }
    if (st.screen === 'disguise-clock' && clk.tab === 'world') {
      shouldRender = true;
    }
    if (st.screen === 'disguise-music' && st.utilities.music.playing) {
      const mu = st.utilities.music;
      const curTrack = mu.tracks[mu.trackIndex] || mu.tracks[0];
      mu.elapsedSecs = (mu.elapsedSecs || 0) + 1;
      if (mu.elapsedSecs >= (curTrack.durationSecs || 210)) {
        mu.trackIndex = (mu.trackIndex + 1) % mu.tracks.length;
        mu.elapsedSecs = 0;
        window.SafeBridgeAudio.startMusic(mu.tracks[mu.trackIndex]);
      }
      shouldRender = true;
    }
    if (st.screen === 'child-call' && st.childCall.active && st.childCall.status.startsWith('connected-')) {
      st.childCall.seconds = (st.childCall.seconds || 0) + 1;
      shouldRender = true;
    }
    if (shouldRender) render();
  }, 1000);

  function syncTeenReportDraftInputs() {
    const se = Store.state.someoneElse;
    const tp = document.getElementById('teen-rep-type');
    const desc = document.getElementById('teen-rep-desc');
    const loc = document.getElementById('teen-rep-loc');
    const dt = document.getElementById('teen-rep-dt');
    const safe = document.getElementById('teen-rep-safe');
    const anon = document.getElementById('teen-rep-anon');
    if (tp) se.reportType = tp.value;
    if (desc) se.reportDesc = desc.value;
    if (loc) se.incidentLocation = loc.value;
    if (dt) se.incidentDateTime = dt.value;
    if (safe) se.evidenceSafe = safe.checked;
    if (anon) se.anonymous = anon.checked;
  }

  document.addEventListener('input', (e) => {
    if (e.target && e.target.id === 'reg-dob') {
      const badge = document.getElementById('reg-age-counter');
      if (!badge) return;
      const age = Store.computeAgeFromDob(e.target.value);
      const band = Store.ageBandForAge(age);
      const lbl = band === '3-10' ? 'Child Interface (3–10)' : band === '11-17' ? 'Teenager Interface (11–17)' : 'Adult Interface (18+)';
      badge.textContent = `Age Counter: ${age != null ? age + ' yrs' : '--'} · Auto-routes to ${lbl}`;
    }
  });

  document.addEventListener('change', (e) => {
    if (e.target && e.target.id === 'teen-rep-file') {
      const f = e.target.files && e.target.files[0];
      const name = f ? f.name : '';
      if (/(nude|nudity|intimate|sexual|explicit|csam|nsfw)/.test(name.toLowerCase())) {
        e.target.value = '';
        Store.state.someoneElse.evidenceName = '';
        toast('Upload blocked: Intimate or sexual images of minors are not allowed.');
      } else {
        Store.state.someoneElse.evidenceName = name;
      }
      syncTeenReportDraftInputs();
      render();
    }
  });

  // URL Parameter support for direct screen capture / PDF export / two-device live demo
  const params = new URLSearchParams(window.location.search);
  const startScreen = params.get('screen');
  const ageParam = params.get('age');
  const demoParam = params.get('demo');
  if (ageParam) {
    Store.state.ageGate.selectedAge = ageParam;
  }
  if (params.get('embed') === '1') {
    isEmbedMode = true;
  }
  if (params.get('clean') === '1') {
    Store.state.cleanFrame = true;
  }
  if (demoParam === 'user') {
    Store.state.demoMode = 'user';
    Store.state.cleanFrame = true;
    Store.state.user.loggedIn = false;
    Store.state.user.role = 'user';
    Store.state.screen = startScreen || 'phone-home';
  }
  if (demoParam === 'manager') {
    Store.state.demoMode = 'manager';
    Store.state.cleanFrame = true;
    Store.state.user.loggedIn = true;
    Store.state.user.role = 'manager';
    Store.state.user.name = 'A. Nair';
    Store.state.security.locked = false;
    Store.state.screen = startScreen || 'responder-dashboard';
    syncFromServer(true);
  }
  if (demoParam === 'responder') {
    Store.state.demoMode = 'responder';
    Store.state.cleanFrame = true;
    Store.state.user.loggedIn = true;
    Store.state.user.role = 'manager';
    Store.state.user.name = params.get('rid') === 'R2' ? 'K. Menon (Silpara)' : 'A. Verma (Thakurpukur)';
    Store.state.responder.activeUnitId = params.get('rid') || 'R1';
    Store.state.security.locked = false;
    Store.state.screen = startScreen || 'responder-dashboard';
  }
  if (demoParam === 'pc') {
    Store.state.demoMode = 'pc';
    Store.state.cleanFrame = true;
    Store.state.user.loggedIn = true;
    Store.state.user.role = 'manager';
    Store.state.user.name = 'Command Manager';
    Store.state.security.locked = false;
    render();
    setDisplayMode('pc');
    syncAccountsDirectory(true);
    setInterval(() => { syncFromServer(false); syncAccountsDirectory(false); }, 1800);
    return;
  }
  if (demoParam === 'dual') {
    render();
    setDisplayMode('dual');
    return;
  }
  if (params.get('auth') === '1') {
    Store.state.user.loggedIn = true;
  }
  if (params.get('disguise')) {
    Store.state.disguise.mode = params.get('disguise');
  }
  if (params.get('recents') === '1') {
    Store.state.phone.recentApps = ['safebridge', 'playstore'];
  }
  if (params.get('role') === 'manager') {
    Store.state.user.loggedIn = true;
    Store.state.user.role = 'manager';
    Store.state.user.name = 'A. Nair';
  }
  if (params.get('lock')) {
    Store.state.security.lockType = params.get('lock');
    Store.state.security.setupType = params.get('lock');
    Store.state.security.locked = true;
    if (params.get('lock') === 'pattern') {
      Store.state.security.setupPattern = [0, 1, 2, 4, 6];
      Store.state.security.unlockPattern = [0, 1, 2];
    } else if (params.get('lock') === 'pin4') {
      Store.state.security.unlockInput = '12';
    }
  }
  if (params.get('lost') === '1') {
    Store.state.connectionLost = true;
    Store.state.emergency.active = true;
  }
  if (params.get('cat')) {
    Store.state.specific.categoryId = params.get('cat');
    Store.state.specific.step = Number(params.get('step') || 1);
    Store.state.specific.selectedQuestion = 'I need a safe place to go right now';
  }
  if (params.get('authstep')) {
    Store.state.authority.step = Number(params.get('authstep'));
    Store.state.authority.selectedSituation = 'I am being prevented from leaving';
  }
  if (params.get('childconn') === '1') {
    Store.state.child.connected = true;
  }
  if (params.get('emstage')) {
    Store.state.emergency.active = true;
    Store.state.emergency.connectStage = Number(params.get('emstage'));
  }
  if (params.get('storyboard') === '1') {
    render();
    openStoryboard();
    return;
  }
  if (startScreen) {
    Store.state.screen = startScreen;
  }

  // Automatic DOB age-tier check for signed-in users on load
  if (Store.state.user.loggedIn && Store.state.user.role === 'user' && Store.state.user.dob) {
    const curAge = Store.computeAgeFromDob(Store.state.user.dob);
    const computedBand = Store.ageBandForAge(curAge);
    if (!ageParam) Store.state.ageGate.selectedAge = computedBand;
  }

  render();
  if (Store.state.screen === 'child-emergency') {
    startUserLocationWatch();
  }

  // Live polling for Manager PC Portal, Responders & Victim incoming callbacks
  if (HAS_HTTP) {
    syncAccountsDirectory(Store.state.screen === 'login');
    syncFromServer(isPcView || Store.state.screen.startsWith('responder-'));
    setInterval(() => {
      if (isPcView || Store.state.screen.startsWith('responder-') || Store.state.screen.startsWith('child-')) {
        syncFromServer(false);
      }
    }, 1800);
  }
})();
