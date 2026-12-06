(function () {
  let speaking = false;
  let audioCtx = null;
  let musicTimer = null;
  let musicPlaying = false;
  let stepIdx = 0;

  // Voice call & sequence audio state
  let ringTimer = null;
  let ringActive = false;
  let clipEl = null;
  let clipSrcNode = null;
  let clipGain = null;
  let clipMuted = false;
  let clipGen = 0;

  let remoteAudioEl = null;
  let pc = null;
  let localStream = null;
  let cachedIceServers = null;
  let cachedIceAt = 0;

  const DEFAULT_ICE = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun.cloudflare.com:3478' }
  ];

  const SCALE_BY_LANG = {
    English: [261.63, 293.66, 329.63, 392.00, 440.00, 392.00, 329.63, 293.66],
    Hindi: [261.63, 293.66, 329.63, 369.99, 392.00, 440.00, 493.88, 392.00],
    Bengali: [293.66, 329.63, 369.99, 440.00, 493.88, 440.00, 369.99, 329.63]
  };

  function ensureCtx() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') {
      try { audioCtx.resume(); } catch (_) {}
    }
    return audioCtx;
  }

  function playNote(freq, dur = 0.55, vol = 0.075) {
    const ctx = ensureCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(vol, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch (_) {}
  }

  function ensureRemoteAudio() {
    if (!remoteAudioEl) {
      remoteAudioEl = document.createElement('audio');
      remoteAudioEl.autoplay = true;
      remoteAudioEl.playsInline = true;
      remoteAudioEl.setAttribute('playsinline', 'true');
      remoteAudioEl.style.display = 'none';
      document.body.appendChild(remoteAudioEl);
    }
    remoteAudioEl.muted = false;
    remoteAudioEl.volume = 1.0;
    return remoteAudioEl;
  }

  async function loadIceServers() {
    if (cachedIceServers && Date.now() - cachedIceAt < 300000) {
      return cachedIceServers;
    }
    if (window.location.protocol.startsWith('http')) {
      try {
        const r = await fetch('/api/rtc-config');
        if (r.ok) {
          const data = await r.json();
          if (data && Array.isArray(data.iceServers) && data.iceServers.length) {
            cachedIceServers = data.iceServers;
            cachedIceAt = Date.now();
            return cachedIceServers;
          }
        }
      } catch (_) {}
    }
    return DEFAULT_ICE;
  }

  function createPeer(iceServers, onIceCandidate, onStateChange) {
    const RTCPC = window.RTCPeerConnection || window.webkitRTCPeerConnection;
    if (!RTCPC) return null;
    const peer = new RTCPC({ iceServers: iceServers || DEFAULT_ICE });
    peer.onicecandidate = (e) => {
      if (e.candidate && onIceCandidate) {
        onIceCandidate(e.candidate.toJSON());
      }
    };
    peer.ontrack = (e) => {
      const el = ensureRemoteAudio();
      const stream = (e.streams && e.streams[0]) ? e.streams[0] : new MediaStream([e.track]);
      el.srcObject = stream;
      el.muted = clipMuted;
      el.play().catch(() => {});
    };
    const emitState = () => {
      const st = peer.connectionState || peer.iceConnectionState || '';
      if (onStateChange) onStateChange(st);
    };
    peer.onconnectionstatechange = emitState;
    peer.oniceconnectionstatechange = emitState;
    return peer;
  }

  function waitForIceWindow(peer, ms = 750) {
    return new Promise((resolve) => {
      if (!peer || peer.iceGatheringState === 'complete') {
        resolve();
        return;
      }
      const done = () => {
        clearTimeout(t);
        peer.removeEventListener('icegatheringstatechange', onState);
        resolve();
      };
      const onState = () => {
        if (peer.iceGatheringState === 'complete') done();
      };
      const t = setTimeout(done, ms);
      peer.addEventListener('icegatheringstatechange', onState);
    });
  }

  window.SafeBridgeAudio = {
    isSpeaking() {
      return speaking;
    },
    stop() {
      speaking = false;
      if ('speechSynthesis' in window) {
        try { window.speechSynthesis.cancel(); } catch (_) {}
      }
    },
    speak() {},
    isMusicPlaying() {
      return musicPlaying;
    },
    startMusic(track) {
      this.stopMusic();
      const notes = (track && SCALE_BY_LANG[track.lang]) || SCALE_BY_LANG.English;
      const offset = track && track.pitchOffset ? track.pitchOffset : 1;
      musicPlaying = true;
      stepIdx = 0;
      const tick = () => {
        if (!musicPlaying) return;
        const baseFreq = notes[stepIdx % notes.length] * offset;
        playNote(baseFreq, 0.52);
        if (stepIdx % 2 === 0) {
          playNote(baseFreq * 0.5, 0.85);
        }
        stepIdx += 1;
      };
      tick();
      musicTimer = setInterval(tick, 620);
    },
    stopMusic() {
      musicPlaying = false;
      if (musicTimer) {
        clearInterval(musicTimer);
        musicTimer = null;
      }
    },

    // Must be called synchronously inside user click handlers before any await
    unlockCallAudio() {
      ensureCtx();
      const el = ensureRemoteAudio();
      // Play 1-frame silent buffer / prime element inside gesture so async ontrack never gets blocked
      try {
        const ctx = ensureCtx();
        if (ctx) {
          const b = ctx.createBuffer(1, 1, 22050);
          const s = ctx.createBufferSource();
          s.buffer = b;
          s.connect(ctx.destination);
          s.start(0);
        }
      } catch (_) {}
      if (el && !el.srcObject) {
        el.muted = false;
      }
    },

    startRingback() {
      this.stopRingback();
      ringActive = true;
      const pulse = () => {
        if (!ringActive) return;
        playNote(440, 0.35, 0.05);
        setTimeout(() => { if (ringActive) playNote(480, 0.35, 0.045); }, 180);
      };
      pulse();
      ringTimer = setInterval(pulse, 2200);
    },
    stopRingback() {
      ringActive = false;
      if (ringTimer) {
        clearInterval(ringTimer);
        ringTimer = null;
      }
    },

    // Plays an imported voice clip (e.g. 'assets/1.mp4', 'assets/2.mp4', 'assets/3.mp4') once and resolves when finished or cancelled
    playClipOnce(src) {
      this.stopClip();
      const myGen = ++clipGen;
      const ctx = ensureCtx();

      return new Promise(async (resolve) => {
        const finish = (ok) => resolve({ ok, cancelled: myGen !== clipGen });

        if (ctx && window.fetch) {
          try {
            const resp = await fetch(src);
            if (myGen !== clipGen) return finish(false);
            if (resp.ok) {
              const buf = await resp.arrayBuffer();
              if (myGen !== clipGen) return finish(false);
              const decoded = await ctx.decodeAudioData(buf);
              if (myGen !== clipGen) return finish(false);
              const node = ctx.createBufferSource();
              const gain = ctx.createGain();
              node.buffer = decoded;
              gain.gain.value = clipMuted ? 0 : 1;
              node.connect(gain);
              gain.connect(ctx.destination);
              node.onended = () => {
                if (clipSrcNode === node) clipSrcNode = null;
                finish(true);
              };
              clipSrcNode = node;
              clipGain = gain;
              node.start(0);
              return;
            }
          } catch (_) {
            if (myGen !== clipGen) return finish(false);
          }
        }

        // Fallback HTMLAudioElement
        const el = new Audio(src);
        el.playsInline = true;
        el.muted = clipMuted;
        clipEl = el;
        el.onended = () => {
          if (clipEl === el) clipEl = null;
          finish(true);
        };
        el.onerror = () => {
          if (clipEl === el) clipEl = null;
          finish(false);
        };
        el.play().catch(() => finish(false));
      });
    },
    stopClip() {
      clipGen += 1;
      if (clipSrcNode) {
        try { clipSrcNode.stop(); } catch (_) {}
        clipSrcNode = null;
      }
      clipGain = null;
      if (clipEl) {
        try {
          clipEl.pause();
          clipEl.src = '';
        } catch (_) {}
        clipEl = null;
      }
    },
    setAudioOutputMuted(muted) {
      clipMuted = !!muted;
      if (clipGain) clipGain.gain.value = clipMuted ? 0 : 1;
      if (clipEl) clipEl.muted = clipMuted;
      if (remoteAudioEl) remoteAudioEl.muted = clipMuted;
    },

    // WebRTC 2-Way Live Calling (STUN + optional TURN)
    async startCallerPeer(onIce, onStateChange) {
      this.closeCallPeer();
      const pendingIce = [];
      let flushIce = true;
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return null;
        localStream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
        });
        const iceServers = await loadIceServers();
        pc = createPeer(iceServers, (cand) => {
          if (flushIce) pendingIce.push(cand);
          else if (onIce) onIce(cand);
        }, onStateChange);
        if (!pc) return null;
        localStream.getAudioTracks().forEach(t => {
          t.enabled = true;
          pc.addTrack(t, localStream);
        });
        pc.getTransceivers().forEach(tr => { tr.direction = 'sendrecv'; });
        const offer = await pc.createOffer({ offerToReceiveAudio: true });
        await pc.setLocalDescription(offer);
        await waitForIceWindow(pc, 750);
        flushIce = false;
        const usingTurn = iceServers.some(s => String(s.urls || '').startsWith('turn'));
        return {
          sdp: pc.localDescription ? pc.localDescription.sdp : offer.sdp,
          ice: pendingIce.slice(),
          hasTurn: usingTurn
        };
      } catch (_) {
        this.closeCallPeer();
        return null;
      }
    },
    async applyCallerAnswer(answerSdp, calleeIceList) {
      if (!pc || !answerSdp) return false;
      try {
        if (!pc.currentRemoteDescription) {
          await pc.setRemoteDescription({ type: 'answer', sdp: answerSdp });
        }
        for (const c of (calleeIceList || [])) {
          try { await pc.addIceCandidate(c); } catch (_) {}
        }
        return true;
      } catch (_) {
        return false;
      }
    },
    async answerIncomingCall(offerSdp, callerIceList, onIce, onStateChange) {
      this.closeCallPeer();
      const gathered = [];
      let flushIce = true;
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return null;
        localStream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
        });
        const iceServers = await loadIceServers();
        pc = createPeer(iceServers, (cand) => {
          if (flushIce) gathered.push(cand);
          else if (onIce) onIce(cand);
        }, onStateChange);
        if (!pc) return null;
        localStream.getAudioTracks().forEach(t => {
          t.enabled = true;
          pc.addTrack(t, localStream);
        });
        await pc.setRemoteDescription({ type: 'offer', sdp: offerSdp });
        pc.getTransceivers().forEach(tr => { tr.direction = 'sendrecv'; });
        for (const c of (callerIceList || [])) {
          try { await pc.addIceCandidate(c); } catch (_) {}
        }
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        await waitForIceWindow(pc, 750);
        flushIce = false;
        const usingTurn = iceServers.some(s => String(s.urls || '').startsWith('turn'));
        return {
          sdp: pc.localDescription ? pc.localDescription.sdp : answer.sdp,
          ice: gathered,
          hasTurn: usingTurn
        };
      } catch (_) {
        this.closeCallPeer();
        return null;
      }
    },
    async addRemoteIceCandidates(list) {
      if (!pc) return;
      for (const c of (list || [])) {
        try { await pc.addIceCandidate(c); } catch (_) {}
      }
    },
    setMicMuted(muted) {
      if (localStream) {
        localStream.getAudioTracks().forEach(t => { t.enabled = !muted; });
      }
    },
    closeCallPeer() {
      this.stopRingback();
      this.stopClip();
      clipMuted = false;
      if (pc) {
        try { pc.close(); } catch (_) {}
        pc = null;
      }
      if (localStream) {
        localStream.getTracks().forEach(t => { try { t.stop(); } catch (_) {} });
        localStream = null;
      }
      if (remoteAudioEl) {
        try {
          remoteAudioEl.srcObject = null;
          remoteAudioEl.muted = false;
        } catch (_) {}
      }
    }
  };
})();
