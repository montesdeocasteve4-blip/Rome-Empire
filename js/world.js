'use strict';
// ===== Mapa de Roma (año 113 d.C.) — coordenadas en metros, norte arriba =====
const AREAS = [], ROADS = [], POIS = [], ZONES = [];
const area = (x, y, w, h, t, edge = 1) => AREAS.push({ x, y, w, h, t, edge });
const road = (pts, w, t = 'basalt') => ROADS.push({ pts, w, t });
const poi = (id, n, x, y, r, txt, rect) => POIS.push({ id, n, x, y, r, txt, rect, found: false });
const zone = (n, x, y, w, h) => ZONES.push({ n, x, y, w, h });

function block(x, y, w, d, H, wall, roof, o = {}) {
  if (!o.free) solidR(x, y, w, d);
  const rd = Math.max(d - H, 1.5);
  addP(x, x + w, y + d, d + 4, () => {
    shadowBox(x, y, w, d, H); fr(x, y + d - H, w, H, wall); if (o.fac) o.fac(x, y + d - H, w, H);
    ctx.fillStyle = roof; ctx.fillRect(x, y + d - H - rd, w, rd); if (o.shade) { ctx.fillStyle = 'rgba(0,0,0,.1)'; ctx.fillRect(x, y + d - H - rd, w, rd); }
    outline(x, y + d - H, w, H); outline(x, y + d - H - rd, w, rd);
  });
}
function enclosure(x, y, w, h, t, H, g, wall, cap) {
  const segH = (yy, gaps) => { let cur = x; for (const [a, b] of (gaps || []).slice().sort((p, q) => p[0] - q[0])) { if (a > cur) block(cur, yy, a - cur, t, H, wall, cap); cur = b; } if (cur < x + w) block(cur, yy, x + w - cur, t, H, wall, cap); };
  const segV = (xx, gaps) => { let cur = y + t; const end = y + h - t; for (const [a, b] of (gaps || []).slice().sort((p, q) => p[0] - q[0])) { if (a > cur) block(xx, cur, t, a - cur, H, wall, cap); cur = b; } if (cur < end) block(xx, cur, t, end - cur, H, wall, cap); };
  segH(y, g.n); segH(y + h - t, g.s); segV(x, g.w); segV(x + w - t, g.e);
}
function colRow(x, y, n, gap, h = 5, vertical = false, col = '#efe8d6') {
  if (!vertical) solidR(x - .7, y - .4, n * gap, .8); else solidR(x - .4, y - .7, .8, n * gap);
  for (let i = 0; i < n; i++) { const cx = vertical ? x : x + i * gap, cy = vertical ? y + i * gap : y; addP(cx - 1, cx + 1, cy + .3, h + 1, () => { fe(cx + .3, cy + .1, .7, .25, 'rgba(35,28,20,.2)'); column(cx, cy, h, .9, col); }); }
}
function lamp(x, y) { LIGHTS.push({ x, y: y - 2.4, r: 7, c: '255,190,90' }); addP(x - .4, x + .4, y + .1, 4, () => { fr(x - .07, y - 2.2, .14, 2.2, '#3a2e24'); fc(x, y - 2.4, .28, '#e8c45a'); }); }
function horreum(x, y, w, d, H) { block(x, y, w, d, H, '#c9b08a', T.roofRed, { fac: (fx, fy, fw, fh) => { for (let i = 0; i < Math.floor(fw / 5); i++) { fr(fx + 1.3 + i * 5, fy + fh - 3.8, 3, 3.8, '#3a2e24'); fr(fx + 1.3 + i * 5, fy + fh - 3.8, 3, .5, '#6a4524'); } } }); }

function buildWorld() {
  WR = mulberry(11);
  // ---- Terreno pavimentado ----
  area(100, 160, 266, 44, 'paving', 0);
  area(136, 200, 220, 70, 'paving');
  area(100, 270, 280, 50, 'paving', 0);
  area(30, 202, 90, 36, 'paving', 0);
  area(404, 214, 146, 80, 'paving', 0);
  area(504, 176, 244, 190, 'paving', 0);
  area(100, 6, 132, 98, 'marble'); area(168, 110, 60, 52, 'marble'); area(246, 106, 70, 58, 'marble'); area(324, 102, 96, 62, 'paving');
  area(248, 6, 58, 58, 'paving', 0);
  area(308, 304, 58, 48, 'marble');
  area(650, 52, 230, 106, 'marble');
  area(166, 360, 300, 72, 'dirt', 0);
  area(742, 288, 70, 50, 'dirt');
  // ---- Calles (basalto) ----
  road([[136, 254], [356, 254], [441, 256], [441, 228], [480, 226], [534, 220]], 8);
  road([[236, 206], [236, 64]], 10);
  road([[236, 92], [430, 92], [650, 92]], 6);
  road([[136, 236], [104, 236], [88, 222], [76, 208]], 5);
  road([[270, 270], [270, 360], [500, 360], [780, 360]], 8);
  road([[380, 256], [384, 300], [388, 360], [388, 376], [392, 432]], 6);
  road([[150, 432], [780, 432]], 8);
  road([[270, 360], [270, 432]], 8);
  road([[470, 226], [470, 432]], 6);
  road([[540, 360], [540, 432]], 5);
  road([[440, 127], [650, 127]], 5);
  for (const rx of [478, 518, 558, 598, 638]) road([[rx, 62], [rx, 160]], 4);
  road([[470, 160], [470, 226]], 6);
  road([[100, 330], [270, 330]], 5, 'dirt');
  road([[30, 330], [100, 330]], 5, 'dirt');

  // ---- Capitolio ----
  temple({ x: 48, y: 152, w: 53, d: 50, P: 4.5, Hc: 12, ent: 2.6, cols: 6, cw: 1.7, roof: T.roofGold, wall: '#efe3c6', col: '#f6ecd2', name: 'IOVI OPTIMO MAXIMO', steps: 5, figC: '#d8b24a' });
  block(104, 166, 72, 34, 22, '#a39a86', '#9d9482', { fac: (x, y, w, h) => { fr(x, y + h - 9, w, 9, '#8f8672'); arcade(x + 1, y + 2, w - 2, h - 11, 11, 1, '#3b3126', 'rgba(0,0,0,.2)'); fr(x, y, w, 1.2, '#c9bfa6'); dkText('TABVLARIVM', x + w / 2, y + h - 4, 1.4, 'rgba(255,245,220,.65)'); } });
  // ---- Foro Romano: lado norte ----
  addP(180, 206, 200, 6, () => { shadowBox(180, 190, 26, 10, 3); fr(180, 190, 26, 10, '#c9bfa6'); fr(180, 190, 26, 1.4, '#e3dbc6'); for (let i = 0; i < 9; i++) { const rx = 181.2 + i * 2.7; fr(rx, 197.2, 1.5, .9, '#6a4524'); fr(rx - .1, 197.4, .3, .5, '#b98a3b'); } fr(180, 198.6, 26, 1.4, '#b3a88f'); dkText('ROSTRA', 193, 195.8, .9, 'rgba(80,60,40,.7)'); });
  solidR(180, 190, 26, 10);
  hall({ x: 210, y: 174, w: 20, d: 26, H: 12, wall: '#e6d3ae', base: '#bdb29a', name: 'CVRIA IVLIA' });
  basilica({ x: 242, y: 171, w: 80, d: 29, H: 14, n: 19, tiers: 2, wall: '#e3d7bb', name: 'BASILICA AEMILIA', statues: true });
  temple({ x: 330, y: 170, w: 20, d: 30, P: 4, Hc: 7.5, ent: 1.8, cols: 6, cw: 1, name: 'DIVO IVLIO' });
  // ---- Lado oeste ----
  temple({ x: 106, y: 210, w: 16, d: 22, P: 3.5, Hc: 7, ent: 1.6, cols: 6, cw: .95, name: 'VESPASIANO' });
  temple({ x: 106, y: 242, w: 24, d: 30, P: 3.8, Hc: 8.5, ent: 2, cols: 8, cw: 1.1, name: 'CONCORDIA' });
  // ---- Lado sur ----
  temple({ x: 138, y: 270, w: 22.5, d: 30, P: 4.5, Hc: 8.5, ent: 2, cols: 6, cw: 1.5, wall: '#d9d1be', col: '#c9bfa6', name: 'SATVRNO', steps: 5, podium: '#a39a86' });
  basilica({ x: 166, y: 270, w: 98, d: 36, H: 13, n: 24, tiers: 2, wall: '#e3d7bb', name: 'BASILICA IVLIA', statues: true });
  temple({ x: 276, y: 270, w: 30, d: 36, P: 6, Hc: 10, ent: 2.2, cols: 8, cw: 1.2, col: '#f6f0e0', name: 'CASTOR ET POLLVX', steps: 6 });
  tholos(330, 282, 6.8);
  block(342, 270, 16, 20, 8, '#e6dcc4', T.roofRed, { fac: (x, y, w, h) => { fr(x + w / 2 - 1.6, y + h - 4.4, 3.2, 4.4, '#4a3322'); dkText('REGIA', x + w / 2, y + 2.2, .8, 'rgba(70,50,30,.8)'); } });
  fountain(310, 273.6, 2.6);
  // Atrio de las Vestales: patio con estanques
  enclosure(308, 304, 58, 48, 1.4, 7, { n: [[330, 340]] }, '#d6c4a0', '#e2d5b6');
  addG(308, 304, 366, 352, () => {
    ctx.fillStyle = T.marble; ctx.fillRect(310, 306, 54, 44);
    for (const py of [320, 333]) { fr(316 - .6, py - .6, 42 + 1.2, 4.2 + 1.2, '#b3a88f'); ctx.save(); ctx.beginPath(); ctx.rect(316, py, 42, 4.2); ctx.clip(); ctx.fillStyle = T.water; ctx.fillRect(316, py, 42, 4.2); ctx.restore(); }
    for (let i = 0; i < 7; i++) { fc(318 + i * 6.4, 318.3, .5, '#e3dbc6'); fc(318 + i * 6.4, 328.5, .5, '#e3dbc6'); }
    fr(312, 340, 20, 9, '#d9c6a0'); fr(342, 340, 20, 9, '#d9c6a0'); dkText('ATRIVM VESTAE', 337, 311.5, 1.1, 'rgba(70,50,30,.7)');
  });
  for (const sx of [318, 324, 350, 356]) statue(sx, 325.5, { h: 1.8 });
  // Arco de Tito
  arch(433, 240, 16, 5, 15, 6.4);
  // Meta Sudans, Coloso, Coliseo, Ludus
  metaSudans(504, 252);
  colossus(468, 270);
  colosseumGround({ cx: 626, cy: 262, a: 94, b: 78, Hv: 26, vel: true, hypo: true, seed: 3 });
  colosseumGround({ cx: 772, cy: 262, a: 26, b: 20, Hv: 9, arA: 14, arB: 10, seed: 9 });
  // Ludus Magnus: bloque de celdas rodeando la arena de entrenamiento; puerta al sur
  const LW = '#d8c9a8';
  block(730, 218, 86, 14, 6, LW, T.roofRed); block(730, 232, 12, 76, 6, LW, T.roofRed); block(804, 232, 12, 76, 6, LW, T.roofRed);
  block(730, 308, 38, 26, 6, LW, T.roofRed); block(778, 308, 38, 26, 6, LW, T.roofRed);
  addP(766, 780, 335, 9, () => { const x0 = 768, y0 = 335; column(x0 + 1, y0, 6, .9, '#efe8d6'); column(x0 + 9, y0, 6, .9, '#efe8d6'); fr(x0 - .6, y0 - 7.6, 11.2, 1.1, '#e6dcc4'); fr(x0 + 1.4, y0 - 6.5, 7.2, 6.5, 'rgba(30,20,10,.85)'); dkText('LVDVS MAGNVS', x0 + 5, y0 - 6.8, .85, '#5a3a1a'); });
  // ---- Foros Imperiales ----
  enclosure(100, 6, 132, 98, 1.6, 7, { e: [[70, 96]] }, '#d9cfb8', '#e8dfc8');
  basilica({ x: 116, y: 50, w: 100, d: 20, H: 8, n: 24, tiers: 2, wall: '#ece4d0', name: 'BASILICA VLPIA', statues: true });
  trajanColumn(165, 36);
  block(130, 14, 22, 16, 7, '#e8dfc8', T.roofRed, { fac: (x, y, w, h) => arcade(x + 1, y + 1.4, w - 2, h - 2.5, 5, 1, '#3b3126') });
  block(178, 14, 22, 16, 7, '#e8dfc8', T.roofRed, { fac: (x, y, w, h) => arcade(x + 1, y + 1.4, w - 2, h - 2.5, 5, 1, '#3b3126') });
  statue(165, 88, { horse: true, h: 3.2, c: '#b98a3b' });
  colRow(106, 76, 8, 3.6, 5); colRow(106, 100, 8, 3.6, 5); colRow(196, 76, 7, 3.6, 5); colRow(196, 100, 7, 3.6, 5);
  // Foro de César
  enclosure(168, 110, 60, 52, 1.4, 6, { e: [[138, 154]] }, '#d6c4a0', '#e2d5b6');
  temple({ x: 186, y: 114, w: 24, d: 24, P: 4, Hc: 7.5, ent: 1.8, cols: 6, cw: 1, name: 'VENVS GENETRIX', roof: T.roofRed });
  colRow(172, 144, 5, 3.2, 4.5); colRow(210, 156, 5, 3.2, 4.5);
  // Foro de Augusto
  enclosure(246, 106, 70, 58, 1.8, 11, { w: [[140, 156]] }, '#b7ab93', '#c9bfa6');
  temple({ x: 262, y: 110, w: 34, d: 30, P: 4.5, Hc: 10.5, ent: 2.2, cols: 8, cw: 1.2, name: 'MARS VLTOR', col: '#f6f0e0' });
  colRow(252, 148, 4, 3.4, 4.5); colRow(300, 148, 4, 3.4, 4.5);
  // Templo de la Paz (jardín)
  enclosure(324, 102, 96, 62, 1.4, 6, { w: [[134, 150]] }, '#d6c4a0', '#e2d5b6');
  addG(324, 102, 420, 164, () => { fr(330, 108, 84, 50, '#7aa857'); fr(330, 108, 84, 1.5, '#d6cdb8'); ctx.fillStyle = T.paving; ctx.fillRect(366, 108, 6, 50); ctx.fillRect(330, 130, 84, 5); for (const [px, py] of [[342, 120], [396, 120], [342, 144], [396, 144]]) { fe(px, py, 2.4, 1.6, '#6aa8c0'); } });
  hall({ x: 354, y: 110, w: 30, d: 22, H: 10, wall: '#eadcc0', base: '#bdb29a', name: 'TEMPLVM PACIS' });
  for (const [px, py] of [[342, 120], [396, 120], [342, 144], [396, 144]]) statue(px, py + 1, { h: 1.4 });
  // Mercados de Trajano (terrazas)
  block(250, 52, 52, 12, 6, '#c9915f', T.roofRed, { fac: (x, y, w, h) => { for (let i = 0; i < 11; i++) { fr(x + 1 + i * 4.6, y + h - 3.6, 3, 3.6, '#3a2e24'); } } });
  block(254, 38, 44, 12, 6, '#c9915f', T.roofRed, { fac: (x, y, w, h) => { for (let i = 0; i < 9; i++) { fr(x + 1 + i * 4.6, y + h - 3.6, 3, 3.6, '#3a2e24'); } } });
  block(258, 24, 36, 12, 6, '#c9915f', T.roofRed, { fac: (x, y, w, h) => { for (let i = 0; i < 7; i++) { fr(x + 1 + i * 4.8, y + h - 3.6, 3, 3.6, '#3a2e24'); } } });
  hall({ x: 262, y: 8, w: 28, d: 14, H: 12, wall: '#c9915f', base: '#a87a4f', name: 'AVLA TRAIANI' });
  // ---- Subura ----
  let sd = 100;
  for (const [yy, dd, Hh] of [[62, 26, 15], [98, 24, 14], [132, 24, 13]]) for (let k = 0; k < 5; k++) insula(440 + k * 40 + (k === 4 ? 0 : 0), yy, 36, dd, Hh - (k % 2), sd++);
  fountain(458, 93, 1.6); fountain(598, 127, 1.6);
  // ---- Termas de Trajano ----
  enclosure(650, 52, 230, 106, 2, 8, { s: [[756, 776]] }, '#d6bfa0', '#e0cfb3');
  block(706, 76, 120, 54, 16, '#d6c0a2', T.roofSlate, { shade: 1, fac: (x, y, w, h) => { arcade(x + 2, y + 2, w - 4, h - 3, 12, 1, '#3b3126'); fr(x, y, w, 1.2, '#efe3c8'); dkText('THERMAE TRAIANI', x + w / 2, y + h - 4, 1.6, 'rgba(255,245,220,.7)'); } });
  addP(742, 790, 110, 40, () => { fe(766, 52, 17, 6, '#bdb6a5'); fe(766, 50, 13, 4.6, '#cfc8b7'); fe(764, 48, 7, 2.2, '#e0dacb'); });
  addG(650, 52, 880, 158, () => { fr(664, 68, 36, 80, '#6aa04a'); fr(832, 68, 36, 80, '#6aa04a'); fr(664, 68, 36, 1, 'rgba(0,0,0,.15)'); ctx.fillStyle = T.paving; ctx.fillRect(702, 132, 126, 22); fe(766, 142, 28, 7, '#6aa8c0'); fe(766, 142, 28.6, 7.6, 'rgba(0,0,0,0)'); ctx.strokeStyle = '#b3a88f'; ctx.lineWidth = .8; ctx.beginPath(); ctx.ellipse(766, 142, 28, 7, 0, 0, TAU); ctx.stroke(); });
  for (let i = 0; i < 5; i++) { tree(672 + (i % 2) * 18, 82 + i * 13, 'plane'); tree(838 + (i % 2) * 18, 82 + i * 13, 'plane'); }
  // ---- Palatino ----
  basilica({ x: 166, y: 374, w: 86, d: 36, H: 13, n: 20, tiers: 2, wall: '#e5d3ae', name: 'DOMVS TIBERIANA', statues: true });
  basilica({ x: 284, y: 380, w: 100, d: 36, H: 13, n: 24, tiers: 2, wall: '#e8d8b4', name: 'DOMVS FLAVIA', statues: true });
  basilica({ x: 396, y: 386, w: 70, d: 36, H: 12, n: 16, tiers: 2, wall: '#e3d1ab', name: 'DOMVS AVGVSTANA' });
  fountain(330, 424, 2.4);
  for (let i = 0; i < 8; i++) { tree(172 + i * 10, 366, 'cypress'); }
  for (let i = 0; i < 6; i++) tree(292 + i * 15, 368, 'cypress');
  for (const [tx, ty] of [[270 - 14, 400], [258, 422], [386, 424], [468, 380], [160, 392], [160, 416]]) tree(tx, ty, 'pine');
  // ---- Circo Máximo ----
  const circ = { x: 150, y: 456, w: 621, d: 138, Hv: 14, ins: 16 };
  circusBuild(circ); window.CIRCUS = circ;
  // ---- Acueducto (Aqua Claudia) ----
  { const ax = 620, ay = 416, aw = 278, H = 15, n = 50;
    for (let i = 0; i <= n; i++) solidR(ax + i * 5.56, ay, 1.8, 4);
    addP(ax, ax + aw + 2, ay + 4, H + 3, () => {
      shadowBox(ax, ay, aw, 4, H); ctx.fillStyle = '#c9ae86'; ctx.beginPath(); ctx.rect(ax, ay + 4 - H, aw + 2, H);
      for (let i = 0; i < n; i++) { const x0 = ax + i * 5.56 + 1.8, ww = 3.76, top = ay + 4 - H + 4; ctx.moveTo(x0, ay + 4); ctx.lineTo(x0, top + ww / 2); ctx.arc(x0 + ww / 2, top + ww / 2, ww / 2, Math.PI, 0); ctx.lineTo(x0 + ww, ay + 4); ctx.closePath(); }
      ctx.fill('evenodd'); fr(ax, ay + 4 - H, aw + 2, 1.6, '#e0c9a0'); fr(ax, ay + 4 - H + 1.6, aw + 2, .5, '#4f8fb0'); outline(ax, ay + 4 - H, aw + 2, H);
    });
  }
  // ---- Domus (casa aristocrática) ----
  domus(540, 366, 58, 46);
  // ---- Puerto del Tíber y almacenes ----
  horreum(40, 290, 66, 24, 9); horreum(40, 322, 66, 24, 9);
  addG(24, 280, 70, 360, () => { fr(28, 296, 14, 3, '#8a6a46'); fr(28, 326, 14, 3, '#8a6a46'); fr(28, 356, 14, 3, '#8a6a46'); for (let i = 0; i < 6; i++) fr(30 + i * 2, 296, .3, 3, 'rgba(0,0,0,.3)'); });
  for (let i = 0; i < 6; i++) { fe(112 + (i % 3) * 3, 318 + (i / 3 | 0) * 3, .5, .8, '#a8683a'); }
  // ---- Decoración del Foro ----
  for (const [bx, by] of [[150, 206], [175, 262], [215, 206], [262, 206], [300, 262], [345, 206], [345, 262], [420, 250], [455, 236]]) lamp(bx, by);
  for (const [bx, by] of [[188, 220], [226, 262], [290, 220], [338, 220]]) banner(bx, by, 'SPQR');
  statue(250, 230, { h: 2.4 }); statue(300, 222, { h: 2.4 }); statue(190, 242, { h: 2.4 }); statue(250, 258, { h: 2.4, horse: true, c: '#b98a3b' });
  altar(150, 258); altar(330, 246);
  brazier(142, 230); brazier(162, 308); brazier(300, 308);
  fountain(398, 238, 2.4); fountain(512, 296, 2);
  addG(236, 218, 248, 232, () => { fe(242, 225, 3.1, 2.7, '#8a8272'); fe(242, 225, 2.6, 2.2, '#2a2a2e'); dkText('LACVS CVRTIVS', 242, 232.5, .6, 'rgba(60,45,30,.6)'); });
  addG(198, 222, 210, 234, () => { fr(199, 224, 8, 6, '#2c2c30'); dkText('LAPIS NIGER', 203, 233, .6, 'rgba(60,45,30,.6)'); });
  addG(170, 206, 182, 216, () => { fc(176, 211, 1.8, '#c9bfa6'); fc(176, 211, 1.2, '#e8782a'); dkText('VMBILICVS', 176, 216.5, .55, 'rgba(60,45,30,.65)'); });
  addG(183, 200, 191, 206, () => { fr(183, 200, 2.6, 2.6, '#c9a24a'); dkText('MILIARIVM AVREVM', 190, 207, .5, 'rgba(60,45,30,.65)'); });
  // tablero de juego grabado en los escalones de la Basílica Julia
  addG(180, 268, 240, 272, () => { ctx.strokeStyle = 'rgba(60,45,30,.55)'; ctx.lineWidth = .08; for (let b = 0; b < 3; b++) { const bx = 184 + b * 18; ctx.strokeRect(bx, 269, 3.2, 2.4); ln(bx + 1.6, 269, bx + 1.6, 271.4, 'rgba(60,45,30,.55)', .06); ln(bx, 270.2, bx + 3.2, 270.2, 'rgba(60,45,30,.55)', .06); } });
  // árboles del Capitolio, Velia y orillas
  for (let i = 0; i < 12; i++) tree(36 + wr(0, 70), 100 + wr(0, 140), wpick(['pine', 'cypress', 'olive', 'olive']));
  for (let i = 0; i < 16; i++) tree(120 + wr(0, 330), 346 + wr(0, 4), 'cypress');
  for (let i = 0; i < 14; i++) tree(406 + wr(0, 120), 270 + wr(0, 85), wpick(['pine', 'olive', 'cypress']));
  for (let i = 0; i < 12; i++) tree(520 + wr(0, 300), 372 + wr(0, 40), wpick(['olive', 'pine']));
  for (let i = 0; i < 10; i++) tree(70 + wr(0, 24), 354 + wr(0, 60), 'olive');
  // mercadillo del Foro (puestos)
  stall(302, 205, 'fruta'); stall(310, 232, 'pan'); stall(322, 205, 'flores'); stall(220, 212, 'vino'); stall(364, 224, 'garum', 3.6);
  stall(420, 222, 'tela'); stall(414, 268, 'ceramica'); stall(536, 296, 'pan'); stall(544, 326, 'carne', 3.6); stall(584, 320, 'pescado');
  stall(450, 108, 'fruta', 3.6); stall(524, 94 + 6, 'pescado', 3.6); stall(556, 131, 'garum', 3.6); stall(612, 98, 'ceramica', 3.6); stall(580, 131 - 2, 'tela', 3.6);
  stall(200, 330, 'vino'); stall(166, 322, 'carne');
  // zonas para el letrero del lugar
  zone('Orilla del Tíber · Foro Boario', 0, 262, 120, 140); zone('Capitolio', 28, 100, 100, 150); zone('Foro de Trajano', 98, 0, 140, 108); zone('Mercados de Trajano', 244, 0, 66, 68);
  zone('Foro de César', 166, 108, 64, 56); zone('Foro de Augusto', 244, 104, 74, 62); zone('Templo de la Paz', 320, 100, 102, 66);
  zone('Subura', 428, 44, 218, 118); zone('Termas de Trajano', 646, 40, 240, 124); zone('Foro Romano', 100, 160, 262, 160); zone('Vía Sacra', 362, 205, 180, 70);
  zone('Anfiteatro Flavio (Coliseo)', 500, 140, 250, 220); zone('Ludus Magnus', 730, 215, 90, 120); zone('Domus aristocrática', 530, 360, 78, 60);
  zone('Palatino · Palacios imperiales', 150, 330, 330, 110); zone('Circo Máximo', 140, 440, 640, 160); zone('Acueducto Claudio', 610, 405, 290, 30);
  zone('Colina Velia · Arco de Tito', 362, 220, 150, 140);

  // ---- Lugares para el Códice ----
  poi('foro', 'Foro Romano', 240, 236, 52, 'Corazón político, religioso y comercial de Roma durante siglos: aquí se celebraban juicios, triunfos, discursos y mercados. En 113 d.C. ya se había quedado pequeño y los emperadores habían construido foros nuevos al norte (César, Augusto, Vespasiano, Nerva y Trajano).');
  poi('rostra', 'Rostra', 193, 207, 12, 'La tribuna de los oradores. Su nombre viene de los espolones de bronce (rostra) de las naves enemigas capturadas en la batalla de Anzio (338 a.C.) que la adornaban.');
  poi('curia', 'Curia Julia', 220, 206, 16, 'Sede del Senado. La empezó César y la terminó Augusto (29 a.C.); Domiciano la restauró. Bajo el Imperio el Senado tenía unos 600 miembros y debía reunirse en un lugar consagrado, de día.');
  poi('aemilia', 'Basílica Emilia', 282, 206, 22, 'Fundada en 179 a.C. Era un gran pórtico cubierto con tiendas de cambistas (tabernae argentariae), oficinas de negocios y sala de justicia. Sus suelos de mármol aún tenían marcas de monedas fundidas en el incendio del siglo V a.C.');
  poi('julia', 'Basílica Julia', 215, 288, 40, 'Iniciada por Julio César y terminada por Augusto. Allí se reunía el tribunal de los centunviros (herencias). En sus escalones se ven tableros de juego grabados por los ociosos: Roma jugaba a los dados y a las tabas en todas partes.');
  poi('saturno', 'Templo de Saturno', 149, 285, 22, 'Guardaba el Aerarium, el tesoro del Estado. Cada diciembre abre las Saturnales (17–23 dic.): se ofrece un sacrificio, hay banquetes, regalos y juegos de azar permitidos, y los amos sirven a sus esclavos. ¡Hoy es el primer día!');
  poi('castor', 'Templo de Cástor y Pólux', 291, 288, 26, 'Fundado en 484 a.C. y reconstruido por Tiberio. Su podio servía de tribuna y en su interior se guardaban los pesos y medidas oficiales. Era el santuario de los caballeros (equites).');
  poi('vesta', 'Templo de Vesta', 330, 282, 14, 'Templo redondo donde arde el fuego sagrado de Roma, que no debe apagarse jamás. Solo pueden entrar las Vírgenes Vestales y el Pontífice Máximo (cargo que ahora ostenta el emperador).');
  poi('atrio', 'Atrio de las Vestales', 337, 330, 28, 'Casa de las seis Vestales, con un patio de estanques y estatuas de las Vestales Máximas. Eran elegidas entre los 6 y 10 años y servían 30 años: diez aprendiendo, diez ejerciendo y diez enseñando.');
  poi('regia', 'Regia', 350, 280, 12, 'Edificio muy antiguo, atribuido al rey Numa. Fue la sede oficial del Pontífice Máximo.');
  poi('julio', 'Templo del Divino Julio', 340, 188, 18, 'Levantado por Augusto en el lugar donde fue cremado Julio César (44 a.C.). Fue el primer templo dedicado a un romano deificado.');
  poi('concordia', 'Templos de la Concordia y de Vespasiano', 116, 245, 28, 'Al pie del Capitolio. El de la Concordia (reconstruido por Tiberio) servía a veces de sala para el Senado. El de Vespasiano y Tito lo terminó Domiciano.');
  poi('tabulario', 'Tabulario', 140, 183, 38, 'Archivo del Estado (78 a.C.), con leyes y tratados grabados en bronce. Vespasiano ordenó recuperar unas 3.000 tablas de bronce destruidas en el incendio del año 69.');
  poi('capitolio', 'Templo de Júpiter Capitolino', 75, 178, 34, 'El templo más sagrado de Roma, atribuido al año 509 a.C. Domiciano lo reconstruyó en 82 d.C. con el tejado cubierto de bronce dorado. Aquí terminaban los triunfos.');
  poi('arco', 'Arco de Tito', 441, 246, 20, 'Construido hacia 81–82 d.C. por Domiciano en honor de su hermano Tito. Conmemora la toma de Jerusalén (año 70); en sus relieves se ve el candelabro de siete brazos (menorá) llevado en el desfile.');
  poi('meta', 'Meta Sudans', 504, 254, 14, 'Fuente cónica de ladrillo (la "meta sudante") cerca del Coliseo, que goteaba agua. Los gladiadores y espectadores pasaban junto a ella.');
  poi('coloso', 'Coloso de Nerón', 468, 268, 14, 'Estatua de bronce de unos 30 m. Vespasiano cambió la cabeza de Nerón por la del dios Sol, con corona de rayos. Según una teoría, el Coliseo (Anfiteatro Flavio) acabó llamándose así por estar a su lado.');
  poi('coliseo', 'Anfiteatro Flavio (Coliseo)', 626, 270, 110, 'Inaugurado en el año 80 con 100 días de juegos. 189 × 156 m, unos 50.000 espectadores y 80 arcos de entrada; los asientos se numeraban con fichas (tesserae). Un toldo (velarium) lo manejaban marineros de la flota de Miseno. En 107 Trajano celebró 123 días de juegos tras vencer a los dacios.');
  poi('ludus', 'Ludus Magnus', 772, 330, 44, 'La mayor escuela de gladiadores de Roma. Puedes entrar por la puerta sur: celdas, armería, enfermería, arena de entrenamiento y un túnel al Coliseo. Aquí se reclutan y entrenan esclavos y soldados.');
  poi('circo', 'Circo Máximo', 460, 430, 0, 'Más de 600 m de largo y capacidad para 150.000 personas o más. Cuatro facciones rivales (Blancos, Rojos, Azules y Verdes) competían en carreras de cuadrigas de siete vueltas. En el centro, el obelisco de Augusto traído de Egipto.', [150, 420, 621, 22]);
  poi('palatino', 'Colina Palatina · Palacios', 320, 398, 100, 'Según la tradición, la colina donde Rómulo fundó Roma. De "Palatium" viene "palacio". Domiciano construyó la Domus Flavia y la Domus Augustana. El emperador Trajano salió de Roma en otoño de 113 rumbo a Oriente para la guerra contra Partia.');
  poi('trajano', 'Foro de Trajano', 165, 80, 56, 'Inaugurado en 112 d.C., obra del arquitecto Apolodoro de Damasco, financiado con el botín de las guerras dacias. Tiene plaza, estatua ecuestre, Basílica Ulpia y dos bibliotecas (griega y latina).');
  poi('columna', 'Columna de Trajano', 165, 36, 20, 'Dedicada en mayo de 113 d.C. Mide unos 38 m con su pedestal. Una cinta helicoidal de relieves de unos 200 m cuenta las guerras dacias con más de 2.500 figuras.');
  poi('mercados', 'Mercados de Trajano', 276, 36, 36, 'Hacia el año 110. Terrazas de tiendas y oficinas (unas 150 tabernae) excavadas en la colina del Quirinal: vendían aceite, vino, especias, pescado y flores.');
  poi('cesar', 'Foro de César', 198, 142, 26, 'Inaugurado en 46 a.C. con el templo de Venus Genetrix, divinidad de la que decía descender la familia Julia.');
  poi('augusto', 'Foro de Augusto', 281, 138, 32, 'Inaugurado en 2 a.C., con el templo de Marte Vengador. Estaba rodeado por un alto muro cortafuegos de piedra para aislarlo de la Subura, el barrio popular.');
  poi('paz', 'Templo de la Paz', 372, 130, 40, 'Inaugurado por Vespasiano en 75 d.C. Un gran jardín con pórticos donde se exponía el botín del Templo de Jerusalén y obras de arte.');
  poi('subura', 'La Subura', 540, 105, 80, 'Barrio popular, denso y ruidoso. Insulae (bloques de pisos) de hasta 5 o 6 plantas; Trajano limitó su altura a 60 pies (18 m) por los derrumbes y los incendios. Tabernas, bataneros, panaderías y tiendas al pie, vecinos en los pisos de arriba.');
  poi('termas', 'Termas de Trajano', 766, 110, 80, 'Inauguradas hacia 109, obra de Apolodoro; las mayores de Roma hasta entonces. Baños fríos, templados y calientes, gimnasios, jardines y bibliotecas. Entrar costaba una moneda mínima.');
  poi('acueducto', 'Acueducto Claudio', 760, 410, 50, 'Terminado en 52 d.C. por Claudio. Roma recibía agua de 11 acueductos (el último, el de Trajano, de 109) que alimentaban fuentes públicas, termas y casas ricas.');
  poi('domus', 'Domus aristocrática', 568, 392, 34, 'Casa de familia rica: vestíbulo, atrio con estanque (impluvium) para recoger la lluvia, tablino (despacho), triclinio (comedor) y peristilo (jardín). Cada mañana, los clientes acudían a saludar al dueño (salutatio).');
  poi('tiber', 'Puerto del Tíber', 52, 320, 52, 'Las barcazas traían trigo, vino y aceite a los almacenes (horrea). Con los restos de las ánforas de aceite vacías se fue formando el monte Testaccio. Hasta 150.000 ciudadanos recibían grano gratuito.');
}

function placeName(x, y) { for (const z of ZONES) if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) return z.n; return 'Roma'; }

// ===== Colisiones =====
let SGRID = null; const GC = 48, gkey = (i, j) => i * 1000 + j;
function gridAdd(g, x0, y0, x1, y1, item) { for (let i = Math.floor(x0 / GC); i <= Math.floor(x1 / GC); i++) for (let j = Math.floor(y0 / GC); j <= Math.floor(y1 / GC); j++) { const k = gkey(i, j); let a = g.get(k); if (!a) g.set(k, a = []); a.push(item); } }
function buildSolidGrid(sol) { const g = new Map(); for (const s of sol) { if (s.t === 0) gridAdd(g, s.x - 2, s.y - 2, s.x + s.w + 2, s.y + s.h + 2, s); else gridAdd(g, s.cx - s.rx - 2, s.cy - s.ry - 2, s.cx + s.rx + 2, s.cy + s.ry + 2, s); } return g; }
function hit(x, y, r) {
  if (SCN && SCN.hit) return SCN.hit(x, y, r);
  if (x < 32 + r || y < r - 10 || x > W - r || y > H - r) return true;
  const L2 = SGRID ? (SGRID.get(gkey(Math.floor(x / GC), Math.floor(y / GC))) || []) : SOL;
  for (let i = 0; i < L2.length; i++) {
    const s = L2[i];
    if (s.t === 0) { if (x + r > s.x && x - r < s.x + s.w && y + r * .5 > s.y && y - r * .5 < s.y + s.h) return true; }
    else { const dx = (x - s.cx) / (s.rx + r), dy = (y - s.cy) / (s.ry + r * .5); if (dx * dx + dy * dy < 1) return true; }
  }
  return false;
}

// ===== Dibujo del suelo =====
function drawGround(vx0, vy0, vx1, vy1) {
  const ax0 = Math.max(vx0, 0), ay0 = Math.max(vy0, 0), ax1 = Math.min(vx1, W), ay1 = Math.min(vy1, H);
  ctx.fillStyle = '#1d1a14'; ctx.fillRect(vx0, vy0, vx1 - vx0, vy1 - vy0);
  ctx.fillStyle = T.grass; ctx.fillRect(ax0, ay0, ax1 - ax0, ay1 - ay0);
  // colinas (sombreado suave)
  for (const [hx, hy, hr] of [[75, 170, 70], [320, 400, 130], [560, 330, 90], [440, 250, 60]]) { const g = ctx.createRadialGradient(hx, hy, 0, hx, hy, hr); g.addColorStop(0, 'rgba(240,235,170,.16)'); g.addColorStop(1, 'rgba(240,235,170,0)'); ctx.fillStyle = g; ctx.fillRect(hx - hr, hy - hr, hr * 2, hr * 2); }
  // Tíber
  if (vx0 < 40) {
    T.water.setTransform(new DOMMatrix([T.water._m, 0, 0, T.water._m, TM * .9, 0]));
    ctx.fillStyle = '#c9b88a'; ctx.beginPath(); ctx.moveTo(vx0 - 40, vy0); ctx.lineTo(32 + Math.sin(vy0 / 17) * 2, vy0);
    for (let y = Math.floor(vy0 / 6) * 6; y <= vy1 + 6; y += 6) ctx.lineTo(32 + Math.sin(y / 17) * 2, y); ctx.lineTo(vx0 - 40, vy1 + 6); ctx.fill();
    ctx.fillStyle = T.water; ctx.beginPath(); ctx.moveTo(vx0 - 40, vy0 - 6);
    for (let y = Math.floor(vy0 / 6) * 6 - 6; y <= vy1 + 6; y += 6) ctx.lineTo(27 + Math.sin(y / 17) * 2, y); ctx.lineTo(vx0 - 40, vy1 + 6); ctx.fill();
    ctx.strokeStyle = 'rgba(80,60,35,.5)'; ctx.lineWidth = .5; ctx.beginPath(); for (let y = Math.floor(vy0 / 6) * 6 - 6; y <= vy1 + 6; y += 6) { const xx = 32.5 + Math.sin(y / 17) * 2; y === Math.floor(vy0 / 6) * 6 - 6 ? ctx.moveTo(xx, y) : ctx.lineTo(xx, y); } ctx.stroke();
  }
  for (const a of AREAS) {
    if (a.x > vx1 || a.y > vy1 || a.x + a.w < vx0 || a.y + a.h < vy0) continue;
    ctx.fillStyle = T[a.t]; ctx.fillRect(a.x, a.y, a.w, a.h);
    if (a.edge) { ctx.strokeStyle = 'rgba(70,55,35,.45)'; ctx.lineWidth = .6; ctx.strokeRect(a.x, a.y, a.w, a.h); }
  }
  ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
  for (const r of ROADS) {
    const p = r.pts; let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9; for (const q of p) { bx0 = Math.min(bx0, q[0]); bx1 = Math.max(bx1, q[0]); by0 = Math.min(by0, q[1]); by1 = Math.max(by1, q[1]); }
    if (bx0 - r.w > vx1 || bx1 + r.w < vx0 || by0 - r.w > vy1 || by1 + r.w < vy0) continue;
    ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]);
    if (r.t === 'dirt') { ctx.strokeStyle = T.dirt; ctx.lineWidth = r.w; ctx.stroke(); continue; }
    ctx.strokeStyle = '#a69d8a'; ctx.lineWidth = r.w + 1.6; ctx.stroke();
    ctx.strokeStyle = T.basalt; ctx.lineWidth = r.w; ctx.stroke();
  }
  for (const g of GD) if (!(g.x0 > vx1 || g.y0 > vy1 || g.x1 < vx0 || g.y1 < vy0)) g.fn();
}
