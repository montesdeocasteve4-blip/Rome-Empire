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

const Q = { wins: {}, watch: true };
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
    { t: 'Nada por ahora', f: () => {} },
  ]);
}

const FC = () => ({ x: AC.x, y: AC.y + 9 });   // centro del combate, frente al pulvinar
const setM = (f, m, t) => { f.mode = m; f.mt = t; f.mt0 = t; };
const tick = (f, dt) => (f.mt -= dt) <= 0;
function mkFighter(g, name, x, y, dir) {
  const n = spawn(L.gladiator(g), x, y, { face: dir > 0 ? 2 : 1, name: name + ' (' + GT[g] + ')', pspd: 4.5 });
  const s = ST[g], f = { n, g, name, s, hp: s.hp, max: s.hp, st: 100, cd: rr(.8, 1.6), mode: 'walk', mt: 0, mt0: 1, dir, orb: Math.random() < .5 ? 1 : -1, net: g === 'ret', netT: 0, kx: 0, ky: 0, dealt: 0, heavy: false, combo: false };
  n.glad = f; return f;
}
function startFight(pair) {
  const c = FC(), nm = shuffle(NAMES);
  Q.watch = true;
  goScene(INSIDE, NPC_ED.x + 2.5, NPC_ED.y + 1, 3);   // se mira desde el podio, junto al pulvinar
  setTimeout(() => {
    const A = mkFighter(pair[0], nm[0], c.x - 13, c.y - 1, 1), B = mkFighter(pair[1], nm[1], c.x - 12, c.y + 1.5, 1);
    FIGHT = { A, B, t: 0, phase: 'enter', amb: 2, c };
    moveTo(A.n, [[c.x - 3, c.y]], () => ready(A), 2); moveTo(B.n, [[c.x + 3, c.y]], () => ready(B), 1);
    NPC_REF.pspd = 4; moveTo(NPC_REF, [[c.x, c.y - 7]], null, 0);
    HAREN.forEach((h, i) => { h.pspd = 3; moveTo(h, [[AC.x - 30 + i * 30, AC.y - ARY + 3]], null, 0); });
    toast(`🎺 ${A.name} (${GT[A.g]}) contra ${B.name} (${GT[B.g]})`);
  }, 450);
}
function ready(f) { setM(f, 'stop', 0); const F = FIGHT; if (!F) return; if (F.A.mode === 'stop' && F.B.mode === 'stop') { F.phase = 'fight'; for (const x of [F.A, F.B]) { setM(x, 'circle', 0); x.n.beh = 'fight'; } shout(['¡Pugna!', '¡Ave!', '¡Io!'], 6); } }

// ---------- Efectos (pocos y sobrios) ----------
function shout(list, k = 1) { for (let i = 0; i < k; i++) { const th = rr(0, Math.PI * 2), rx = ARX + rr(2, 7), ry = ARY + rr(2, 7); SH.push({ x: AC.x + Math.cos(th) * rx, y: AC.y + Math.sin(th) * ry, txt: list[Math.random() * list.length | 0], t: 0, life: rr(1.4, 2.2) }); } if (SH.length > 30) SH.splice(0, SH.length - 30); }
function blood(x, y, k) { for (let i = 0; i < k; i++) FX.push({ k: 'b', x, y: y - 1.2, vx: rr(-2.5, 2.5), vy: rr(-2.5, .5), t: 0, life: rr(.35, .6) }); DEC.push({ x: x + rr(-.5, .5), y: y + rr(-.2, .3), r: rr(.12, .25) * (k > 5 ? 1.5 : 1), a: .85 }); }
function sparks(x, y) { for (let i = 0; i < 6; i++) FX.push({ k: 's', x, y, vx: rr(-4, 4), vy: rr(-4, 1.5), t: 0, life: rr(.12, .28) }); }
function dust(x, y) { for (let i = 0; i < 3; i++) FX.push({ k: 'd', x: x + rr(-.4, .4), y, vx: rr(-1, 1), vy: rr(-.5, 0), t: 0, life: rr(.4, .7), r: rr(.2, .35) }); }
function ftxt(x, y, txt, col) { FX.push({ k: 't', x, y, txt, col, vx: 0, vy: -1.2, t: 0, life: .9 }); }

// ---------- Lógica del combate ----------
function inArena(n) { const dx = (n.x - AC.x) / (ARX - 2), dy = (n.y - AC.y) / (ARY - 2), d = Math.hypot(dx, dy); if (d > 1) { n.x = AC.x + dx / d * (ARX - 2); n.y = AC.y + dy / d * (ARY - 2); } }
function faceTo(n, dx, dy) { n.face = Math.abs(dx) > Math.abs(dy) * .7 ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0); }
function stepFighter(f, o, dt) {
  const n = f.n, F = FIGHT, dx = o.n.x - n.x, dy = o.n.y - n.y, d = Math.hypot(dx, dy) || .01, ux = dx / d, uy = dy / d;
  if (Math.abs(dx) > .2 && f.mode !== 'lunge') f.dir = dx > 0 ? 1 : -1;
  if (f.netT > 0) f.netT -= dt;
  let vx = 0, vy = 0;
  switch (f.mode) {
    case 'circle': {
      f.st = Math.min(100, f.st + 14 * dt);
      const want = f.s.rch + .7, rad = clamp((d - want) * 1.8, -1, 1), sp = f.s.spd * (.45 + .55 * f.st / 100) * (f.netT > 0 ? .3 : 1);
      if (Math.random() < dt * .5) f.orb *= -1;
      vx = (ux * rad - uy * f.orb * .55) * sp + (F.c.x - n.x) * .1; vy = (uy * rad + ux * f.orb * .55) * sp * .7 + (F.c.y - n.y) * .2;
      // esquiva: los ligeros se apartan cuando el rival carga el golpe
      if (o.mode === 'wind' && !f.react && d < o.s.rch + 2.6) { f.react = true; if (f.s.spd >= 3.1 && f.st > 20 && f.netT <= 0 && Math.random() < .4) { setM(f, 'dodge', .3); f.dv = [-uy * f.orb * 6.5 - ux * 2.5, (ux * f.orb * 6.5 - uy * 2.5) * .7]; f.st -= 10; break; } }
      if (o.mode !== 'wind') f.react = false;
      f.cd -= dt;
      if (f.cd <= 0 && f.netT <= 0) {
        if (f.net && d > 2 && d < 5.5 && Math.random() < .5) setM(f, 'throw', .6);
        else if (f.s.def >= .5 && d < 1.9 && f.st > 30 && Math.random() < .35) setM(f, 'bash', .32);
        else if (f.st > 20 && d < f.s.rch + 2.6) { f.heavy = Math.random() < .25; setM(f, 'wind', f.heavy ? .6 : .3); }
        else f.cd = .3;
      }
      break;
    }
    case 'wind': if (tick(f, dt)) setM(f, 'lunge', .16); break;
    case 'lunge':
      if (d > f.s.rch * .75) { vx = ux * 11; vy = uy * 11; }
      if (tick(f, dt)) {
        strike(f, o, d, ux, uy); if (!FIGHT || F.phase !== 'fight') return;
        f.st -= f.heavy ? 30 : 20; f.heavy = false;
        if (f.combo) { f.combo = false; setM(f, 'wind', .14); } else { setM(f, 'rec', .4); f.cd = rr(.35, 1) * (f.s.spd > 3 ? .8 : 1); }
      }
      break;
    case 'rec': vx = -ux * 1.3; vy = -uy * 1.3; if (tick(f, dt)) setM(f, 'circle', 0); break;
    case 'stun': if (tick(f, dt)) setM(f, 'circle', 0); break;
    case 'dodge': vx = f.dv[0]; vy = f.dv[1]; if (tick(f, dt)) setM(f, 'circle', 0); break;
    case 'down': f.st = Math.min(100, f.st + 20 * dt); if (tick(f, dt)) setM(f, 'circle', 0); break;
    case 'bash':
      if (d > .9) { vx = ux * 8; vy = uy * 8; }
      if (tick(f, dt)) {
        if (d < 1.6 && o.mode !== 'down') { sparks((n.x + o.n.x) / 2, (n.y + o.n.y) / 2 - 1); o.st -= 25; o.kx = ux * 7; o.ky = uy * 7; F.shake = .2; if (o.st < 15) { setM(o, 'down', 1.3); shout(['¡Ohh!', '¡Hoc habet!'], 5); } else setM(o, 'stun', .45); }
        setM(f, 'rec', .4); f.st -= 18; f.cd = rr(.3, .8);
      }
      break;
    case 'throw':
      if (tick(f, dt)) {
        f.net = false; setM(f, 'rec', .4);
        if (Math.random() < .5 && d < 5.5) { o.netT = 2.4; setM(o, 'stun', .6); ftxt(o.n.x, o.n.y - 2.9, '¡Red!', '#fff'); shout(['¡Retia!', '¡Ure!'], 4); }
        else { DEC.push({ x: o.n.x + ux * 1.5, y: o.n.y + uy * 1.5, r: .6, a: .6, net: 1 }); shout(['¡Ohh!'], 3); }
      }
      break;
  }
  vx += f.kx; vy += f.ky; f.kx *= Math.pow(.02, dt); f.ky *= Math.pow(.02, dt);
  n.x += vx * dt; n.y += vy * dt; inArena(n);
  const sp2 = Math.hypot(vx, vy); n.mv = sp2 > .3 ? 1 : 0; n.ph += dt * (2 + sp2 * 1.2);
  if ((f.mode === 'lunge' || f.mode === 'dodge') && Math.random() < dt * 15) dust(n.x, n.y);
}
function strike(f, o, d, ux, uy) {
  const F = FIGHT, hx = (f.n.x + o.n.x) / 2, hy = (f.n.y + o.n.y) / 2 - 1.2;
  if (d > f.s.rch + .5 || o.mode === 'dodge') { dust(o.n.x, o.n.y); return; }
  if (o.mode === 'lunge') {   // choque de armas
    sparks(hx, hy); setM(o, 'rec', .45); f.kx = -ux * 4; f.ky = -uy * 4; o.kx = ux * 4; o.ky = uy * 4; F.shake = .15; shout(['¡Euge!'], 2); return;
  }
  const canBlock = ['circle', 'rec', 'wind', 'stun'].includes(o.mode) && o.mode !== 'stun' && o.netT <= 0;
  if (canBlock && Math.random() < o.s.def * (.35 + .65 * o.st / 100) * (f.heavy ? .6 : 1)) {
    sparks(hx, hy); o.st -= f.heavy ? 28 : 14; o.blk = .25; o.kx = ux * (f.heavy ? 4 : 2); o.ky = uy * (f.heavy ? 4 : 2);
    if (o.st < 8) { setM(o, 'stun', .5); shout(['¡Ohh!'], 2); } else if (Math.random() < .25) shout(['¡Scutum!', '¡Habe!'], 2);
    return;
  }
  const down = o.mode === 'down', crit = Math.random() < .12 + (o.netT > 0 ? .25 : 0) + (down ? .3 : 0) + (f.heavy ? .15 : 0);
  const dmg = Math.round(f.s.atk * rr(.75, 1.25) * (f.heavy ? 1.5 : 1) * (down ? 1.3 : 1) * (crit ? 1.6 : 1));
  o.hp -= dmg; f.dealt += dmg; blood(o.n.x, o.n.y, crit ? 7 : 3);
  o.kx = ux * (crit ? 6 : 3.5); o.ky = uy * (crit ? 6 : 3.5);
  if (crit && !down && Math.random() < .4) { setM(o, 'down', 1.2); shout(['¡Hoc habet!'], 6); } else if (!down) setM(o, 'stun', crit ? .55 : .3);
  ftxt(o.n.x, o.n.y - 2.9, '-' + dmg, crit ? '#ff5040' : '#ffd0c0'); F.shake = crit ? .3 : .12;
  shout(crit ? ['¡Hoc habet!', '¡Habet!'] : ['¡Verbera!', '¡Ure!', '¡' + f.name + '!'], crit ? 6 : 2);
  if (!f.heavy && f.st > 35 && Math.random() < .4) f.combo = true;
  if (o.hp <= o.max * .2) appeal(o, f);
}
function appeal(lo, wi) {   // ad digitum: el caído levanta un dedo
  const F = FIGHT; F.phase = 'appeal'; lo.hp = Math.max(lo.hp, 1);
  for (const x of [lo, wi]) { x.n.beh = 'stand'; x.n.mv = 0; x.kx = x.ky = 0; }
  setM(lo, 'appeal', 0); setM(wi, 'stop', 0);
  NPC_REF.beh = 'stand'; moveTo(NPC_REF, [[(lo.n.x + wi.n.x) / 2, Math.min(lo.n.y, wi.n.y) - 3]], null, 0);
  const mitte = lo.dealt >= wi.dealt * .45 || Math.random() < .25; F.mitte = mitte;
  shout(mitte ? ['¡Mitte!', '¡Mitte!', '¡Missum!'] : ['¡Iugula!', '¡Iugula!', '¡Habet!'], 14);
  if (SCN !== INSIDE) return setTimeout(() => endFight(lo, wi, false), 1500);   // si no estás, el cuestor concede la missio
  setTimeout(() => showLine('Arena', `${lo.name} cae y levanta un dedo: pide clemencia. El público grita «${mitte ? '¡Mitte!' : '¡Iugula!'}».`, [
    { t: '👍 Missio — que viva', f: () => endFight(lo, wi, false) },
    { t: '👎 Iugula — que muera', f: () => endFight(lo, wi, true) },
  ]), 900);
}
function exitWest(f) { f.n.pspd = 3.2; setM(f, 'walk', 0); moveTo(f.n, [[AC.x - ARX + 1, AC.y], [AC.x - AOX + 6, AC.y]], m => { m.hidden = true; }); }
function endFight(lo, wi, kill) {
  const F = FIGHT; FIGHT = null;   // la arena queda libre al instante para otro combate
  Q.after = { a: lo.n, b: wi.n, t: kill ? 7 : 4 };
  shout(kill === !F.mitte ? ['¡Io!', '¡Euge!'] : ['¡Buuu!'], 8);
  Q.wins[wi.name] = (Q.wins[wi.name] || 0) + 1;
  const celebrate = () => { setM(wi, 'win', 0); wi.n.o = { ...wi.n.o, item: 'palm' }; toast(`🌿 ${wi.name} vence`); setTimeout(() => exitWest(wi), 1800); };
  NPC_REF.pspd = 3; moveTo(NPC_REF, [[AC.x + 3, AC.y + 9]], null, 0);
  if (!kill) { setTimeout(() => exitWest(lo), 500); celebrate(); return sweep(4000); }
  // golpe final; los libitinarios retiran el cuerpo por la Porta Libitinensis (este)
  wi.n.pspd = 2; setM(wi, 'walk', 0); moveTo(wi.n, [[lo.n.x - 1.1, lo.n.y]], m => {
    wi.dir = 1; setM(wi, 'wind', 0);
    setTimeout(() => {
      setM(wi, 'lunge', 0); setM(lo, 'dead', 0); blood(lo.n.x, lo.n.y, 8); DEC.push({ x: lo.n.x + .3, y: lo.n.y, r: .8, a: .9 }); shout(['¡Habet!'], 10);
      setTimeout(celebrate, 450);
      const g1 = spawn({ ...L.slave(), c: '#3a3a40' }, AC.x + ARX - 1, AC.y - .8, { pspd: 3 }), g2 = spawn({ ...L.slave(), c: '#3a3a40' }, AC.x + ARX - 1, AC.y + .8, { pspd: 3 });
      moveTo(g1, [[lo.n.x + .9, lo.n.y - .5]], null, 1); moveTo(g2, [[lo.n.x + .9, lo.n.y + .6]], () => setTimeout(() => {
        g1.act = g2.act = 'carry'; lo.n.beh = 'follow'; lo.n.leader = g2; lo.n.dx = -.9; lo.n.dy = -.5; lo.n.speed = 3; lo.n.ghost = true;
        const out = [[AC.x + ARX - 1, AC.y], [AC.x + AOX - 6, AC.y]];
        moveTo(g1, out.map(p => [p[0], p[1] - .8])); moveTo(g2, out, () => { g1.hidden = g2.hidden = lo.n.hidden = true; });
      }, 600));
    }, 550);
  }, 2);
  sweep(8000);
}
function sweep(ms) {   // los harenarii rastrillan la arena
  setTimeout(() => { const c = FC(); HAREN.forEach(h => { h.beh = 'wander'; h.tx = null; h.rect = [c.x - 8, c.y - 4, 16, 8]; }); }, ms);
  setTimeout(() => { if (!FIGHT) HAREN.forEach(h => { h.rect = [AC.x - 30, AC.y - 16, 60, 32]; h.act = null; }); }, ms + 25000);
}
function fightUpdate(dt) {
  for (let i = FX.length - 1; i >= 0; i--) { const p = FX[i]; p.t += dt; if (p.t > p.life) { FX.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 'b') p.vy += 9 * dt; }
  for (let i = SH.length - 1; i >= 0; i--) { SH[i].t += dt; if (SH[i].t > SH[i].life) SH.splice(i, 1); }
  for (let i = DEC.length - 1; i >= 0; i--) { const d = DEC[i]; d.a -= dt * .004; if (!FIGHT) for (const h of HAREN) if (Math.abs(h.x - d.x) < 1.6 && Math.abs(h.y - d.y) < 1.2) { d.a -= dt * .35; h.act = 'stir'; } if (d.a <= 0) DEC.splice(i, 1); }
  // si estás fuera del Coliseo, los movimientos guiados de dentro siguen
  if (SCN !== INSIDE && INSIDE.NPCS) for (const n of INSIDE.NPCS) if (n.beh === 'path') stepNpc(n, dt);
  if (Q.after) Q.after.t -= dt;
  const F = FIGHT; if (!F) return;
  F.t += dt; if (F.shake) F.shake = Math.max(0, F.shake - dt);
  for (const x of [F.A, F.B]) if (x.blk > 0) x.blk -= dt;
  if (F.phase !== 'fight') return;
  stepFighter(F.A, F.B, dt); if (FIGHT && F.phase === 'fight') stepFighter(F.B, F.A, dt);
  if (!FIGHT || F.phase !== 'fight') return;
  // el árbitro (summa rudis) vigila a distancia, sin estorbar
  const mx = (F.A.n.x + F.B.n.x) / 2, my = Math.min(F.A.n.y, F.B.n.y) - 6.5, r = NPC_REF; r.beh = 'stand';
  const ddx = mx - r.x, ddy = my - r.y, dd = Math.hypot(ddx, ddy);
  if (dd > 1.5) { const s = Math.min(dd, 4) * 1.2; r.x += ddx / dd * s * dt; r.y += ddy / dd * s * dt; r.mv = 1; r.ph += dt * 5; faceTo(r, ddx, ddy); } else { r.mv = 0; r.face = 0; }
  F.amb -= dt; if (F.amb <= 0) { F.amb = rr(1, 2.5); shout(['¡' + F.A.name + '!', '¡' + F.B.name + '!', '¡Verbera!', '¡Iugula!', '¡Scutarii!', '¡Parmularii!'], 2); }
  if (F.t > 90) {   // agotamiento: «stantes missi», los dos salen de pie
    FIGHT = null; for (const x of [F.A, F.B]) { x.n.beh = 'stand'; setM(x, 'win', 0); setTimeout(() => exitWest(x), 1500); }
    toast('Stantes missi: empate, los dos salen de pie'); shout(['¡Io!', '¡Euge!'], 10); NPC_REF.pspd = 3; moveTo(NPC_REF, [[AC.x + 3, AC.y + 9]], null, 0); sweep(4000);
  }
}
// cámara: sigue la pelea mientras estás mirando (al moverte la sueltas)
function camFocus() {
  const A = Q.after; if (!FIGHT && A && A.t > 0 && Q.watch && SCN === INSIDE) return [(A.a.x + A.b.x) / 2, (A.a.y + A.b.y) / 2];
  const F = FIGHT; if (!F || SCN !== INSIDE || !Q.watch || F.phase === 'enter') return null; const s = F.shake ? rr(-.12, .12) : 0; return [(F.A.n.x + F.B.n.x) / 2 + s, (F.A.n.y + F.B.n.y) / 2 + s]; }

// ---------- Interacción ----------
function nearestTalker() { let best = null, bd = 4.2; for (const n of NPCS) if (n.talk && !n.hidden) { const d = Math.hypot(n.x - player.x, n.y - player.y); if (d < bd) { bd = d; best = n; } } return best; }
function interact() { if (D.open) return nextLine(); const n = nearestTalker(); if (n) { n.face = Math.abs(player.x - n.x) > Math.abs(player.y - n.y) ? (player.x < n.x ? 1 : 2) : (player.y < n.y ? 3 : 0); n.talk(); } }
$('act').addEventListener('click', e => { e.stopPropagation(); interact(); });

// ---------- Dibujo del gladiador (perfil, armadura según tipo) ----------
const MET = '#c9ced6', MET2 = '#8d949e', BRZ = '#c99a3a', BRZ2 = '#8a6424', LTH = '#7a4f2a', LIN = '#efe6cf';
function limb(x1, y1, x2, y2, c, w) { ctx.lineCap = 'round'; ln(x1, y1, x2, y2, c, w); }
function leg(hx, hy, kx, ky, fx, fy, sk, g, back) {
  const c = back ? sh(sk, .82) : sk;
  limb(hx, hy, kx, ky, (g === 'thr' || g === 'hop') ? (back ? '#cfc6ae' : LIN) : c, .21);   // fasciae acolchadas en el muslo
  limb(kx, ky, fx, fy - .05, c, .18);
  const greave = g === 'thr' || g === 'hop' ? 2 : (g === 'mur' || g === 'sec') && !back ? 1 : 0;
  if (greave) limb(greave === 2 ? kx + (fx - kx) * -.15 : kx + (fx - kx) * .25, greave === 2 ? ky + (fy - ky) * -.15 : ky + (fy - ky) * .25, fx, fy - .12, back ? MET2 : BRZ, .22);
  fe(fx + .07, fy - .03, .16, .07, '#4a3320');
}
function helmet(g, hx, hy, crest) {
  if (g === 'sec') {   // casco liso de huevo con dos agujeros para los ojos
    fe(hx + .02, hy - .03, .25, .28, MET); fe(hx - .05, hy - .1, .12, .1, 'rgba(255,255,255,.45)');
    poly([hx - .22, hy - .18, hx - .05, hy - .34, hx + .12, hy - .3, hx + .14, hy - .24], MET2);
    fc(hx + .17, hy - .06, .035, '#111'); fc(hx + .11, hy - .06, .03, '#111'); return;
  }
  const dome = g === 'eq' ? BRZ : MET, brim = g === 'eq' ? BRZ2 : MET2;
  fe(hx, hy - .03, .24, .23, dome); fe(hx, hy + .1, .36, .07, brim);
  if (g !== 'eq') { fr(hx + .06, hy - .12, .17, .24, MET2); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) fc(hx + .1 + i * .05, hy - .08 + j * .055, .014, '#222'); }   // rejilla
  if (g === 'mur') poly([hx - .3, hy - .08, hx - .12, hy - .52, hx + .2, hy - .48, hx + .22, hy - .16], crest);   // cresta de pez
  if (g === 'thr') { poly([hx - .2, hy - .14, hx - .1, hy - .44, hx + .14, hy - .56, hx + .34, hy - .44, hx + .2, hy - .38, hx + .06, hy - .2], BRZ); fc(hx + .3, hy - .46, .025, '#111'); }   // grifo
  if (g === 'hop' || g === 'eq') { limb(hx - .12, hy - .2, hx - .28, hy - .7, '#f4f1ea', .06); limb(hx + .02, hy - .22, hx + .08, hy - .72, '#f4f1ea', .06); if (g === 'hop') poly([hx - .18, hy - .2, hx - .05, hy - .42, hx + .12, hy - .2], crest); }
}
function weapon(g, x, y, a) {
  const c = Math.cos(a), s = Math.sin(a);
  if (g === 'ret' || g === 'hop' || g === 'eq') {   // tridente o lanza
    const bx = x - c * .7, by = y - s * .7, tx = x + c * 1.45, ty = y + s * 1.45;
    limb(bx, by, tx, ty, '#6a4a2a', .07);
    if (g === 'ret') for (const o of [-.1, 0, .1]) limb(tx - s * o, ty + c * o, tx + c * .32 - s * o, ty + s * .32 + c * o, MET, .045);
    else poly([tx - s * .07, ty + c * .07, tx + c * .32, ty + s * .32, tx + s * .07, ty - c * .07], MET);
    return;
  }
  if (g === 'thr') {   // sica curva
    ctx.strokeStyle = MET; ctx.lineWidth = .075; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + c * .45 + s * .12, y + s * .45 - c * .12, x + c * .62 - s * .1, y + s * .62 + c * .1); ctx.stroke();
  } else limb(x, y, x + c * .58, y + s * .58, MET, .085);   // gladius
  limb(x - s * .08, y + c * .08, x + s * .08, y - c * .08, BRZ2, .05);
}
function shield(g, x, y, col, up) {
  if (g === 'mur' || g === 'sec') { fr(x - .09, y - .62 - up, .32, 1.02, col); ctx.strokeStyle = BRZ; ctx.lineWidth = .045; ctx.strokeRect(x - .09, y - .62 - up, .32, 1.02); fc(x + .07, y - .11 - up, .08, BRZ); limb(x + .07, y - .55 - up, x + .07, y + .32 - up, sh(col, .8), .03); }
  else if (g === 'thr') { fr(x - .06, y - .36 - up, .27, .5, col); ctx.strokeStyle = BRZ; ctx.lineWidth = .04; ctx.strokeRect(x - .06, y - .36 - up, .27, .5); }
  else if (g === 'hop') { fe(x + .05, y - .12 - up, .14, .36, BRZ); fe(x + .08, y - .12 - up, .07, .26, '#e0b552'); }
  else if (g === 'eq') { fe(x + .05, y - .1 - up, .14, .38, col); fc(x + .07, y - .1 - up, .05, BRZ); }
}
function drawGladiator(n) {
  const f = n.glad, g = f.g, o = n.o, sk = o.s || '#c68e5e', col = o.sc2 || '#a8261c', crest = '#b8352a';
  let m = f.mode;
  if (n.mv && (m === 'walk' || m === 'stop' || m === 'win')) m = 'walk';
  if (n.mv && m === 'walk') { if (n.face === 1) f.dir = -1; else if (n.face === 2) f.dir = 1; }
  const ph = n.ph, br = Math.sin(TM * 5 + n.id) * .02;
  let lean = 0, wa = .4, wd = -.55, ext = 0, shx = .1, shy = 0, up = 0, kneel = 0, stride = 0, dead = false, raise = false, win = false;
  const P = f.mt0 ? clamp(1 - f.mt / f.mt0, 0, 1) : 1;
  switch (m) {
    case 'walk': stride = Math.sin(ph * 5) * .25; wa = 1.1; wd = -1.3; shx = 0; break;
    case 'circle': case 'stop': stride = n.mv ? Math.sin(ph * 5) * .16 : .1; up = br; break;
    case 'wind': wa = .4 - P * 2.7; wd = -.55 - P * 1.6; lean = -.14 * P; shx = .16; stride = .1; break;
    case 'lunge': wa = -.06; wd = -.05; ext = 1; lean = .3; stride = .32; shx = 0; break;
    case 'rec': wa = .4 - .45 * (1 - P); wd = -.55 * P; ext = 1 - P; lean = .15 * (1 - P); break;
    case 'stun': lean = -.28; wa = 1.2; wd = .2; shx = -.2; shy = .12; break;
    case 'dodge': lean = -.2; kneel = .3; wa = .7; shx = .2; stride = .35; break;
    case 'bash': lean = .32; shx = .5; wa = .9; wd = -.9; stride = .32; break;
    case 'throw': wa = -1.4 - P * 2.6; wd = -1; lean = .12; break;
    case 'down': kneel = 1; lean = -.08; wa = 1; shx = -.05; break;
    case 'appeal': kneel = 1; lean = .18; wa = 1.35; wd = .6; raise = true; break;
    case 'win': win = true; wa = -2.2; wd = -1.7; up = Math.sin(TM * 6) * .03; break;
    case 'dead': dead = true; break;
  }
  if (f.blk > 0) { shx += .18; up += .1; }
  ctx.save(); ctx.translate(n.x, n.y);
  fe(0, .05, .7, .24, 'rgba(30,25,20,.3)');
  const S = 1.15; ctx.scale(f.dir * S, S);
  if (dead) { ctx.translate(-.1, -.2); ctx.rotate(-Math.PI / 2); }
  // escudo caído junto al que pide clemencia
  if ((m === 'appeal' || dead) && g !== 'ret') { ctx.save(); ctx.translate(.9, -.05); ctx.rotate(1.25); shield(g, 0, 0, col, 0); ctx.restore(); }
  const hipY = -(.98 - .42 * kneel) + up;
  // piernas
  if (kneel > .5) { leg(0, hipY, -.2, -.05, -.62, -.02, sk, g, true); leg(0, hipY, .34, hipY + .4, .36, 0, sk, g, false); }
  else { leg(0, hipY, -.16 - stride * .4, hipY + .48, -.3 - stride * .6, 0, sk, g, true); leg(0, hipY, .22 + stride * .5, hipY + .46, .3 + stride, 0, sk, g, false); }
  // subligaculum y balteus
  poly([-.24, hipY - .1, .24, hipY - .1, .14, hipY + .24, -.16, hipY + .2], g === 'eq' ? o.c : LIN);
  ctx.save(); ctx.translate(0, hipY); ctx.rotate(lean);
  // torso
  if (g === 'eq') { fe(0, -.34, .25, .36, o.c); fr(-.25, -.08, .5, .1, LTH); }
  else { fe(0, -.34, .23, .35, sk); fe(.06, -.42, .1, .12, sh(sk, .9)); fr(-.25, -.06, .5, .13, BRZ); fr(-.25, -.06, .5, .03, '#e0b552'); }
  if (g === 'ret') poly([.0, -.52, .12, -.98, .3, -.96, .2, -.46], MET);   // galerus en el hombro
  const sx = .02, sy = -.56;
  // cabeza + casco
  const hx = .04, hy = -.84;
  fc(hx, hy, .2, sk); if (g === 'ret') fe(hx - .03, hy - .1, .21, .14, '#2a1a10');
  helmet(g, hx, hy, crest);
  // brazo armado (manica) + arma
  const L = .48 + .24 * ext, wx = sx + Math.cos(wa) * L, wy = sy + Math.sin(wa) * L;
  limb(sx, sy, wx, wy, g === 'eq' || g === 'ret' ? sk : '#e6dfcc', .15);
  if (g !== 'eq' && g !== 'ret') { ctx.setLineDash([.06, .05]); limb(sx, sy, wx, wy, '#b8ae95', .15); ctx.setLineDash([]); }
  if (win) { limb(wx, wy, wx + .1, wy - .6, '#3f7a2a', .06); for (let i = 0; i < 4; i++) limb(wx + .05, wy - .2 - i * .12, wx + .25, wy - .3 - i * .12, '#4f9a33', .04); }
  else weapon(g, wx, wy, wd);
  fc(wx, wy, .08, sk);
  // brazo del escudo
  let bx, by;
  if (raise) { bx = sx + .2; by = sy - .5; limb(sx, sy, bx, by, sk, .14); limb(bx, by, bx + .02, by - .18, sk, .05); }   // el dedo en alto
  else if (win) { bx = sx - .25; by = sy - .55; limb(sx, sy, bx, by, sk, .14); }
  else {
    bx = sx + .32 + shx; by = sy + .3 + shy; limb(sx, sy, bx, by, sk, .14); fc(bx, by, .07, sk);
    if (g === 'ret') { if (f.net) { fc(bx, by + .1, .17, '#b9a27a'); ctx.strokeStyle = '#7a6440'; ctx.lineWidth = .02; for (let i = -1; i <= 1; i++) { ln(bx - .15, by + .1 + i * .07, bx + .15, by + .1 + i * .07, '#7a6440', .02); } } }
    else if (!dead && m !== 'appeal') shield(g, bx, by + .25, col, up * 2);
  }
  ctx.restore(); ctx.restore();
}

// ---------- Dibujo de efectos y barras ----------
function questGround() {   // manchas de sangre y redes en la arena (bajo los personajes)
  if (SCN !== INSIDE) return;
  for (const d of DEC) {
    ctx.globalAlpha = Math.min(1, d.a);
    if (d.net) for (let i = -2; i <= 2; i++) { ln(d.x - d.r, d.y + i * d.r / 3, d.x + d.r, d.y + i * d.r / 3, '#6b5a3a', .05); ln(d.x + i * d.r / 3, d.y - d.r * .7, d.x + i * d.r / 3, d.y + d.r * .7, '#6b5a3a', .05); }
    else fe(d.x, d.y, d.r, d.r * .55, '#7a1010');
  }
  ctx.globalAlpha = 1;
}
function bar(x, y, w, v, col) { fr(x - w / 2 - .05, y - .05, w + .1, .3, 'rgba(0,0,0,.7)'); fr(x - w / 2, y, w * clamp(v, 0, 1), .2, col); }
function outText(t, x, y, s, c) { ctx.font = `bold ${s}px Georgia,serif`; ctx.textAlign = 'center'; ctx.lineWidth = s * .22; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.strokeText(t, x, y); ctx.fillStyle = c; ctx.fillText(t, x, y); }
function questDraw() {
  if (SCN !== INSIDE) return;
  for (const p of FX) {
    ctx.globalAlpha = 1 - p.t / p.life;
    if (p.k === 'b') fc(p.x, p.y, .08, '#a01010'); else if (p.k === 's') fc(p.x, p.y, .06, '#fff2a0');
    else if (p.k === 'd') fc(p.x, p.y, p.r * (1 + p.t), 'rgba(200,170,120,.45)');
    else outText(p.txt, p.x, p.y, .6, p.col);
  }
  for (const s of SH) { ctx.globalAlpha = Math.max(0, Math.min(1, (s.life - s.t) * 2, s.t * 6)); outText(s.txt, s.x, s.y - s.t * .6, .75, '#fff'); }
  ctx.globalAlpha = 1;
  const F = FIGHT; if (!F || F.phase === 'enter') return;
  for (const f of [F.A, F.B]) {
    if (f.n.hidden) continue; const x = f.n.x, y = f.n.y - 3.4;
    outText(f.name, x, y - .15, .5, '#fff');
    bar(x, y, 2.2, f.hp / f.max, f.hp / f.max > .5 ? '#5fd35f' : f.hp / f.max > .25 ? '#f0c030' : '#e04030');
    fr(x - 1.1, y + .3, 2.2 * clamp(f.st / 100, 0, 1), .08, '#7fc4ff');
    if (f.netT > 0) { ctx.globalAlpha = .85; for (let i = -2; i <= 2; i++) { ln(x - .8, f.n.y - 1.1 + i * .3, x + .8, f.n.y - 1.1 + i * .3, '#6b5a3a', .05); ln(x + i * .35, f.n.y - 1.8, x + i * .35, f.n.y - .4, '#6b5a3a', .05); } ctx.globalAlpha = 1; }
  }
}
