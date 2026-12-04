'use strict';
// ===== Escenas, carga por zonas (chunks) e interior del Coliseo =====
// El mapa se divide en cuadros de 48 m. El suelo de cada cuadro se dibuja una sola vez
// en una imagen y se reutiliza; solo se guardan en memoria los cuadros cercanos.
// Edificios, colisiones y gente se consultan solo en los cuadros que rodean al jugador.
let SCN = null, GB = null;
const CH = 48, CPX = 14, MAXCH = 24;
function snapshot(name, extra = {}) {
  const s = { name, PR: PR.slice(), SOL: SOL.slice(), GD: GD.slice(), AREAS: AREAS.slice(), ROADS: ROADS.slice(), NPCS: NPCS.slice(), LIGHTS: LIGHTS.slice(), cache: new Map(), ...extra };
  s.sgrid = buildSolidGrid(s.SOL); s.pgrid = new Map();
  for (const p of s.PR) gridAdd(s.pgrid, p.x0 - 1, p.y - p.top - 1, p.x1 + 1, p.y + 1, p);
  return s;
}
function clearAll() { for (const a of [PR, SOL, GD, AREAS, ROADS, NPCS, LIGHTS]) a.length = 0; }
function useScene(s) {
  if (SCN) SCN.NPCS = NPCS.slice();
  clearAll(); PR.push(...s.PR); SOL.push(...s.SOL); GD.push(...s.GD); AREAS.push(...s.AREAS); ROADS.push(...s.ROADS); NPCS.push(...s.NPCS); LIGHTS.push(...s.LIGHTS);
  SGRID = s.sgrid; SCN = s;
}
function chunkCanvas(i, j) {
  const k = gkey(i, j), c0 = SCN.cache.get(k);
  if (c0) { SCN.cache.delete(k); SCN.cache.set(k, c0); return c0; }
  const c = document.createElement('canvas'); c.width = c.height = CH * CPX; const g = c.getContext('2d');
  const x0 = i * CH, y0 = j * CH; GB = [x0, y0, x0 + CH, y0 + CH];
  ctx = g; g.setTransform(CPX, 0, 0, CPX, -x0 * CPX, -y0 * CPX);
  try { (SCN.ground || drawGround)(x0 - 1, y0 - 1, x0 + CH + 1, y0 + CH + 1); } finally { ctx = CTX0; }
  SCN.cache.set(k, c);
  while (SCN.cache.size > MAXCH) SCN.cache.delete(SCN.cache.keys().next().value);
  return c;
}
function drawChunks(vx0, vy0, vx1, vy1) {
  ctx.fillStyle = SCN.bg || '#1d1a14'; ctx.fillRect(vx0, vy0, vx1 - vx0, vy1 - vy0);
  for (let i = Math.floor(vx0 / CH); i <= Math.floor(vx1 / CH); i++) for (let j = Math.floor(vy0 / CH); j <= Math.floor(vy1 / CH); j++)
    ctx.drawImage(chunkCanvas(i, j), i * CH, j * CH, CH + .04, CH + .04);
}
let FRAME = 0;
function propsInView(vx0, vy0, vx1, vy1, out) {
  FRAME++;
  for (let i = Math.floor((vx0 - 4) / GC); i <= Math.floor((vx1 + 4) / GC); i++) for (let j = Math.floor((vy0 - 2) / GC); j <= Math.floor((vy1 + 40) / GC); j++) {
    const a = SCN.pgrid.get(gkey(i, j)); if (!a) continue;
    for (const p of a) if (p._f !== FRAME) { p._f = FRAME; if (p.x1 > vx0 - 4 && p.x0 < vx1 + 4 && p.y > vy0 - 2 && p.y - p.top < vy1 + 40) out.push(p); }
  }
}

// ---------- Interior del Anfiteatro Flavio ----------
// Medidas reales: exterior 188 × 156 m, arena 83 × 48 m (vista cenital, sin perspectiva).
const AC = { x: 450, y: 300 }, AOX = 94, AOY = 78, ARX = 41.5, ARY = 24;
const ring = t => [AOX - t, AOY - t * ((AOY - ARY) / (AOX - ARX))];
// Gradas de fuera hacia dentro: [desde, hasta, tipo, nombre]
const CAVEA = [
  [0, 3, 'wall'], [3, 10, 'wood', 'Maenianum summum in ligneis (mujeres y los más pobres, gradas de madera)'],
  [10, 12, 'balt'], [12, 24, 'seat', 'Maenianum secundum superius (plebe)'], [24, 26, 'balt'],
  [26, 37, 'seat', 'Maenianum secundum inferius (ciudadanos)'], [37, 39, 'balt'], [39, 44, 'seat', 'Maenianum primum (caballeros)'],
  [44, 48.5, 'podium', 'Podio (senadores, en sillas)'], [48.5, 52.5, 'pwall'],
];
const ARENA = { cx: AC.x, cy: AC.y, rx: ARX, ry: ARY, gateW: [AC.x - ARX + 2, AC.y], gateE: [AC.x + ARX - 2, AC.y], pulvinar: [AC.x, AC.y + ARY + 6] };
window.ARENA = ARENA; // punto de anclaje para añadir combates más adelante
function colosseumInteriorGround(vx0, vy0, vx1, vy1) {
  const cx = AC.x, cy = AC.y;
  ctx.fillStyle = '#2a241c'; ctx.fillRect(vx0, vy0, vx1 - vx0, vy1 - vy0);
  const ell = (t, c) => { const [rx, ry] = ring(t); ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.fill(); };
  const rg = mulberry(77), cols = ['#efe8d6', '#efe8d6', '#e8dcc0', '#b5472b', '#d9a93a', '#3f6aa0', '#cfa06a', '#5c7a43', '#9a4a8a', '#7d4a30'];
  for (const [t0, t1, k] of CAVEA) {
    ell(t0, { wall: '#bfb393', wood: '#8a6440', balt: '#e8e0cc', seat: '#d6cba9', podium: '#ece6d8', pwall: '#e3dccb' }[k]);
    if (k === 'seat' || k === 'wood' || k === 'podium') {
      const step = k === 'podium' ? 1.5 : .85;
      for (let t = t0 + .3; t < (k === 'podium' ? t0 + 1.8 : t1 - .2); t += step) {
        const [rx, ry] = ring(t); ctx.strokeStyle = k === 'wood' ? 'rgba(50,30,15,.5)' : 'rgba(120,105,80,.45)'; ctx.lineWidth = .1; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.stroke();
        const [rx2, ry2] = ring(t + step * .5), n = Math.floor(TAU * (rx2 + ry2) / 2 / (k === 'podium' ? 1.4 : .62));
        for (let i = 0; i < n; i++) {
          const a = i / n * TAU + rg() * .004, px = cx + Math.cos(a) * rx2, py = cy + Math.sin(a) * ry2;
          if (rg() < (k === 'podium' ? .4 : .14)) continue;
          if (GB && (px < GB[0] - 1 || px > GB[2] + 1 || py < GB[1] - 1 || py > GB[3] + 1)) continue;
          const c = k === 'podium' ? (rg() < .7 ? '#f4f0e4' : '#7b2a8a') : cols[rg() * cols.length | 0];
          ctx.fillStyle = c; ctx.beginPath(); ctx.arc(px, py, .27, 0, TAU); ctx.fill(); ctx.fillStyle = rpick(['#e3b98c', '#c28a5c', '#2a1d14', '#a3694a']); ctx.beginPath(); ctx.arc(px, py - .08, .14, 0, TAU); ctx.fill();
        }
      }
    }
  }
  // escaleras radiales (cunei) y vomitorios
  for (let i = 0; i < 64; i++) { const a = i / 64 * TAU, [r0x, r0y] = ring(3), [r1x, r1y] = ring(44); ctx.strokeStyle = 'rgba(235,228,210,.75)'; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0x, cy + Math.sin(a) * r0y); ctx.lineTo(cx + Math.cos(a) * r1x, cy + Math.sin(a) * r1y); ctx.stroke(); }
  for (const t of [11, 25, 38]) for (let i = 0; i < 32; i++) { const a = (i + .5) / 32 * TAU, [rx, ry] = ring(t); ctx.save(); ctx.translate(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = '#2f261d'; ctx.fillRect(-1.2, -1.1, 2.4, 2.2); ctx.restore(); }
  // arena
  ctx.fillStyle = '#7a6a4a'; ctx.beginPath(); ctx.ellipse(cx, cy, ARX + .6, ARY + .6, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, ARX, ARY, 0, 0, TAU); ctx.clip(); ctx.fillStyle = T.sand; ctx.fillRect(cx - ARX, cy - ARY, ARX * 2, ARY * 2);
  ctx.strokeStyle = 'rgba(110,85,50,.28)'; ctx.lineWidth = .15;
  for (let i = -5; i <= 5; i++) { ctx.strokeRect(cx + i * 6.2 - 1.6, cy - 1.6, 3.2, 3.2); }
  for (let i = -4; i <= 4; i++) { ctx.strokeRect(cx + i * 7 - 1.2, cy - 11, 2.4, 2.4); ctx.strokeRect(cx + i * 7 - 1.2, cy + 8.6, 2.4, 2.4); }
  ctx.restore();
  // red de protección sobre el muro del podio
  ctx.strokeStyle = 'rgba(60,50,40,.55)'; ctx.lineWidth = .12; ctx.setLineDash([.3, .25]); ctx.beginPath(); ctx.ellipse(cx, cy, ARX + 1.3, ARY + 1.3, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  // puertas en el eje mayor
  for (const s of [-1, 1]) { const x0 = s < 0 ? cx - AOX - 2 : cx + ARX - 1, w = AOX - ARX + 3; ctx.fillStyle = '#3a3026'; ctx.fillRect(x0, cy - 3.2, w, 6.4); ctx.fillStyle = T.sand; ctx.fillRect(x0 + .3, cy - 2.6, w - .6, 5.2); }
  dkText('PORTA TRIVMPHALIS', cx - AOX + 24, cy - 4, 1.1, 'rgba(255,240,210,.9)'); dkText('PORTA LIBITINENSIS', cx + AOX - 24, cy - 4, 1.1, 'rgba(255,240,210,.9)');
  // pasaje de honor (sur), salas junto a las puertas del eje mayor
  const py1 = cy + ring(46)[1];
  ctx.fillStyle = '#3a3026'; ctx.fillRect(cx - 2.9, py1, 5.8, AOY - ring(46)[1] + 3); ctx.fillStyle = T.paving; ctx.fillRect(cx - 2.2, py1, 4.4, AOY - ring(46)[1] + 3);
  dkText('ENTRADA DE HONOR', cx, cy + AOY - 4, .8, 'rgba(255,240,210,.95)');
  const room = (x0, lbl) => { ctx.fillStyle = '#3a3026'; ctx.fillRect(x0 - .8, cy - 7.8, 17.6, 15.6); ctx.fillStyle = T.paving; ctx.fillRect(x0, cy - 7, 16, 14); dkText(lbl, x0 + 8, cy - 5.6, .8, 'rgba(70,50,30,.9)'); };
  room(cx - AOX + 3, 'ARMAMENTARIVM'); room(cx + AOX - 19, 'SPOLIARIVM');
  for (let i = 0; i < 5; i++) { const x = cx - AOX + 4 + i * 3; fr(x, cy - 6.9, 2.2, .5, '#6a4524'); ln(x + .4, cy - 6.6, x + .4, cy - 8.3, '#9aa1a9', .1); ln(x + 1.2, cy - 6.6, x + 1.2, cy - 8.3, '#9aa1a9', .1); fc(x + 1.8, cy - 6.5, .4, i % 2 ? '#2f5a9a' : '#a8261c'); }
  for (let i = 0; i < 3; i++) { const x = cx + AOX - 17 + i * 5; fr(x, cy + 3.5, 3.4, 1.4, '#efe4c8'); fr(x, cy + 3.5, .6, 1.4, '#c9b690'); }
  for (const s2 of [-1, 1]) { const tx = cx + s2 * (ring(47)[0]); for (let i = 0; i < 4; i++) fr(tx - 1.2 + i * .6, cy - 2.4, .3, 4.8, 'rgba(255,255,255,.35)'); }
  // palcos: pulvinar (sur, a ambos lados del pasaje) y el de las vestales (norte)
  for (const [py, lbl, c, split] of [[cy + ring(45)[1], 'PVLVINAR', '#7b2a8a', 1], [cy - ring(45)[1], 'VESTALES', '#a8261c', 0]]) {
    const parts = split ? [[cx - 8, 5.6], [cx + 2.4, 5.6]] : [[cx - 7, 14]];
    for (const [bx, bw] of parts) { ctx.fillStyle = '#efe3c8'; ctx.fillRect(bx, py - 1.6, bw, 3.2); ctx.fillStyle = c; ctx.fillRect(bx, py - 1.6, bw, .7); }
    dkText(lbl, cx, py + (py > cy ? 3.6 : -2.4), .8, 'rgba(255,240,210,.95)');
  }
  // velarium: cuerdas radiales y lona traslúcida sobre las gradas altas
  for (let i = 0; i < 80; i++) { const a = i / 80 * TAU, [r0x, r0y] = ring(0), [r1x, r1y] = ring(30); ctx.strokeStyle = 'rgba(60,40,20,.35)'; ctx.lineWidth = .08; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0x, cy + Math.sin(a) * r0y); ctx.lineTo(cx + Math.cos(a) * r1x, cy + Math.sin(a) * r1y); ctx.stroke(); }
  // mástiles del velarium en el muro exterior
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, [rx, ry] = ring(1.2); ctx.fillStyle = '#6a4a2a'; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, .35, 0, TAU); ctx.fill(); }
}
function tOf(x, y) { const dx = x - AC.x, dy = y - AC.y; let lo = 0, hi = 60; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2, [rx, ry] = ring(m); if (dx * dx / (rx * rx) + dy * dy / (ry * ry) < 1) lo = m; else hi = m; } return lo; }
function interiorHit(x, y, r) {
  const cx = AC.x, cy = AC.y, dx = x - cx, dy = y - cy, ax = dx / (ARX - r - .4), ay = dy / (ARY - r - .4);
  if (ax * ax + ay * ay < 1) return false;
  if (Math.abs(dy) < 2.4 - r * .5 && Math.abs(dx) < AOX - 3) return false;
  if (Math.abs(dx) < 2.2 - r * .5 && dy > 0 && dy < AOY + 3) return false;
  if (x > cx - AOX + 3 + r && x < cx - AOX + 19 - r && Math.abs(dy) < 7 - r * .5) return false;
  if (x < cx + AOX - 3 - r && x > cx + AOX - 19 + r && Math.abs(dy) < 7 - r * .5) return false;
  const t = tOf(x, y); if (t > 46.1 && t < 48.2) return false;
  return true;
}
function buildColosseumInterior() {
  const cx = AC.x, cy = AC.y;
  addP(cx - 18.5, cx - 15.5, cy + ARY - 3, 4, () => { const x = cx - 17.6, y = cy + ARY - 3.2; fr(x - .9, y - 1.4, 1.8, 1.4, '#8a5f33'); for (let i = 0; i < 6; i++) fr(x - .8 + i * .3, y - 3.2 + Math.abs(i - 2.5) * .25, .18, 1.9 - Math.abs(i - 2.5) * .25, '#d8b24a'); });
  for (let i = 0; i < 3; i++) HAREN.push(wander({ ...L.slave(), item: 'broom' }, [cx - 30, cy - 16, 60, 32], { speed: 1.2, name: 'Harenarius' }));
  for (let i = 0; i < 3; i++) spawn(L.vestal(), cx - 3 + i * 3, cy - ring(45)[1], { face: 0 });
  buildMunus();
}
