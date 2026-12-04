'use strict';
// ===== Efectos de sonido (Web Audio sintetizado, sin archivos) =====
const SFX = (() => {
  let ac = null, master, crowdG, noiseBuf, on = true, base = 0, lvl = -1;
  function init() {
    if (ac) return; const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); master = ac.createGain(); master.gain.value = .7; master.connect(ac.destination);
    const len = ac.sampleRate * 2; noiseBuf = ac.createBuffer(1, len, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    // murmullo del público: ruido filtrado en bucle
    const src = ac.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 550; bp.Q.value = .5;
    crowdG = ac.createGain(); crowdG.gain.value = 0; src.connect(bp).connect(crowdG).connect(master); src.start();
  }
  for (const ev of ['pointerdown', 'keydown', 'touchstart']) addEventListener(ev, () => { init(); if (ac && ac.state === 'suspended') ac.resume(); }, { passive: true });
  const ok = () => ac && on && ac.state === 'running';
  function noise(t0, dur, f, q, vol, type = 'bandpass', f2) {
    const s = ac.createBufferSource(); s.buffer = noiseBuf; const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t0); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + dur); fl.Q.value = q;
    const g = ac.createGain(); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + dur); s.connect(fl).connect(g).connect(master); s.start(t0, Math.random()); s.stop(t0 + dur + .05);
  }
  function tone(t0, dur, f, type, vol, f2) {
    const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    const g = ac.createGain(); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + .01); g.gain.exponentialRampToValueAtTime(.001, t0 + dur); o.connect(g).connect(master); o.start(t0); o.stop(t0 + dur + .05);
  }
  const S = {
    toggle() { on = !on; if (crowdG) crowdG.gain.setTargetAtTime(on ? base : 0, ac.currentTime, .1); return on; },
    clang() { if (!ok()) return; const t = ac.currentTime; for (const f of [1870, 2630, 3410]) tone(t, .3 + Math.random() * .25, f * rr(.95, 1.05), 'triangle', .07); noise(t, .07, 3500, 1, .3, 'highpass'); },
    block() { if (!ok()) return; const t = ac.currentTime; noise(t, .12, 900, 1.5, .5); tone(t, .18, 170, 'sine', .3, 80); tone(t, .22, 1200 * rr(.9, 1.1), 'triangle', .05); },
    hit(big) { if (!ok()) return; const t = ac.currentTime; noise(t, big ? .25 : .15, 800, 1, big ? .8 : .55, 'lowpass', 180); tone(t, .14, 150, 'sine', big ? .5 : .35, 55); },
    whoosh(low) { if (!ok()) return; const t = ac.currentTime; noise(t, low ? .35 : .2, low ? 400 : 900, 2, .25, 'bandpass', low ? 1200 : 2600); },
    fall() { if (!ok()) return; const t = ac.currentTime; tone(t, .45, 85, 'sine', .55, 38); noise(t, .55, 450, 1, .4, 'lowpass', 90); },
    roar(big) {
      if (!ok()) return; const t = ac.currentTime, d = big ? 1.4 : 1;
      const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(big ? 75 : 120, t); o.frequency.linearRampToValueAtTime(big ? 52 : 82, t + d);
      const lfo = ac.createOscillator(); lfo.frequency.value = big ? 24 : 32; const lg = ac.createGain(); lg.gain.value = big ? 18 : 25; lfo.connect(lg).connect(o.frequency);
      const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = big ? 500 : 750; const g = ac.createGain();
      g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(.55, t + .15); g.gain.exponentialRampToValueAtTime(.001, t + d);
      o.connect(fl).connect(g).connect(master); o.start(t); lfo.start(t); o.stop(t + d + .1); lfo.stop(t + d + .1); noise(t, d, 320, 1, .35, 'bandpass', 140);
    },
    tuba() { if (!ok()) return; const t = ac.currentTime; [[196, 0, .28], [262, .3, .28], [392, .6, .75]].forEach(([f, s, d]) => { tone(t + s, d, f, 'sawtooth', .18); tone(t + s, d, f / 2, 'square', .06); }); },
    cheer(k = 1) { if (!crowdG || !ok()) return; const t = ac.currentTime; crowdG.gain.cancelScheduledValues(t); crowdG.gain.setValueAtTime(crowdG.gain.value, t); crowdG.gain.linearRampToValueAtTime(base + .1 + .22 * k, t + .2); crowdG.gain.setTargetAtTime(base, t + .6, .6); },
    crowd(l) { if (!crowdG || l === lvl) return; lvl = l; base = l; crowdG.gain.setTargetAtTime(on ? l : 0, ac.currentTime, .6); },
  };
  return S;
})();
