/**
 * COMPASS ABACUS — Nautical Audio Engine (Web Audio API)
 * Generates crisp procedural sound effects offline with zero external audio files.
 */
(function (global) {
  "use strict";

  const AudioEngine = (function () {
    let context = null;
    let enabled = false;

    function ensureContext() {
      if (!enabled) {
        return null;
      }
      if (!context) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) {
          return null;
        }
        context = new AudioCtx();
      }
      if (context.state === "suspended") {
        context.resume().catch(() => {});
      }
      return context;
    }

    function playTone(freqStart, freqEnd, duration, type, volume) {
      const ctx = ensureContext();
      if (!ctx) {
        return;
      }
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || "triangle";
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume || 0.12, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    function isEnabled() {
      return enabled;
    }

    function setEnabled(nextState) {
      enabled = Boolean(nextState);
      if (enabled) {
        playTone(440, 660, 0.12, "triangle", 0.09);
      }
      return enabled;
    }

    function toggle() {
      return setEnabled(!enabled);
    }

    function playClick() {
      playTone(520, 340, 0.07, "triangle", 0.08);
    }

    function playCompassTick() {
      playTone(760, 420, 0.06, "sine", 0.07);
    }

    function playBead() {
      playTone(620, 480, 0.055, "square", 0.05);
    }

    function playSail() {
      playTone(330, 495, 0.16, "triangle", 0.09);
      setTimeout(() => playTone(495, 660, 0.22, "triangle", 0.09), 90);
    }

    function playVictory() {
      playTone(392, 523, 0.16, "triangle", 0.1);
      setTimeout(() => playTone(523, 659, 0.18, "triangle", 0.1), 110);
      setTimeout(() => playTone(659, 784, 0.3, "triangle", 0.11), 230);
    }

    return {
      isEnabled,
      setEnabled,
      toggle,
      playClick,
      playCompassTick,
      playBead,
      playSail,
      playVictory
    };
  })();

  global.CompassAbacus = global.CompassAbacus || {};
  global.CompassAbacus.audio = AudioEngine;
})(window);
