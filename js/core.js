'use strict';
// ===== Núcleo: utilidades, cámara, texturas, entrada =====
const W = 900, H = 600;               // mundo en metros
const $ = id => document.getElementById(id);
const TAU = Math.PI * 2;
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
let WR = mulberry(11);
const wr = (a = 0, b = 1) => a + (b - a) * WR();
const wpick = a => a[Math.floor(WR() * a.length)];
const rr = (a = 0, b = 1) => a + (b - a) * Math.random();
const rpick = a => a[Math.floor(Math.random() * a.length)];

const _sh = {};
function sh(c, f) {            // oscurece (f<1) o aclara (f>1) un color #rrggbb
  const k = c + f; if (_sh[k]) return _sh[k];
  const n = parseInt(c.slice(1), 16); let r = n >> 16, g = n >> 8 & 255, b = n & 255;
  if (f < 1) { r *= f; g *= f; b *= f; } else { const m = f - 1; r += (255 - r) * m; g += (255 - g) * m; b += (255 - b) * m; }
  return _sh[k] = `rgb(${r | 0},${g | 0},${b | 0})`;
}

const cv = $('c'), ctx = cv.getContext('2d');
let VW = innerWidth, VH = innerHeight, DPR = 1, K = 19;
const cam = { x: 210, y: 250, z: 2.4 };
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2); VW = innerWidth; VH = innerHeight;
  cv.width = VW * DPR; cv.height = VH * DPR;
}
addEventListener('resize', resize); resize();

// ===== Texturas procedurales (estilo plano, colores cálidos) =====
const T = {};
function wrapDraw(px, x, y, m, fn) {
  for (const dx of [0, px, -px]) for (const dy of [0, px, -px]) {
    if ((dx === 0 || (dx > 0 && x < m) || (dx < 0 && x > px - m)) && (dy === 0 || (dy > 0 && y < m) || (dy < 0 && y > px - m))) fn(x + dx, y + dy);
  }
}
function mkTex(px, meters, seed, fn) {
  const c = document.createElement('canvas'); c.width = c.height = px;
  const g = c.getContext('2d'); fn(g, px, mulberry(seed));
  const p = ctx.createPattern(c, 'repeat'); p.setTransform(new DOMMatrix([meters / px, 0, 0, meters / px, 0, 0])); p._m = meters / px;
  return p;
}
function buildTextures() {
  T.paving = mkTex(256, 16, 1, (g, px, r) => {
    g.fillStyle = '#8a8272'; g.fillRect(0, 0, px, px);
    const sw = 64, shh = 32;
    for (let row = 0; row < 8; row++) {
      const off = (row * 37) % 64;
      for (let i = -1; i < 5; i++) {
        const x = off + i * sw, y = row * shh;
        g.fillStyle = `hsl(${34 + r() * 6},${9 + r() * 6}%,${60 + r() * 9}%)`; g.fillRect(x + 1, y + 1, sw - 2, shh - 2);
        g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x + 1, y + 1, sw - 2, 2);
        g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(x + 1, y + shh - 3, sw - 2, 2);
        if (r() < .25) { g.fillStyle = 'rgba(70,55,35,.08)'; g.beginPath(); g.ellipse(x + r() * sw, y + r() * shh, 6 + r() * 10, 3 + r() * 5, 0, 0, TAU); g.fill(); }
      }
    }
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(60,50,40,.25)'; g.fillRect(r() * px, r() * px, 2, 1); }
  });
  T.basalt = mkTex(256, 16, 2, (g, px, r) => {
    g.fillStyle = '#2f3033'; g.fillRect(0, 0, px, px);
    const n = 13, cs = px / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const cx = (i + .5) * cs + (r() - .5) * cs * .35, cy = (j + .5) * cs + (r() - .5) * cs * .35, rad = cs * (.4 + r() * .12);
      const col = `hsl(${215 + r() * 20},${5 + r() * 5}%,${28 + r() * 12}%)`;
      const pts = []; const nv = 6 + (r() * 2 | 0), rot = r() * TAU;
      for (let v = 0; v < nv; v++) { const an = rot + v / nv * TAU, rd = rad * (.8 + r() * .3); pts.push([Math.cos(an) * rd, Math.sin(an) * rd]); }
      wrapDraw(px, cx, cy, rad * 1.4, (X, Y) => { g.fillStyle = col; g.beginPath(); pts.forEach((p, k) => k ? g.lineTo(X + p[0], Y + p[1]) : g.moveTo(X + p[0], Y + p[1])); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(X - rad * .5, Y - rad * .6, rad * .6, 1.5); });
    }
  });
  T.grass = mkTex(256, 16, 3, (g, px, r) => {
    g.fillStyle = '#69994a'; g.fillRect(0, 0, px, px);
    for (let i = 0; i < 26; i++) { const x = r() * px, y = r() * px, rad = 14 + r() * 34; wrapDraw(px, x, y, rad, (X, Y) => { g.fillStyle = r() < .5 ? 'rgba(46,96,40,.16)' : 'rgba(150,190,80,.14)'; g.beginPath(); g.ellipse(X, Y, rad, rad * .7, r() * 3, 0, TAU); g.fill(); }); }
    for (let i = 0; i < 700; i++) {
      const x = r() * px, y = r() * px; g.strokeStyle = r() < .5 ? '#55843a' : '#82b05a'; g.lineWidth = 1.3;
      wrapDraw(px, x, y, 8, (X, Y) => { g.beginPath(); g.moveTo(X, Y); g.lineTo(X - 2, Y - 5); g.moveTo(X, Y); g.lineTo(X + 1.5, Y - 6); g.moveTo(X, Y); g.lineTo(X + 4, Y - 4); g.stroke(); });
    }
    for (let i = 0; i < 18; i++) { g.fillStyle = r() < .5 ? '#f6f0d8' : '#f0cf4a'; g.beginPath(); g.arc(r() * px, r() * px, 1.5, 0, TAU); g.fill(); }
  });
  T.dirt = mkTex(256, 16, 4, (g, px, r) => {
    g.fillStyle = '#b79c6c'; g.fillRect(0, 0, px, px);
    for (let i = 0; i < 30; i++) { const x = r() * px, y = r() * px, rad = 12 + r() * 30; wrapDraw(px, x, y, rad, (X, Y) => { g.fillStyle = r() < .5 ? 'rgba(120,90,50,.13)' : 'rgba(230,200,140,.14)'; g.beginPath(); g.ellipse(X, Y, rad, rad * .7, r() * 3, 0, TAU); g.fill(); }); }
    for (let i = 0; i < 260; i++) { g.fillStyle = r() < .5 ? '#a38650' : '#cdb582'; g.fillRect(r() * px, r() * px, 2, 2); }
  });
  T.sand = mkTex(256, 16, 5, (g, px, r) => {
    g.fillStyle = '#e3cb92'; g.fillRect(0, 0, px, px);
    for (let i = 0; i < 24; i++) { const x = r() * px, y = r() * px, rad = 16 + r() * 30; wrapDraw(px, x, y, rad, (X, Y) => { g.fillStyle = r() < .5 ? 'rgba(180,140,80,.12)' : 'rgba(255,240,190,.2)'; g.beginPath(); g.ellipse(X, Y, rad, rad * .6, r() * 3, 0, TAU); g.fill(); }); }
    for (let i = 0; i < 300; i++) { g.fillStyle = r() < .5 ? '#c9ad72' : '#f3e2b3'; g.fillRect(r() * px, r() * px, 1.6, 1.6); }
  });
  T.marble = mkTex(256, 16, 6, (g, px, r) => {
    g.fillStyle = '#d6cfbd'; g.fillRect(0, 0, px, px);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      g.fillStyle = `hsl(40,${12 + r() * 8}%,${86 + r() * 6}%)`; g.fillRect(i * 64 + 1.5, j * 64 + 1.5, 61, 61);
      g.strokeStyle = 'rgba(120,120,130,.18)'; g.lineWidth = 1; g.beginPath(); g.moveTo(i * 64 + r() * 60, j * 64 + 2); g.quadraticCurveTo(i * 64 + r() * 60, j * 64 + 30, i * 64 + r() * 60, j * 64 + 62); g.stroke();
    }
  });
  T.mosaic = mkTex(128, 8, 7, (g, px, r) => {
    g.fillStyle = '#efe4c8'; g.fillRect(0, 0, px, px);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const x = i * 16, y = j * 16; g.fillStyle = (i + j) % 2 ? '#2f2a26' : '#efe4c8'; g.fillRect(x, y, 16, 16); g.fillStyle = '#b5472b'; g.beginPath(); g.moveTo(x + 8, y + 2); g.lineTo(x + 14, y + 8); g.lineTo(x + 8, y + 14); g.lineTo(x + 2, y + 8); g.fill(); }
  });
  T.water = mkTex(128, 16, 8, (g, px, r) => {
    g.fillStyle = '#4f8fb0'; g.fillRect(0, 0, px, px);
    for (let k = 0; k < 9; k++) { const y0 = k * 14 + 4; g.strokeStyle = k % 2 ? 'rgba(255,255,255,.22)' : 'rgba(20,60,100,.18)'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= px; x += 4) { const y = y0 + Math.sin(x / px * TAU * 2 + k) * 3; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
  });
  T.roofRed = mkTex(64, 4, 9, (g, px, r) => {
    g.fillStyle = '#b9532d'; g.fillRect(0, 0, px, px);
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#c4613a' : '#ad4a28'; g.fillRect(i * 8, 0, 4, px); }
    for (let j = 0; j < 7; j++) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, j * 9.2, px, 1.3); }
  });
  T.roofGold = mkTex(64, 4, 10, (g, px) => {
    g.fillStyle = '#d3a336'; g.fillRect(0, 0, px, px);
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#e4b94a' : '#c4932a'; g.fillRect(i * 8, 0, 4, px); }
    for (let j = 0; j < 7; j++) { g.fillStyle = 'rgba(80,50,0,.22)'; g.fillRect(0, j * 9.2, px, 1.3); }
  });
  T.roofWood = mkTex(64, 4, 11, (g, px, r) => {
    g.fillStyle = '#7d5232'; g.fillRect(0, 0, px, px);
    for (let j = 0; j < 8; j++) { g.fillStyle = `hsl(25,${38 + r() * 8}%,${30 + r() * 8}%)`; g.fillRect(0, j * 8 + 1, px, 6); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, j * 8, px, 1.5); }
  });
  T.roofSlate = mkTex(64, 4, 12, (g, px, r) => {
    g.fillStyle = '#7d8794'; g.fillRect(0, 0, px, px);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { g.fillStyle = `hsl(215,${8 + r() * 6}%,${48 + r() * 8}%)`; g.fillRect(i * 16 + (j % 2) * 8 - 8, j * 8 + 1, 15, 7); }
  });
  T.roofFlat = mkTex(64, 4, 13, (g, px, r) => {
    g.fillStyle = '#a79f90'; g.fillRect(0, 0, px, px);
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(80,70,55,.15)'; g.fillRect(r() * px, r() * px, 3, 2); }
  });
}

// ===== Entrada =====
const keys = {};
const joy = { x: 0, y: 0, run: false };
let touchMode = false;
addEventListener('keydown', e => { keys[e.code] = true; if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault(); if (window.onKey) window.onKey(e.code); });
addEventListener('keyup', e => { keys[e.code] = false; });
(function () {
  const st = $('stick'), kn = $('knob'); let id = null, cx = 0, cy = 0;
  function mv(t) { let dx = t.clientX - cx, dy = t.clientY - cy; const l = Math.hypot(dx, dy), m = 52; if (l > m) { dx *= m / l; dy *= m / l; } kn.style.transform = `translate(${dx}px,${dy}px)`; joy.x = dx / m; joy.y = dy / m; }
  st.addEventListener('touchstart', e => { e.preventDefault(); const t = e.changedTouches[0]; id = t.identifier; const r = st.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; mv(t); }, { passive: false });
  st.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) if (t.identifier === id) mv(t); }, { passive: false });
  const end = e => { for (const t of e.changedTouches) if (t.identifier === id) { id = null; kn.style.transform = ''; joy.x = joy.y = 0; } };
  st.addEventListener('touchend', end); st.addEventListener('touchcancel', end);
  addEventListener('touchstart', () => { if (!touchMode) { touchMode = true; document.body.classList.add('touch'); } }, { passive: true });
  const rn = $('run'); rn.addEventListener('touchstart', e => { e.preventDefault(); joy.run = !joy.run; rn.style.background = joy.run ? '#e3c06a' : ''; }, { passive: false });
})();
