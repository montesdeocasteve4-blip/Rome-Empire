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
  if (FIGHT) return talkSeq([[who, 'Ya hay un espectáculo en la arena.']]);
  const sl = R.filter(r => r.kind === 'slave' && !r.busy && !r.away);
  showLine(who, '¿Qué espectáculo preparamos?', [
    { t: sl.length >= 2 ? `⚔ Esclavo contra esclavo: ${sl[0].name} y ${sl[1].name} (tuyos)` : sl.length ? `⚔ Esclavo contra esclavo: ${sl[0].name} (tuyo) y otro` : '⚔ Esclavo contra esclavo', f: () => startShow('duel', [['sla'], ['sla']], false, [[sl[0]], [sl[1]]]) },
    { t: '🦁 Venatio: cazadores contra fieras', f: () => showLine(who, '¿Qué fiera sube del hipogeo?', [
      { t: 'León contra dos cazadores', f: () => startShow('hunt', [['ven', 'ven'], ['lion']]) },
      { t: 'Oso contra dos cazadores', f: () => startShow('hunt', [['ven', 'ven'], ['bear']]) },
      { t: 'Toro contra un cazador', f: () => startShow('hunt', [['ven'], ['bull']]) },
      { t: 'Dos leones contra tres cazadores', f: () => startShow('hunt', [['ven', 'ven', 'ven'], ['lion', 'lion']]) },
    ]) },
    { t: 'Nada por ahora', f: () => {} },
  ]);
}

// ---------- Unidades ----------
Object.assign(ST, {
  ven: { hp: 85, atk: 11, def: 0, spd: 3.7, rch: 2.3 },
  lion: { hp: 230, atk: 16, def: 0, spd: 5, rch: 1.7, beast: 'León' },
  bear: { hp: 320, atk: 20, def: 0, spd: 3.2, rch: 2, beast: 'Oso' },
  bull: { hp: 250, atk: 21, def: 0, spd: 4.3, rch: 1.9, beast: 'Toro' },
});
GT.ven = 'Venator'; GT.sla = 'Esclavo'; ST.sla = { hp: 90, atk: 11, def: 0, spd: 3.2, rch: 1.6 };
const FC = () => ({ x: AC.x, y: AC.y + 9 });   // centro del espectáculo, frente al pulvinar
const setM = (f, m, t) => { f.mode = m; f.mt = t; f.mt0 = t; };
const tick = (f, dt) => (f.mt -= dt) <= 0;
const BEASTS = [];
function mkUnit(g, team, x, y, name, rec) {
  let s = ST[g]; const beast = !!s.beast;
  if (rec) { const b = recStats(rec); s = { ...s, hp: b.hp / 1.35, atk: b.atk, spd: b.spd, def: b.def }; name = rec.name; rec.away = true; if (rec.n) rec.n.hidden = true; }
  const look = beast ? {} : g === 'sla' ? { ...L.base(), k: 'tunic', c: rec ? rec.n.o.c : rpick(['#8b6a45', '#a07a50', '#7a6a58']), item: 'sword' } : g === 'ven' ? { ...L.base(), k: 'tunic', c: '#a8743a' } : L.gladiator(g);
  const n = spawn(look, x, y, { face: team ? 1 : 2, name: beast ? s.beast : name + ' (' + GT[g] + ')', pspd: 4.5 });
  const f = { n, g, team, beast, name: beast ? s.beast : name, s, hp: s.hp * (beast ? 1 : 1.35), max: s.hp * (beast ? 1 : 1.35), st: 100, cd: rr(.8, 1.6), mode: 'walk', mt: 0, mt0: 1, dir: team ? -1 : 1, orb: Math.random() < .5 ? 1 : -1, net: g === 'ret', netT: 0, kx: 0, ky: 0, dealt: 0, heavy: false, combo: false, out: false, rise: 0, beard: Math.random() < .5, hair: rpick(['#2a1d14', '#3b2a1a', '#5a3a20', '#1a1410']) };
  f.rec = rec; n.glad = f; return f;
}
function startShow(type, teams, mounted, recs) {
  const c = FC(), nm = shuffle(NAMES); let ni = 0;
  Q.watch = true;
  goScene(INSIDE, AC.x - 2, AC.y + 29.5, 3);   // se mira desde el podio, junto al pulvinar
  setTimeout(() => {
    const U = [];
    teams.forEach((tm, ti) => tm.forEach((g, i) => {
      const k = tm.length, oy = (i - (k - 1) / 2) * 3.2;
      if (ST[g].beast) {   // la fiera sube por una trampilla del hipogeo
        const f = mkUnit(g, ti, c.x + 6 + i * 2, c.y - 2 + i * 4); f.rise = 1; f.hatch = [f.n.x, f.n.y]; setM(f, 'stop', 0); f.dir = -1; BEASTS.push(f); U.push(f); return;
      }
      const f = mkUnit(g, ti, c.x - 13 + ti * 1.2, c.y + oy * .5 + ti * .8, nm[ni++], recs && recs[ti] && recs[ti][i]); U.push(f);
      if (mounted) { f.mounted = true; f.n.pspd = 7; }
      const dx = type === 'hunt' ? -5 : ti ? 3 + (mounted ? 3 : 0) : -3 - (mounted ? 3 : 0);
      moveTo(f.n, [[c.x + dx, c.y + oy]], () => setM(f, 'stop', 0), ti ? 1 : 2);
    }));
    FIGHT = { type, U, t: 0, phase: 'enter', amb: 2, c, mt: mounted ? 25 : 0 };
    const T0 = U.filter(u => !u.team), T1 = U.filter(u => u.team); T0.forEach((u, i) => { u.tg = T1[i % T1.length]; }); T1.forEach((u, i) => { u.tg = T0[i % T0.length]; });
    NPC_REF.pspd = 4; moveTo(NPC_REF, [[c.x, c.y - (type === 'hunt' ? 14 : 8)]], null, 0);
    HAREN.forEach((h, i) => { h.pspd = 3; moveTo(h, [[AC.x - 30 + i * 30, AC.y - ARY + 3]], null, 0); });
    SFX.tuba(); SFX.cheer(1);
    toast(type === 'hunt' ? '🦁 ¡Venatio! Suben las fieras' : type === 'group' ? `👥 Catervarii: ${teams[0].length} contra ${teams[1].length}` : mounted ? '🐎 Equites: empiezan a caballo' : `🎺 ${U[0].name} (${GT[U[0].g]}) contra ${U[1].name} (${GT[U[1].g]})`);
  }, 450);
}

// ---------- Efectos (pocos y sobrios) ----------
function shout(list, k = 1) { for (let i = 0; i < k; i++) { const th = rr(0, Math.PI * 2), rx = ARX + rr(2, 7), ry = ARY + rr(2, 7); SH.push({ x: AC.x + Math.cos(th) * rx, y: AC.y + Math.sin(th) * ry, txt: rpick(list), t: 0, life: rr(1.4, 2.2) }); } if (SH.length > 30) SH.splice(0, SH.length - 30); }
function blood(x, y, k) { for (let i = 0; i < k; i++) FX.push({ k: 'b', x, y: y - 1.1, vx: rr(-2.5, 2.5), vy: rr(-2.5, .5), t: 0, life: rr(.35, .6) }); DEC.push({ x: x + rr(-.5, .5), y: y + rr(-.2, .3), r: rr(.12, .25) * (k > 5 ? 1.5 : 1), a: .85 }); }
function sparks(x, y) { for (let i = 0; i < 6; i++) FX.push({ k: 's', x, y, vx: rr(-4, 4), vy: rr(-4, 1.5), t: 0, life: rr(.12, .28) }); }
function dust(x, y) { for (let i = 0; i < 3; i++) FX.push({ k: 'd', x: x + rr(-.4, .4), y, vx: rr(-1, 1), vy: rr(-.5, 0), t: 0, life: rr(.4, .7), r: rr(.2, .35) }); }
function ftxt(x, y, txt, col) { FX.push({ k: 't', x, y, txt, col, vx: 0, vy: -1.2, t: 0, life: .9 }); }

// ---------- Lógica del combate ----------
function inArena(n) { const dx = (n.x - AC.x) / (ARX - 2), dy = (n.y - AC.y) / (ARY - 2), d = Math.hypot(dx, dy); if (d > 1) { n.x = AC.x + dx / d * (ARX - 2); n.y = AC.y + dy / d * (ARY - 2); } }
function faceTo(n, dx, dy) { n.face = Math.abs(dx) > Math.abs(dy) * .7 ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0); }
function stepUnit(f, dt) {
  const F = FIGHT, n = f.n; if (f.out) { if (f.mode !== 'stagger') n.mv = 0; return; }
  if (f.mode === 'held') {   // atrapado por el oso
    const b = f.grab; if (!b || b.out || b.mode !== 'hug') { f.grab = null; setM(f, 'down', 1); return; }
    n.x = b.n.x + b.dir * 1.15; n.y = b.n.y + .1; f.dir = -b.dir; n.mv = 0; f.hp -= 7 * dt; if (f.hp <= 0) knock(f, b); return;
  }
  if (f.noSpear > 0 && (f.noSpear -= dt) <= 0) ftxt(n.x, n.y - 3, 'Nueva lanza', '#fff');
  let o = f.tg;
  if (!o || o.out || Math.random() < dt * .08) { let bd = 1e9; o = null; for (const u of F.U) if (u.team !== f.team && !u.out) { const d = Math.hypot(u.n.x - n.x, u.n.y - n.y); if (d < bd) { bd = d; o = u; } } f.tg = o; }
  if (!o) { n.mv = 0; return; }
  const dx = o.n.x - n.x, dy = o.n.y - n.y, d = Math.hypot(dx, dy) || .01, ux = dx / d, uy = dy / d;
  const spd = f.mounted ? 6.5 : f.s.spd, rch = f.noSpear > 0 ? 1.1 : f.mounted ? 2.5 : f.s.rch;
  if (Math.abs(dx) > .2 && f.mode !== 'lunge') f.dir = dx > 0 ? 1 : -1;
  if (f.netT > 0) f.netT -= dt;
  let vx = 0, vy = 0;
  switch (f.mode) {
    case 'circle': {
      f.st = Math.min(100, f.st + 14 * dt);
      if (f.disarmed) {   // corre a recoger su arma
        const wx = f.disarmed.x - n.x, wy = f.disarmed.y - n.y, wdd = Math.hypot(wx, wy);
        if (wdd < .7) { f.disarmed = null; ftxt(n.x, n.y - 3, 'Recupera el arma', '#fff'); shout(['¡Io!'], 2); } else { vx = wx / wdd * spd * 1.15; vy = wy / wdd * spd * 1.15; f.dir = wx > 0 ? 1 : -1; }
        break;
      }
      const want = f.beast ? (f.cd > .6 ? 4 : rch) : rch + (f.mounted ? 1.5 : .7) + (o.beast ? .6 : 0);
      const rad = clamp((d - want) * 1.8, -1, 1), sp = spd * (.45 + .55 * f.st / 100) * (f.netT > 0 ? .3 : 1), orb = f.mounted || f.beast ? .9 : .55;
      if (Math.random() < dt * .5) f.orb *= -1;
      vx = (ux * rad - uy * f.orb * orb) * sp + (F.c.x - n.x) * .08; vy = (uy * rad + ux * f.orb * orb) * sp * .7 + (F.c.y - n.y) * .15;
      if (o.mode === 'wind' && !f.react && d < (o.mounted ? 2.5 : o.s.rch) + (o.beast ? 5 : 2.6)) {   // esquiva cuando el rival carga
        f.react = true;
        if (!f.beast && !f.mounted && (f.s.spd >= 3.1 || o.beast) && f.st > 20 && f.netT <= 0 && Math.random() < (o.beast ? .55 : .4)) { setM(f, 'dodge', .32); f.dv = [-uy * f.orb * 7 - ux * 2.5, (ux * f.orb * 7 - uy * 2.5) * .7]; f.st -= 10; break; }
      }
      if (o.mode !== 'wind') f.react = false;
      f.cd -= dt;
      if (f.cd <= 0 && f.netT <= 0) {
        if (f.beast) { if (d < 7) { if (Math.random() < .35) { setM(f, 'roar', .9); SFX.roar(f.g !== 'lion'); F.shake = .25; ftxt(n.x, n.y - 2.6, '¡GRRR!', '#ffd27a'); shout(['¡Ohh!', '¡Cave!'], 4); } else setM(f, 'wind', f.g === 'bull' ? .7 : .45); } else f.cd = .3; }
        else if (f.net && d > 2 && d < 5.5 && Math.random() < .5) setM(f, 'throw', .6);
        else if (!f.mounted && f.s.def >= .5 && !o.beast && d < 1.9 && f.st > 30 && Math.random() < .35) setM(f, 'bash', .32);
        else if (f.st > 20 && d < rch + 2.6) { f.heavy = !f.mounted && Math.random() < .25; setM(f, 'wind', f.heavy ? .6 : .3); }
        else f.cd = .3;
      }
      break;
    }
    case 'wind': if (tick(f, dt)) setM(f, 'lunge', f.beast ? .45 : f.mounted ? .3 : .16); break;
    case 'lunge': {
      const ls = f.beast ? (f.g === 'bull' ? 14 : 12) : f.mounted ? 13 : 11;
      if (d > rch * .75) { vx = ux * ls; vy = uy * ls; } else f.mt = Math.min(f.mt, .02);
      if (tick(f, dt)) {
        strike(f, o, d, ux, uy, rch); if (!FIGHT || F.phase !== 'fight') return; if (f.mode === 'hug') break;
        f.st -= f.heavy ? 30 : 20; f.heavy = false;
        if (f.combo) { f.combo = false; setM(f, 'wind', .14); } else { setM(f, 'rec', f.beast ? .6 : .4); f.cd = f.beast ? rr(1, 2.2) : rr(.35, 1) * (f.s.spd > 3 ? .8 : 1); }
      }
      break;
    }
    case 'rec': vx = -ux * 1.3; vy = -uy * 1.3; if (tick(f, dt)) setM(f, 'circle', 0); break;
    case 'stun': if (tick(f, dt)) setM(f, 'circle', 0); break;
    case 'roar': if (tick(f, dt)) setM(f, 'wind', .35); break;
    case 'hug': if (tick(f, dt)) release(f); break;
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
        SFX.whoosh(true); if (Math.random() < .5 && d < 5.5) { o.netT = 2.4; setM(o, 'stun', .6); ftxt(o.n.x, o.n.y - 2.9, '¡Red!', '#fff'); shout(['¡Retia!', '¡Ure!'], 4); }
        else { DEC.push({ x: o.n.x + ux * 1.5, y: o.n.y + uy * 1.5, r: .6, a: .6, net: 1 }); shout(['¡Ohh!'], 3); }
      }
      break;
    default: n.mv = 0; return;
  }
  for (const u of F.U) if (u !== f && !u.out) { const ex = n.x - u.n.x, ey = n.y - u.n.y, e = Math.hypot(ex, ey), r = f.beast || u.beast || f.mounted ? 2 : 1.6; if (e < r && e > .01) { vx += ex / e * (r - e) * 5; vy += ey / e * (r - e) * 5; } }
  vx += f.kx; vy += f.ky; f.kx *= Math.pow(.02, dt); f.ky *= Math.pow(.02, dt);
  n.x += vx * dt; n.y += vy * dt; inArena(n);
  const sp2 = Math.hypot(vx, vy); n.mv = sp2 > .3 ? 1 : 0; n.ph += dt * (2 + sp2 * 1.2);
  if ((f.mode === 'lunge' || f.mode === 'dodge') && Math.random() < dt * 15) dust(n.x, n.y);
}
function strike(f, o, d, ux, uy, rch) {
  const F = FIGHT, hx = (f.n.x + o.n.x) / 2, hy = (f.n.y + o.n.y) / 2 - 1.2;
  if (d > rch + .6 || o.mode === 'dodge') { dust(o.n.x, o.n.y); SFX.whoosh(f.beast); return; }
  if (o.mode === 'lunge' && !f.beast && !o.beast) {   // choque de armas
    sparks(hx, hy); SFX.clang(); setM(o, 'rec', .45); f.kx = -ux * 4; f.ky = -uy * 4; o.kx = ux * 4; o.ky = uy * 4; F.shake = .15; shout(['¡Euge!'], 2); return;
  }
  const canBlock = !o.beast && o.s.def > 0 && ['circle', 'rec', 'wind'].includes(o.mode) && o.netT <= 0;
  if (canBlock && Math.random() < o.s.def * (.35 + .65 * o.st / 100) * (f.heavy || f.beast ? .6 : 1)) {
    sparks(hx, hy); SFX.block(); if (f.heavy || f.beast) SFX.clang(); o.st -= f.heavy || f.beast ? 28 : 14; o.blk = .25; o.kx = ux * (f.beast ? 6 : f.heavy ? 4 : 2); o.ky = uy * (f.beast ? 6 : f.heavy ? 4 : 2);
    if (o.st < 8) { setM(o, 'stun', .5); shout(['¡Ohh!'], 2); } else if (Math.random() < .25) shout(['¡Scutum!', '¡Habe!'], 2);
    return;
  }
  const down = o.mode === 'down', crit = Math.random() < .12 + (o.mode === 'hug' ? .25 : 0) + (o.netT > 0 ? .25 : 0) + (down ? .3 : 0) + (f.heavy ? .15 : 0);
  const dmg = Math.round(f.s.atk * rr(.75, 1.25) * (f.heavy ? 1.5 : 1) * (down ? 1.3 : 1) * (crit ? 1.6 : 1));
  o.hp -= dmg; f.dealt += dmg; blood(o.n.x, o.n.y, crit ? 7 : 3);
  (o.wounds = o.wounds || []).push(o.beast ? [rr(-.7, .6), rr(-.2, .2)] : [rr(-.15, .2), rr(-.55, -.1)]);
  if (f.beast) FX.push({ k: 'c', x: o.n.x, y: o.n.y - 1.1, vx: 0, vy: 0, t: 0, life: .25, dir: f.dir });   // zarpazo
  if (o.beast && f.g === 'ven' && !(f.noSpear > 0) && Math.random() < .3) { (o.stuck = o.stuck || []).push([rr(-.5, .4), rr(-.35, -.1), rr(-2.6, -1.9)]); f.noSpear = 6; ftxt(f.n.x, f.n.y - 3, 'La lanza queda clavada', '#fff'); }
  if (o.mode === 'hug' && Math.random() < .4) { release(o); shout(['¡Euge!'], 4); }
  if (crit && !f.beast && !o.beast && !o.disarmed && Math.random() < .3) { const a = rr(0, 6.28); o.disarmed = { x: o.n.x + Math.cos(a) * rr(2.5, 4), y: o.n.y + Math.sin(a) * rr(1.5, 3) }; ftxt(o.n.x, o.n.y - 3.3, '¡Desarmado!', '#ffe08a'); shout(['¡Ohh!', '¡Iugula!'], 6); }
  if (crit) F.slow = .3;
  if (f.g === 'bear' && !o.beast && o.mode !== 'down' && o.hp > 0 && Math.random() < .35) { setM(f, 'hug', 2.4); setM(o, 'held', 9); o.grab = f; o.kx = o.ky = 0; ftxt(o.n.x, o.n.y - 3, '¡Lo atrapa!', '#ffd27a'); shout(['¡Ohh!', '¡Cave!'], 8); F.slow = .4; return knock(o, f); }
  const kb = f.g === 'bull' ? 9 : crit ? 6 : 3.5; o.kx = ux * kb; o.ky = uy * kb;
  if (!o.beast && !down && (crit || f.g === 'bull') && Math.random() < (f.beast ? .6 : .4)) { setM(o, 'down', 1.2); shout(['¡Hoc habet!', '¡Ohh!'], 6); }
  else if (!down) setM(o, 'stun', o.beast ? .25 : crit ? .55 : .3);
  SFX.hit(crit || f.beast); if (f.beast) SFX.whoosh(true); SFX.cheer(crit ? .9 : .35);
  ftxt(o.n.x, o.n.y - 2.9, '-' + dmg, crit ? '#ff5040' : '#ffd0c0'); F.shake = crit ? .3 : .12;
  shout(crit ? ['¡Hoc habet!', '¡Habet!'] : f.beast ? ['¡Ohh!', '¡Cave!'] : ['¡Verbera!', '¡Ure!', '¡' + f.name + '!'], crit ? 6 : 2);
  if (!f.heavy && !f.beast && f.st > 35 && Math.random() < .4) f.combo = true;
  knock(o, f);
}
function release(b) { const o = FIGHT && FIGHT.U.find(u => u.grab === b && u.mode === 'held'); setM(b, 'rec', .6); if (o) { o.grab = null; o.kx = b.dir * 8; o.ky = rr(-2, 2); setM(o, 'down', 1.4); dust(o.n.x, o.n.y); } }
function knock(o, f) {   // sin rendiciones: se lucha hasta caer
  const F = FIGHT; if (o.hp > 0) return;
  o.hp = 0; o.out = true; o.grab = null; o.n.mv = 0; F.slow = .6; SFX.fall(); SFX.cheer(1);
  if (o.beast) { setM(o, 'stagger', 1.4); blood(o.n.x, o.n.y, 8); shout(['¡Io!', '¡Euge!', '¡Feri!'], 10); return checkEnd(); }   // la fiera se tambalea y cae
  if (o.n.beh === 'path') o.n.beh = 'stand';
  setM(o, 'dead', 0); blood(o.n.x, o.n.y, 8); DEC.push({ x: o.n.x, y: o.n.y, r: .8, a: .9 }); F.shake = .35;
  shout(['¡Habet!', '¡Hoc habet!', '¡Ohh!'], 10); carryOut(o, 1500);
  checkEnd();
}
function rosterBack(F, wt) {   // los esclavos de tu escuela vuelven al Ludus (o mueren)
  for (const u of F.U) { const r = u.rec; if (!r) continue; r.away = false;
    if (u.out && u.hp <= 0) { R.splice(R.indexOf(r), 1); r.n.hidden = true; toast(`☠ ${r.name} ha muerto en la arena`); }
    else { r.n.hidden = false; if (u.team === wt) { r.wins++; r.xp += 2; r.lvl = 1 + Math.floor(r.xp / 3); toast(`🌿 ${r.name} gana y sube de nivel (${r.lvl})`); } }
  }
}
function stopAll() { const F = FIGHT; F.phase = 'end'; for (const u of F.U) { if (u.n.beh !== 'path') { u.n.beh = 'stand'; u.n.mv = 0; } u.kx = u.ky = 0; if (!u.out) setM(u, 'stop', 0); } }
function checkEnd() {
  const F = FIGHT, alive = [0, 1].map(t => F.U.filter(u => u.team === t && !u.out).length);
  if (alive[0] && alive[1]) return;
  const wt = alive[0] ? 0 : 1, wins = F.U.filter(u => u.team === wt), los = F.U.filter(u => u.team !== wt);
  stopAll();
  if (F.type === 'hunt') return huntEnd(wt);
  finishShow(F.U, 6); Q.wave = 3; SFX.cheer(1.3); rosterBack(F, wt);
  wins.forEach(w => Q.wins[w.name] = (Q.wins[w.name] || 0) + 1);
  toast(`🌿 Vence${wins.filter(w => !w.out).length > 1 ? 'n' : ''} ${wins.filter(w => !w.out).map(w => w.name).join(' y ')}`); shout(['¡Io!', '¡Euge!'], 12);
  celebrate(wins, true); sweep(8000);
}
function exitWest(f) { f.n.pspd = 3.2; setM(f, 'walk', 0); moveTo(f.n, [[AC.x - ARX + 1, AC.y], [AC.x - AOX + 6, AC.y]], m => { m.hidden = true; }); }
function carryOut(f, k = 0) {   // libitinarios: retiran el cuerpo por la Porta Libitinensis (este)
  if (f.carried) return; f.carried = true;
  setTimeout(() => {
    const n = f.n, g1 = spawn({ ...L.slave(), c: '#3a3a40' }, AC.x + ARX - 1, AC.y - .8, { pspd: 3 }), g2 = spawn({ ...L.slave(), c: '#3a3a40' }, AC.x + ARX - 1, AC.y + .8, { pspd: 3 });
    moveTo(g1, [[n.x + 1, n.y - .5]], null, 1); moveTo(g2, [[n.x + 1, n.y + .6]], () => setTimeout(() => {
      g1.act = g2.act = 'carry'; n.beh = 'follow'; n.leader = g2; n.dx = -1; n.dy = -.5; n.speed = 3; n.ghost = true;
      const out = [[AC.x + ARX - 1, AC.y], [AC.x + AOX - 6, AC.y]];
      moveTo(g1, out.map(p => [p[0], p[1] - .8])); moveTo(g2, out, () => { g1.hidden = g2.hidden = n.hidden = true; });
    }, 600));
  }, k);
}
function finishShow(us, t) { FIGHT = null; Q.after = { us: us.map(u => u.n), t }; NPC_REF.pspd = 3; moveTo(NPC_REF, [[AC.x + 3, AC.y + 9]], null, 0); }
function celebrate(wins, palm) { wins.forEach(w => { if (w.out) return exitWest(w); setM(w, 'win', 0); w.palm = palm; setTimeout(() => exitWest(w), 1800); }); }
function huntEnd(wt) {
  const F = FIGHT, hunters = F.U.filter(u => !u.beast), beasts = F.U.filter(u => u.beast);
  finishShow(F.U, 6); SFX.cheer(1.3);
  hunters.filter(u => u.out).forEach((u, i) => carryOut(u, 600 + i * 400));
  if (wt === 0) { toast('🦁 ¡Las fieras han caído!'); shout(['¡Io!', '¡Euge!'], 12); celebrate(hunters, false); beasts.forEach((b, i) => carryOut(b, 1500 + i * 500)); }
  else { toast('Los bestiarios devuelven la fiera al hipogeo'); shout(['¡Ohh!', '¡Buuu!'], 8); beasts.filter(b => !b.out).forEach(b => { setM(b, 'walk', 0); b.n.pspd = 2.5; moveTo(b.n, [b.hatch], () => { b.sink = true; setM(b, 'stop', 0); }); }); beasts.filter(b => b.out).forEach((b, i) => carryOut(b, 1500 + i * 500)); }
  sweep(8000);
}
function sweep(ms) {   // los harenarii rastrillan la arena
  setTimeout(() => { const c = FC(); HAREN.forEach(h => { h.beh = 'wander'; h.tx = null; h.rect = [c.x - 8, c.y - 4, 16, 8]; }); }, ms);
  setTimeout(() => { if (!FIGHT) HAREN.forEach(h => { h.rect = [AC.x - 30, AC.y - 16, 60, 32]; h.act = null; }); }, ms + 25000);
}
function dismount(F) {
  F.mt = 0; toast('🐎 Desmontan: siguen a pie con la espada'); shout(['¡Io!', '¡Pugna!'], 5);
  for (const u of F.U) if (u.mounted) {
    u.mounted = false; setM(u, 'stun', .7);
    const h = spawn({}, u.n.x, u.n.y, { kind: 'animal', an: 'horse', pspd: 6, face: u.dir > 0 ? 2 : 1 });
    moveTo(h, [[AC.x - ARX + 1, AC.y], [AC.x - AOX + 6, AC.y]], m => m.hidden = true);
  }
}
function fightUpdate(dt) {
  if (FIGHT && FIGHT.slow > 0) { FIGHT.slow -= dt; dt *= .3; }   // cámara lenta en los golpes clave
  if (Q.wave > 0) Q.wave -= dt;
  for (let i = FX.length - 1; i >= 0; i--) { const p = FX[i]; p.t += dt; if (p.t > p.life) { FX.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 'b') p.vy += 9 * dt; }
  for (let i = SH.length - 1; i >= 0; i--) { SH[i].t += dt; if (SH[i].t > SH[i].life) SH.splice(i, 1); }
  for (let i = DEC.length - 1; i >= 0; i--) { const d = DEC[i]; d.a -= dt * .004; if (!FIGHT) for (const h of HAREN) if (Math.abs(h.x - d.x) < 1.6 && Math.abs(h.y - d.y) < 1.2) { d.a -= dt * .35; h.act = 'stir'; } if (d.a <= 0) DEC.splice(i, 1); }
  for (let i = BEASTS.length - 1; i >= 0; i--) { const b = BEASTS[i];
    if (b.mode === 'stagger') { b.n.x += b.dir * .5 * dt; b.n.ph += dt * 2; b.n.mv = 1; if ((b.mt -= dt) <= 0) { setM(b, 'dead', 0); b.n.mv = 0; dust(b.n.x, b.n.y); dust(b.n.x + 1, b.n.y); DEC.push({ x: b.n.x, y: b.n.y + .1, r: 1.1, a: .9 }); if (FIGHT) FIGHT.shake = .4; shout(['¡Io!', '¡Euge!'], 8); } }
    if (!b.out && b.hp < b.max * .5 && b.n.mv && Math.random() < dt * 2) DEC.push({ x: b.n.x + rr(-.3, .3), y: b.n.y + rr(-.1, .2), r: rr(.08, .15), a: .8 });   // rastro de sangre
 if (b.sink) { b.rise = Math.min(1, b.rise + dt * .7); if (b.rise >= 1) { b.n.hidden = true; b.sink = false; } } else if (b.rise > 0) b.rise = Math.max(0, b.rise - dt * .7); if (b.n.hidden) BEASTS.splice(i, 1); }
  if (Q.after) Q.after.t -= dt;
  if (SCN !== INSIDE && INSIDE.NPCS) for (const n of INSIDE.NPCS) if (n.beh === 'path' || n.beh === 'follow') stepNpc(n, dt);   // fuera del Coliseo lo de dentro sigue
  SFX.crowd(SCN === INSIDE ? (FIGHT ? .09 : .035) : 0);
  const F = FIGHT; if (!F) return;
  F.t += dt; if (F.shake) F.shake = Math.max(0, F.shake - dt);
  for (const x of F.U) if (x.blk > 0) x.blk -= dt;
  if (F.phase === 'enter') {
    if (F.U.every(u => u.mode === 'stop' && !(u.rise > 0))) { F.phase = 'fight'; for (const u of F.U) { setM(u, 'circle', 0); u.n.beh = 'fight'; } shout(F.type === 'hunt' ? ['¡Io!', '¡Venatio!'] : ['¡Pugna!', '¡Ave!', '¡Io!'], 6); }
    return;
  }
  if (F.phase !== 'fight') return;
  for (const u of F.U) { stepUnit(u, dt); if (!FIGHT || F.phase !== 'fight') return; }
  if (F.mt > 0) { F.mt -= dt; if (F.mt <= 0 || F.U.some(u => u.hp < u.max * .5)) dismount(F); }
  // el árbitro (summa rudis) vigila a distancia, sin estorbar
  if (F.type !== 'hunt') {
    const act = F.U.filter(u => !u.out), mx = act.reduce((a, u) => a + u.n.x, 0) / act.length, my = Math.min(...act.map(u => u.n.y)) - 6.5, r = NPC_REF; r.beh = 'stand';
    const ddx = mx - r.x, ddy = my - r.y, dd = Math.hypot(ddx, ddy);
    if (dd > 1.5) { const s = Math.min(dd, 4) * 1.2; r.x += ddx / dd * s * dt; r.y += ddy / dd * s * dt; r.mv = 1; r.ph += dt * 5; faceTo(r, ddx, ddy); } else { r.mv = 0; r.face = 0; }
  }
  F.amb -= dt; if (F.amb <= 0) { F.amb = rr(1, 2.5); shout(F.type === 'hunt' ? ['¡Feri!', '¡Cave!', '¡Io!', '¡Venator!'] : [...F.U.map(u => '¡' + u.name + '!'), '¡Verbera!', '¡Iugula!', '¡Scutarii!', '¡Parmularii!'], 2); }
  if (F.t > (F.type === 'hunt' ? 150 : 150)) {   // agotamiento
    stopAll();
    if (F.type === 'hunt') return huntEnd(1);
    rosterBack(F, -1); toast('Stantes missi: empate, todos salen de pie'); shout(['¡Io!', '¡Euge!'], 10); finishShow(F.U, 3); celebrate(F.U.map(u => (u.out = false, u)), false); sweep(4000);
  }
}
// cámara: sigue la acción mientras estás mirando (al moverte la sueltas)
function camFocus() {
  if (SCN !== INSIDE || !Q.watch) return null;
  const F = FIGHT, list = F ? (F.phase === 'enter' && F.type !== 'hunt' ? null : F.U.filter(u => !u.out || F.phase !== 'fight').map(u => u.n)) : Q.after && Q.after.t > 0 ? Q.after.us.filter(n => !n.hidden) : null;
  if (!list || !list.length) return null;
  const s = F && F.shake ? rr(-.12, .12) : 0;
  return [list.reduce((a, n) => a + n.x, 0) / list.length + s, list.reduce((a, n) => a + n.y, 0) / list.length - .5 + s];
}

// ---------- Interacción ----------
function nearestTalker() { let best = null, bd = 4.2; for (const n of NPCS) if (n.talk && !n.hidden) { const d = Math.hypot(n.x - player.x, n.y - player.y); if (d < bd) { bd = d; best = n; } } return best; }
function interact() { if (D.open) return nextLine(); const n = nearestTalker(); if (n) { n.face = Math.abs(player.x - n.x) > Math.abs(player.y - n.y) ? (player.x < n.x ? 1 : 2) : (player.y < n.y ? 3 : 0); n.talk(); } }
$('act').addEventListener('click', e => { e.stopPropagation(); interact(); });

// ---------- Dibujo del gladiador (perfil, mismo estilo que los romanos del mapa) ----------
const MET = '#c9ced6', MET2 = '#8d949e', BRZ = '#c99a3a', BRZ2 = '#8a6424', LTH = '#7a4f2a', LIN = '#efe6cf';
function limb(x1, y1, x2, y2, c, w) { ctx.lineCap = 'round'; ln(x1, y1, x2, y2, c, w); }
function leg(hx, hy, kx, ky, fx, fy, sk, g, back) {
  const c = back ? sh(sk, .85) : sk, pad = g === 'thr' || g === 'hop';
  limb(hx, hy, kx, ky, pad ? (back ? '#d6cdb4' : LIN) : g === 'ven' ? sh('#a8743a', back ? .8 : 1) : c, .24);
  limb(kx, ky, fx, fy - .06, c, .2);
  if (g === 'ven') limb(kx, ky + .05, fx, fy - .1, back ? '#b9ad8e' : '#d9cfb2', .21);   // vendas de cuero
  const gr = pad ? 2 : (g === 'mur' || g === 'sec') && !back ? 1 : 0;
  if (gr) limb(gr === 2 ? kx - (fx - kx) * .1 : kx + (fx - kx) * .2, gr === 2 ? ky - (fy - ky) * .1 : ky + (fy - ky) * .2, fx, fy - .14, back ? BRZ2 : BRZ, .25);   // grebas
  fe(fx + .09, fy - .04, .18, .08, '#4a3320');
}
function head(f, hx, hy) {
  const g = f.g === 'sla' ? 'ven' : f.g, sk = f.n.o.s || '#c68e5e', r = .42, hair = f.hair, crest = f.team ? '#2f5a9a' : '#b8352a';
  if (g === 'sec') {   // casco liso de huevo: solo se ven los ojos
    fe(hx + .03, hy - .02, r + .06, r + .1, MET); fe(hx - .08, hy - .16, .16, .14, 'rgba(255,255,255,.5)');
    poly([hx - .3, hy - .3, hx - .08, hy - .56, hx + .18, hy - .5, hx + .2, hy - .42], MET2);
    fe(hx + .3, hy - .02, .07, .05, '#111'); fe(hx + .14, hy - .02, .06, .045, '#111'); fr(hx - .4, hy + .26, .7, .1, MET2); return;
  }
  fc(hx, hy, r, sk);
  const helm = g === 'mur' || g === 'thr' || g === 'hop' || g === 'eq';
  if (!helm) { ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(hx, hy, r + .03, Math.PI * .82, Math.PI * 1.86); ctx.lineTo(hx + .04, hy - .16); ctx.fill(); }
  fc(hx - .08, hy + .05, .09, sh(sk, .88));   // oreja
  fc(hx + .22, hy + .02, .06, '#2a1d14'); fc(hx + .235, hy, .02, '#fff');   // ojo
  limb(hx + .14, hy - .09, hx + .3, hy - .08, helm ? sh(sk, .7) : hair, .045);
  poly([hx + .38, hy - .02, hx + .5, hy + .12, hx + .38, hy + .15], sh(sk, .9));   // nariz
  limb(hx + .26, hy + .25, hx + .36, hy + .24, '#7a3a2a', .035);
  if (f.beard) { ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(hx + .1, hy + .14, r * .66, .25, Math.PI * .62); ctx.lineTo(hx + .1, hy + .14); ctx.fill(); limb(hx + .26, hy + .25, hx + .36, hy + .24, '#7a3a2a', .035); }
  if (g === 'ret' || g === 'ven') { limb(hx - .38, hy - .14, hx + .3, hy - .26, g === 'ret' ? '#a8261c' : '#e0d2a8', .07); return; }
  const dome = g === 'thr' || g === 'eq' ? BRZ : MET, rim = g === 'thr' || g === 'eq' ? BRZ2 : MET2;
  ctx.fillStyle = dome; ctx.beginPath(); ctx.arc(hx, hy - .04, r + .07, Math.PI * .82, Math.PI * 2.04); ctx.fill();
  fe(hx + .02, hy - .06, r + .24, .08, rim);   // ala del casco
  if (g !== 'eq') { ctx.globalAlpha = .55; fr(hx + .15, hy - .04, .3, .36, '#5e646c'); ctx.globalAlpha = 1; for (let i = 0; i < 4; i++) limb(hx + .17 + i * .08, hy - .02, hx + .17 + i * .08, hy + .3, MET2, .025); for (let j = 0; j < 3; j++) limb(hx + .16, hy + .04 + j * .11, hx + .44, hy + .04 + j * .11, MET2, .02); }   // rejilla (se ve la cara detrás)
  if (g === 'mur') { poly([hx - .4, hy - .2, hx - .18, hy - .9, hx + .32, hy - .84, hx + .3, hy - .4], crest); limb(hx - .18, hy - .9, hx + .32, hy - .84, sh(crest, .7), .05); }   // cresta de pez
  if (g === 'thr') { poly([hx - .3, hy - .34, hx - .14, hy - .76, hx + .22, hy - .94, hx + .56, hy - .74, hx + .32, hy - .66, hx + .12, hy - .42], BRZ2); fc(hx + .46, hy - .76, .035, '#111'); limb(hx - .2, hy - .5, hx - .5, hy - .85, crest, .07); }   // grifo
  if (g === 'hop') { limb(hx - .2, hy - .36, hx - .42, hy - 1.05, '#f4f1ea', .08); limb(hx + .06, hy - .4, hx + .12, hy - 1.08, '#f4f1ea', .08); poly([hx - .28, hy - .36, hx - .06, hy - .7, hx + .2, hy - .38], crest); }
  if (g === 'eq') { limb(hx - .16, hy - .38, hx - .36, hy - 1.0, '#f4f1ea', .08); limb(hx + .1, hy - .4, hx + .16, hy - 1.02, '#f4f1ea', .08); }
}
function weapon(k, x, y, a) {
  const c = Math.cos(a), s = Math.sin(a);
  if (k === 'ret' || k === 'hop' || k === 'lance' || k === 'ven') {   // tridente, lanza o venablo
    const bx = x - c * .8, by = y - s * .8, tx = x + c * 1.6, ty = y + s * 1.6;
    limb(bx, by, tx, ty, '#6a4a2a', .08);
    if (k === 'ret') for (const o of [-.12, 0, .12]) limb(tx - s * o, ty + c * o, tx + c * .36 - s * o, ty + s * .36 + c * o, MET, .05);
    else { poly([tx - s * .09, ty + c * .09, tx + c * .4, ty + s * .4, tx + s * .09, ty - c * .09], MET); if (k === 'ven') limb(tx - s * .16, ty + c * .16, tx + s * .16, ty - c * .16, '#4a3320', .05); }
    return;
  }
  if (k === 'thr') { ctx.lineCap = 'round'; ctx.strokeStyle = MET; ctx.lineWidth = .09; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + c * .5 + s * .14, y + s * .5 - c * .14, x + c * .7 - s * .12, y + s * .7 + c * .12); ctx.stroke(); }   // sica curva
  else limb(x, y, x + c * .66, y + s * .66, MET, .1);   // gladius
  limb(x - s * .1, y + c * .1, x + s * .1, y - c * .1, BRZ2, .06);
}
function shield(g, x, y, col, up) {
  ctx.lineWidth = .05;
  if (g === 'mur' || g === 'sec') { ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x - .12, y - .7 - up, .38, 1.12, .08); ctx.fill(); ctx.strokeStyle = BRZ; ctx.stroke(); fc(x + .07, y - .14 - up, .1, BRZ); limb(x + .07, y - .62 - up, x + .07, y + .34 - up, sh(col, .78), .035); }
  else if (g === 'thr') { ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x - .08, y - .42 - up, .32, .56, .05); ctx.fill(); ctx.strokeStyle = BRZ; ctx.stroke(); }
  else if (g === 'hop') { fe(x + .05, y - .14 - up, .16, .42, BRZ); fe(x + .09, y - .14 - up, .08, .3, '#e0b552'); }
  else if (g === 'eq') { fe(x + .05, y - .12 - up, .16, .44, col); fc(x + .08, y - .12 - up, .06, BRZ); }
}
function drawGladiator(n) {
  const f = n.glad; if (f.beast) return drawBeast(n);
  const g = f.g === 'sla' ? 'ven' : f.g, o = n.o, sk = o.s || '#c68e5e', col = f.team ? '#2f5a9a' : '#a8261c';
  let m = f.mode;
  if (n.mv && (m === 'walk' || m === 'stop' || m === 'win')) m = 'walk';
  if (n.mv && m === 'walk') { if (n.face === 1) f.dir = -1; else if (n.face === 2) f.dir = 1; }
  const ph = n.ph, br = Math.sin(TM * 5 + n.id) * .02;
  let lean = 0, wa = .4, wd = -.6, ext = 0, shx = .1, shy = 0, up = 0, kneel = 0, stride = 0, dead = false, raise = false, win = false;
  const P = f.mt0 ? clamp(1 - f.mt / f.mt0, 0, 1) : 1;
  switch (m) {
    case 'walk': stride = Math.sin(ph * 5) * .22; wa = 1.1; wd = -1.3; shx = 0; break;
    case 'circle': case 'stop': stride = n.mv ? Math.sin(ph * 5) * .16 : .08; up = br; break;
    case 'wind': wa = .4 - P * 2.7; wd = -.6 - P * 1.6; lean = -.14 * P; shx = .16; stride = .1; break;
    case 'lunge': wa = -.06; wd = -.05; ext = 1; lean = .3; stride = .3; shx = 0; break;
    case 'rec': wa = .4 - .45 * (1 - P); wd = -.6 * P; ext = 1 - P; lean = .15 * (1 - P); break;
    case 'stun': lean = -.28; wa = 1.2; wd = .2; shx = -.2; shy = .12; break;
    case 'dodge': lean = -.2; kneel = .35; wa = .7; shx = .2; stride = .3; break;
    case 'bash': lean = .32; shx = .5; wa = .9; wd = -.9; stride = .3; break;
    case 'throw': wa = -1.4 - P * 2.6; wd = -1; lean = .12; break;
    case 'down': kneel = 1; lean = -.08; wa = 1; shx = -.05; break;
    case 'appeal': kneel = 1; lean = .18; wa = 1.35; wd = .6; raise = true; break;
    case 'win': win = true; wa = -2.2; wd = -1.7; up = Math.sin(TM * 6) * .03; break;
    case 'dead': dead = true; break;
    case 'held': lean = -.35 + Math.sin(TM * 12) * .08; up = -.3; wa = -1 + Math.sin(TM * 10) * .4; shx = -.2; stride = .2; break;
  }
  if (f.st < 35 && (m === 'circle' || m === 'stop')) { lean += .14; up += Math.sin(TM * 9) * .03; wa += .3; }   // cansancio: encorvado y jadeando
  if ((m === 'circle' || m === 'stop') && (g === 'ret' || g === 'hop' || g === 'ven' || f.mounted)) { wa = .55; wd = -.18; }   // armas largas apuntando al rival
  if (f.blk > 0) { shx += .18; up += .1; }
  if (f.mounted) animal(n.x, n.y, 'horse', f.dir, n.ph, n.mv, f.team ? '#5a4030' : '#8a5a32');
  ctx.save(); ctx.translate(n.x, n.y);
  if (!f.mounted) fe(0, .05, .75, .26, 'rgba(30,25,20,.3)');
  ctx.scale(f.dir, 1);
  if (dead) { ctx.translate(-.1, -.25); ctx.rotate(-Math.PI / 2); }
  if ((m === 'appeal' || dead) && g !== 'ret' && g !== 'ven') { ctx.save(); ctx.translate(1, -.05); ctx.rotate(1.3); shield(g, 0, 0, col, 0); ctx.restore(); }   // escudo en el suelo
  if (f.mounted) ctx.translate(0, -1.05);
  const hipY = -(.62 - .3 * kneel) + up;
  if (f.mounted) leg(0, hipY, .18, hipY + .32, .08, hipY + .62, sk, g, false);
  else if (kneel > .5) { leg(0, hipY, -.22, -.06, -.55, -.02, sk, g, true); leg(0, hipY, .3, hipY + .22, .34, 0, sk, g, false); }
  else { leg(0, hipY, -.12 - stride * .3, hipY + .32, -.24 - stride * .55, 0, sk, g, true); leg(0, hipY, .16 + stride * .3, hipY + .3, .24 + stride * .75, 0, sk, g, false); }
  // subligaculum / túnica corta
  if (g === 'ven' || g === 'eq') poly([-.3, hipY - .12, .3, hipY - .12, .32, hipY + .2, -.32, hipY + .2], f.g === 'sla' ? o.c : g === 'ven' ? '#a8743a' : o.c || '#c9a24a');
  else poly([-.27, hipY - .12, .27, hipY - .12, .14, hipY + .24, -.17, hipY + .2], LIN);
  ctx.save(); ctx.translate(0, hipY); ctx.rotate(lean);
  // torso
  if (g === 'ven' || g === 'eq') { fe(0, -.28, .29, .32, f.g === 'sla' ? o.c : g === 'ven' ? '#a8743a' : o.c || '#c9a24a'); fr(-.29, -.06, .58, .1, LTH); }
  else { fe(0, -.28, .27, .31, sk); fe(.08, -.36, .12, .12, sh(sk, .9)); fr(-.29, -.07, .58, .14, BRZ); fr(-.29, -.07, .58, .035, '#e0b552'); }
  if (f.wounds) for (const [wx2, wy2] of f.wounds.slice(-7)) limb(wx2, wy2, wx2 + .1, wy2 + .09, '#9a1414', .05);   // heridas
  if (g === 'ret') poly([-.02, -.48, .1, -1.02, .34, -1.0, .22, -.44], MET);   // galerus en el hombro
  const sx = .02, sy = -.48;
  // brazo armado (manica) + arma, por detrás de la cabeza si está en alto
  const L = .44 + .22 * ext, wx = sx + Math.cos(wa) * L, wy = sy + Math.sin(wa) * L;
  const wk = f.g === 'sla' ? 'mur' : g === 'eq' ? (f.mounted ? 'lance' : 'mur') : g;
  const armDraw = () => {
    limb(sx, sy, wx, wy, g === 'eq' || g === 'ret' || g === 'ven' ? sk : '#e6dfcc', .17);
    if (g !== 'eq' && g !== 'ret' && g !== 'ven') { ctx.setLineDash([.07, .05]); limb(sx, sy, wx, wy, '#b8ae95', .17); ctx.setLineDash([]); }
    if (win) { if (f.palm) { limb(wx, wy, wx + .1, wy - .8, '#3f7a2a', .07); for (let i = 0; i < 5; i++) limb(wx + .06, wy - .25 - i * .12, wx + .3, wy - .36 - i * .12, '#4f9a33', .045); } else weapon(wk, wx, wy, -1.5); }
    else if (!f.disarmed) weapon(f.noSpear > 0 ? 'mur' : wk, wx, wy, wd);
    fc(wx, wy, .09, sk);
  };
  if (wy < sy - .2) armDraw();
  head(f, .06, -.86);
  if (wy >= sy - .2) armDraw();
  // brazo del escudo
  if (raise) { const bx = sx + .22, by = sy - .5; limb(sx, sy, bx, by, sk, .15); limb(bx, by, bx + .02, by - .2, sk, .06); }   // el dedo en alto: pide clemencia
  else if (win) limb(sx, sy, sx - .28, sy - .55, sk, .15);
  else {
    const bx = sx + .3 + shx, by = sy + .3 + shy; limb(sx, sy, bx, by, sk, .15); fc(bx, by, .08, sk);
    if (g === 'ret') { if (f.net) { fc(bx, by + .12, .2, '#b9a27a'); for (let i = -1; i <= 1; i++) ln(bx - .18, by + .12 + i * .08, bx + .18, by + .12 + i * .08, '#7a6440', .025); } }
    else if (!dead && m !== 'appeal' && g !== 'ven') shield(g, bx, by + .28, col, up * 2);
  }
  ctx.restore(); ctx.restore();
}

// ---------- Fieras ----------
function drawBeast(n) {
  const f = n.glad, g = f.g, m = f.mode, P = f.mt0 ? clamp(1 - f.mt / f.mt0, 0, 1) : 1;
  if (g === 'bear') return drawBear(n, f, m, P);
  const col = g === 'lion' ? '#c9954a' : g === 'bear' ? '#5a3a22' : '#3a2c24', sz = g === 'bear' ? 1.1 : g === 'bull' ? 1.15 : 1;
  ctx.save(); ctx.translate(n.x, n.y);
  if (f.rise > 0) { ctx.globalAlpha = 1 - f.rise * .8; ctx.translate(0, f.rise * .8); ctx.scale(1, 1 - f.rise * .7); }
  fe(0, .05, 1.2 * sz, .34, 'rgba(30,25,20,.3)');
  ctx.scale(f.dir * sz, sz);
  const dead = m === 'dead', sw = n.mv ? Math.sin(n.ph * 6) : 0;
  let by = -.78, tilt = 0, mouth = 0;
  if (m === 'wind') { by = -.62; tilt = g === 'bear' ? -.7 * P : -.08; }   // se agazapa (el oso se alza)
  if (m === 'lunge') { by = g === 'bull' ? -.72 : -1.0; tilt = g === 'bull' ? .12 : -.18; mouth = 1; }
  if (m === 'stun') tilt = -.15;
  if (m === 'roar') { mouth = 1; tilt = g === 'bear' ? -.55 : -.12; by = -.85; }
  if (m === 'hug') { tilt = -.8; mouth = 1; }
  if (m === 'stagger') { tilt = Math.sin(TM * 7) * .12 + .1; by = -.7 + P * .2; }
  if (dead) { ctx.translate(0, -.05); ctx.scale(1, .55); }
  ctx.rotate(tilt);
  // patas
  if (!dead) for (const [lx, s2, back] of [[-.62, 1, 1], [-.42, -1, 0], [.48, -1, 1], [.68, 1, 0]]) limb(lx, by + .1, lx + s2 * sw * .28 + (m === 'lunge' && lx > 0 ? .35 : 0), -.02, back ? sh(col, .75) : col, .2);
  else for (const lx of [-.6, -.3, .4, .7]) limb(lx, by + .2, lx + .45, by + .55, sh(col, .8), .18);
  // cola
  ctx.strokeStyle = sh(col, .85); ctx.lineWidth = .09; ctx.beginPath(); ctx.moveTo(-.9, by - .1); ctx.quadraticCurveTo(-1.5, by - .2 + sw * .1, -1.45, by + .35); ctx.stroke();
  if (g === 'lion') fc(-1.45, by + .38, .1, '#6a3a18');
  // cuerpo
  fe(0, by, 1.0, g === 'bull' ? .5 : .44, col); fe(.1, by - .14, .7, .2, sh(col, 1.1));
  if (f.wounds) for (const [wx, wy] of f.wounds.slice(-9)) limb(wx, by + wy - .08, wx + .12, by + wy + .06, '#8a1010', .06);   // heridas
  if (f.stuck) for (const [sx2, sy2, a] of f.stuck) { limb(sx2, by + sy2, sx2 + Math.cos(a) * 1.1, by + sy2 + Math.sin(a) * 1.1, '#6a4a2a', .06); }   // lanzas clavadas
  // cabeza
  const hx = g === 'bull' ? 1.05 : .98, hy = by - (g === 'bull' ? .05 : .32) + (m === 'lunge' && g === 'bull' ? .2 : 0);
  if (g === 'lion') { fc(hx - .15, hy, .56, '#7a4a1e'); fc(hx - .25, hy - .05, .45, '#8a5524'); }   // melena
  if (g === 'bear') { fc(hx - .15, hy - .36, .13, col); fc(hx + .1, hy - .4, .13, col); }
  fc(hx, hy, g === 'bull' ? .34 : .36, col);
  fe(hx + .28, hy + .1, .2, .15, g === 'lion' ? '#e8c890' : g === 'bear' ? '#8a6448' : '#5a4638');
  fc(hx + .45, hy + .04, .07, '#2a1810');
  if (dead) { limb(hx + .02, hy - .14, hx + .14, hy - .02, '#111', .04); limb(hx + .14, hy - .14, hx + .02, hy - .02, '#111', .04); }
  else { fc(hx + .12, hy - .1, .055, '#1a1008'); fc(hx + .13, hy - .115, .018, '#fff'); }
  if (mouth) { fe(hx + .3, hy + .26, .14, .09, '#5a1010'); limb(hx + .22, hy + .2, hx + .4, hy + .2, '#fff', .03); }
  if (g === 'bull') { ctx.strokeStyle = '#efe8d6'; ctx.lineWidth = .09; ctx.beginPath(); ctx.moveTo(hx - .1, hy - .25); ctx.quadraticCurveTo(hx + .1, hy - .7, hx + .35, hy - .62); ctx.stroke(); fc(hx - .2, hy - .05, .09, sh(col, .8)); }
  ctx.restore();
}

// ---------- Oso pardo: grande, con joroba, garras y se alza sobre las patas traseras ----------
function drawBear(n, f, m, P) {
  const FUR = '#5b3b22', DK = '#3e2615', LT = '#7a5434', MZ = '#a88560', CL = '#efe6d2';
  ctx.save(); ctx.translate(n.x, n.y);
  if (f.rise > 0) { ctx.globalAlpha = 1 - f.rise * .8; ctx.translate(0, f.rise * .8); ctx.scale(1, 1 - f.rise * .7); }
  fe(0, .05, 1.6, .42, 'rgba(30,25,20,.32)');
  ctx.scale(f.dir * 1.15, 1.15);
  const rear = m === 'roar' || m === 'hug' || (m === 'wind' && P > .3), dead = m === 'dead', sw = n.mv ? Math.sin(n.ph * 5) : 0, open = m === 'roar' || m === 'hug' || m === 'lunge';
  const fur = (x, y, k) => { for (let i = 0; i < k; i++) { const a = i * 2.4, r = (i % 4) * .18; limb(x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r, x + Math.cos(a) * r * 1.6 + .12, y + Math.sin(a) * r + .1, DK, .05); } };
  const claws = (x, y, a) => { for (let i = -1; i <= 1; i++) limb(x + Math.cos(a + i * .3) * .14, y + Math.sin(a + i * .3) * .14, x + Math.cos(a + i * .3) * .34, y + Math.sin(a + i * .3) * .34, CL, .045); };
  const headAt = (hx, hy, tilt) => {
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(tilt);
    fc(-.18, -.34, .14, FUR); fc(.12, -.38, .14, FUR); fc(-.18, -.34, .07, DK); fc(.12, -.38, .07, DK);   // orejas redondas
    fc(0, 0, .42, FUR); fe(.05, -.1, .3, .2, LT);
    fe(.42, .08, .28, .2, MZ); fc(.66, .02, .09, '#1a1008');   // hocico y nariz
    if (dead) { limb(.08, -.12, .2, 0, '#111', .04); limb(.2, -.12, .08, 0, '#111', .04); } else { fc(.18, -.08, .05, '#140c06'); fc(.19, -.095, .016, '#fff'); }
    if (open) { fe(.42, .28, .22, .12, '#4a0a0a'); for (const t of [.3, .5]) { poly([t, .2, t + .05, .3, t + .1, .2], CL); poly([t, .38, t + .05, .3, t + .1, .38], CL); } }
    ctx.restore();
  };
  if (rear) {   // de pie sobre las patas traseras (~2,7 m)
    const sway = Math.sin(TM * 3) * .05, hug = m === 'hug';
    limb(-.25, -.05, -.2, -.85, DK, .38); limb(.2, -.05, .25, -.85, FUR, .38); fe(-.25, -.02, .26, .1, DK); fe(.25, -.02, .26, .1, DK);
    fe(0 + sway, -1.45, .7, .92, FUR); fe(.15 + sway, -1.35, .4, .65, LT); fur(sway, -1.5, 10);
    if (f.wounds) for (const [wx, wy] of f.wounds.slice(-9)) limb(wx * .5 + sway, -1.5 + wy * 2, wx * .5 + .12 + sway, -1.38 + wy * 2, '#8a1010', .06);
    if (f.stuck) for (const [sx2, sy2, a] of f.stuck) limb(sx2 * .5 + sway, -1.5 + sy2 * 2, sx2 * .5 + Math.cos(a) * 1.1 + sway, -1.5 + sy2 * 2 + Math.sin(a) * 1.1, '#6a4a2a', .06);
    const swipe = Math.sin(TM * 9) * .35;
    const p1 = hug ? [1.0, -1.7] : [.85 + swipe * .4, -2.45 + swipe], p2 = hug ? [.85, -1.35] : [.6 - swipe * .3, -2.2 - swipe * .5];
    limb(.25 + sway, -2.0, p1[0], p1[1], FUR, .3); claws(p1[0], p1[1], hug ? 0 : -.6);
    headAt(.25 + sway, -2.45, -.15);
    limb(.2 + sway, -1.95, p2[0], p2[1], LT, .28); claws(p2[0], p2[1], hug ? .2 : -.3);
  } else {
    const by = dead ? -.45 : m === 'wind' ? -.85 : -.95, st = m === 'stagger' ? Math.sin(TM * 7) * .1 : 0;
    if (dead) { ctx.scale(1, .7); for (const lx of [-.8, -.45, .55, .9]) { limb(lx, by + .2, lx + .55, by + .65, DK, .3); claws(lx + .6, by + .7, .3); } }
    else for (const [lx, s2, back] of [[-.8, 1, 1], [-.5, -1, 0], [.55, -1, 1], [.88, 1, 0]]) {   // patas gruesas con garras
      const fx = lx + s2 * sw * .3 + (m === 'lunge' && lx > 0 ? .4 : 0);
      limb(lx, by + .15, fx, -.08, back ? DK : FUR, .34); fe(fx + .08, -.04, .2, .09, DK); claws(fx + .14, -.06, 0);
    }
    ctx.rotate(st);
    fe(0, by, 1.2, .62, FUR); fc(.5, by - .38, .45, FUR);   // cuerpo y joroba del hombro
    fe(-.1, by + .25, .9, .25, DK); fe(.05, by - .25, .8, .22, LT); fur(0, by - .05, 14);
    limb(-1.15, by - .15, -1.3, by - .05, FUR, .16);   // rabo corto
    if (f.wounds) for (const [wx, wy] of f.wounds.slice(-9)) limb(wx, by + wy - .08, wx + .12, by + wy + .06, '#8a1010', .06);
    if (f.stuck) for (const [sx2, sy2, a] of f.stuck) limb(sx2, by + sy2, sx2 + Math.cos(a) * 1.1, by + sy2 + Math.sin(a) * 1.1, '#6a4a2a', .06);
    headAt(1.3, by - .05 + (m === 'lunge' ? .1 : 0), m === 'lunge' ? .15 : .05);
  }
  ctx.restore();
}

// ---------- Dibujo de efectos y barras ----------
function questGround() {   // trampillas abiertas, sangre y redes en la arena (bajo los personajes)
  if (SCN !== INSIDE) return;
  for (const b of BEASTS) if (b.hatch && (b.rise > 0 || b.sink)) { fr(b.hatch[0] - 1.3, b.hatch[1] - .7, 2.6, 1.2, '#1a120a'); ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = .1; ctx.strokeRect(b.hatch[0] - 1.3, b.hatch[1] - .7, 2.6, 1.2); }
  if (FIGHT) for (const u of FIGHT.U) if (u.disarmed) { const d = u.disarmed; limb(d.x - .35, d.y, d.x + .35, d.y - .08, MET, .1); limb(d.x - .28, d.y - .12, d.x - .28, d.y + .1, BRZ2, .06); }   // arma caída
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
    else if (p.k === 'c') { ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = .07; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(p.x - p.dir * .2, p.y - .3 + i * .22, .7, -.9, .2); ctx.stroke(); } }
    else if (p.k === 'd') fc(p.x, p.y, p.r * (1 + p.t), 'rgba(200,170,120,.45)');
    else outText(p.txt, p.x, p.y, .6, p.col);
  }
  for (const s of SH) { ctx.globalAlpha = Math.max(0, Math.min(1, (s.life - s.t) * 2, s.t * 6)); outText(s.txt, s.x, s.y - s.t * .6, .75, '#fff'); }
  if (Q.wave > 0) { ctx.globalAlpha = Math.min(1, Q.wave); for (let i = 0; i < 80; i++) { const th = i * 2.399, k = i % 5, x = AC.x + Math.cos(th) * (ARX + 3 + k * 1.4), y = AC.y + Math.sin(th) * (ARY + 3 + k * 1.2), w = Math.sin(TM * 14 + i) * .25; fr(x + w, y - .9, .35, .25, '#fff'); } }   // mappae
  ctx.globalAlpha = 1;
  const F = FIGHT; if (!F || F.phase === 'enter') return;
  for (const f of F.U) {
    if (f.n.hidden || f.out) continue; const x = f.n.x, y = f.n.y - (f.mounted ? 4.3 : f.g === 'bear' ? (['roar', 'hug', 'wind'].includes(f.mode) ? 4.4 : 3.3) : f.beast ? 2.8 : 3.3);
    outText(f.name, x, y - .15, .5, f.beast ? '#ffd27a' : f.team ? '#bcd4ff' : '#ffc4b8');
    bar(x, y, 2.2, f.hp / f.max, f.hp / f.max > .5 ? '#5fd35f' : f.hp / f.max > .25 ? '#f0c030' : '#e04030');
    if (!f.beast) fr(x - 1.1, y + .3, 2.2 * clamp(f.st / 100, 0, 1), .08, '#7fc4ff');
    if (f.netT > 0) { ctx.globalAlpha = .85; for (let i = -2; i <= 2; i++) { ln(x - .8, f.n.y - 1.1 + i * .3, x + .8, f.n.y - 1.1 + i * .3, '#6b5a3a', .05); ln(x + i * .35, f.n.y - 1.8, x + i * .35, f.n.y - .4, '#6b5a3a', .05); } ctx.globalAlpha = 1; }
  }
}
