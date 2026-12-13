// Offline procedural Web Audio pressroom synthesizer (steps, turn-stamps, paper-knife slit, bridge clank, misprint thud, victory bell).
(function (root) {
  'use strict';

  function createAudioSynth() {
    let ctx = null;
    let muted = false;

    function ensureContext() {
      if (muted) return null;
      const AudioCtor = root.AudioContext || root.webkitAudioContext;
      if (!AudioCtor) return null;
      if (!ctx) {
        try {
          ctx = new AudioCtor();
        } catch {
          return null;
        }
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
      }
      return ctx;
    }

    function playTone(freq, endFreq, duration, type, gainPeak) {
      const ac = ensureContext();
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type || 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainPeak || 0.08, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    function playNoiseBurst(duration, highpassHz, gainPeak) {
      const ac = ensureContext();
      if (!ac) return;
      const sampleCount = Math.max(256, Math.floor(ac.sampleRate * duration));
      const buffer = ac.createBuffer(1, sampleCount, ac.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
      }
      const src = ac.createBufferSource();
      src.buffer = buffer;

      const filter = ac.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = highpassHz || 2600;
      filter.Q.value = 1.2;

      const gain = ac.createGain();
      const now = ac.currentTime;
      gain.gain.setValueAtTime(gainPeak || 0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ac.destination);
      src.start(now);
    }

    return {
      isMuted: function () { return muted; },
      toggleMute: function () {
        muted = !muted;
        return muted;
      },
      playStep: function () {
        playTone(170, 95, 0.045, 'triangle', 0.035);
      },
      playTurnStamp: function (chainLevel) {
        const notes = [330, 392, 440, 523.25, 659.25];
        const f = notes[Math.max(0, Math.min(notes.length - 1, (chainLevel || 1) - 1))];
        playTone(110, 62, 0.06, 'sine', 0.075);
        playTone(f, f * 1.03, 0.13, 'triangle', 0.065);
      },
      playPaperKnifeSlit: function () {
        playNoiseBurst(0.14, 3400, 0.15);
        playTone(580, 220, 0.09, 'sawtooth', 0.04);
      },
      playLeadBridge: function () {
        playTone(260, 140, 0.11, 'square', 0.055);
        playTone(520, 480, 0.08, 'triangle', 0.045);
      },
      playQuoinRatchet: function () {
        playTone(420, 310, 0.055, 'square', 0.045);
        setTimeout(function () {
          playTone(540, 410, 0.07, 'square', 0.05);
        }, 48);
      },
      playBrayerSmear: function () {
        playTone(130, 52, 0.2, 'sawtooth', 0.085);
        playNoiseBurst(0.11, 750, 0.09);
      },
      playRecall: function () {
        playTone(280, 620, 0.14, 'sine', 0.065);
      },
      playProofSeal: function () {
        playTone(523.25, 659.25, 0.14, 'triangle', 0.07);
        setTimeout(function () {
          playTone(783.99, 1046.5, 0.2, 'triangle', 0.065);
        }, 70);
      },
      playMisprint: function () {
        playTone(145, 58, 0.22, 'sawtooth', 0.09);
        playNoiseBurst(0.09, 900, 0.08);
      },
      playVictory: function () {
        const chord = [523.25, 659.25, 783.99, 1046.5];
        for (let i = 0; i < chord.length; i++) {
          (function (idx) {
            setTimeout(function () {
              playTone(chord[idx], chord[idx], 0.28, 'triangle', 0.065);
            }, idx * 75);
          })(i);
        }
      },
      playDefeat: function () {
        playTone(220, 110, 0.25, 'sawtooth', 0.08);
        setTimeout(function () {
          playTone(155, 82, 0.34, 'sawtooth', 0.08);
        }, 140);
      }
    };
  }

  root.AudioSynth = {
    createAudioSynth: createAudioSynth
  };
})(window);
