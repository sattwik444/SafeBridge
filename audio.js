(function () {
  let speaking = false;
  let audioCtx = null;
  let musicTimer = null;
  let musicPlaying = false;
  let stepIdx = 0;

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

  function playNote(freq, dur = 0.55) {
    const ctx = ensureCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.075, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch (_) {}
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
    }
  };
})();
