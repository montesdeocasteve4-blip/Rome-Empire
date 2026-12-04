'use strict';
// ===== Combates de gladiadores (Coliseo) =====
// Flujo: hablar con el lanista o el cuestor -> elegir pareja -> combate con vida/aguante -> missio o iugula.

// ---------- Datos ----------
const GT = { mur: 'Murmillo', thr: 'Tracio', ret: 'Retiario', sec: 'Secutor', hop: 'Hoplómaco', eq: 'Eques' };
// hp, ataque, bloqueo (escudo), velocidad, alcance del arma (m)
const ST = {
  mur: { hp: 115, atk: 13, def: .55, spd: 2.6, rch: 1.5 },
  sec: { hp: 115, atk: 13, def: .55, spd: 2.5, rch: 1.5 },
  thr: { hp: 95, atk: 12, def: .35, spd: 3.4, rch: 1.7 },
  ret: { hp: 85, atk: 10, def: .12, spd: 3.8, rch: 2.6 },
  hop: { hp: 95, atk: 11, def: .4, spd: 3.1, rch: 2.4 },
  eq: { hp: 95, atk: 11, def: .35, spd: 3.3, rch: 2.2 },
};
const PAIRS = [['mur', 'thr'], ['ret', 'sec'], ['hop', 'mur'], ['eq', 'eq'], ['hop', 'thr']];
const NAMES = ['Priscus', 'Verus', 'Celadus', 'Crescens', 'Hermes', 'Triumphus', 'Columbus', 'Tetraites', 'Prudes', 'Astyanax', 'Flamma', 'Aquilo', 'Pugnax', 'Fortunatus'];
const pname = k => GT[k[0]] + ' vs ' + GT[k[1]];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

const Q = { target: null, wins: {}, obj: 'Entra al Coliseo (centro de la fachada sur) y habla con el lanista' };
let NPC_ED, NPC_LAN, NPC_REF, FIGHT = null, HAREN = [];
const FX = [], DEC = [], SH = [];

// ---------- Diálogos ----------
const D = { open: false, queue: [], done: null, choices: false };
function hideDlg() { D.open = false; D.choices = false; $('dch').innerHTML = ''; $('dlg').style.display = 'none'; }
function showLine(name, text, choices) {
  $('dn').textContent = name; $('dt').textContent = text; const ch = $('dch'); ch.innerHTML = '';
  D.choices = !!choices; $('dh').style.display = choices ? 'none' : 'block';
  if (choices) for (const c of choices) { const b = document.createElement('button'); b.className = 'btn'; b.textContent = c.t; b.onclick = e => { e.stopPropagation(); hideDlg(); D.queue = []; D.done = null; c.f(); }; ch.appendChild(b); }
  $('dlg').style.display = 'block'; D.open = true;
}
function talkSeq(lines, done) { D.queue = lines.slice(); D.done = done || null; nextLine(); }
function nextLine() {
  if (D.choices) return;
  if (!D.queue.length) { hideDlg(); const d = D.done; D.done = null; d && d(); return; }
  const [n, t, c] = D.queue.shift(); showLine(n, t, c);
}
$('dlg').addEventListener('click', () => nextLine());
let toastT = 0; function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200); }
function setObj(t, target) { Q.obj = t; Q.target = target || null; const o = $('obj'); o.textContent = '🎯 ' + t; o.style.display = t ? 'block' : 'none'; }

// ---------- Personajes ----------
function buildMunus() {
  const cx = AC.x, cy = AC.y, pv = cy + ring(45)[1];
  NPC_ED = spawn({ ...L.senator(), hat: 'wreath' }, cx - 5, pv, { face: 3, name: 'Cuestor (editor)', talk: () => organize('Cuestor') });
  spawn(L.lictor(), cx - 7.2, pv, { face: 3 });
  NPC_LAN = spawn({ ...L.base(), k: 'tunic', c: '#5a4a6a', beard: 1, item: 'staff' }, cx - AOX + 13, cy - 3, { face: 2, name: 'Lanista', talk: () => organize('Lanista') });
  NPC_REF = spawn({ ...L.base(), k: 'tunic', c: '#f1ead6', trim: '#7b2a8a', item: 'staff' }, cx + 3, cy + 9, { face: 0, name: 'Summa rudis (árbitro)' });
  for (let i = 0; i < 3; i++) spawn({ ...L.base(), k: 'tunic', c: '#d9c9a0', item: i === 2 ? null : 'flute' }, cx - 14 + i * 2.2, cy + ARY - 4, { face: 3 });
  spawn({ ...L.base(), k: 'tunic', c: '#e8dcc0', beard: 1, item: 'box' }, cx + AOX - 11, cy - 3, { face: 1, name: 'Medicus' });
}

// ---------- Organizar ----------
function organize(who) {
  if (FIGHT) return talkSeq([[who, 'Ya hay un combate en la arena.']]);
  showLine(who, '¿Qué pareja sale a la arena?', [
    ...PAIRS.map(p => ({ t: pname(p), f: () => startFight(p) })),
    { t: 'Al azar', f: () => startFight(PAIRS[Math.random() * PAIRS.length | 0]) },
  ]);
}

const FC = () => ({ x: AC.x, y: AC.y + 9 });   // centro del combate, frente al pulvinar
function mkFighter(g, name, x, y, face) {
  const n = spawn(L.gladiator(g), x, y, { face, name: name + ' (' + GT[g] + ')', pspd: 4.5 });
  const s = ST[g];
  return { n, g, name, s, hp: s.hp, max: s.hp, st: 100, cd: rr(1, 2), mode: 'enter', mt: 0, orb: Math.random() < .5 ? 1 : -1, net: g === 'ret', netT: 0, kx: 0, ky: 0, dealt: 0 };
}
function startFight(pair) {
  const c = FC(), nm = shuffle(NAMES);
  goScene(INSIDE, NPC_ED.x + 2.5, NPC_ED.y + 1, 3);   // el jugador mira desde el podio, junto al pulvinar
  setTimeout(() => {
    const A = mkFighter(pair[0], nm[0], c.x - 13, c.y - 1, 2), B = mkFighter(pair[1], nm[1], c.x - 12, c.y + 1.5, 2);
    FIGHT = { A, B, t: 0, phase: 'enter', amb: 2, c };
    moveTo(A.n, [[c.x - 3, c.y]], () => ready(A), 2); moveTo(B.n, [[c.x + 3, c.y]], () => ready(B), 1);
    NPC_REF.pspd = 4; moveTo(NPC_REF, [[c.x, c.y - 3.5]], null, 0);
    HAREN.forEach((h, i) => { h.pspd = 3; moveTo(h, [[AC.x - 30 + i * 30, AC.y - ARY + 3]], null, 0); });
    toast(`🎺 ${A.name} (${GT[A.g]}) contra ${B.name} (${GT[B.g]})`);
    setObj(`Combate: ${A.name} vs ${B.name}`);
  }, 450);
}
function ready(f) { f.mode = 'ready'; const F = FIGHT; if (F.A.mode === 'ready' && F.B.mode === 'ready') { F.phase = 'fight'; for (const x of [F.A, F.B]) { x.mode = 'circle'; x.n.beh = 'fight'; } shout(['¡Pugna!', '¡Ave!', '¡Io!'], 6); } }

// ---------- Efectos ----------
function shout(list, k = 1) { for (let i = 0; i < k; i++) { const th = rr(0, Math.PI * 2), rx = ARX + rr(2, 7), ry = ARY + rr(2, 7); SH.push({ x: AC.x + Math.cos(th) * rx, y: AC.y + Math.sin(th) * ry, txt: list[Math.random() * list.length | 0], t: 0, life: rr(1.4, 2.2) }); } if (SH.length > 30) SH.splice(0, SH.length - 30); }
function blood(x, y, k) { for (let i = 0; i < k; i++) FX.push({ k: 'b', x, y: y - 1.1, vx: rr(-3, 3), vy: rr(-3, 1), t: 0, life: rr(.4, .8) }); DEC.push({ x: x + rr(-.6, .6), y: y + rr(-.3, .4), r: rr(.15, .3) * (k > 6 ? 1.6 : 1), a: .85 }); }
function sparks(x, y) { for (let i = 0; i < 8; i++) FX.push({ k: 's', x, y, vx: rr(-5, 5), vy: rr(-5, 2), t: 0, life: rr(.15, .35) }); }
function dust(x, y) { for (let i = 0; i < 4; i++) FX.push({ k: 'd', x: x + rr(-.4, .4), y, vx: rr(-1, 1), vy: rr(-.6, 0), t: 0, life: rr(.4, .8), r: rr(.2, .4) }); }
function ftxt(x, y, txt, col) { FX.push({ k: 't', x, y, txt, col, vx: 0, vy: -1.4, t: 0, life: 1 }); }

// ---------- Lógica del combate ----------
function inArena(n) { const dx = (n.x - AC.x) / (ARX - 2), dy = (n.y - AC.y) / (ARY - 2), d = Math.hypot(dx, dy); if (d > 1) { n.x = AC.x + dx / d * (ARX - 2); n.y = AC.y + dy / d * (ARY - 2); } }
function faceTo(n, dx, dy) { n.face = Math.abs(dx) > Math.abs(dy) * .7 ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0); }
function stepFighter(f, o, dt) {
  const n = f.n, dx = o.n.x - n.x, dy = o.n.y - n.y, d = Math.hypot(dx, dy) || .01, ux = dx / d, uy = dy / d;
  if (f.netT > 0) f.netT -= dt;
  faceTo(n, dx, dy); let vx = 0, vy = 0;
  if (f.mode === 'circle') {
    f.st = Math.min(100, f.st + 13 * dt);
    const want = f.s.rch + .8, rad = clamp((d - want) * 1.6, -1, 1), sp = f.s.spd * (.45 + .55 * f.st / 100) * (f.netT > 0 ? .3 : 1);
    if (Math.random() < dt * .4) f.orb *= -1;
    const c = FIGHT.c; vx = (ux * rad - uy * f.orb * .6) * sp + (c.x - n.x) * .12; vy = (uy * rad + ux * f.orb * .6) * sp + (c.y - n.y) * .2;
    n.act = 'shield'; f.cd -= dt;
    if (f.net && f.cd <= 0 && d > 2 && d < 5 && Math.random() < .5) { f.mode = 'throw'; f.mt = .5; n.act = 'both'; }
    else if (f.cd <= 0 && f.st > 22 && f.netT <= 0 && d < f.s.rch + 2.4) { f.mode = 'wind'; f.mt = .28; n.act = 'swing'; }
  } else if (f.mode === 'wind') { f.mt -= dt; if (f.mt <= 0) { f.mode = 'lunge'; f.mt = .16; } }
  else if (f.mode === 'lunge') {
    if (d > f.s.rch * .7) { vx = ux * 10; vy = uy * 10; }
    f.mt -= dt; if (f.mt <= 0) { strike(f, o, d, ux, uy); f.mode = 'rec'; f.mt = .45; f.st -= 22; f.cd = rr(.35, 1.1) * (f.s.spd > 3 ? .8 : 1); }
  } else if (f.mode === 'rec') { vx = -ux * 1.2; vy = -uy * 1.2; f.mt -= dt; if (f.mt <= 0) f.mode = 'circle'; }
  else if (f.mode === 'stun') { f.mt -= dt; n.act = null; if (f.mt <= 0) f.mode = 'circle'; }
  else if (f.mode === 'throw') {
    f.mt -= dt; if (f.mt <= 0) {
      f.net = false; f.mode = 'rec'; f.mt = .4;
      if (Math.random() < .5 && d < 5.5) { o.netT = 2.4; o.mode = 'stun'; o.mt = .6; ftxt(o.n.x, o.n.y - 2.6, '¡Atrapado en la red!', '#fff'); shout(['¡Retia!', '¡Ure!'], 4); }
      else { ftxt(n.x, n.y - 2.6, 'Falla la red', '#ddd'); DEC.push({ x: o.n.x + ux * 1.5, y: o.n.y + uy * 1.5, r: .6, a: .5, net: 1 }); shout(['¡Ohh!'], 3); }
    }
  }
  if (!FIGHT || FIGHT.phase !== 'fight') return;
  vx += f.kx; vy += f.ky; f.kx *= Math.pow(.02, dt); f.ky *= Math.pow(.02, dt);
  n.x += vx * dt; n.y += vy * dt; inArena(n);
  const sp2 = Math.hypot(vx, vy); n.mv = sp2 > .3 ? 1 : 0; n.ph += dt * (2 + sp2 * 1.5);
  if (f.mode === 'lunge' && Math.random() < dt * 20) dust(n.x, n.y);
}
function strike(f, o, d, ux, uy) {
  const hx = (f.n.x + o.n.x) / 2, hy = (f.n.y + o.n.y) / 2 - 1.1;
  if (d > f.s.rch + .5) { dust(o.n.x, o.n.y); return; }
  const canBlock = (o.mode === 'circle' || o.mode === 'rec') && o.netT <= 0;
  if (canBlock && Math.random() < o.s.def * (.35 + .65 * o.st / 100)) {
    sparks(hx, hy); o.st -= 14; o.kx = ux * 2; o.ky = uy * 2; ftxt(o.n.x, o.n.y - 2.6, 'Bloquea', '#ffe08a');
    if (Math.random() < .25) shout(['¡Scutum!', '¡Habe!'], 2); return;
  }
  const crit = Math.random() < (o.netT > 0 ? .35 : .13), dmg = Math.round(f.s.atk * rr(.7, 1.3) * (crit ? 1.8 : 1));
  o.hp -= dmg; f.dealt += dmg; blood(o.n.x, o.n.y, crit ? 10 : 5);
  o.mode = 'stun'; o.mt = crit ? .6 : .3; o.kx = ux * (crit ? 6 : 3.5); o.ky = uy * (crit ? 6 : 3.5);
  ftxt(o.n.x, o.n.y - 2.6, '-' + dmg, crit ? '#ff5040' : '#ffb0a0'); FIGHT.shake = crit ? .35 : .15;
  shout(crit ? ['¡Hoc habet!', '¡Habet!'] : ['¡Verbera!', '¡Ure!', '¡' + f.name + '!'], crit ? 7 : 2);
  if (o.hp <= o.max * .2) appeal(o, f);
}
function appeal(lo, wi) {   // ad digitum: el caído levanta un dedo
  const F = FIGHT; F.phase = 'appeal'; lo.hp = Math.max(lo.hp, 1);
  for (const x of [lo, wi]) { x.mode = 'stop'; x.n.beh = 'stand'; x.n.mv = 0; x.kx = x.ky = 0; }
  lo.n.act = 'sit'; wi.n.act = 'shield';
  moveTo(NPC_REF, [[(lo.n.x + wi.n.x) / 2, (lo.n.y + wi.n.y) / 2 - 1]], null, 0);
  const mitte = lo.dealt >= wi.dealt * .45 || Math.random() < .25; F.mitte = mitte;
  shout(mitte ? ['¡Mitte!', '¡Mitte!', '¡Missum!'] : ['¡Iugula!', '¡Iugula!', '¡Habet!'], 14);
  setTimeout(() => showLine('Arena', `${lo.name} cae y levanta un dedo: pide clemencia. El público grita «${mitte ? '¡Mitte!' : '¡Iugula!'}». Das la señal:`, [
    { t: '👍 Missio — que viva', f: () => endFight(lo, wi, false) },
    { t: '👎 Iugula — que muera', f: () => endFight(lo, wi, true) },
  ]), 1300);
}
function exitWest(n, cb) { n.pspd = 3.2; moveTo(n, [[AC.x - ARX + 1, AC.y], [AC.x - AOX + 6, AC.y]], m => { m.hidden = true; cb && cb(); }); }
function endFight(lo, wi, kill) {
  const F = FIGHT; F.phase = 'end';
  Q.wins[wi.name] = (Q.wins[wi.name] || 0) + 1;
  shout(kill === !F.mitte ? ['¡Io!', '¡Euge!'] : ['¡Buuu!'], 8);
  const celebrate = () => { wi.n.act = 'both'; wi.n.o = { ...wi.n.o, item: 'palm' }; toast(`🌿 ${wi.name} vence`); setTimeout(() => { wi.n.act = null; exitWest(wi.n); }, 2200); };
  if (!kill) { setTimeout(() => { lo.n.act = null; exitWest(lo.n); }, 600); celebrate(); return finishArena(5000); }
  // golpe final; los libitinarios retiran el cuerpo por la Porta Libitinensis (este)
  wi.n.pspd = 2; moveTo(wi.n, [[lo.n.x - 1.2, lo.n.y]], m => {
    m.act = 'swing'; setTimeout(() => {
      lo.n.lie = true; lo.n.act = null; blood(lo.n.x, lo.n.y, 12); DEC.push({ x: lo.n.x, y: lo.n.y, r: .9, a: .9 }); FIGHT && (FIGHT.shake = .4); shout(['¡Habet!'], 10); celebrate();
      const g1 = spawn({ ...L.slave(), c: '#3a3a40' }, AC.x + ARX - 1, AC.y - .8, { pspd: 3 }), g2 = spawn({ ...L.slave(), c: '#3a3a40' }, AC.x + ARX - 1, AC.y + .8, { pspd: 3 });
      moveTo(g1, [[lo.n.x + .9, lo.n.y - .5]], null, 1); moveTo(g2, [[lo.n.x + .9, lo.n.y + .6]], () => setTimeout(() => {
        g1.act = g2.act = 'carry'; lo.n.beh = 'follow'; lo.n.leader = g2; lo.n.dx = -.9; lo.n.dy = -.5; lo.n.speed = 3;
        const out = [[AC.x + ARX - 1, AC.y], [AC.x + AOX - 6, AC.y]];
        moveTo(g1, out.map(p => [p[0], p[1] - .8])); moveTo(g2, out, () => { g1.hidden = g2.hidden = lo.n.hidden = true; });
      }, 700));
    }, 650);
  }, 2);
  finishArena(9000);
}
function finishArena(ms) {
  setTimeout(() => {
    FIGHT = null; setObj('Habla con el lanista o el cuestor para otro combate', NPC_ED);
    NPC_REF.pspd = 3; moveTo(NPC_REF, [[AC.x + 3, AC.y + 9]], null, 0);
    const c = FC(); HAREN.forEach(h => { h.beh = 'wander'; h.tx = null; h.rect = [c.x - 8, c.y - 4, 16, 8]; });   // a rastrillar la arena
    setTimeout(() => HAREN.forEach(h => { h.rect = [AC.x - 30, AC.y - 16, 60, 32]; h.act = null; }), 25000);
  }, ms);
}
function fightUpdate(dt) {
  for (let i = FX.length - 1; i >= 0; i--) { const p = FX[i]; p.t += dt; if (p.t > p.life) { FX.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 'b') p.vy += 9 * dt; }
  for (let i = SH.length - 1; i >= 0; i--) { SH[i].t += dt; if (SH[i].t > SH[i].life) SH.splice(i, 1); }
  for (let i = DEC.length - 1; i >= 0; i--) { const d = DEC[i]; d.a -= dt * .004; if (!FIGHT) for (const h of HAREN) if (Math.abs(h.x - d.x) < 1.6 && Math.abs(h.y - d.y) < 1.2) { d.a -= dt * .35; h.act = 'stir'; } if (d.a <= 0) DEC.splice(i, 1); }
  const F = FIGHT; if (!F) return;
  F.t += dt; if (F.shake) F.shake = Math.max(0, F.shake - dt);
  if (F.phase !== 'fight') return;
  stepFighter(F.A, F.B, dt); stepFighter(F.B, F.A, dt);
  if (F.phase !== 'fight') return;
  // el árbitro acompaña a distancia
  const mx = (F.A.n.x + F.B.n.x) / 2, my = (F.A.n.y + F.B.n.y) / 2 - 3.2, r = NPC_REF; r.beh = 'stand';
  const ddx = mx - r.x, ddy = my - r.y, dd = Math.hypot(ddx, ddy);
  if (dd > .8) { r.x += ddx / dd * Math.min(dd, 3) * dt * 1.5; r.y += ddy / dd * Math.min(dd, 3) * dt * 1.5; r.mv = 1; r.ph += dt * 6; faceTo(r, ddx, ddy); } else { r.mv = 0; faceTo(r, mx - r.x, my + 3 - r.y); }
  F.amb -= dt; if (F.amb <= 0) { F.amb = rr(1, 2.5); shout(['¡' + F.A.name + '!', '¡' + F.B.name + '!', '¡Verbera!', '¡Iugula!', '¡Scutarii!', '¡Parmularii!'], 2); }
  if (F.t > 80) {   // agotamiento: «stantes missi», los dos salen de pie
    F.phase = 'end'; for (const x of [F.A, F.B]) { x.n.beh = 'stand'; x.n.act = 'both'; setTimeout(() => exitWest(x.n), 1500); }
    toast('Stantes missi: empate, los dos salen de pie'); shout(['¡Io!', '¡Euge!'], 10); finishArena(5000);
  }
}
// cámara: entre el jugador y la pelea
function camFocus() { const F = FIGHT; if (!F || SCN !== INSIDE || F.phase === 'enter' || Math.hypot(player.x - F.c.x, player.y - F.c.y) > 60) return null; const s = F.shake ? rr(-.15, .15) : 0; return [(F.A.n.x + F.B.n.x) / 2 + s, (F.A.n.y + F.B.n.y) / 2 + 1 + s]; }

// ---------- Interacción ----------
function nearestTalker() { let best = null, bd = 4.2; for (const n of NPCS) if (n.talk && !n.hidden) { const d = Math.hypot(n.x - player.x, n.y - player.y); if (d < bd) { bd = d; best = n; } } return best; }
function interact() { if (D.open) return nextLine(); const n = nearestTalker(); if (n) { n.face = Math.abs(player.x - n.x) > Math.abs(player.y - n.y) ? (player.x < n.x ? 1 : 2) : (player.y < n.y ? 3 : 0); n.talk(); } }
$('act').addEventListener('click', e => { e.stopPropagation(); interact(); });

// ---------- Dibujo ----------
function questGround() {   // manchas de sangre y redes en la arena (bajo los personajes)
  if (SCN !== INSIDE) return;
  for (const d of DEC) {
    ctx.globalAlpha = Math.min(1, d.a);
    if (d.net) for (let i = -2; i <= 2; i++) { ln(d.x - d.r, d.y + i * d.r / 3, d.x + d.r, d.y + i * d.r / 3, '#6b5a3a', .05); ln(d.x + i * d.r / 3, d.y - d.r * .7, d.x + i * d.r / 3, d.y + d.r * .7, '#6b5a3a', .05); }
    else fe(d.x, d.y, d.r, d.r * .55, '#7a1010');
  }
  ctx.globalAlpha = 1;
}
function bar(x, y, w, v, col) { fr(x - w / 2 - .06, y - .06, w + .12, .36, 'rgba(0,0,0,.7)'); fr(x - w / 2, y, w * clamp(v, 0, 1), .24, col); }
function outText(t, x, y, s, c) { ctx.font = `bold ${s}px Georgia,serif`; ctx.textAlign = 'center'; ctx.lineWidth = s * .22; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.strokeText(t, x, y); ctx.fillStyle = c; ctx.fillText(t, x, y); }
function questDraw() {
  const n = Q.target; if (n && !n.hidden && NPCS.includes(n) && !FIGHT) { const y = n.y - 2.6 + Math.sin(TM * 4) * .15; fc(n.x, y, .55, '#ffd400'); dkText('!', n.x, y + .35, 1, '#7a2a14'); }
  if (SCN !== INSIDE) return;
  for (const p of FX) {
    ctx.globalAlpha = 1 - p.t / p.life;
    if (p.k === 'b') fc(p.x, p.y, .09, '#a01010'); else if (p.k === 's') fc(p.x, p.y, .07, '#fff2a0');
    else if (p.k === 'd') fc(p.x, p.y, p.r * (1 + p.t), 'rgba(200,170,120,.5)');
    else outText(p.txt, p.x, p.y, .7, p.col);
  }
  for (const s of SH) { ctx.globalAlpha = Math.max(0, Math.min(1, (s.life - s.t) * 2, s.t * 6)); outText(s.txt, s.x, s.y - s.t * .6, .75, '#fff'); }
  ctx.globalAlpha = 1;
  const F = FIGHT; if (!F || F.phase === 'enter') return;
  for (const f of [F.A, F.B]) {
    if (f.n.hidden || f.n.lie) continue; const x = f.n.x, y = f.n.y - 3.1;
    outText(f.name, x, y - .2, .55, '#fff');
    bar(x, y, 2.4, f.hp / f.max, f.hp / f.max > .5 ? '#5fd35f' : f.hp / f.max > .25 ? '#f0c030' : '#e04030');
    fr(x - 1.2, y + .36, 2.4 * clamp(f.st / 100, 0, 1), .1, '#7fc4ff');
    if (f.netT > 0) { ctx.globalAlpha = .8; for (let i = -2; i <= 2; i++) { ln(x - .8, f.n.y - 1 + i * .3, x + .8, f.n.y - 1 + i * .3, '#6b5a3a', .05); ln(x + i * .35, f.n.y - 1.7, x + i * .35, f.n.y - .3, '#6b5a3a', .05); } ctx.globalAlpha = 1; }
  }
}
