'use strict';
// ===== Primitivas, edificios, props, personas y animales (unidades = metros) =====
const PR = [];      // props ordenables por profundidad
const GD = [];      // dibujos a nivel del suelo
const SOL = [];     // colisiones
const LIGHTS = [];  // luces nocturnas
let TM = 0, NIGHT = 0;
const addP = (x0, x1, yb, top, fn) => PR.push({ x0, x1, y: yb, top, fn });
const addG = (x0, y0, x1, y1, fn) => GD.push({ x0, y0, x1, y1, fn });
const solidR = (x, y, w, h) => SOL.push({ t: 0, x, y, w, h });
const solidE = (cx, cy, rx, ry) => SOL.push({ t: 1, cx, cy, rx, ry });

const fr = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
const fc = (x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
const fe = (x, y, rx, ry, c, rot = 0) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fill(); };
const ln = (x1, y1, x2, y2, c, w = .1) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
const poly = (p, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.closePath(); ctx.fill(); };
const outline = (x, y, w, h, c = 'rgba(40,28,15,.35)', lw = .12) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.strokeRect(x, y, w, h); };
function shadowBox(x, y, w, d, Hh) { ctx.fillStyle = 'rgba(35,28,20,.25)'; ctx.fillRect(x + Hh * .1, y + d, w, Hh * .13 + .5); ctx.fillRect(x + w, y + Hh * .04, Hh * .1 + .4, d); }
function dkText(t, x, y, size, c, align = 'center') { ctx.font = `bold ${size}px Georgia,serif`; ctx.textAlign = align; ctx.fillStyle = c; ctx.fillText(t, x, y); }

function column(cx, base, h, cw, col) {
  fr(cx - cw * .68, base - .5, cw * 1.36, .5, sh(col, .82));
  fr(cx - cw / 2, base - h, cw, h - .5, col);
  fr(cx + cw * .1, base - h, cw * .4, h - .5, sh(col, .86));
  fr(cx - cw / 2, base - h, cw * .16, h - .5, sh(col, 1.25));
  fr(cx - cw * .68, base - h - .15, cw * 1.36, .8, sh(col, .94));
}

function arcade(x, y, w, h, n, tiers, dark, line) {
  const th = h / tiers, pw = w / n;
  for (let t = 0; t < tiers; t++) {
    const ty = y + t * th;
    ctx.fillStyle = dark; ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const aw = pw * .62, ax = x + i * pw + (pw - aw) / 2, ah = th * .76, ay = ty + th * .18;
      ctx.moveTo(ax, ay + ah); ctx.lineTo(ax, ay + aw / 2); ctx.arc(ax + aw / 2, ay + aw / 2, aw / 2, Math.PI, 0); ctx.lineTo(ax + aw, ay + ah); ctx.closePath();
    }
    ctx.fill();
    fr(x, ty + th - .16, w, .16, line || 'rgba(0,0,0,.18)');
  }
}

// ---------- Templo (frontal, con podio, escaleras, columnas y frontón) ----------
function temple(o) {
  const { x, y, w, d } = o, P = o.P ?? 3, Hc = o.Hc ?? 9, ent = o.ent ?? 2, R = o.R ?? Math.min(5, w * .14), y0 = y + d;
  const cols = o.cols ?? 6, cw = o.cw ?? 1.3, wall = o.wall || '#ece5d3', col = o.col || '#f3eddd', pod = o.podium || '#b9ae96';
  const roof = o.roof || T.roofRed, rd = Math.max(d - (P + Hc + ent + R + 1), 5), top = d + 4, cx = x + w / 2;
  if (!o.noSolid) solidR(x, y, w, d);
  addP(x, x + w, y0, top, () => {
    shadowBox(x, y, w, d, P + Hc);
    fr(x, y0 - P, w, P, pod); fr(x, y0 - P, w, .5, sh(pod, 1.25)); outline(x, y0 - P, w, P);
    const ns = o.steps ?? 4, sh_ = P / ns, sw = o.stepW ?? w * .55, sx = cx - sw / 2;
    if (ns > 0) for (let i = 0; i < ns; i++) { const yg = y0 + (ns - i) * .7, hi = (i + 1) * sh_; fr(sx, yg - hi, sw, sh_, '#b3a88f'); fr(sx, yg - hi - .7, sw, .7, '#e3dbc6'); }
    const colBase = y0 - P - .9, topE = colBase - Hc - ent;
    ctx.fillStyle = roof; ctx.beginPath(); ctx.moveTo(x - .5, topE); ctx.lineTo(cx, topE - R); ctx.lineTo(cx, topE - R - rd); ctx.lineTo(x - .5, topE - rd); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.fill();
    ctx.fillStyle = roof; ctx.beginPath(); ctx.moveTo(x + w + .5, topE); ctx.lineTo(cx, topE - R); ctx.lineTo(cx, topE - R - rd); ctx.lineTo(x + w + .5, topE - rd); ctx.fill();
    ln(cx, topE - R, cx, topE - R - rd, 'rgba(60,30,10,.5)', .3);
    fr(x + 1, colBase - Hc, w - 2, Hc, sh(wall, .88));
    fr(x + 1, colBase - Hc, w - 2, 1.2, sh(wall, .78));
    if (o.door !== false) { const dw = Math.min(5, w * .16); fr(cx - dw / 2, colBase - 7.2 - Hc * .35 - 2, dw, Hc * .35 + 2 + 2.7, o.doorC || '#4a3322'); }
    fr(x - .3, topE, w + .6, ent, wall); fr(x - .3, topE + ent * .35, w + .6, ent * .3, sh(wall, .92));
    fr(x - .5, topE - .4, w + 1, .5, sh(wall, 1.1));
    poly([x - .5, topE - .4, x + w + .5, topE - .4, cx, topE - R - .4], wall);
    poly([x + 1.2, topE - 1, x + w - 1.2, topE - 1, cx, topE - R + .6], sh(wall, .9));
    if (o.pedFig !== false) for (let i = 0; i < 5; i++) fc(cx + (i - 2) * (w * .08), topE - 1.7 - (2 - Math.abs(i - 2)) * R * .06, .5, o.figC || '#c9bfa4');
    ctx.strokeStyle = 'rgba(40,28,15,.4)'; ctx.lineWidth = .15; ctx.beginPath(); ctx.moveTo(x - .5, topE - .4); ctx.lineTo(cx, topE - R - .4); ctx.lineTo(x + w + .5, topE - .4); ctx.stroke();
    if (o.acro !== false) { fc(cx, topE - R - 1.1, .55, '#d8b24a'); fc(x - .2, topE - 1, .45, '#d8b24a'); fc(x + w + .2, topE - 1, .45, '#d8b24a'); }
    for (let i = 0; i < cols; i++) { const px = cols > 1 ? x + 1 + cw / 2 + i * (w - 2 - cw) / (cols - 1) : cx; column(px, colBase, Hc, cw, col); }
    if (o.name) dkText(o.name, cx, topE + ent * .8, Math.min(1.1, w / (o.name.length * .62)), 'rgba(90,70,40,.8)');
  });
}

// ---------- Salón con fachada de muro (Curia) ----------
function hall(o) {
  const { x, y, w, d, H } = o, y0 = y + d, cx = x + w / 2, wall = o.wall, R = o.R ?? 4.5;
  solidR(x, y, w, d);
  const rd = Math.max(d - (H + R), 4);
  addP(x, x + w, y0, d + 4, () => {
    shadowBox(x, y, w, d, H);
    fr(x, y0 - H, w, H, wall); fr(x, y0 - 1.5, w, 1.5, o.base || '#bbb09a');
    ctx.fillStyle = o.roof || T.roofRed; ctx.beginPath(); ctx.moveTo(x - .4, y0 - H); ctx.lineTo(cx, y0 - H - R); ctx.lineTo(cx, y0 - H - R - rd); ctx.lineTo(x - .4, y0 - H - rd); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + w + .4, y0 - H); ctx.lineTo(cx, y0 - H - R); ctx.lineTo(cx, y0 - H - R - rd); ctx.lineTo(x + w + .4, y0 - H - rd); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.fill();
    poly([x - .4, y0 - H, x + w + .4, y0 - H, cx, y0 - H - R], sh(wall, 1.1)); poly([x + 1.4, y0 - H - .5, x + w - 1.4, y0 - H - .5, cx, y0 - H - R + 1.1], sh(wall, .93));
    const dw = w * .3; fr(cx - dw / 2, y0 - H + 1.6, dw, H - 1.6, '#6d4a2a'); fr(cx - dw / 2, y0 - H + 1.6, dw, .5, '#b78a4a'); ln(cx, y0 - H + 1.6, cx, y0, '#b78a4a', .15);
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { column(cx + s * (dw / 2 + 1.5 + i * 2.2), y0 - .6, H - 1, .9, sh(wall, 1.15)); }
    for (let i = 0; i < 3; i++) { const wx = x + 1.5 + i * (w - 3) / 2.5 * .0; }
    if (o.name) dkText(o.name, cx, y0 - H - .3 + .5, 1.0, 'rgba(70,50,30,.85)');
  });
}

// ---------- Basílica / edificio de arcadas con tejado largo ----------
function basilica(o) {
  const { x, y, w, d, H } = o, y0 = y + d, n = o.n ?? Math.round(w / 4.2), tiers = o.tiers ?? 2, wall = o.wall || '#d8cdb0';
  if (!o.noSolid) solidR(x, y, w, d);
  addP(x, x + w, y0, d + 4, () => {
    shadowBox(x, y, w, d, H);
    fr(x, y0 - H, w, H, wall);
    arcade(x + .4, y0 - H + 1.2, w - .8, H - 1.6, n, tiers, o.dark || '#3d3126', 'rgba(0,0,0,.16)');
    fr(x, y0 - H, w, 1.0, sh(wall, 1.12)); fr(x, y0 - 1.0, w, 1.0, sh(wall, .86)); outline(x, y0 - H, w, H);
    const rd = Math.max(o.rd ?? (d - H), 6), hd = rd / 2, R = Math.min(5, hd * .6);
    ctx.fillStyle = o.roof || T.roofRed; ctx.fillRect(x - .5, y0 - H - rd, w + 1, hd - R); ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x - .5, y0 - H - rd, w + 1, hd - R);
    ctx.fillStyle = o.roof || T.roofRed; ctx.fillRect(x - .5, y0 - H - rd + hd - R, w + 1, hd + R);
    ln(x - .5, y0 - H - rd + hd - R, x + w + .5, y0 - H - rd + hd - R, 'rgba(255,230,190,.55)', .35);
    outline(x - .5, y0 - H - rd, w + 1, rd);
    if (o.statues) for (let i = 0; i < w / 6; i++) { const sx = x + 2 + i * 6; fr(sx, y0 - H - 1.2, .8, 1.2, '#e8e0cc'); fc(sx + .4, y0 - H - 1.6, .35, '#e8e0cc'); }
    if (o.name) dkText(o.name, x + w / 2, y0 - H + .9, 1.0, 'rgba(60,45,30,.9)');
  });
}

// ---------- Tholos (templo circular de Vesta) ----------
function tholos(cx, cy, r, o = {}) {
  const P = 2, Hc = 7, ent = 1.2, R = 5, nc = 18, col = '#f3eddd', rho = r * .9;
  solidE(cx, cy, r + .5, r + .5);
  addP(cx - r - 1, cx + r + 1, cy + r + 1, P + Hc + ent + R + r + 2, () => {
    fe(cx + 1.2, cy + r * .5, r + 1.4, r * .55, 'rgba(35,28,20,.22)');
    fr(cx - r - 1, cy - P, 2 * r + 2, P, '#b9ae96'); fc(cx, cy, r + 1, '#b9ae96'); fc(cx, cy - P, r + 1, '#dcd3bd');
    const cy2 = cy - P, rc = r * .66;
    for (let i = 0; i < nc; i++) { const a = i / nc * TAU; if (Math.sin(a) < 0) column(cx + rho * Math.cos(a), cy2 + rho * Math.sin(a), Hc, .95, col); }
    fr(cx - rc, cy2 - Hc, 2 * rc, Hc, '#e6dfcb'); fc(cx, cy2, rc, '#e6dfcb'); fc(cx, cy2 - Hc, rc, '#d8cfb8');
    fr(cx - 1.4, cy2 + rc - Hc * .6 - .3, 2.8, Hc * .6, '#4a3322'); fc(cx, cy2 + rc - Hc * .6 - .3, 1.4, '#4a3322');
    for (let i = 0; i < nc; i++) { const a = i / nc * TAU; if (Math.sin(a) >= 0) column(cx + rho * Math.cos(a), cy2 + rho * Math.sin(a), Hc, .95, col); }
    const ty = cy2 - Hc - ent;
    ctx.strokeStyle = '#e8e0cc'; ctx.lineWidth = ent; ctx.beginPath(); ctx.ellipse(cx, ty + ent / 2 + Hc * 0 + 0, rho + .5, 0.001, 0, 0, TAU); ctx.stroke();
    fc(cx, ty + ent + Hc * 0, rho + .6, '#d8cfb8'); fc(cx, ty, rho + .6, '#efe8d6');
    for (let i = 0; i < 7; i++) { const t = i / 7; fc(cx, ty - t * R, rho * (1 - t * .92) + .4, i % 2 ? '#b9532d' : '#c4613a'); }
    fc(cx, ty - R, .6, '#d8b24a');
    ln(cx, ty - R - .4, cx, ty - R - 2, 'rgba(120,120,120,.45)', .25);
  });
}

// ---------- Arco (Tito), con paso en dirección N-S ----------
function arch(x, y, w, d, H, pw, name) {
  const y0 = y + d, pl = (w - pw) / 2, Ho = H * .62;
  solidR(x, y, pl, d); solidR(x + w - pl, y, pl, d);
  addP(x, x + w, y0, H + 3, () => {
    shadowBox(x, y, w, d, H);
    ctx.fillStyle = '#e6dfcb'; ctx.beginPath(); ctx.rect(x, y0 - H, w, H);
    ctx.moveTo(x + pl, y0); ctx.lineTo(x + pl, y0 - Ho + pw / 2); ctx.arc(x + w / 2, y0 - Ho + pw / 2, pw / 2, Math.PI, 0); ctx.lineTo(x + pl + pw, y0); ctx.closePath(); ctx.fill('evenodd');
    ctx.fillStyle = 'rgba(30,20,10,.22)'; ctx.beginPath(); ctx.moveTo(x + pl, y0); ctx.lineTo(x + pl, y0 - Ho + pw / 2); ctx.arc(x + w / 2, y0 - Ho + pw / 2, pw / 2, Math.PI, 0); ctx.lineTo(x + pl + pw, y0); ctx.fill();
    fr(x, y0 - H, w, 1.2, '#f2ecda'); fr(x - .3, y0 - H, w + .6, .6, '#f7f2e2');
    fr(x + .8, y0 - H + 1.8, w - 1.6, 2.6, '#d3cab2'); dkText('SENATVS POPVLVSQVE ROMANVS', x + w / 2, y0 - H + 3.0, .72, '#5b4a34'); dkText('DIVO TITO DIVI VESPASIANI F. VESPASIANO AVGVSTO', x + w / 2, y0 - H + 3.95, .52, '#5b4a34');
    fr(x, y0 - H + 4.6, w, .4, '#b8ad94');
    for (let i = 0; i < 8; i++) fr(x + .6 + i * (w - 2) / 7.6, y0 - H + 5.4, .9, 1.2, i % 2 ? '#b9ae96' : '#c9bfa6');
    for (const s of [0, 1]) { const px = s ? x + w - pl / 2 : x + pl / 2; column(px - .1, y0 - .3, H * .55, 1.0, '#f3eddd'); }
    fr(x - .3, y0 - .9, pl + .3, .9, '#bdb29a'); fr(x + w - pl, y0 - .9, pl + .3, .9, '#bdb29a');
    outline(x, y0 - H, w, H);
    fc(x + w / 2, y0 - H - .6, .45, '#d8b24a');
  });
}

// ---------- Insulae (edificios de pisos) con tabernas ----------
function insula(x, y, w, d, H, seed) {
  const r = mulberry(seed), wall = ['#d9b98a', '#e0c9a0', '#c98f6a', '#d4a28a', '#c9ba95', '#bda58a'][r() * 6 | 0];
  const shops = []; let sx = x + 1;
  while (sx < x + w - 4) { const sw = 2.4 + r() * 1.4; shops.push({ x: sx, w: sw, aw: r() < .75 ? ['#b5472b', '#3f6aa0', '#d9a93a', '#4a8a4a', '#9a4a8a'][r() * 5 | 0] : null, k: r() * 4 | 0 }); sx += sw + 1.3 + r() * 1.5; }
  const floors = Math.max(1, Math.floor((H - 3.6) / 3)), wins = [], laundry = [];
  for (let f = 0; f < floors; f++) { let wx = x + 1.2; while (wx < x + w - 1.6) { if (r() < .84) wins.push({ x: wx, f, s: r() < .5, lit: r() < .55, b: r() < .18 }); wx += 2.3 + r() * 1.3; } }
  for (let i = 0; i < 2; i++) if (r() < .6) laundry.push({ x: x + 2 + r() * (w - 6), f: 1 + (r() * Math.max(1, floors - 1) | 0), c: ['#e8e0c8', '#b5472b', '#3f6aa0', '#e0b64a'][r() * 4 | 0], w: 3 + r() * 2 });
  solidR(x, y, w, d);
  const rd = Math.max(d - H, 5);
  addP(x, x + w, y + d, d + 4, () => {
    const y0 = y + d; shadowBox(x, y, w, d, H);
    fr(x, y0 - H, w, H, wall); fr(x, y0 - 3.5, w, 3.5, sh(wall, .88)); fr(x, y0 - 3.5, w, .25, sh(wall, .7));
    for (let f = 1; f <= floors; f++) fr(x, y0 - 3.5 - f * 3, w, .22, sh(wall, .78));
    for (const w2 of wins) { const wy = y0 - 3.6 - w2.f * 3 - 2.1; fr(w2.x - .2, wy - .2, 1.3, 1.9, sh(wall, .7)); fr(w2.x, wy, .9, 1.5, w2.lit && NIGHT > .4 ? '#ffd36a' : '#3a2e24'); if (w2.s) { fr(w2.x - .45, wy, .45, 1.5, '#7a5a32'); fr(w2.x + .9, wy, .45, 1.5, '#7a5a32'); } if (w2.b) { fr(w2.x - .6, wy + 1.3, 2.1, .7, '#8a5f33'); ln(w2.x - .6, wy + 1.0, w2.x + 1.5, wy + 1.0, '#6a4524', .1); } }
    for (const l of laundry) { const ly = y0 - 3.6 - l.f * 3 - 1.2; ln(l.x, ly, l.x + l.w, ly, '#5a4a30', .08); for (let i = 0; i < 3; i++) fr(l.x + .3 + i * l.w / 3.2, ly, 1.0, 1.4 + Math.sin(TM * 2 + i) * .1, i % 2 ? l.c : '#efe8d4'); }
    for (const s of shops) {
      fr(s.x, y0 - 3, s.w, 3, '#2f261d'); fr(s.x + .3, y0 - 2.7, s.w - .6, 1.0, '#8a6a46'); fr(s.x, y0 - 1.0, s.w, 1.0, '#a8825a');
      if (s.k === 0) { fc(s.x + s.w * .3, y0 - 1.3, .42, '#9a4b2a'); fc(s.x + s.w * .6, y0 - 1.3, .42, '#9a4b2a'); } else if (s.k === 1) { fr(s.x + .5, y0 - 1.3, s.w - 1, .3, '#d9a93a'); } else if (s.k === 2) { fc(s.x + s.w * .4, y0 - 1.25, .35, '#c64a2a'); fc(s.x + s.w * .65, y0 - 1.25, .35, '#7aa83a'); }
      if (s.aw) { fr(s.x - .3, y0 - 3.7, s.w + .6, .9, s.aw); for (let i = 0; i < s.w / .8; i++) if (i % 2) fr(s.x - .3 + i * .8, y0 - 3.7, .8, .9, '#f1e8d0'); }
      outline(s.x, y0 - 3, s.w, 3, 'rgba(0,0,0,.3)', .1);
    }
    ctx.fillStyle = T.roofRed; ctx.fillRect(x - .4, y0 - H - rd, w + .8, rd); ctx.fillStyle = 'rgba(0,0,0,.1)'; ctx.fillRect(x - .4, y0 - H - rd, w + .8, rd / 2);
    ln(x - .4, y0 - H - rd / 2, x + w + .4, y0 - H - rd / 2, 'rgba(255,230,190,.5)', .3);
    outline(x - .4, y0 - H - rd, w + .8, rd); fr(x - .4, y0 - H - .2, w + .8, .6, sh(wall, .78));
  });
}

// ---------- Puesto de mercado ----------
function stall(x, y, kind, w = 4) {
  const cols = { fruta: ['#b5472b', '#efe4c8'], pan: ['#d9a93a', '#efe4c8'], pescado: ['#3f6aa0', '#efe4c8'], vino: ['#7a2a3a', '#efe4c8'], tela: ['#4a8a4a', '#efe4c8'], garum: ['#9a6a2a', '#efe4c8'], flores: ['#9a4a8a', '#efe4c8'], ceramica: ['#b5472b', '#d9a93a'], carne: ['#8a2a22', '#efe4c8'], libros: ['#5a4a30', '#efe4c8'] }[kind] || ['#b5472b', '#efe4c8'];
  solidR(x, y + .4, w, 1.6);
  addP(x, x + w, y + 2.4, 4, () => {
    shadowBox(x, y, w, 2.2, 2.4);
    fr(x, y + .5, w, 1.6, '#8a5f33'); fr(x, y + .5, w, .5, '#a47845'); fr(x, y + 1.5, w, .7, '#6a4524');
    const gy = y + .5;
    if (kind === 'fruta') for (let i = 0; i < w * 2.2; i++) fc(x + .4 + i * .42, gy + .1 + (i % 2) * .25, .22, ['#c64a2a', '#7aa83a', '#e0a82e'][i % 3]);
    else if (kind === 'pan') for (let i = 0; i < w * 1.6; i++) { fe(x + .5 + i * .52, gy + .15 + (i % 2) * .3, .24, .17, '#c68b3e'); }
    else if (kind === 'pescado') for (let i = 0; i < w * 1.6; i++) fe(x + .5 + i * .52, gy + .15 + (i % 2) * .3, .3, .11, '#9ab3c4', .2 * (i % 3 - 1));
    else if (kind === 'vino' || kind === 'garum') for (let i = 0; i < w * .9; i++) { const ax = x + .5 + i * 1.0; fe(ax, gy - .1, .3, .5, kind === 'vino' ? '#9a5b2e' : '#b08040'); fr(ax - .1, gy - .75, .2, .35, '#8a4b22'); }
    else if (kind === 'tela') for (let i = 0; i < w * 1.3; i++) fr(x + .3 + i * .6, gy - .1, .5, .55, ['#b5472b', '#3f6aa0', '#e0b64a', '#6a8a3a', '#9a4a8a'][i % 5]);
    else if (kind === 'flores') for (let i = 0; i < w * 2.4; i++) fc(x + .3 + i * .38, gy + .1 + (i % 3) * .15, .17, ['#e86a8a', '#f0d04a', '#f4f0e0', '#9a7ae0'][i % 4]);
    else if (kind === 'ceramica') for (let i = 0; i < w * 1.3; i++) { fe(x + .4 + i * .6, gy, .24, .32, '#b5472b'); }
    else if (kind === 'carne') for (let i = 0; i < w * 1.3; i++) { fe(x + .4 + i * .6, gy - .2, .2, .4, '#9a2a22'); }
    else for (let i = 0; i < w * 1.5; i++) fr(x + .3 + i * .5, gy - .05, .4, .3, '#d9c7a0');
    fr(x - .1, y - 3.4, .22, 4.0, '#6a4524'); fr(x + w - .1, y - 3.4, .22, 4.0, '#6a4524');
    const ay = y - 3.6; ctx.fillStyle = cols[0]; ctx.fillRect(x - .5, ay - .4, w + 1, 1.8);
    ctx.fillStyle = cols[1]; for (let i = 0; i < (w + 1) / .8; i++) if (i % 2) ctx.fillRect(x - .5 + i * .8, ay - .4, .8, 1.8);
    fr(x - .5, ay + 1.4, w + 1, .35, 'rgba(0,0,0,.25)'); outline(x - .5, ay - .4, w + 1, 1.8, 'rgba(0,0,0,.3)', .1);
  });
}

// ---------- Árboles ----------
function tree(x, y, kind) {
  solidE(x, y, .55, .35);
  if (kind === 'cypress') addP(x - 1.3, x + 1.3, y, 12, () => { fe(x + .5, y, 1, .35, 'rgba(35,28,20,.25)'); fe(x, y - 4.6, 1.15, 4.8, '#2c5a35'); fe(x + .3, y - 4.4, .6, 4.3, '#3b7044'); fe(x - .3, y - 6, .35, 3, '#4a8250'); });
  else if (kind === 'pine') addP(x - 3.4, x + 3.4, y, 10, () => { fe(x + 1, y, 1.8, .5, 'rgba(35,28,20,.25)'); fr(x - .35, y - 6, .7, 6, '#6a4524'); fe(x, y - 7.2, 3.3, 1.5, '#3f7a3f'); fe(x - .5, y - 7.6, 2.4, 1.0, '#559654'); fe(x + 1.2, y - 7.0, 1.6, .7, '#2f6a35'); });
  else if (kind === 'olive') addP(x - 2, x + 2, y, 6, () => { fe(x + .6, y, 1.2, .4, 'rgba(35,28,20,.25)'); fr(x - .3, y - 2.2, .6, 2.2, '#6a5a44'); fe(x, y - 3.2, 2, 1.5, '#8a9a6a'); fe(x - .4, y - 3.5, 1.3, .9, '#a3b07e'); });
  else addP(x - 2, x + 2, y, 8, () => { fe(x + .6, y, 1.3, .4, 'rgba(35,28,20,.25)'); fr(x - .3, y - 3, .6, 3, '#6a4524'); fe(x, y - 4.2, 2.1, 1.9, '#3d7a3a'); fe(x - .5, y - 4.6, 1.3, 1.1, '#5a9a4a'); });
}

function statue(x, y, o = {}) {
  const hh = o.h ?? 3, c = o.c || '#ece6d6';
  solidR(x - .8, y - .5, 1.6, 1);
  addP(x - 1.5, x + 1.5, y + .4, hh + 5, () => {
    fe(x + .3, y + .3, 1.1, .3, 'rgba(35,28,20,.25)'); fr(x - .8, y - hh, 1.6, hh, '#c9bfa6'); fr(x - .8, y - hh, 1.6, .35, '#ddd4bd'); fr(x - .9, y - .35, 1.8, .4, '#b3a88f');
    const b = y - hh;
    if (o.horse) { fe(x, b - 1.4, 1.7, .9, o.c || '#b98a3b'); fr(x + 1.1, b - 3.2, .6, 1.8, o.c || '#b98a3b'); fe(x + 1.6, b - 3.2, .5, .35, o.c || '#b98a3b', .3); fr(x - 1.2, b - 1.0, .3, 1, o.c || '#b98a3b'); fr(x + .9, b - 1.0, .3, 1, o.c || '#b98a3b'); fr(x - .3, b - 3.3, .8, 1.7, '#cdbd9a'); fc(x + .1, b - 3.8, .35, '#cdbd9a'); }
    else { fr(x - .45, b - 2.3, .9, 2.3, c); fc(x, b - 2.8, .4, sh(c, 1.05)); ln(x + .45, b - 2.0, x + .9, b - 3.0, c, .25); }
  });
}

function fountain(x, y, r) {
  solidE(x, y, r, r * .8);
  addP(x - r - 1, x + r + 1, y + r, 6, () => {
    fe(x + .7, y + r * .35, r + .8, r * .65, 'rgba(35,28,20,.2)'); fc(x, y, r + .35, '#a89f8a'); fc(x, y, r, '#cdc4ae');
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r - .45, 0, TAU); ctx.clip(); T.water.setTransform(new DOMMatrix([T.water._m, 0, 0, T.water._m, TM * .6, TM * .3])); ctx.fillStyle = T.water; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
    fr(x - .35, y - 2.2, .7, 2.2, '#cdc4ae'); fc(x, y - 2.4, .5, '#e8e0cc');
    for (let i = 0; i < 6; i++) { const t = (TM * 1.5 + i / 6) % 1; fc(x + Math.sin(i * 2.1) * t * 1.4, y - 2.4 + t * 2.2 - Math.sin(t * Math.PI) * 0.8 * 0, .13, 'rgba(235,245,255,.9)'); }
  });
}

function altar(x, y, big) {
  solidR(x - 1, y - .6, 2, 1.2);
  LIGHTS.push({ x, y: y - 1.5, r: 9, c: '255,170,60' });
  addP(x - 1.4, x + 1.4, y + .7, 5, () => {
    fr(x - 1.1, y - 1.1, 2.2, 1.9, '#b9ae96'); fr(x - 1.1, y - 1.1, 2.2, .45, '#d9d0ba'); fr(x - 1.25, y - 1.3, 2.5, .3, '#cdc4ae');
    const f = Math.sin(TM * 9) * .15, f2 = Math.sin(TM * 13 + 1) * .12;
    poly([x - .5, y - 1.3, x - .2 + f2, y - 2.6 + f, x + .1, y - 1.9, x + .35 + f, y - 2.9 + f2, x + .6, y - 1.3], '#e8782a'); poly([x - .25, y - 1.3, x + f2, y - 2.1, x + .3, y - 1.3], '#f6d24a');
  });
}

function brazier(x, y) {
  LIGHTS.push({ x, y: y - 1.2, r: 8, c: '255,160,60' });
  addP(x - .6, x + .6, y + .2, 3, () => { fr(x - .08, y - .9, .16, .9, '#4a3a30'); fe(x, y - 1, .5, .22, '#2a2420'); const f = Math.sin(TM * 11 + x) * .12; poly([x - .3, y - 1.05, x + f, y - 1.9, x + .3, y - 1.05], '#ea7a2a'); poly([x - .15, y - 1.05, x, y - 1.5, x + .15, y - 1.05], '#f6d24a'); });
}

function banner(x, y, txt) {
  addP(x - .5, x + 1.5, y, 7, () => { fr(x - .08, y - 5.4, .16, 5.4, '#5a4a30'); const sw = Math.sin(TM * 2 + x) * .25; poly([x, y - 5.2, x + 1.7, y - 5.2 + sw, x + 1.7, y - 3.4 + sw * .6, x, y - 3.4], '#a8261c'); dkText(txt, x + .85, y - 4.1 + sw * .5, .5, '#f1cf6a'); fc(x, y - 5.5, .15, '#d8b24a'); });
}

// ---------- Columna de Trajano ----------
function trajanColumn(x, y) {
  solidR(x - 3, y - 3, 6, 6);
  addP(x - 3.4, x + 3.4, y + 3, 32, () => {
    shadowBox(x - 3, y - 3, 6, 6, 18);
    fr(x - 3, y - 2, 6, 5, '#e6dfcb'); fr(x - 3, y - 2, 6, .5, '#f4efdf'); fr(x - 2.4, y - .8, 4.8, 3, '#d5ccb4'); for (let i = 0; i < 4; i++) fr(x - 2 + i * 1.1, y - .4, .8, 2.2, i % 2 ? '#c4baa0' : '#cdc3aa');
    fr(x - 3.2, y + 2.4, 6.4, .6, '#bdb29a');
    const bt = y - 2, h = 19; fr(x - 1.9, bt - h, 3.8, h, '#efe8d6'); fr(x + .5, bt - h, 1.4, h, '#ddd5bf'); fr(x - 1.9, bt - h, .5, h, '#faf6ea');
    ctx.strokeStyle = 'rgba(90,75,50,.55)'; ctx.lineWidth = .35;
    for (let i = 0; i < 20; i++) { const yy = bt - i * .95; ctx.beginPath(); ctx.moveTo(x - 1.9, yy); ctx.quadraticCurveTo(x, yy - .9, x + 1.9, yy - .35); ctx.stroke(); }
    ctx.fillStyle = 'rgba(150,110,70,.4)'; for (let i = 0; i < 60; i++) { ctx.fillRect(x - 1.7 + (i * 7 % 33) / 9, bt - 1 - i * .31, .22, .22); }
    fr(x - 2.3, bt - h - .8, 4.6, .9, '#d9d0ba'); fr(x - 2.6, bt - h - 1.3, 5.2, .6, '#efe8d6');
    fr(x - .4, bt - h - 3.3, .8, 2, '#c9a24a'); fc(x, bt - h - 3.6, .45, '#c9a24a'); ln(x + .4, bt - h - 2.8, x + 1.2, bt - h - 4.3, '#c9a24a', .2);
  });
}

// ---------- Coloso de Nerón (con cabeza de Sol) ----------
function colossus(x, y) {
  solidR(x - 3, y - 2, 6, 4);
  addP(x - 5, x + 5, y + 2, 28, () => {
    shadowBox(x - 3, y - 2, 6, 4, 12);
    fr(x - 3, y - 1.2, 6, 3.2, '#c9bfa6'); fr(x - 3, y - 1.2, 6, .5, '#e3dbc6'); fr(x - 3.3, y + 1.5, 6.6, .5, '#b3a88f');
    const b = y - 1.2, c = '#b98a3b', c2 = '#d3a64e', c3 = '#8f6a2a';
    fr(x - 1.4, b - 6, 1.2, 6, c); fr(x + .2, b - 6, 1.2, 6, c3);
    poly([x - 2.0, b - 6, x + 2.0, b - 6, x + 1.7, b - 12, x - 1.7, b - 12], c); poly([x + .2, b - 6, x + 2.0, b - 6, x + 1.7, b - 12, x + .2, b - 12], c3);
    ln(x - 1.8, b - 11.5, x - 3, b - 8, c, 1.0); ln(x + 1.8, b - 11.5, x + 3.2, b - 15.5, c, 1.0); ln(x + 3.2, b - 15.5, x + 3.2, b - 18.5, '#7a5a2a', .3);
    fr(x - .6, b - 13, 1.2, 1.2, c); fc(x, b - 14, 1.2, c2);
    for (let i = 0; i < 7; i++) { const a = Math.PI + i / 6 * Math.PI; ln(x + Math.cos(a) * 1.3, b - 14 + Math.sin(a) * 1.3, x + Math.cos(a) * 2.6, b - 14 + Math.sin(a) * 2.6, '#e8c45a', .22); }
    fc(x - .4, b - 14, .15, '#3a2a10'); fc(x + .4, b - 14, .15, '#3a2a10');
  });
}

// ---------- Meta Sudans ----------
function metaSudans(x, y) {
  solidE(x, y, 3.2, 2.4);
  addP(x - 4, x + 4, y + 3, 14, () => {
    fe(x + 1, y + 1, 4.4, 2.6, 'rgba(35,28,20,.22)'); fc(x, y, 3.6, '#a89f8a'); fc(x, y, 3.2, '#bb6b4a');
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, 3.0, 0, TAU); ctx.clip(); ctx.fillStyle = T.water; ctx.fillRect(x - 3, y - 3, 6, 6); ctx.restore();
    poly([x - 2.4, y, x - .5, y - 9, x + .5, y - 9, x + 2.4, y], '#b8643f'); poly([x, y, x + .5, y - 9, x + 2.4, y], '#9a4f30'); fe(x, y - 9, .6, .25, '#6a3a22');
    for (let i = 0; i < 5; i++) { const t = (TM * 1.1 + i / 5) % 1; fr(x - 1.8 + t * 3.6 * 0 + i * .8 - 1.6, y - 1 - t * 7, .12, .5, 'rgba(210,235,255,.75)'); }
  });
}

// ---------- Domus de planta abierta (sin techo, vista cenital del interior) ----------
function domus(x, y, w, d) {
  const wl = '#cbb897', wd = .7;
  const wall = (X, Y, Wd, Hd) => { solidR(X, Y, Wd, Hd); };
  addG(x - 1, y - 1, x + w + 1, y + d + 6, () => {
    fr(x, y, w, d, '#e0d2b0');
    // peristilo (jardín) al fondo, atrio al frente
    const aw = w * .42, ah = d * .5, ax = x + (w - aw) / 2, ay = y + d - ah;
    fr(ax, ay, aw, ah, '#d9c6a0'); ctx.fillStyle = T.mosaic; ctx.fillRect(ax + 1, ay + 1, aw - 2, ah - 2);
    const iw = aw * .4, ih = ah * .36; fr(ax + (aw - iw) / 2 - .4, ay + (ah - ih) / 2 - .4, iw + .8, ih + .8, '#b3a88f'); ctx.save(); ctx.beginPath(); ctx.rect(ax + (aw - iw) / 2, ay + (ah - ih) / 2, iw, ih); ctx.clip(); ctx.fillStyle = T.water; ctx.fillRect(ax, ay, aw, ah); ctx.restore();
    for (const [qx, qy] of [[ax + 1, ay + 1], [ax + aw - 2, ay + 1], [ax + 1, ay + ah - 2], [ax + aw - 2, ay + ah - 2]]) fc(qx + .5, qy + .5, .5, '#f1eadb');
    // peristilo
    const px = x + 1, py = y + 1, pw = w - 2, ph = d - ah - 2;
    fr(px, py, pw, ph, '#d6c7a2'); fr(px + 3, py + 3, pw - 6, ph - 6, '#6d9d4b');
    for (let i = 0; i < 8; i++) { fr(px + 4 + i * (pw - 9) / 7.2, py + 4.2, .9, 1.3, '#4e8a45'); fr(px + 4 + i * (pw - 9) / 7.2, py + ph - 5.5, .9, 1.3, '#4e8a45'); }
    fc(px + pw / 2, py + ph / 2, 2.0, '#cdc4ae'); ctx.save(); ctx.beginPath(); ctx.arc(px + pw / 2, py + ph / 2, 1.6, 0, TAU); ctx.clip(); ctx.fillStyle = T.water; ctx.fillRect(px, py, pw, ph); ctx.restore();
    for (let i = 0; i < 9; i++) { fc(px + 1.5 + i * (pw - 3) / 8, py + 1.5, .5, '#f1eadb'); fc(px + 1.5 + i * (pw - 3) / 8, py + ph - 1.5, .5, '#f1eadb'); }
    for (let i = 1; i < 3; i++) { fc(px + 1.5, py + 1.5 + i * (ph - 3) / 3, .5, '#f1eadb'); fc(px + pw - 1.5, py + 1.5 + i * (ph - 3) / 3, .5, '#f1eadb'); }
    // triclinio (tres lechos en U) y mesa
    const tx = x + w - 10, ty = y + d - ah + 1; fr(tx, ty, 9, 8, '#e8dcc0'); fr(tx + 1, ty + 1, 7, 1.6, '#b5472b'); fr(tx + 1, ty + 1, 1.6, 5.5, '#b5472b'); fr(tx + 6.4, ty + 1, 1.6, 5.5, '#b5472b'); fr(tx + 3, ty + 3.2, 3, 1.4, '#7a5a32');
    // tablino (despacho del dueño) con mesa y cofre
    fr(x + w - 11, y + d - ah - 7, 10, 6.5, '#e8dcc0'); fr(x + w - 8, y + d - ah - 5.5, 4, 1.4, '#7a5a32'); fr(x + w - 3, y + d - ah - 6, 1.6, 1.4, '#8a5f33');
    // cubicula (dormitorios)
    for (let i = 0; i < 2; i++) { fr(x + 1 + i * 6.5, y + d - ah + 1, 5.5, 6.5, '#e8dcc0'); fr(x + 1.6 + i * 6.5, y + d - ah + 1.8, 3, 1.6, '#c9a24a'); }
    // cocina con hogar y letrina
    fr(x + 1, y + d - 8, 6, 6, '#c9bfa6'); fr(x + 1.6, y + d - 7.4, 2.4, 1.6, '#4a3a30'); fc(x + 2.8, y + d - 6.6, .35, '#e8782a'); fr(x + 4.6, y + d - 5.2, 1.6, 1.6, '#9a6a2a');
    // muros
    fr(x - wd, y - wd, w + wd * 2, wd, wl); fr(x - wd, y - wd, wd, d + wd * 2, wl); fr(x + w, y - wd, wd, d + wd * 2, wl);
    fr(x - wd, y + d, w / 2 - 2 + wd, wd, wl); fr(x + w / 2 + 2, y + d, w / 2 - 2 + wd, wd, wl);
    fr(ax - wd / 2, ay - wd / 2, aw + wd, wd / 2, 'rgba(120,100,70,.5)');
    outline(x - wd, y - wd, w + wd * 2, d + wd * 2, 'rgba(60,40,20,.5)', .15);
    fr(x + w / 2 - 2, y + d, 4, wd, '#6d4a2a'); dkText('VESTIBVLVM', x + w / 2, y + d + 2.2, .7, 'rgba(60,40,20,.75)');
    dkText('PERISTYLIVM', x + w / 2, y + 6.3 + 0, .7, 'rgba(255,255,255,.6)'); dkText('ATRIVM', ax + aw / 2, ay + 1.9, .6, 'rgba(60,40,20,.6)'); dkText('TRICLINIVM', tx + 4.5, ty + 7.3, .5, 'rgba(60,40,20,.6)'); dkText('TABLINVM', x + w - 6, y + d - ah - 1.5, .5, 'rgba(60,40,20,.6)');
  });
  wall(x - wd, y - wd, w + wd * 2, wd); wall(x - wd, y - wd, wd, d + wd * 2); wall(x + w, y - wd, wd, d + wd * 2);
  wall(x - wd, y + d, w / 2 - 2 + wd, wd); wall(x + w / 2 + 2, y + d, w / 2 - 2 + wd, wd);
  const aw = w * .42, ah = d * .5; wall(x + (w - aw) / 2 + aw * .3, y + d - ah + ah * .32, aw * .4, ah * .36);
}

// ---------- Anfiteatro / Circo: suelo (gradas, arena) y muro frontal ----------
function ringPt(o, t, phi) { const rx = lerp(o.inA, o.arA, t), ry = lerp(o.inB, o.arB, t), yc = o.cy - o.Hv * (1 - t); return [o.cx + rx * Math.cos(phi), yc + ry * Math.sin(phi)]; }
function dashRing(cx, cy, rx, ry, col, lw, dash, off) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash(dash); ctx.lineDashOffset = off; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
const CROWD = ['#efe8d6', '#efe8d6', '#efe8d6', '#b5472b', '#d9a93a', '#e0d0a0', '#3f6aa0', '#cfa06a'];
function colosseumGround(o) {
  const cx = o.cx, a = o.a, Hv = o.Hv, b = o.b - Hv / 2, cy = o.cy + Hv / 2; o.cy = cy; o.b = b; o.inA = a - 7; o.inB = b - 7; o.arA = o.arA || 40; o.arB = o.arB || 24;
  addG(cx - a - 4, cy - b - Hv - 4, cx + a + 4, cy + b + 4, () => {
    fe(cx, cy - Hv, a, b, '#cbbf9d'); fe(cx, cy - Hv, a - 2, b - 2, '#d6cba9');
    const N = 14;
    for (let j = 0; j < N; j++) {
      const t = j / N, rx = lerp(o.inA, o.arA, t), ry = lerp(o.inB, o.arB, t), yc = cy - Hv * (1 - t);
      fe(cx, yc, rx, ry, j % 2 ? '#cfc4a2' : '#d9cfae');
      if (K > 60) { const r = mulberry(j * 31 + (o.seed || 5)); const col1 = CROWD[r() * CROWD.length | 0]; dashRing(cx, yc, rx - .7, ry - .7, col1, 1.0, [.5, .55], r() * 3); dashRing(cx, yc, rx - 1.5, ry - 1.5, CROWD[r() * CROWD.length | 0], .9, [.45, .6], r() * 3); }
    }
    fe(cx, cy, o.arA + .8, o.arB + .8, '#8a7a5a'); fe(cx, cy, o.arA, o.arB, '#e5cd8f'); ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, o.arA, o.arB, 0, 0, TAU); ctx.clip(); ctx.fillStyle = T.sand; ctx.fillRect(cx - o.arA, cy - o.arB, o.arA * 2, o.arB * 2); ctx.restore();
    if (o.hypo) { ctx.strokeStyle = 'rgba(90,70,40,.25)'; ctx.lineWidth = .2; for (let i = -3; i <= 3; i++) { ln(cx + i * 9, cy - o.arB * .75, cx + i * 9, cy + o.arB * .75, 'rgba(90,70,40,.22)', .25); } }
    // velarium
    if (o.vel) {
      const nS = 22;
      for (let s = 0; s < nS; s++) {
        if (s % 2) continue; const p0 = s / nS * TAU, p1 = (s + 1) / nS * TAU, a1 = ringPt(o, .02, p0), a2 = ringPt(o, .02, p1), b2 = ringPt(o, .5, p1), b1 = ringPt(o, .5, p0);
        ctx.fillStyle = Math.floor(s / 2) % 2 ? 'rgba(247,238,215,.93)' : 'rgba(184,60,40,.93)'; ctx.beginPath(); ctx.moveTo(a1[0], a1[1]); ctx.lineTo(a2[0], a2[1]); ctx.lineTo(b2[0], b2[1]); ctx.lineTo(b1[0], b1[1]); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(70,40,20,.5)'; ctx.lineWidth = .12; ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(70,40,20,.6)'; ctx.lineWidth = .2; ctx.beginPath(); ctx.ellipse(cx, cy - Hv * .5, lerp(o.inA, o.arA, .5), lerp(o.inB, o.arB, .5), 0, 0, TAU); ctx.stroke();
    }
  });
  const sy = cy + b;
  solidE(cx, cy - Hv * .5, a + 2, b + Hv * .5 + 2);
  addP(cx - a - 2, cx + a + 2, sy, Hv + 4, () => {
    ctx.beginPath(); ctx.ellipse(cx, cy - Hv, a, b, 0, 0, Math.PI); ctx.lineTo(cx - a, cy); ctx.ellipse(cx, cy, a, b, 0, Math.PI, 0, true); ctx.closePath();
    ctx.fillStyle = '#d2c7a6'; ctx.fill();
    const g = ctx.createLinearGradient(cx - a, 0, cx + a, 0); g.addColorStop(0, 'rgba(60,45,25,.38)'); g.addColorStop(.22, 'rgba(60,45,25,0)'); g.addColorStop(.7, 'rgba(60,45,25,0)'); g.addColorStop(1, 'rgba(60,45,25,.34)'); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(60,45,25,.5)'; ctx.lineWidth = .2; ctx.stroke();
    const hT = Hv / 3.9, n = 40;
    for (let tr = 0; tr < 3; tr++) {
      ctx.fillStyle = '#3b3126'; ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const phi = Math.PI * (i + .5) / n, sp = Math.sin(phi), wpx = a * sp * (Math.PI / n) * .62, aw = Math.max(.12, wpx); if (aw < .28 && sp < .35) continue;
        const px = cx - a * Math.cos(phi), py = cy + b * Math.sin(phi) - tr * hT, ah = hT * .72, ay = py - hT * .86;
        ctx.moveTo(px - aw / 2, ay + ah); ctx.lineTo(px - aw / 2, ay + aw * .3); ctx.quadraticCurveTo(px, ay - aw * .45, px + aw / 2, ay + aw * .3); ctx.lineTo(px + aw / 2, ay + ah); ctx.closePath();
      }
      ctx.fill();
      ctx.strokeStyle = 'rgba(70,55,35,.45)'; ctx.lineWidth = .28; ctx.beginPath(); ctx.ellipse(cx, cy - (tr + 1) * hT + .0, a, b, 0, 0, Math.PI); ctx.stroke();
    }
    ctx.fillStyle = '#a8996f'; ctx.beginPath(); for (let i = 0; i < n; i++) { const phi = Math.PI * (i + .5) / n, sp = Math.sin(phi), aw = Math.max(.1, a * sp * (Math.PI / n) * .3); if (sp < .3) continue; const px = cx - a * Math.cos(phi), py = cy + b * Math.sin(phi) - 3 * hT; ctx.rect(px - aw / 2, py - (Hv - 3 * hT) * .8, aw, (Hv - 3 * hT) * .55); } ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = .35; ctx.beginPath(); ctx.ellipse(cx, cy - Hv, a, b, 0, .02, Math.PI - .02); ctx.stroke();
    if (o.label) dkText(o.label, cx, cy + b - Hv * .1 + 0, 2.2, 'rgba(255,245,220,.0)');
  });
}

// Circo Máximo
function circusBuild(o) {
  const x = o.x, w = o.w, Hv = o.Hv, y = o.y + Hv, d = o.d - Hv, ins = o.ins || 16, r = d / 2, y0 = y + d;
  const path = (xx, yy, ww, dd) => { ctx.beginPath(); ctx.roundRect(xx, yy, ww, dd, [0, dd / 2, dd / 2, 0]); };
  const ringRect = t => ({ x: x + ins * t * .35, y: y - Hv * (1 - t) + ins * t, w: w - ins * t * 1.35, d: d - 2 * ins * t });
  const q1 = ringRect(1); o.track = q1;
  addG(x - 4, y - Hv - 4, x + w + 4, y0 + 4, () => {
    ctx.fillStyle = 'rgba(35,28,20,.2)'; ctx.fillRect(x + 4, y0 - 2, w, 6);
    const N = 10;
    for (let j = 0; j <= N; j++) {
      const t = j / N, q = ringRect(t);
      path(q.x, q.y, q.w, q.d); ctx.fillStyle = j % 2 ? '#cfc4a2' : '#d9cfae'; ctx.fill();
      if (j < N && K > 60) { const rg = mulberry(j * 17 + 3); ctx.strokeStyle = CROWD[rg() * CROWD.length | 0]; ctx.lineWidth = 1.0; ctx.setLineDash([.5, .55]); ctx.lineDashOffset = rg() * 3; path(q.x + .7, q.y + .7, q.w - 1.4, q.d - 1.4); ctx.stroke(); ctx.strokeStyle = CROWD[rg() * CROWD.length | 0]; ctx.lineWidth = .9; ctx.setLineDash([.45, .6]); path(q.x + 1.5, q.y + 1.5, q.w - 3, q.d - 3); ctx.stroke(); ctx.setLineDash([]); }
    }
    const q = q1; path(q.x - .6, q.y - .6, q.w + 1.2, q.d + 1.2); ctx.fillStyle = '#8a7a5a'; ctx.fill(); path(q.x, q.y, q.w, q.d); ctx.fillStyle = T.sand; ctx.fill();
    // spina
    const sy = q.y + q.d / 2, sx0 = q.x + q.w * .2, sx1 = q.x + q.w * .78;
    fr(sx0, sy - 2.2, sx1 - sx0, 4.4, '#cdc4ae'); fr(sx0, sy - 2.2, sx1 - sx0, .8, '#e3dbc6'); outline(sx0, sy - 2.2, sx1 - sx0, 4.4);
    for (let i = 0; i < 7; i++) { fe(sx0 + 14 + i * 3, sy - 1.0, .6, .4, '#efe8d6'); fe(sx1 - 14 - i * 3, sy + 1.0, .7, .3, '#6a8aa8'); }
    for (const mx of [sx0 - 2, sx1 + 2]) for (let i = -1; i <= 1; i++) { poly([mx - .9, sy + i * 2.8 + .6, mx, sy + i * 2.8 - 2.6, mx + .9, sy + i * 2.8 + .6], '#b98a3b'); }
    ln(q.x + q.w * .07, q.y + 2, q.x + q.w * .07, q.y + q.d - 2, 'rgba(255,255,255,.7)', .5);
    // carceres
    for (let i = 0; i < 12; i++) { const cy2 = q.y + 3 + i * (q.d - 6) / 11.3; fr(q.x - 1.1, cy2, 1.7, 3.4, '#2f261d'); fr(q.x - 1.1, cy2, 1.7, .5, ['#a8261c', '#efe8d6', '#2f5a9a', '#2f7a3a'][i % 4]); }
  });
  solidR(x - 1, y - Hv - 1, w + 2, d + Hv + 2);
  addP(x - 2, x + w + 2, y0, Hv + 4, () => {
    ctx.beginPath(); ctx.moveTo(x, y0 - Hv); ctx.lineTo(x + w - r, y0 - Hv); ctx.arc(x + w - r, y0 - Hv - r, r, Math.PI / 2, 0, true); ctx.lineTo(x + w, y + r - 0); ctx.arc(x + w - r, y + r, r, 0, Math.PI / 2); ctx.lineTo(x, y0); ctx.closePath();
    ctx.fillStyle = '#d2c7a6'; ctx.fill(); ctx.strokeStyle = 'rgba(60,45,25,.5)'; ctx.lineWidth = .2; ctx.stroke();
    const hT = Hv / 3;
    arcade(x + 1, y0 - Hv + 1.2, w - r - 1, Hv - 1.8, Math.round((w - r) / 4.4), 2, '#3b3126', 'rgba(0,0,0,.2)');
    ctx.fillStyle = '#3b3126'; ctx.beginPath(); const n = 22;
    for (let tr = 0; tr < 2; tr++) for (let i = 0; i < n; i++) { const phi = Math.PI / 2 * (i + .5) / n, px = x + w - r + r * Math.cos(phi), py = y + r + r * Math.sin(phi) - tr * (Hv / 2.4) - 1.0, aw = Math.max(.15, r * Math.sin(Math.PI / 2 - phi) * 0 + (r * Math.PI / 2 / n) * Math.sin(phi) * .6); if (aw < .3) continue; ctx.rect(px - aw / 2, py - Hv * .28, aw, Hv * .26); }
    ctx.fill();
    fr(x, y0 - Hv, w - r, .9, '#e3dbc6');
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = .35; ctx.beginPath(); ctx.moveTo(x, y0 - Hv); ctx.lineTo(x + w - r, y0 - Hv); ctx.stroke();
  });
  const ox = x + w * .49, oy = y + d / 2;
  SOL.push({ t: 0, x: ox - 1.5, y: oy - 1, w: 3, h: 2 });
  addP(ox - 3, ox + 3, oy + 2, 16, () => {
    fr(ox - 1.7, oy - 1.4, 3.4, 3, '#c9bfa6'); fr(ox - 1.7, oy - 1.4, 3.4, .5, '#ddd4bd');
    poly([ox - .8, oy - 1.4, ox + .8, oy - 1.4, ox + .5, oy - 12.5, ox - .5, oy - 12.5], '#c98a7a'); poly([ox, oy - 1.4, ox + .8, oy - 1.4, ox + .5, oy - 12.5, ox, oy - 12.5], '#a86a5c'); poly([ox - .5, oy - 12.5, ox + .5, oy - 12.5, ox, oy - 13.8], '#d8b24a');
    for (let i = 0; i < 6; i++) fr(ox - .15, oy - 3 - i * 1.5, .3, .8, 'rgba(60,30,20,.4)');
  });
}

// ===== Personas =====
function arm(sx, hx, hy, c, hand) { ln(sx, -.92, hx, hy, c, .24); fc(hx, hy, .12, hand); }
function person(x, y, o, ph, face, mv, act) {
  const sc = o.sc || 1; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  if (o.alpha != null && o.alpha < 1) ctx.globalAlpha = o.alpha;
  const k = o.k || 'tunic', sit = act === 'sit', sw = mv ? Math.sin(ph * 10) : 0, bob = mv ? Math.abs(sw) * .08 : 0;
  const skin = o.s, bodyC = o.c, long = o.long;
  fe(0, .04, .55, .21, 'rgba(30,25,20,.28)');
  const dy = sit ? .38 : 0;
  ctx.translate(0, dy - bob * .0);
  if (!sit) { fr(-.28, -.55, .22, .5, skin); fr(.06, -.55, .22, .5, skin); fe(-.17, -.05 - (sw > 0 ? sw * .1 : 0), .2, .1, '#4a3320'); fe(.17, -.05 - (sw < 0 ? -sw * .1 : 0), .2, .1, '#4a3320'); }
  else { fe(-.28, -.05, .22, .1, '#4a3320'); fe(.28, -.05, .22, .1, '#4a3320'); }
  // objetos traseros
  if (o.item === 'pilum') ln(.62, -.1, .62, -2.0 + sw * .05, '#6a4a2a', .1);
  if (o.item === 'standard') { ln(.55, -.1, .55, -2.6, '#6a4a2a', .12); fc(.55, -2.0, .22, '#d8b24a'); fc(.55, -2.35, .2, '#d8b24a'); fr(.25, -2.75, .6, .35, '#a8261c'); fr(.38, -2.9, .35, .2, '#d8b24a'); }
  if (o.item === 'fasces') { ln(-.6, -.05, -.6, -1.9, '#7a5a32', .32); for (let i = 0; i < 3; i++) ln(-.78, -.5 - i * .6, -.42, -.5 - i * .6, '#a8261c', .1); }
  if (o.item === 'staff') ln(.6, -.05, .6, -1.9, '#7a5a32', .1);
  if (o.item === 'trident') { ln(.62, -.1, .62, -2.1, '#7a7a7a', .1); ln(.5, -2.1, .74, -2.1, '#9a9a9a', .1); ln(.5, -2.1, .5, -2.4, '#9a9a9a', .08); ln(.74, -2.1, .74, -2.4, '#9a9a9a', .08); ln(.62, -2.1, .62, -2.45, '#9a9a9a', .08); }
  if (o.item === 'torch') { ln(.55, -.4, .55, -1.5, '#6a4a2a', .12); fc(.55, -1.65 + Math.sin(TM * 12) * .04, .2, '#ee8a2a'); fc(.55, -1.7, .1, '#f6d24a'); }
  // cuerpo
  const top = -1.02, bot = long ? -.1 : -.5;
  if (k === 'toga' || k === 'senator' || k === 'priest') {
    fr(-.42, top, .84, -.1 - top, '#f1ead6'); fr(-.42, -.45, .84, .06, 'rgba(0,0,0,.12)');
    poly([-.42, top, .1, top, .42, -.5, .42, -.1, .1, -.1], '#e6dec6'); ln(-.38, top + .05, .38, -.12, 'rgba(120,100,70,.35)', .05);
    if (k === 'senator') { fr(-.12, top, .1, .9, '#7b2a8a'); } else if (o.trim) { fr(-.42, -.14, .84, .08, o.trim); }
    if (o.eq) fr(-.08, top, .05, .9, '#7b2a8a');
  } else if (k === 'legion' || k === 'praet') {
    fr(-.38, -.62, .76, .22, bodyC); for (let i = 0; i < 4; i++) fr(-.36 + i * .19, -.54, .1, .18, bodyC);
    fr(-.42, top, .84, .5, '#a9afb7'); for (let i = 0; i < 4; i++) fr(-.42, top + .08 + i * .12, .84, .04, '#7a8088'); fr(-.42, top, .84, .06, '#d3d8de');
    fr(-.55, top - .02, .22, .22, '#a9afb7'); fr(.33, top - .02, .22, .22, '#a9afb7');
    if (k === 'praet') { fr(-.42, top - .03, .84, .12, '#2a2a30'); }
    if (o.cloak) { poly([-.4, top, .4, top, .55, -.2, -.55, -.2], '#a8261c'); fr(-.42, top, .84, .5, '#a9afb7'); for (let i = 0; i < 4; i++) fr(-.42, top + .08 + i * .12, .84, .04, '#7a8088'); }
  } else if (k === 'vestal' || k === 'matron') {
    fr(-.45, top, .9, -.1 - top, bodyC); fr(-.45, top + .5, .9, .06, sh(bodyC, .8)); fr(-.45, -.18, .9, .08, sh(bodyC, .85)); if (o.palla) { poly([-.45, top, .45, top, .5, -.3, .1, -.2, -.45, -.4], o.palla); }
  } else if (k === 'gladiator') {
    fr(-.38, top, .76, .62, skin); fr(-.38, top + .3, .76, .06, 'rgba(0,0,0,.15)'); fr(-.38, -.55, .76, .3, bodyC); fr(-.4, -.58, .8, .1, '#8a5f33');
    if (o.g === 'ret') { fr(.1, top - .1, .55, .35, '#aeb4bc'); }
  } else { fr(-.4, top, .8, bot - top, bodyC); fr(-.4, bot - .08, .8, .08, sh(bodyC, .82)); if (o.apron) fr(-.32, top + .35, .64, bot - top - .3, o.apron); if (o.trim) fr(-.4, top, .06, bot - top, o.trim); if (!long) fr(-.4, -.7, .8, .06, '#6a4524'); }
  // brazos
  const hand = skin, sl = (k === 'legion' || k === 'praet' || k === 'gladiator') ? skin : (bodyC || '#d9c9a0');
  let lhx = -.5, lhy = -.62 + sw * .06, rhx = .5, rhy = -.62 - sw * .06;
  if (act === 'speak') { rhx = .78 + Math.sin(TM * 4 + x) * .14; rhy = -1.5 + Math.sin(TM * 6 + x) * .15; lhx = -.55; lhy = -.95; }
  else if (act === 'both') { rhx = .6; rhy = -1.55 + Math.sin(TM * 3) * .06; lhx = -.6; lhy = -1.55 + Math.sin(TM * 3) * .06; }
  else if (act === 'hammer' || act === 'swing') { const s = Math.sin(TM * 7 + x * 3); rhx = .55 + s * .12; rhy = -.9 - Math.max(0, s) * .6; }
  else if (act === 'write') { rhx = .3; rhy = -.62 + Math.sin(TM * 10) * .04; lhx = -.3; lhy = -.62; }
  else if (act === 'sell') { const s = Math.sin(TM * 2.5 + x); rhx = .55 + s * .12; rhy = -.8 - Math.max(0, s) * .5; }
  else if (act === 'stir') { rhx = .45 + Math.cos(TM * 5) * .15; rhy = -.7 + Math.sin(TM * 5) * .1; }
  else if (act === 'carry') { lhx = -.38; lhy = -.78; rhx = .38; rhy = -.78; }
  else if (act === 'shield') { lhx = -.5; lhy = -.8; }
  arm(-.38, lhx, lhy, sl, hand); arm(.38, rhx, rhy, sl, hand);
  // escudo
  if (o.shield === 'scutum') { ctx.fillStyle = '#a8261c'; ctx.beginPath(); ctx.roundRect(-.98, -1.5, .6, 1.3, .15); ctx.fill(); ctx.strokeStyle = '#7a1a12'; ctx.lineWidth = .06; ctx.stroke(); fc(-.68, -.85, .16, '#d8b24a'); ln(-.68, -1.4, -.68, -.3, '#d8b24a', .05); }
  if (o.shield === 'rect') { ctx.fillStyle = o.sc2 || '#2f5a9a'; ctx.beginPath(); ctx.roundRect(-.98, -1.5, .62, 1.3, .1); ctx.fill(); ctx.strokeStyle = '#d8b24a'; ctx.lineWidth = .06; ctx.stroke(); }
  if (o.shield === 'small') { ctx.fillStyle = '#8a5f33'; ctx.beginPath(); ctx.roundRect(-.85, -1.15, .42, .5, .06); ctx.fill(); ctx.strokeStyle = '#c9a24a'; ctx.lineWidth = .05; ctx.stroke(); }
  if (o.shield === 'round') { fc(-.7, -.95, .42, o.sc2 || '#b98a3b'); fc(-.7, -.95, .3, sh(o.sc2 || '#b98a3b', 1.2)); fc(-.7, -.95, .08, '#7a5a2a'); }
  // objetos delanteros
  const it = o.item;
  if (it === 'amphora') { fe(.55, -1.45, .25, .45, '#a8683a'); fr(.48, -1.95, .14, .22, '#8a4b22'); ln(.3, -1.0, .45, -1.2, '#a8683a', .12); }
  else if (it === 'amphora2') { fe(-.05, -1.7, .26, .42, '#a8683a'); fr(-.12, -2.15, .14, .22, '#8a4b22'); }
  else if (it === 'basket') { ctx.fillStyle = '#b08a4a'; ctx.beginPath(); ctx.ellipse(0, -.7, .45, .25, 0, 0, TAU); ctx.fill(); fc(-.15, -.78, .12, '#c64a2a'); fc(.1, -.8, .12, '#7aa83a'); fc(.2, -.72, .1, '#e0a82e'); }
  else if (it === 'box') { fr(-.4, -1.0, .8, .5, '#8a5f33'); fr(-.4, -1.0, .8, .1, '#a47845'); }
  else if (it === 'scroll') { fr(.35, -.8, .5, .16, '#efe4c8'); fc(.35, -.72, .1, '#d9c9a0'); fc(.85, -.72, .1, '#d9c9a0'); }
  else if (it === 'bucket') { fr(.38, -.6, .3, .28, '#8a5f33'); ln(.38, -.6, .53, -.8, '#5a4a30', .05); ln(.68, -.6, .53, -.8, '#5a4a30', .05); }
  else if (it === 'tray') { fr(-.5, -1.0, 1.0, .12, '#8a5f33'); for (let i = 0; i < 4; i++) fe(-.35 + i * .23, -1.1, .12, .08, '#c68b3e'); }
  else if (it === 'broom') { const s = Math.sin(TM * 4 + x) * .25; ln(.5, -.4, .5 + s * .5, -1.4, '#7a5a32', .08); ln(.5, -.4, .5 - s, -.05, '#a8883a', .3); }
  else if (it === 'hammer') { const s = Math.sin(TM * 7 + x * 3); ln(rhx, rhy, rhx + .3, rhy - .4 - Math.max(0, s) * .2, '#6a4a2a', .1); fr(rhx + .15, rhy - .55 - Math.max(0, s) * .2, .35, .2, '#7a7a7a'); }
  else if (it === 'sword') { const s = Math.sin(TM * 7 + x * 3); ln(rhx, rhy, rhx + .7 * Math.cos(s * .9), rhy - .7 * Math.sin(Math.abs(s) * .9 + .3) - .2, '#cfd4da', .1); }
  else if (it === 'flute') { ln(.2, -1.1, .6, -1.25, '#7a5a32', .1); ln(.2, -1.12, .6, -1.0, '#7a5a32', .1); }
  else if (it === 'coins') { fr(.35, -.85, .3, .1, '#8a5f33'); fc(.4, -.9, .06, '#e8c45a'); fc(.5, -.9, .06, '#e8c45a'); fc(.6, -.9, .06, '#e8c45a'); }
  else if (it === 'palm') { ln(.5, -.6, .7, -2.0, '#4a7a2a', .08); for (let i = 0; i < 6; i++) { const yy = -1.2 - i * .14; ln(.6 + i * .016, yy, .35, yy + .2, '#5a9a3a', .06); ln(.6 + i * .016, yy, .88, yy + .18, '#5a9a3a', .06); } }
  else if (it === 'net') { ctx.strokeStyle = 'rgba(80,80,80,.7)'; ctx.lineWidth = .05; ctx.beginPath(); ctx.arc(-.7, -1, .55, 0, TAU); ctx.moveTo(-1.25, -1); ctx.lineTo(-.15, -1); ctx.moveTo(-.7, -1.55); ctx.lineTo(-.7, -.45); ctx.stroke(); }
  else if (it === 'spear') { ln(-.6, -.05, -.6, -2.3, '#6a4a2a', .1); poly([-.68, -2.3, -.52, -2.3, -.6, -2.65], '#cfd4da'); }
  // cabeza
  const hy = -1.34 - bob, hr = .4;
  fc(0, hy, hr, skin);
  const hair = o.h || '#2a1d14';
  if (o.hat === 'veil') { fc(0, hy, hr + .07, '#f4f0e4'); poly([-hr - .07, hy, hr + .07, hy, hr + .2, -.5, -hr - .2, -.5], '#f4f0e4'); if (face !== 3) { fc(0, hy + .06, hr * .78, skin); } ln(-hr, hy - .06, hr, hy - .06, '#a8261c', .09); }
  else if (o.hat === 'veilp') { fc(0, hy, hr + .06, '#f1ead6'); poly([-hr - .06, hy, hr + .06, hy, hr + .18, -.55, -hr - .18, -.55], '#f1ead6'); if (face !== 3) fc(0, hy + .07, hr * .75, skin); ln(-hr, hy - .08, hr, hy - .08, '#7b2a8a', .08); }
  else { ctx.fillStyle = hair; ctx.beginPath(); if (face === 3) ctx.arc(0, hy, hr + .02, 0, TAU); else { ctx.arc(0, hy, hr + .02, Math.PI * 1.02, Math.PI * 1.98); ctx.lineTo(hr * .8, hy - .12); ctx.lineTo(-hr * .8, hy - .12); } ctx.fill(); }
  if (face !== 3 && o.hat !== 'veil' && o.hat !== 'veilp') { const ex = face === 0 ? [-.14, .14] : face === 1 ? [-.2, -.02] : [.02, .2]; fc(ex[0], hy + .03, .05, '#2a1d14'); fc(ex[1], hy + .03, .05, '#2a1d14'); if (o.beard) { ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(0, hy + .08, hr * .8, .15, Math.PI - .15); ctx.fill(); fc(0, hy + .04, .12, skin); } }
  if (o.hat === 'helm') { ctx.fillStyle = '#9aa1a9'; ctx.beginPath(); ctx.arc(0, hy - .03, hr + .04, Math.PI, TAU); ctx.fill(); fr(-hr - .05, hy - .06, 2 * hr + .1, .08, '#7a8088'); fr(-hr - .02, hy, .1, .32, '#8a9199'); fr(hr - .08, hy, .1, .32, '#8a9199'); fr(-.05, hy - hr - .05, .1, .2, '#d3d8de'); }
  if (o.hat === 'crest') { ctx.fillStyle = '#9aa1a9'; ctx.beginPath(); ctx.arc(0, hy - .03, hr + .04, Math.PI, TAU); ctx.fill(); fr(-hr - .05, hy - .06, 2 * hr + .1, .08, '#7a8088'); fr(-.62, hy - hr - .3, 1.24, .26, '#a8261c'); }
  if (o.hat === 'fish') { ctx.fillStyle = '#9aa1a9'; ctx.beginPath(); ctx.arc(0, hy - .03, hr + .05, Math.PI * .95, TAU * 1.0 + .05); ctx.fill(); fr(-.07, hy - hr - .4, .14, .4, '#2f5a9a'); fr(-.12, hy - hr - .4, .24, .12, '#2f5a9a'); fr(-hr - .05, hy - .02, 2 * hr + .1, .3, '#8a9199'); }
  if (o.hat === 'thraex') { ctx.fillStyle = '#b98a3b'; ctx.beginPath(); ctx.arc(0, hy - .03, hr + .05, Math.PI * .95, TAU + .05); ctx.fill(); fr(-hr - .05, hy - .02, 2 * hr + .1, .3, '#a0782e'); fr(-.04, hy - hr - .35, .08, .3, '#a8261c'); }
  if (o.hat === 'secutor') { fc(0, hy - .02, hr + .06, '#b3b9c1'); fc(-.14, hy + .02, .06, '#1a1a1a'); fc(.14, hy + .02, .06, '#1a1a1a'); fr(-.05, hy - hr - .12, .1, .16, '#9aa1a9'); }
  if (o.hat === 'brim') { ctx.fillStyle = '#b3b9c1'; ctx.beginPath(); ctx.arc(0, hy - .05, hr + .04, Math.PI, TAU); ctx.fill(); fr(-hr - .15, hy - .08, 2 * hr + .3, .1, '#9aa1a9'); fc(0, hy - hr - .1, .1, '#a8261c'); }
  if (o.hat === 'pilleus') { poly([-hr * .9, hy - .12, hr * .9, hy - .12, .1, hy - hr - .45], o.pc || '#efe4c8'); fr(-hr, hy - .17, 2 * hr, .1, sh(o.pc || '#efe4c8', .8)); }
  if (o.hat === 'wreath') { ctx.strokeStyle = '#3d7a3a'; ctx.lineWidth = .1; ctx.beginPath(); ctx.arc(0, hy - .02, hr + .02, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); }
  if (o.hat === 'wolf') { ctx.fillStyle = '#8a8478'; ctx.beginPath(); ctx.arc(0, hy - .05, hr + .1, Math.PI, TAU); ctx.fill(); poly([-.5, top, .5, top, .6, top + .5, -.6, top + .5], '#8a8478'); fr(-.3, hy - hr - .15, .1, .15, '#8a8478'); fr(.2, hy - hr - .15, .1, .15, '#8a8478'); }
  if (o.hat === 'straw') { fe(0, hy - .12, hr + .25, .17, '#d9bd6a'); ctx.fillStyle = '#d9bd6a'; ctx.beginPath(); ctx.arc(0, hy - .15, hr * .6, Math.PI, TAU); ctx.fill(); }
  if (o.hat === 'hair2') { fc(-.32, hy + .18, .14, hair); fc(.32, hy + .18, .14, hair); }
  ctx.restore();
}

// ===== Animales =====
const ACOL = { ox: '#d8d0c0', donkey: '#8a8070', bull: '#efe8d6', dog: '#b08a5a', horse: '#8a5a32', mule: '#7a6a58' };
function animal(x, y, kind, dir, ph, mv, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir < 0 ? -1 : 1, 1);
  const L = { horse: 1, ox: 1.2, donkey: .8, mule: .85, bull: 1.15, dog: .3 }[kind] || 1, bc = col || ACOL[kind], sw = mv ? Math.sin(ph * 9) : 0;
  fe(0, .05, 1.1 * L, .35 * L, 'rgba(30,25,20,.26)');
  for (const [lx, s2] of [[-.8, 1], [-.55, -1], [.55, -1], [.8, 1]]) ln(lx * L, -.55 * L, lx * L + s2 * sw * .3 * L, -.02, sh(bc, .75), .16 * L);
  fe(0, -.95 * L, 1.0 * L, .45 * L, bc); fe(.1 * L, -1.1 * L, .7 * L, .22 * L, sh(bc, 1.12));
  ln(.75 * L, -1.1 * L, 1.15 * L, -1.6 * L, bc, .45 * L); fe(1.3 * L, -1.6 * L, .3 * L, .2 * L, bc, .4);
  ln(-.95 * L, -1.1 * L, -1.3 * L, -.7 * L + sw * .1, sh(bc, .7), .1 * L);
  if (kind === 'ox' || kind === 'bull') { ln(1.3 * L, -1.78 * L, 1.45 * L, -2.0 * L, '#efe8d6', .08); ln(1.2 * L, -1.78 * L, 1.15 * L, -2.0 * L, '#efe8d6', .08); }
  if (kind === 'bull') { ln(-.5, -1.35 * L, .3, -1.35 * L, '#c93a3a', .12); for (let i = 0; i < 4; i++) fc(-.5 + i * .25, -1.3 * L, .09, '#f6d24a'); }
  if (kind === 'horse' || kind === 'donkey' || kind === 'mule') ln(.85 * L, -1.45 * L, .5 * L, -1.7 * L, sh(bc, .6), .1);
  ctx.restore();
}
function chariot(x, y, dir, ph, col) {
  const hc = ['#8a5a32', '#efe8d6', '#2a2420', '#a8683a'];
  ctx.save(); ctx.translate(x, y); ctx.scale(dir < 0 ? -1 : 1, 1);
  for (let i = 0; i < 4; i++) animal(2.8, -.9 + i * .55, 'horse', 1, ph + i, 1, hc[i]);
  ln(-.2, -.7, 2.0, -.8, '#6a4a2a', .12);
  fr(-1.3, -1.2, 1.4, .8, col); fr(-1.3, -1.2, 1.4, .15, sh(col, 1.3)); fc(-.5, 0, .55, '#4a3320'); fc(-.5, 0, .3, '#a8883a');
  ctx.restore();
  person(x - dir * .4, y - .2, { s: '#d9a97c', c: col, k: 'tunic', h: '#2a1d14', hat: 'helm', sc: .75 }, 0, dir > 0 ? 2 : 1, 0, 'carry');
}
