// All sound is synthesized with WebAudio — no files, no network.
// A soft ping for scans, a chime for discoveries, a thud for impacts.

export function createSound() {
  let ctx = null;
  let muted = false;
  let thrustNode = null;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    g.gain.setValueAtTime(gain, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    osc.connect(g).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur + 0.02);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      if (muted && thrustNode) {
        try { thrustNode.stop(); } catch { /* already stopped */ }
        thrustNode = null;
      }
      return muted;
    },
    isMuted() {
      return muted;
    },
    ping() {
      tone(880, 0.18, 'sine', 0.12, 1320);
    },
    tick() {
      tone(1180, 0.05, 'square', 0.05);
    },
    discovery() {
      tone(523, 0.16, 'triangle', 0.16);
      setTimeout(() => tone(659, 0.16, 'triangle', 0.16), 110);
      setTimeout(() => tone(784, 0.32, 'triangle', 0.18), 220);
    },
    hit() {
      tone(140, 0.22, 'sawtooth', 0.2, 60);
    },
    dock() {
      tone(440, 0.2, 'sine', 0.12, 660);
    },
    fanfare() {
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.16), i * 130));
    },
    setThrust(on) {
      if (muted) return;
      const ac = ensure();
      if (!ac) return;
      if (on && !thrustNode) {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = 'sawtooth';
        osc.frequency.value = 52;
        g.gain.value = 0.045;
        const filter = ac.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 320;
        osc.connect(filter).connect(g).connect(ac.destination);
        osc.start();
        thrustNode = osc;
      } else if (!on && thrustNode) {
        try { thrustNode.stop(); } catch { /* already stopped */ }
        thrustNode = null;
      }
    },
  };
}
