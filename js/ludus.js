'use strict';
// ===== Ludus Magnus: la escuela de gladiadores por dentro + reclutamiento y entrenamiento =====
// Medidas reales aprox.: recinto ~120 × 100 m, arena oval 62 × 45 m con gradas para ~3000 personas,
// celdas (cellae) en dos pisos alrededor del pórtico, enfermería, armería, cocina y baño; túnel al Coliseo.
const LC = { x: 450, y: 300 };                       // centro; coordenadas locales u = x - LC.x, v = y - LC.y
const LU = { arX: 31, arY: 22.5, ac: -8, cavX: 38.5, cavY: 29.5 };
const LROOMS = [   // [u0, v0, u1, v1, rótulo, suelo, puertaU]
  [-58, 32, -30, 48, 'ARMAMENTARIVM', '#b9ab8c', -44],
  [-28, 32, -6, 48, 'VALETVDINARIVM', '#d6ccb0', -17],
  [6, 32, 30, 48, 'DOMVS LANISTAE', '#d8c8a0', 18],
  [32, 32, 44, 48, 'CVLINA', '#b8a888', 38],
  [46, 32, 58, 48, 'BALNEVM', '#cfc4a8', 52],
];
const ludusWalk = (u, v) => {
  if (((u / (LU.arX - .6)) ** 2 + ((v - LU.ac) / (LU.arY - .6)) ** 2) < 1) return true;                       // arena
  if (Math.abs(u) < 2.4 && v > LU.ac + LU.arY - 1 && v < LU.ac + LU.cavY + 1) return true;                     // pasillo de la grada
  if (u > -55.6 && u < 55.6 && v > -45.4 && v < 31 && ((u / (LU.cavX + .3)) ** 2 + ((v - LU.ac) / (LU.cavY + .3)) ** 2) >= 1) return true;   // patio y pórtico
  if (Math.abs(u) < 4.6 && v > 30 && v < 53) return true;                                                       // puerta
  if (u > -61.5 && u < -55 && Math.abs(v) < 2.6) return true;                                                   // túnel al Coliseo
  for (const q of LROOMS) { if (u > q[0] + .3 && u < q[2] - .3 && v > q[1] + .8 && v < q[3] - .3) return true; if (Math.abs(u - q[6]) < 1.6 && v > 30.5 && v < 33) return true; }
  return false;
};
function ludusHit(x, y, r) { const u = x - LC.x, v = y - LC.y; return !(ludusWalk(u, v) && ludusWalk(u + r, v) && ludusWalk(u - r, v) && ludusWalk(u, v + r) && ludusWalk(u, v - r)); }

// puestos de entrenamiento (coordenadas locales)
const STN = {
  palus: [[-22, -20], [-22, -14], [-22, -8], [-22, -2]],
  palusS: [[46, -24], [46, -16], [46, -8]],
  pesas: [[12, 6], [17, 6], [22, 6]],
  escudo: [[-3, -8], [3, -8]],
  idleS: [-36, 23, 72, 6],     // esclavos: patio sur
  idleT: [41, -34, 13, 44],    // reclutas: patio este (campus)
};
const loop = (k) => { const a = []; for (let i = 0; i < 24 * k; i++) { const t = i / 24 * TAU; a.push([LC.x + Math.cos(t) * 26, LC.y + LU.ac + Math.sin(t) * 17.5]); } return a; };

// ---------- suelo ----------
function ludusGround(vx0, vy0, vx1, vy1) {
  const cx = LC.x, cy = LC.y, rg = mulberry(5);
  ctx.fillStyle = '#2a241c'; ctx.fillRect(vx0, vy0, vx1 - vx0, vy1 - vy0);
  fr(cx - 61.5, cy - 51.5, 123, 103, '#8f8268');                                                  // muro exterior
  ctx.fillStyle = T.paving; ctx.fillRect(cx - 60, cy - 50, 120, 100);
  // pórtico (suelo más claro y sombra del tejado)
  const por = (x, y, w, h) => { fr(x, y, w, h, 'rgba(255,248,225,.16)'); };
  por(cx - 56, cy - 46, 112, 4); por(cx - 56, cy - 42, 4, 73); por(cx + 52, cy - 42, 4, 73);
  fr(cx - 56, cy - 46, 112, .5, 'rgba(60,45,25,.35)');
  // celdas: norte (abren al sur) y oeste/este (abren al patio)
  const bedC = ['#e6dcc0', '#d9cdb0', '#cfd8e0', '#e0d0c0'];
  const cell = (x, y, w, h, side) => {
    fr(x, y, w, h, '#3a3026'); fr(x + .15, y + .15, w - .3, h - .3, '#c4a878');
    const horiz = side === 'S' || side === 'N';
    for (const k of [0, 1]) {
      const bc = bedC[(rg() * 4) | 0], bx = horiz ? x + .25 + k * (w - 1.05) : x + .3, by = horiz ? y + .3 : y + .25 + k * (h - 1.05), bw = horiz ? .8 : 1.9, bh = horiz ? 1.9 : .8;
      fr(bx, by, bw, bh, '#6a4a2a'); fr(bx + .06, by + .06, bw - .12, bh - .12, bc); fr(bx + .06, by + .06, horiz ? bw - .12 : .35, horiz ? .35 : bh - .12, '#f4f0e4');
    }
    const dx = side === 'S' ? x + w / 2 - .6 : side === 'E' ? x + w - .15 : x - .15 + 0, dy = side === 'S' ? y + h - .15 : y + h / 2 - .6;
    if (side === 'S') fr(dx, dy, 1.2, .3, '#c4a878'); else if (side === 'E') fr(x + w - .15, dy, .3, 1.2, '#c4a878'); else fr(x - .15, dy, .3, 1.2, '#c4a878');
  };
  for (let i = 0; i < 36; i++) cell(cx - 57.6 + i * 3.2, cy - 50, 3.2, 4, 'S');
  for (let k = 0; k < 24; k++) { if (k >= 13 && k <= 15) continue; cell(cx - 60, cy - 46 + k * 3.2, 4, 3.2, 'E'); cell(cx + 56, cy - 46 + k * 3.2, 4, 3.2, 'W'); }
  dkText('CELLAE (2 pisos, 2–3 hombres por celda)', cx, cy - 47.8, .9, 'rgba(60,40,20,.7)');
  // túnel al Coliseo (oeste): escalera hacia abajo
  fr(cx - 61.5, cy - 3, 7, 6, '#1d1812'); for (let i = 0; i < 6; i++) fr(cx - 61 + i * 1.1, cy - 2.4, .9, 4.8, i % 2 ? '#3a3026' : '#2a241c'); dkText('TVNNEL', cx - 52.2, cy - 3.6, .8, 'rgba(240,225,190,.9)'); dkText('AD AMPHITHEATRVM', cx - 48.5, cy - 4.6, .7, 'rgba(240,225,190,.75)', 'left');
  // grada del arena (cavea): muro, bancos de piedra y de madera, podio
  const ac = cy + LU.ac, ell = (rx, ry, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(cx, ac, rx, ry, 0, 0, TAU); ctx.fill(); };
  ell(LU.cavX + .6, LU.cavY + .6, '#9a8c70'); ell(LU.cavX - .8, LU.cavY - .8, '#d6cba9'); ell(LU.cavX - 5.8, LU.cavY - 5.8, '#e8e0cc'); ell(LU.arX + 1.8, LU.arY + 1.8, '#ece6d8'); ell(LU.arX + .5, LU.arY + .5, '#bfb393');
  ctx.lineWidth = .1; for (let t = 1.4; t < 6.2; t += .8) { ctx.strokeStyle = 'rgba(120,105,80,.5)'; ctx.beginPath(); ctx.ellipse(cx, ac, LU.cavX - t, LU.cavY - t, 0, 0, TAU); ctx.stroke(); }
  for (let t = 7; t < 8; t += .6) { ctx.strokeStyle = 'rgba(90,60,30,.4)'; ctx.beginPath(); ctx.ellipse(cx, ac, LU.cavX - t, LU.cavY - t, 0, 0, TAU); ctx.stroke(); }
  for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; ln(cx + Math.cos(a) * (LU.arX + 2), ac + Math.sin(a) * (LU.arY + 2), cx + Math.cos(a) * (LU.cavX - .8), ac + Math.sin(a) * (LU.cavY - .8), 'rgba(120,105,80,.55)', .12); }   // escaleras radiales
  for (let i = 0; i < 70; i++) { const a = rg() * TAU, t = 2 + rg() * 4.5; fc(cx + Math.cos(a) * (LU.cavX - t), ac + Math.sin(a) * (LU.cavY - t), .22, rpick(['#b5472b', '#d9a93a', '#3f6aa0', '#efe8d6', '#7d4a30', '#5c7a43'])); }   // algunos espectadores
  // pasillo sur (entrada a la arena)
  fr(cx - 2.9, ac + LU.arY - 1.5, 5.8, LU.cavY - LU.arY + 3, '#3a3026'); ctx.fillStyle = T.paving; ctx.fillRect(cx - 2.4, ac + LU.arY - 1.5, 4.8, LU.cavY - LU.arY + 3);
  // arena
  ctx.save(); ctx.beginPath(); ctx.ellipse(cx, ac, LU.arX, LU.arY, 0, 0, TAU); ctx.clip(); ctx.fillStyle = T.sand; ctx.fillRect(cx - LU.arX, ac - LU.arY, LU.arX * 2, LU.arY * 2);
  ctx.strokeStyle = 'rgba(120,90,50,.28)'; ctx.lineWidth = .1; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.ellipse(cx, ac, 4 + i * 2.4, 3 + i * 1.7, 0, 0, TAU); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(110,80,40,.55)'; ctx.lineWidth = .16; ctx.beginPath(); ctx.arc(cx, ac, 6, 0, TAU); ctx.stroke(); ctx.restore();   // círculo de combate de práctica
  dkText('ARENA · 62 × 45 m', cx, ac - 14, .9, 'rgba(90,60,30,.55)');
  dkText('PALI', cx - 22, ac - 20.6, .7, 'rgba(90,60,30,.6)'); dkText('CAMPVS (reclutas)', cx + 46.5, cy - 32.5, .8, 'rgba(70,50,30,.65)');
  // patio: pavimento de losas en el campus y sombras
  for (const [x, y] of [[cx - 32, cy + 26], [cx + 32, cy + 26]]) { fe(x, y + .6, 2.8, 1, 'rgba(40,30,20,.2)'); }
  // salas del sur
  const room = (q) => {
    const [u0, v0, u1, v1, lbl, fl, du] = q, x = cx + u0, y = cy + v0, w = u1 - u0, h = v1 - v0;
    fr(x - .6, y - .6, w + 1.2, h + 1.2, '#4a3e2c'); fr(x, y + .8, w, h - .8, fl);
    if (lbl === 'DOMVS LANISTAE') { ctx.fillStyle = T.mosaic; ctx.fillRect(x, y + .8, w, h - .8); }
    ctx.strokeStyle = 'rgba(60,45,25,.18)'; ctx.lineWidth = .06; for (let i = 1; i < w / 2; i++) ln(x + i * 2, y + .8, x + i * 2, y + h, 'rgba(60,45,25,.14)', .05);
    fr(cx + du - 1.5, cy + 30.9, 3, 1.8, '#c4a878'); fr(cx + du - 1.5, cy + 30.9, 3, .2, '#6a4a2a');   // puerta
    dkText(lbl, x + w / 2, y + 1.9, .9, 'rgba(60,40,20,.82)');
  };
  for (const q of LROOMS) room(q);
  // armería: estantes de armas a lo largo de la pared, mesa con cascos
  for (let i = 0; i < 4; i++) { const x = cx - 57.6, y = cy + 34 + i * 3.4; fr(x, y, 1.3, 2.8, '#6a4a2a'); for (let j = 0; j < 5; j++) ln(x + .65, y + .3 + j * .5, x + 1.2, y + .3 + j * .5, '#cfd4da', .07); }
  fr(cx - 50, cy + 38, 8, 2.2, '#6a4a2a'); for (let i = 0; i < 6; i++) { fe(cx - 49 + i * 1.3, cy + 39, .42, .36, i % 2 ? '#8d949e' : '#c99a3a'); }   // yelmos sobre la mesa
  fr(cx - 42, cy + 33, 3, 1.5, '#7a5a32'); for (let i = 0; i < 8; i++) ln(cx - 41.8 + i * .35, cy + 33.2, cx - 41.8 + i * .35, cy + 34.4, '#b08a4a', .12);   // fajo de rudes de madera
  fr(cx - 36, cy + 44.4, 3.4, 2.8, '#5a5348'); fe(cx - 34.3, cy + 45.7, .9, .7, '#e8641e');   // fragua
  // enfermería: 4 camillas, mesa de hierbas
  for (let i = 0; i < 4; i++) { const x = cx - 26.8 + (i % 2) * 5.4, y = cy + 35 + (i >> 1) * 5; fr(x, y, 1.1, 2.3, '#6a4a2a'); fr(x + .08, y + .08, .94, 2.14, '#f1ece0'); fr(x + .08, y + .1, .94, .5, '#e6dcc0'); }
  fr(cx - 14, cy + 44, 6, 1.4, '#6a4a2a'); for (let i = 0; i < 5; i++) fc(cx - 13 + i * 1.1, cy + 44.7, .28, rpick(['#7a9a45', '#b5472b', '#d9a93a', '#8a6aa8']));
  // domus del lanista: escritorio, cofre, lectus, lararium
  fr(cx + 12, cy + 38, 9, 2.2, '#6a4a2a'); fr(cx + 12.4, cy + 38.3, 8.2, 1.6, '#8a5f33'); for (let i = 0; i < 3; i++) fr(cx + 13.5 + i * 2, cy + 38.6, 1, .5, '#efe4c8');
  fr(cx + 7, cy + 44, 2.2, 1.6, '#5a3a1a'); fr(cx + 7.1, cy + 44.1, 2, .4, '#d8b24a');
  fr(cx + 24, cy + 34, 5, 2.4, '#7b2a2a'); fr(cx + 24.2, cy + 34.2, 4.6, 1.2, '#a8483a'); fr(cx + 28.8, cy + 44.6, .9, 2.4, '#3a2a1a'); fr(cx + 28.9, cy + 44.7, .7, .9, '#d8b24a');
  // cocina: hogar, mesa de pan, ánforas
  fr(cx + 34, cy + 34, 6, 2.6, '#5a5348'); fr(cx + 35, cy + 34.5, 4, 1.4, '#2a1a10'); for (let i = 0; i < 4; i++) fe(cx + 35.4 + i, cy + 35.2, .45, .3, i % 2 ? '#e8641e' : '#f4a732');
  fr(cx + 34, cy + 41, 8, 1.6, '#7a5a32'); for (let i = 0; i < 6; i++) fe(cx + 34.8 + i * 1.2, cy + 41.8, .45, .3, '#c68b3e');
  for (let i = 0; i < 3; i++) { fe(cx + 43, cy + 36 + i * 1.6, .5, .4, '#a8683a'); } for (let i = 0; i < 3; i++) fe(cx + 34.6 + i * 1.4, cy + 46.6, .6, .45, '#d9c68a');   // ánforas y sacos de cebada
  // baño: piscina pequeña
  fr(cx + 47, cy + 36, 10, 7, '#8a8070'); ctx.fillStyle = T.water; ctx.fillRect(cx + 47.6, cy + 36.6, 8.8, 5.8); fr(cx + 47, cy + 45, 6, 1.1, '#7a5a32');
  // puerta principal
  fr(cx - 5.2, cy + 30, 10.4, 20.4, '#4a3e2c'); ctx.fillStyle = T.paving; ctx.fillRect(cx - 4.6, cy + 30, 9.2, 20); fr(cx - 4.6, cy + 49.2, 2.2, .9, '#6a4a2a'); fr(cx + 2.4, cy + 49.2, 2.2, .9, '#6a4a2a');
  dkText('PORTA · LVDVS MAGNVS', cx, cy + 46.2, .75, 'rgba(60,40,20,.75)');
  // altar a Némesis y Hércules (patrones de los gladiadores) y fuentes
  dkText('NEMESIS', cx - 48, cy - 36.4, .7, 'rgba(90,60,30,.6)');
}

// ---------- props y personajes ----------
function ludusProps() {
  const cx = LC.x, cy = LC.y;
  for (let i = 0; i < 36; i++) { const x = cx - 56 + i * 3.2 + 1.6, y = cy - 42.6; addP(x - .5, x + .5, y, 3.4, () => column(x, y, 3.2, .7, '#e8dfc8')); }
  for (let k = 0; k < 24; k++) { if (k >= 13 && k <= 15) continue; const y = cy - 44 + k * 3.2 + 3.2; addP(cx - 55.6 - .4, cx - 55.6 + .4, y, 3.4, () => column(cx - 55.6, y, 3.2, .7, '#e8dfc8')); addP(cx + 55.6 - .4, cx + 55.6 + .4, y, 3.4, () => column(cx + 55.6, y, 3.2, .7, '#e8dfc8')); }
  const palus = (u, v) => { const x = cx + u, y = cy + v; addP(x - .5, x + .5, y + .3, 2.2, () => { fe(x + .2, y + .3, .6, .22, 'rgba(40,30,20,.3)'); fr(x - .13, y - 2, .26, 2.2, '#7a5a32'); fr(x - .13, y - 2, .09, 2.2, '#9a7a4a'); fc(x, y - 2, .18, '#6a4a2a'); ln(x - .35, y - 1.5, x + .35, y - 1.5, '#5a4020', .08); ln(x - .3, y - 1, x + .3, y - 1, '#5a4020', .08); }); };
  for (const [u, v] of [...STN.palus, ...STN.palusS]) palus(u, v);
  for (const [u, v] of STN.pesas) { const x = cx + u, y = cy + v; addP(x - .6, x + .6, y + .2, 1, () => { fe(x, y, .7, .45, '#9a9488'); fe(x - .1, y - .2, .5, .3, '#b0aa9c'); }); }
  const rack = (u, v) => { const x = cx + u, y = cy + v; addP(x - 1.3, x + 1.3, y + .3, 1.6, () => { fr(x - 1.3, y - .5, 2.6, .8, '#6a4a2a'); for (let i = 0; i < 6; i++) ln(x - 1.1 + i * .44, y - .4, x - 1 + i * .44, y - 1.4, '#b08a4a', .12); fr(x - 1.3, y - .55, 2.6, .12, '#8a6a3a'); }); };
  rack(24, 2); rack(-26, 10);
  // armero: yunque
  addP(cx - 38, cx - 36, cy + 45.4, 1.4, () => { fr(cx - 37.6, cy + 44.7, 1.4, .7, '#4a4a50'); fr(cx - 37.2, cy + 44.2, .8, .6, '#5a5a62'); });
  LIGHTS.push({ x: cx - 34.3, y: cy + 45, r: 6, c: '255,140,50' }, { x: cx + 37, y: cy + 35, r: 6, c: '255,160,60' });
  fountain(cx - 32, cy + 25, 1.6); fountain(cx + 32, cy + 25, 1.6);
  altar(cx - 48, cy - 34, false);
  for (const [u, v] of [[-52, -40], [52, -40], [-52, 26], [52, 26]]) tree(cx + u, cy + v, 'cypress');
}
const LNPC = {};
function buildLudus() {
  const cx = LC.x, cy = LC.y; ludusProps();
  const doc = { ...L.base(), k: 'tunic', c: '#6a5a8a', trim: '#d8b24a', beard: 1, item: 'staff' };
  LNPC.doc = spawn(doc, cx - 8, cy - 8, { face: 1, name: 'Doctor (maestro de armas)', talk: () => docMenu() });
  LNPC.lan = spawn({ ...L.base(), k: 'tunic', c: '#5a4a6a', beard: 1, item: 'scroll' }, cx + 16.5, cy + 36.8, { face: 0, name: 'Lanista', talk: () => lanistaMenu() });
  LNPC.cen = spawn(L.centurion(), cx + 47.5, cy - 31, { face: 1, name: 'Centurión instructor', talk: () => centurionMenu() });
  spawn({ ...L.base(), k: 'tunic', c: '#c9b690', act: 'hammer', item: 'hammer' }, cx - 36.2, cy + 43.6, { face: 2, name: 'Armero' });
  spawn({ ...L.base(), k: 'tunic', c: '#e8dcc0', beard: 1, item: 'box' }, cx - 17, cy + 39, { face: 0, name: 'Medicus' });
  spawn({ ...L.slave(), c: '#8a7050', act: 'sit' }, cx - 25.4, cy + 41.4, { face: 2, name: 'Herido' });
  spawn({ ...L.base(), k: 'tunic', c: '#e0d6bd', act: 'stir' }, cx + 36.5, cy + 37.6, { face: 3, name: 'Cocinero' });
  spawn({ ...L.slave(), act: 'carry', item: 'tray' }, cx + 38.5, cy + 41.8, { face: 3, name: 'Cocinero' });
  for (const s of [-1, 1]) spawn(L.legion(), cx + s * 5.6, cy + 44, { face: 3, name: 'Guardia' });
  for (let i = 0; i < 3; i++) { const [u, v] = STN.palus[i + 1]; spawn({ ...L.slave(), c: '#8a7050', item: 'sword', act: 'swing' }, cx + u + 1.1, cy + v, { face: 1, name: 'Novicio' }); }
  for (let i = 0; i < 2; i++) { const [u, v] = STN.palusS[i]; spawn({ ...L.legion(), item: 'sword' }, cx + u + 1.1, cy + v, { face: 1, name: 'Recluta', act: 'swing' }); }
  for (let i = 0; i < 3; i++) wander({ ...L.slave(), item: 'broom' }, [cx - 54, cy - 44, 108, 4], { speed: 1.2, name: 'Harenarius' });
  for (let i = 0; i < 3; i++) wander(L.slave(i ? 'basket' : 'amphora'), [cx - 54, cy + 21, 108, 8], { speed: 1.3 });
  for (let i = 0; i < 3; i++) wander({ ...L.base(), k: 'tunic', c: '#c9b690', beard: i % 2 }, [cx - 54, cy - 44, 20, 70], { speed: 1.4 });
}

// ---------- plantilla de reclutas ----------
const R = [], LMAX = 6;
const EXS = {
  palus: { t: '🪵 Palus: golpear el poste (+ataque)', act: 'swing', item: 'sword', sec: 9 },
  pesas: { t: '🪨 Levantar piedras (+vida)', act: 'carry', item: 'box', sec: 9 },
  run: { t: '🏃 Correr alrededor de la arena (+velocidad)', sec: 0 },
  escudo: { t: '🤺 Esgrima con la rudis (+defensa)', act: 'swing', item: 'sword', sec: 9 },
};
const NSLAVE = ['Spartacus', 'Decebalus', 'Brennus', 'Dacus', 'Zeno', 'Ajax', 'Dromo', 'Syrus', 'Thrax', 'Bato', 'Cotys', 'Ambustus'];
const NSOLD = ['Gaius', 'Lucius', 'Marcus', 'Quintus', 'Aulus', 'Titus', 'Gnaeus', 'Sextus'];
const GENS = ['Valerius', 'Cornelius', 'Fabius', 'Julius', 'Pompeius', 'Marius'];
const recStats = (r) => ({ hp: Math.round((r.kind === 'soldier' ? 105 : 90) + r.hpB), atk: +((r.kind === 'soldier' ? 11 : 11) + r.atkB).toFixed(1), spd: +((r.kind === 'soldier' ? 2.9 : 3.2) + r.spdB).toFixed(2), def: Math.min(.45, (r.kind === 'soldier' ? .3 : 0) + r.defB) });
function newRecruit(kind) {
  const list = R.filter(r => r.kind === kind);
  if (list.length >= LMAX) return toast('No hay sitio para más ' + (kind === 'slave' ? 'esclavos' : 'reclutas'));
  const used = R.map(r => r.name), name = kind === 'slave' ? rpick(NSLAVE.filter(n => !used.includes(n)).concat(['Novicius'])) : rpick(NSOLD) + ' ' + rpick(GENS);
  const look = kind === 'slave' ? { ...L.slave(), c: rpick(['#8b6a45', '#a07a50', '#7a6a58']) } : { ...L.legion(), item: 'pilum' };
  const n = spawn(look, LC.x, LC.y + 52, { face: 3, name: name + (kind === 'slave' ? ' (esclavo)' : ' (recluta)'), pspd: 3 });
  const r = { id: R.length + '_' + Date.now(), name, kind, xp: 0, lvl: 1, hpB: 0, atkB: 0, spdB: 0, defB: 0, wins: 0, n, busy: false, away: false };
  n.rec = r; n.talk = () => unitMenu(r); R.push(r); sendIdle(r, true);
  toast(`${kind === 'slave' ? '⛓ Llega un esclavo' : '🛡 Se alista un recluta'}: ${name}`);
  return r;
}
function sendIdle(r, fromGate) {
  const z = r.kind === 'slave' ? STN.idleS : STN.idleT, tx = LC.x + z[0] + rr(0, z[2]), ty = LC.y + z[1] + rr(0, z[3]);
  moveTo(r.n, fromGate ? [[LC.x, LC.y + 40], [tx, ty]] : [[tx, ty]], m => { m.beh = 'wander'; m.rect = [LC.x + z[0], LC.y + z[1], z[2], z[3]]; m.ghost = false; m.tx = null; m.wait = rr(0, 2); m.speed = 1.6; }, 0);
}
function lanistaMenu() {
  const k = R.filter(r => r.kind === 'slave').length;
  showLine('Lanista', k >= LMAX ? 'Mi escuela no admite más hombres por ahora.' : 'Llegan esclavos de las guerras dacias y también de deudas. Con buena mano se hacen luchadores.', [
    { t: `⛓ Recibir un esclavo (${k}/${LMAX})`, f: () => { newRecruit('slave'); } }, { t: 'Nada por ahora', f: () => {} }]);
}
function centurionMenu() {
  const k = R.filter(r => r.kind === 'soldier').length;
  showLine('Centurión instructor', k >= LMAX ? 'No hay sitio para más reclutas.' : 'Un tiro se hace soldado a base de palus y marchas. Hasta Rutilio Rufo trajo doctores de gladiadores para enseñar a las legiones.', [
    { t: `🛡 Alistar un recluta (${k}/${LMAX})`, f: () => { newRecruit('soldier'); } }, { t: 'Nada por ahora', f: () => {} }]);
}
function docMenu() {
  if (!R.length) return talkSeq([['Doctor', 'Aún no tienes hombres. Pide esclavos al lanista y reclutas al centurión.']]);
  showLine('Doctor (maestro de armas)', '¿A quién entrenamos?', [...R.map(r => ({ t: `${r.name} · nivel ${r.lvl}${r.busy ? ' (entrenando)' : r.away ? ' (en el Coliseo)' : ''}`, f: () => unitMenu(r) })), { t: 'Nada por ahora', f: () => {} }]);
}
function unitMenu(r) {
  const s = recStats(r);
  if (r.busy || r.away) return talkSeq([[r.name, r.busy ? 'Estoy entrenando…' : 'Estoy en el Coliseo.']]);
  showLine(r.name, `${r.kind === 'soldier' ? 'Recluta' : 'Esclavo'} · nivel ${r.lvl} · vida ${s.hp} · ataque ${s.atk} · velocidad ${s.spd} · defensa ${Math.round(s.def * 100)}%`, [
    ...Object.entries(EXS).map(([k, e]) => ({ t: e.t, f: () => train(r, k) })), { t: 'Cerrar', f: () => {} }]);
}
function train(r, ex) {
  const e = EXS[ex], n = r.n, cx = LC.x, cy = LC.y; r.busy = true; r.ex = ex; n.pspd = 3.4;
  const finish = () => {
    r.busy = false; n.act = null; n.o = { ...n.o, item: r.item0 }; n.beh = 'stand';
    if (ex === 'palus') r.atkB += 1.2; else if (ex === 'pesas') r.hpB += 8; else if (ex === 'run') r.spdB += .12; else r.defB += .04;
    r.xp++; const nl = 1 + Math.floor(r.xp / 3); if (nl > r.lvl) { r.lvl = nl; toast(`⭐ ${r.name} sube a nivel ${nl}`); } else toast(`${r.name}: entrenamiento completado`);
    sendIdle(r, false);
  };
  r.item0 = n.o.item; n.beh = 'stand';
  if (ex === 'run') { return moveTo(n, loop(2), finish, 0); }
  const list = ex === 'palus' ? (r.kind === 'soldier' ? STN.palusS : STN.palus) : ex === 'pesas' ? STN.pesas : STN.escudo, taken = R.filter(o => o !== r && o.busy && o.spot).map(o => o.spot);
  const spot = list.find(p => !taken.includes(p)) || list[0]; r.spot = spot;
  moveTo(n, [[cx + spot[0] + (ex === 'palus' ? 1.1 : 0), cy + spot[1]]], () => {
    n.face = ex === 'palus' ? 1 : 0; n.o = { ...n.o, item: e.item }; n.act = e.act; r.t = e.sec; r.ph = 'work';
  }, ex === 'palus' ? 1 : 0);
}
function ludusUpdate(dt) {
  for (const r of R) {
    if (r.ph === 'work') {
      r.t -= dt; r.snd = (r.snd || 0) - dt;
      if (r.ex === 'escudo' && Math.random() < dt * .6) r.n.act = r.n.act === 'swing' ? 'shield' : 'swing';
      if (r.snd <= 0) { r.snd = rr(.7, 1.3); if (SCN === LUDUS && Math.hypot(r.n.x - player.x, r.n.y - player.y) < 30) SFX.block(); }
      if (r.t <= 0) { r.ph = null; r.spot = null; r.n.act = null; r.n.o = { ...r.n.o, item: r.item0 }; r.busy = false; endTrain(r); }
    }
  }
  if (SCN !== LUDUS && LUDUS.NPCS) for (const n of LUDUS.NPCS) if (n.beh === 'path') stepNpc(n, dt * 2);
}
function endTrain(r) {
  const ex = r.ex, n = r.n;
  if (ex === 'palus') r.atkB += 1.2; else if (ex === 'pesas') r.hpB += 8; else if (ex === 'escudo') r.defB += .04;
  r.xp++; const nl = 1 + Math.floor(r.xp / 3); if (nl > r.lvl) { r.lvl = nl; toast(`⭐ ${r.name} sube a nivel ${nl}`); } else toast(`${r.name}: entrenamiento completado`);
  sendIdle(r, false);
}
