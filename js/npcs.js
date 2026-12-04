'use strict';
// ===== Gente de Roma: solo vida ambiente (sin interacción) =====
const NPCS = [];
const SKIN = ['#f0cfa8', '#e3b98c', '#d4a073', '#c28a5c', '#a3694a', '#7d4a30'], HAIR = ['#1f150e', '#2a1d14', '#3a2818', '#4a3320', '#6a5a48', '#9a9a9a'];
const TUN = ['#e8dcc0', '#8b6a45', '#b0443a', '#5c7a43', '#c99a3c', '#4a6a9c', '#a07a50'];
const L = {
  base: () => ({ s: rpick(SKIN), h: rpick(HAIR) }),
  citizen() { return { ...L.base(), k: 'toga', hat: Math.random() < .5 ? 'pilleus' : null, pc: rpick(['#efe4c8', '#b5472b', '#e0b64a']) }; },
  senator() { return { ...L.base(), k: 'senator' }; },
  plebe() { return { ...L.base(), k: 'tunic', c: rpick(TUN), hat: Math.random() < .4 ? 'pilleus' : null, pc: rpick(['#efe4c8', '#b5472b', '#e0b64a']) }; },
  slave(item) { return { ...L.base(), k: 'tunic', c: rpick(['#8b6a45', '#a07a50', '#7a6a58']), item, act: item ? 'carry' : null }; },
  matron() { return { ...L.base(), k: 'matron', long: 1, c: rpick(['#e0a82e', '#5c7a43', '#4a6a9c', '#b0443a', '#9a4a8a']), palla: rpick(['#efe4c8', '#d9a93a']), hat: 'hair2' }; },
  child() { return { ...L.base(), k: 'tunic', c: rpick(TUN), sc: .68 }; },
  legion() { return { ...L.base(), k: 'legion', c: '#a8261c', hat: 'helm', shield: 'scutum', item: 'pilum' }; },
  centurion() { return { ...L.base(), k: 'legion', c: '#a8261c', hat: 'crest', cloak: 1, item: 'staff' }; },
  signifer() { return { ...L.base(), k: 'legion', c: '#a8261c', hat: 'wolf', item: 'standard' }; },
  praet() { return { ...L.base(), k: 'praet', c: '#2a2a30', hat: 'helm', shield: 'small', item: 'spear' }; },
  vigil() { return { ...L.base(), k: 'tunic', c: '#8b4a2a', item: 'bucket' }; },
  vestal() { return { ...L.base(), k: 'vestal', long: 1, c: '#f4f0e4', hat: 'veil' }; },
  priest() { return { ...L.base(), k: 'priest', long: 1, hat: 'veilp' }; },
  lictor() { return { ...L.base(), k: 'toga', c: '#3a3a3a', item: 'fasces' }; },
  vendor(it) { return { ...L.base(), k: 'tunic', c: rpick(TUN), apron: '#efe4c8', act: 'sell', item: it }; },
  gladiator(g) { return { ...L.base(), k: g === 'eq' ? 'tunic' : 'gladiator', c: g === 'eq' ? '#c9a24a' : '#8a5f33', g, ...({ mur: { hat: 'fish', shield: 'rect', sc2: '#2f5a9a', item: 'sword' }, thr: { hat: 'thraex', shield: 'small', item: 'sword' }, ret: { item: 'trident', g: 'ret' }, sec: { hat: 'secutor', shield: 'rect', sc2: '#a8261c', item: 'sword' }, hop: { hat: 'thraex', shield: 'round', sc2: '#c9a24a', item: 'spear' }, eq: { hat: 'brim', shield: 'round', sc2: '#3f6aa0', item: 'spear' } }[g]) }; },
  mason() { return { ...L.base(), k: 'tunic', c: '#c9b690', act: 'hammer', item: 'hammer' }; },
};
let _id = 0;
function spawn(look, x, y, o = {}) {
  const n = { id: _id++, x, y, o: look, beh: o.beh || 'stand', face: o.face ?? 0, ph: Math.random() * 9, mv: 0, speed: o.speed || rr(1.8, 3), act: o.act || look.act || null, ...o };
  n.sx = x; n.sy = y; n.wait = rr(0, 3); NPCS.push(n); return n;
}
function routeNpc(look, pts, o = {}) { const off = [rr(-1.5, 1.5), rr(-1.2, 1.2)]; const i = o.start ?? (Math.random() * pts.length | 0); return spawn(look, pts[i][0] + off[0], pts[i][1] + off[1], { beh: 'route', pts, i, dir: 1, off, ...o }); }
function wander(look, rect, o = {}) { return spawn(look, rect[0] + rr(0, rect[2]), rect[1] + rr(0, rect[3]), { beh: 'wander', rect, ...o }); }
function follower(look, leader, dx, dy, o = {}) { return spawn(look, leader.x + dx, leader.y + dy, { beh: 'follow', leader, dx, dy, ...o }); }

function stepNpc(n, dt) {
  if (n.beh === 'fight') return;
  let tx = null, ty = null, sp = n.speed;
  if (n.beh === 'route') {
    if (n.wait > 0) { n.wait -= dt; } else {
      const p = n.pts[n.i]; tx = p[0] + n.off[0]; ty = p[1] + n.off[1];
      if (Math.hypot(tx - n.x, ty - n.y) < .6) { n.i += n.dir; if (n.i >= n.pts.length || n.i < 0) { n.dir *= -1; n.i += n.dir * 2; if (n.i < 0) n.i = 0; if (n.i >= n.pts.length) n.i = n.pts.length - 1; } if (Math.random() < .12) n.wait = rr(1, 4); tx = null; }
    }
  } else if (n.beh === 'wander') {
    if (n.wait > 0) n.wait -= dt; else {
      if (n.tx == null) { for (let k = 0; k < 8; k++) { const px = n.rect[0] + rr(0, n.rect[2]), py = n.rect[1] + rr(0, n.rect[3]); if (!hit(px, py, .5)) { n.tx = px; n.ty = py; break; } } if (n.tx == null) n.wait = 1; }
      if (n.tx != null) { tx = n.tx; ty = n.ty; if (Math.hypot(tx - n.x, ty - n.y) < .6) { n.tx = null; n.wait = rr(1, 5); tx = null; } }
    }
  } else if (n.beh === 'path') {
    const p = n.pts[n.i]; tx = p[0]; ty = p[1]; sp = n.pspd || 3.6;
    if (Math.hypot(tx - n.x, ty - n.y) < .5) { n.i++; tx = null; if (n.i >= n.pts.length) { n.beh = 'stand'; if (n.faceEnd != null) n.face = n.faceEnd; const cb = n.cb; n.cb = null; cb && cb(n); } }
  } else if (n.beh === 'follow') {
    const l = n.leader, ax = l.x + n.dx, ay = l.y + n.dy; const d = Math.hypot(ax - n.x, ay - n.y);
    if (d > .5) { tx = ax; ty = ay; sp = Math.max(n.leader.speed * (1 + d * .25), 1); }
  } else if (n.beh === 'orbit') { n.ang = (n.ang || 0) + dt * n.speed / n.r; const nx = n.sx + Math.cos(n.ang) * n.r, ny = n.sy + Math.sin(n.ang) * n.r; n.face = Math.cos(n.ang) > 0 ? 3 : 0; n.x = nx; n.y = ny; n.mv = 1; n.ph += dt * 2; return; }
  else if (n.beh === 'loop') { n.t = (n.t || 0) + dt * n.speed; const p = n.fn(n.t); n.x = p[0]; n.y = p[1]; n.dir2 = p[2]; n.ph += dt * 4; return; }
  if (tx != null) {
    const dx = tx - n.x, dy = ty - n.y, d = Math.hypot(dx, dy) || 1, mx = dx / d * sp * dt, my = dy / d * sp * dt;
    let moved = false;
    if (n.ghost) { n.x += mx; n.y += my; moved = true; } else { if (!hit(n.x + mx, n.y, .4)) { n.x += mx; moved = true; } if (!hit(n.x, n.y + my, .4)) { n.y += my; moved = true; } }
    if (!moved) { n.blk = (n.blk || 0) + dt; if (n.blk > 1.2) { n.blk = 0; if (n.beh === 'route') { n.i += n.dir; if (n.i < 0 || n.i >= n.pts.length) { n.dir *= -1; n.i += n.dir * 2; n.i = clamp(n.i, 0, n.pts.length - 1); } } else n.tx = null; } } else n.blk = 0;
    n.face = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0); n.mv = 1; n.ph += dt * (sp * .9 + 1);
  } else { n.mv = 0; n.ph += dt * .5; }
}
function moveTo(n, pts, cb, faceEnd) { n.beh = 'path'; n.pts = pts; n.i = 0; n.cb = cb; n.ghost = true; n.faceEnd = faceEnd; }
function drawNpc(n) {
  if (n.hidden) return;
  if (n.beh === 'loop') { if (n.kind === 'chariot') chariot(n.x, n.y, n.dir2 > 0 ? 1 : -1, n.ph, n.col); else if (n.kind === 'boat') boat(n); return; }
  if (n.kind === 'animal') { animal(n.x, n.y, n.an, n.face === 1 ? -1 : 1, n.ph, n.mv); return; }
  if (n.glad) return drawGladiator(n);
  if (n.lie) { ctx.save(); ctx.translate(n.x, n.y - .3); ctx.rotate(-Math.PI / 2); ctx.translate(-n.x, -n.y); person(n.x, n.y, n.o, 0, 0, 0, null); ctx.restore(); return; }
  person(n.x, n.y, n.o, n.ph, n.face, n.mv, n.mv && n.beh !== 'fight' ? null : n.act);
}
function boat(n) { ctx.save(); ctx.translate(n.x, n.y); fe(0, 1, 6, 1.5, 'rgba(20,40,60,.25)'); poly([-6, -1, 6, -1, 5, 1.2, -5, 1.2], '#7a5232'); fr(-5, -1.6, 10, .6, '#a47845'); for (let i = 0; i < 4; i++) fe(-3.5 + i * 2.3, -2, .6, .8, '#a8683a'); ctx.restore(); }
function animalNpc(an, x, y, o) { return spawn({}, x, y, { ...o, kind: 'animal', an, beh: o.beh || 'wander' }); }

// ===== Escenas =====
function buildPeople() {
  // Foro: oradores y público junto a la Rostra
  spawn({ ...L.citizen(), hat: null, k: 'senator' }, 193, 200.8, { face: 0, act: 'speak' });
  for (let i = 0; i < 16; i++) { const a = Math.PI * (.1 + .8 * i / 15), r = 4 + (i % 3) * 1.6; spawn(L.citizen(), 193 + Math.cos(a) * r * 1.5, 204.5 + Math.sin(a) * r * .9 + 1, { face: 3 }); }
  // senadores con séquito
  for (const [pts, n] of [[[[222, 208], [262, 218], [330, 218]], 2], [[[286, 208], [240, 224], [180, 226]], 2], [[[330, 226], [260, 232], [214, 214]], 1]]) {
    const s = routeNpc(L.senator(), pts, { speed: 2.2 }); follower(L.plebe(), s, -1.8, 1.2); follower(L.citizen(), s, -1.8, -1.2); follower(L.slave('scroll'), s, -3.2, 0); if (n > 1) follower(L.lictor(), s, 2.2, 0);
  }
  // cambistas ante la Basílica Emilia
  for (let i = 0; i < 4; i++) { const x = 252 + i * 14; spawn({ ...L.base(), k: 'tunic', c: '#6a4a8a', act: 'sell', item: 'coins' }, x, 204.6, { face: 0 }); addP(x - 1.2, x + 1.2, 205.6, 3, () => { fr(x - 1.4, 203.6 + 1, 2.8, 1.2, '#8a5f33'); fr(x - 1.4, 203.6 + 1, 2.8, .3, '#a47845'); fc(x - .5, 204.4 + 1, .18, '#e8c45a'); fc(x + .2, 204.4 + 1, .18, '#cfd4da'); }); wander(L.citizen(), [x - 3, 207, 6, 4], { speed: 1.3 }); }
  // vestales
  const v = routeNpc(L.vestal(), [[335, 296], [335, 303], [336, 292]], { speed: 1.6 }); follower(L.vestal(), v, -1.4, -.8); follower(L.vestal(), v, 1.4, -.8);
  spawn(L.vestal(), 326, 292.5, { face: 3, act: 'both' }); spawn(L.vestal(), 334, 293, { face: 3, act: 'both' });
  for (let i = 0; i < 3; i++) wander(L.vestal(), [312, 308, 50, 10], { speed: 1.4 });
  wander(L.slave('basket'), [312, 340, 50, 9], { speed: 1.4 });
  // sacrificio ante el templo de Saturno (altar en 149,312)
  spawn(L.priest(), 149, 317, { face: 3, act: 'both' }); spawn(L.slave('hammer'), 143, 313, { face: 2, act: 'hammer' }); spawn({ ...L.slave(), item: 'sword', act: 'swing' }, 155, 313, { face: 1 });
  spawn({ ...L.slave('flute'), item: 'flute' }, 146, 321, { face: 3 }); animalNpc('bull', 149, 322, { beh: 'stand', face: 3 });
  for (let i = 0; i < 9; i++) spawn(L.citizen(), 134 + (i % 5) * 7 + rr(-1, 1), 324 + (i / 5 | 0) * 3 + rr(-.5, .5), { face: 3 });
  // gente por el Foro y la Vía Sacra
  for (let i = 0; i < 26; i++) wander(rpick([L.citizen, L.plebe, L.plebe, L.matron, L.slave])(), [144, 206, 208, 50], { speed: rr(1.4, 2.6) });
  for (let i = 0; i < 6; i++) wander(L.child(), [190, 226, 80, 24], { speed: rr(2.5, 3.5) });
  for (let i = 0; i < 14; i++) routeNpc(rpick([L.plebe, L.citizen, L.matron, () => L.slave('amphora')])(), [[140, 250], [356, 250], [441, 254], [441, 232], [530, 222]], { speed: rr(1.8, 3) });
  // abogados / escolares / pregoneros
  for (let i = 0; i < 6; i++) wander(L.citizen(), [244, 208, 78, 10], { speed: 1.2 });
  for (const [x, y, k] of [[302, 205, 'fruta'], [310, 232, 'pan'], [322, 205, 'flores'], [220, 212, 'vino'], [364, 224, 'garum'], [420, 222, 'tela'], [414, 268, 'ceramica'], [536, 296, 'pan'], [544, 326, 'carne'], [584, 320, 'pescado'], [450, 108, 'fruta'], [524, 100, 'pescado'], [556, 131, 'garum'], [612, 98, 'ceramica'], [580, 129, 'tela'], [200, 330, 'vino'], [166, 322, 'carne']]) { spawn(L.vendor(), x + 1.8, y + .1, { face: 0 }); wander(L.plebe(), [x - 1, y + 3, 6, 3], { speed: 1.2 }); }
  // fuentes
  for (const [x, y] of [[398, 238], [310, 273.6], [512, 296], [458, 93], [598, 127]]) for (let i = 0; i < 2; i++) wander(L.slave('amphora'), [x - 4, y + 2, 8, 4], { speed: 1.2 });
  // patrulla urbana y pretorianos
  for (let i = 0; i < 4; i++) routeNpc({ ...L.legion(), c: '#6a3a2a', shield: null, item: 'spear', hat: 'helm' }, [[150, 232], [340, 232]], { speed: 2 });
  spawn(L.praet(), 387, 376, { face: 0 }); spawn(L.praet(), 393, 376, { face: 0 });
  // centuria legionaria en marcha por la Vía Sacra
  const c = routeNpc(L.centurion(), [[145, 252], [356, 252], [441, 254], [441, 232], [525, 224]], { speed: 2.4, start: 0 });
  follower(L.signifer(), c, 1.8, 1.6); for (let i = 0; i < 12; i++) follower(L.legion(), c, i % 2 ? 1.7 : -1.7, 2.6 + (i / 2 | 0) * 1.9);
  // vigiles
  for (let i = 0; i < 4; i++) routeNpc(L.vigil(), [[480, 93], [640, 93], [558, 160]], { speed: 2.3 });
  // Foros imperiales
  for (let i = 0; i < 14; i++) wander(rpick([L.citizen, L.senator, L.plebe])(), [112, 72, 108, 28], { speed: 1.5 });
  for (let i = 0; i < 6; i++) spawn(L.citizen(), 158 + i * 3, 41 + (i % 2), { face: 3 });
  for (let i = 0; i < 6; i++) wander(rpick([L.citizen, L.matron])(), [172, 116, 50, 40], { speed: 1.4 });
  for (let i = 0; i < 6; i++) wander(rpick([L.citizen, L.senator])(), [250, 144, 60, 16], { speed: 1.4 });
  for (let i = 0; i < 8; i++) wander(rpick([L.citizen, L.slave, L.matron])(), [332, 108, 82, 50], { speed: 1.4 });
  for (let i = 0; i < 4; i++) spawn(L.mason(), 258 + i * 11, 66.5 + i % 2, { face: 0 });
  for (let i = 0; i < 10; i++) wander(rpick([L.plebe, () => L.slave('basket'), L.citizen])(), [250, 66, 56, 20], { speed: 1.7 });
  routeNpc(L.slave('basket'), [[236, 180], [236, 70]], { speed: 2.2 }); routeNpc(L.citizen(), [[236, 70], [236, 180]], { speed: 2.2 });
  // Subura
  for (let i = 0; i < 40; i++) routeNpc(rpick([L.plebe, L.plebe, L.matron, L.child, () => L.slave('amphora'), () => L.slave('basket')])(), rpick([[[440, 93], [650, 93]], [[440, 127], [650, 127]], [[478, 64], [478, 158]], [[518, 64], [518, 158]], [[558, 64], [558, 158]], [[598, 64], [598, 158]]]), { speed: rr(1.5, 2.6) });
  // Coliseo: multitud entrando y gladiadores en la arena
  for (let i = 0; i < 30; i++) wander(rpick([L.plebe, L.citizen, L.matron, L.child])(), [506, 286, 220, 60], { speed: rr(1.5, 2.6) });
  for (let i = 0; i < 8; i++) routeNpc(L.citizen(), [[540, 224], [600, 345], [640, 345]], { speed: 2.4 });
  const cx = 626, cy = 262 + 13 - 0;
  const fights = [[-12, -3, 'mur', 'thr'], [10, 4, 'ret', 'mur']];
  for (const [dx, dy, a, b] of fights) { spawn(L.gladiator(a), cx + dx - 2.2, cy + dy, { face: 2, act: 'swing' }); spawn(L.gladiator(b), cx + dx + 2.2, cy + dy, { face: 1, act: 'swing' }); }
  // Ludus Magnus: entrenamiento
  for (let i = 0; i < 6; i++) spawn(L.gladiator(rpick(['mur', 'thr', 'ret'])), 750 + (i % 3) * 18 + rr(-2, 2), 296 + (i / 3 | 0) * 18, { face: i % 2 ? 1 : 2, act: 'swing' });
  for (let i = 0; i < 5; i++) routeNpc(L.gladiator(rpick(['mur', 'thr', 'ret'])), [[742, 300], [560, 300], [530, 224]], { speed: 2.6 });
  // Palatino
  for (let i = 0; i < 8; i++) wander(rpick([L.citizen, L.slave, L.matron])(), [170, 412, 290, 16], { speed: 1.5 });
  for (let i = 0; i < 6; i++) spawn(L.citizen(), 398 + (i % 3) * 3, 384 + (i / 3 | 0) * 3, { face: 0 });
  // Domus
  wander(L.matron(), [544, 372, 50, 16], { speed: 1.3 }); wander(L.slave('tray'), [560, 394, 20, 8], { speed: 1.3 }); spawn(L.senator(), 563, 400, { face: 3 }); for (let i = 0; i < 4; i++) spawn(L.citizen(), 556 + i * 3, 408, { face: 3 });
  // Tíber: estibadores y barcazas
  for (let i = 0; i < 8; i++) routeNpc(L.slave('amphora'), [[36, 298], [100, 305]], { speed: 2.2 });
  for (let i = 0; i < 6; i++) routeNpc(L.slave('box'), [[36, 328], [100, 335]], { speed: 2.2 });
  for (let i = 0; i < 4; i++) { const b = spawn({}, 18, 100 + i * 120, { beh: 'loop', kind: 'boat', speed: 2.2, fn: t => [16 + Math.sin(t * .1 + i) * 2, ((100 + i * 120 + t * 1) % 700) - 50, 1] }); }
  // Circo: cuadrigas
  const C = window.CIRCUS, q = C.track, r2 = (q.d - 12) / 2, x0 = q.x + 18 + r2, x1 = q.x + q.w - 18 - r2, cy2 = q.y + q.d / 2, Ls = x1 - x0, Lc = Math.PI * r2, Lt = 2 * Ls + 2 * Lc;
  const loopPos = s => { s = ((s % Lt) + Lt) % Lt; if (s < Ls) return [x0 + s, cy2 + r2, 1]; s -= Ls; if (s < Lc) { const a = Math.PI / 2 - s / Lc * Math.PI; return [x1 + Math.cos(a) * r2, cy2 + Math.sin(a) * r2, a < 0 ? 1 : 1]; } s -= Lc; if (s < Ls) return [x1 - s, cy2 - r2, -1]; s -= Ls; const a = -Math.PI / 2 - s / Lc * Math.PI; return [x0 + Math.cos(a) * r2, cy2 + Math.sin(a) * r2, -1]; };
  ['#a8261c', '#efe8d6', '#2f5a9a', '#2f7a3a'].forEach((col, i) => spawn({}, 0, 0, { beh: 'loop', kind: 'chariot', col, speed: 17 + i * .8, t: i * 40, fn: s => { const p = loopPos(s + i * 6); return [p[0], p[1] + (i - 1.5) * 2 * (p[2] > 0 ? 1 : -1) * .5, p[2]]; } }));
  // Circo: espectadores yendo
  for (let i = 0; i < 16; i++) routeNpc(rpick([L.plebe, L.citizen])(), [[270, 436], [430, 436], [680, 436]], { speed: 2.5 });
  // Caminantes en el resto de calles
  for (let i = 0; i < 14; i++) routeNpc(rpick([L.plebe, L.citizen, L.slave, L.matron])(), rpick([[[270, 276], [270, 356], [270, 430]], [[388, 262], [388, 360], [392, 430]], [[470, 232], [470, 430]], [[280, 360], [500, 360], [770, 360]]]), { speed: rr(1.7, 2.8) });
  // palomas
  for (let i = 0; i < 10; i++) spawn({}, 214 + rr(-8, 8), 238 + rr(-6, 6), { beh: 'wander', kind: 'animal', an: 'dog', rect: [204, 230, 20, 14], speed: 1 });
}
