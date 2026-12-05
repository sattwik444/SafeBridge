(function () {
  let speaking = false;
  let audioCtx = null;
  let musicTimer = null;
  let musicPlaying = false;
  let stepIdx = 0;

  // Voice call audio + ringback + WebRTC peer state
  let ringTimer = null;
  let ringActive = false;
  let greetingEl = null;
  let remoteAudioEl = null;
  let pc = null;
  let localStream = null;
  let pendingIce = [];

  const GREETING_CANDIDATES = [
    'assets/helper-greeting.mp3',
    'assets/helper-greeting.wav',
    'assets/helper-greeting.m4a',
    'assets/helper-greeting.ogg'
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
      remoteAudioEl.style.display = 'none';
      document.body.appendChild(remoteAudioEl);
    }
    return remoteAudioEl;
  }

  function createPeer(onIceCandidate, onConnected) {
    const RTCPC = window.RTCPeerConnection || window.webkitRTCPeerConnection;
    if (!RTCPC) return null;
    const peer = new RTCPC({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
    });
    peer.onicecandidate = (e) => {
      if (e.candidate && onIceCandidate) {
        onIceCandidate(e.candidate.toJSON());
      }
    };
    peer.ontrack = (e) => {
      const el = ensureRemoteAudio();
      if (e.streams && e.streams[0]) {
        el.srcObject = e.streams[0];
        el.play().catch(() => {});
      }
    };
    peer.onconnectionstatechange = () => {
      if ((peer.connectionState === 'connected' || peer.iceConnectionState === 'connected') && onConnected) {
        onConnected();
      }
    };
    return peer;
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
    speak() {
      // Read-aloud disabled
    },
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

    // Gentle ringback chime while waiting for responder/agent
    startRingback() {
      this.stopRingback();
      ringActive = true;
      const pulse = () => {
        if (!ringActive) return;
        playNote(440, 0.38, 0.06);
        setTimeout(() => { if (ringActive) playNote(480, 0.38, 0.05); }, 180);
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

    // Plays recorded helper-greeting audio (.mp3/.wav/.m4a/.ogg); invokes callback with status
    playGreeting(onStatus) {
      this.stopGreeting();
      let idx = 0;
      const tryNext = () => {
        if (idx >= GREETING_CANDIDATES.length) {
          playNote(523.25, 0.45, 0.07);
          setTimeout(() => playNote(659.25, 0.55, 0.07), 160);
          if (onStatus) onStatus('missing-file');
          return;
        }
        const src = GREETING_CANDIDATES[idx++];
        const el = new Audio(src);
        el.playsInline = true;
        greetingEl = el;
        el.oncanplaythrough = () => {
          el.oncanplaythrough = null;
          el.play().then(() => {
            if (onStatus) onStatus('playing', src);
          }).catch(() => {
            if (onStatus) onStatus('blocked', src);
          });
        };
        el.onended = () => {
          if (onStatus) onStatus('ended', src);
        };
        el.onerror = () => {
          if (greetingEl === el) tryNext();
        };
        el.load();
      };
      tryNext();
    },
    stopGreeting() {
      if (greetingEl) {
        try {
          greetingEl.pause();
          greetingEl.src = '';
        } catch (_) {}
        greetingEl = null;
      }
    },
    setGreetingMuted(muted) {
      if (greetingEl) greetingEl.muted = !!muted;
      if (remoteAudioEl) remoteAudioEl.muted = !!muted;
    },

    // WebRTC Hybrid Live Calling
    async startCallerPeer(onIce, onConnected) {
      this.closeCallPeer();
      pendingIce = [];
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return null;
        localStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        pc = createPeer((cand) => {
          pendingIce.push(cand);
          if (onIce) onIce(cand);
        }, onConnected);
        if (!pc) return null;
        localStream.getTracks().forEach(t => pc.addTrack(t, localStream));
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        return offer.sdp;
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
    async answerIncomingCall(offerSdp, callerIceList, onIce, onConnected) {
      this.closeCallPeer();
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return null;
        localStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        pc = createPeer(onIce, onConnected);
        if (!pc) return null;
        localStream.getTracks().forEach(t => pc.addTrack(t, localStream));
        await pc.setRemoteDescription({ type: 'offer', sdp: offerSdp });
        for (const c of (callerIceList || [])) {
          try { await pc.addIceCandidate(c); } catch (_) {}
        }
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        return answer.sdp;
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
      this.stopGreeting();
      if (pc) {
        try { pc.close(); } catch (_) {}
        pc = null;
      }
      if (localStream) {
        localStream.getTracks().forEach(t => { try { t.stop(); } catch (_) {} });
        localStream = null;
      }
      if (remoteAudioEl) {
        try { remoteAudioEl.srcObject = null; } catch (_) {}
      }
      pendingIce = [];
    }
  };
})();
