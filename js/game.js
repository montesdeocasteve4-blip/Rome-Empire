'use strict';
// ===== Bucle principal =====
buildTextures(); buildWorld(); buildPeople();
// Entrada de honor del Coliseo: en el centro de la fachada sur (eje menor), sin número.
// Las 76 entradas del público llevaban números romanos; las 4 de los ejes no.
const COL = { cx: 626, cy: 275, a: 94, b: 65, Hv: 26 }, GATE = { x: COL.cx - 3, y: COL.cy + COL.b - 4, w: 6, h: 10 };
const toRoman = n => { let r = ''; for (const [v, l] of [[50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]) while (n >= v) { r += l; n -= v; } return r; };
addP(COL.cx - 8, COL.cx + 8, COL.cy + COL.b + .8, 14, () => {
  const { cx, cy, a, b, Hv } = COL, hT = Hv / 3.9, y0 = cy + b;
  if (K > 10) for (let i = 0; i < 40; i++) { if (i === 19 || i === 20) continue; const phi = Math.PI * (i + .5) / 40; if (Math.sin(phi) < .45) continue; const px = cx - a * Math.cos(phi), py = cy + b * Math.sin(phi) - hT * .9; dkText(toRoman(i < 20 ? 19 + i : 18 + i), px, py, .7, 'rgba(60,45,25,.85)'); }
  shadowBox(cx - 4.5, y0 - 3, 9, 3, 6);
  fr(cx - 4.5, y0 - 9, 9, 9, '#e6dcc4'); ctx.fillStyle = 'rgba(30,20,10,.85)'; ctx.beginPath(); ctx.moveTo(cx - 2, y0); ctx.lineTo(cx - 2, y0 - 4.4); ctx.arc(cx, y0 - 4.4, 2, Math.PI, 0); ctx.lineTo(cx + 2, y0); ctx.fill();
  column(cx - 3.4, y0, 7.6, .9, '#f3eddd'); column(cx + 3.4, y0, 7.6, .9, '#f3eddd');
  poly([cx - 5, y0 - 9, cx + 5, y0 - 9, cx, y0 - 11.4], '#efe8d6'); outline(cx - 4.5, y0 - 9, 9, 9);
  fc(cx, y0 - 10, .4, '#d8b24a');
  dkText('ENTRADA DE HONOR', cx, y0 + 1.7, .8, 'rgba(255,240,200,.98)');
});
const WORLD = snapshot('world', { mapRect: [0, 0, W, H] });
clearAll(); buildLudus();
const LUDUS = snapshot('ludus', { hit: ludusHit, ground: ludusGround, bg: '#2a241c', mapRect: [LC.x - 62, LC.y - 52, 124, 104], place: 'Ludus Magnus — escuela de gladiadores' });
clearAll(); buildColosseumInterior();
const INSIDE = snapshot('coliseo', { hit: interiorHit, ground: colosseumInteriorGround, bg: '#2a241c', mapRect: [AC.x - AOX - 4, AC.y - AOY - 4, 2 * AOX + 8, 2 * AOY + 8], place: 'Dentro del Anfiteatro Flavio' });
useScene(WORLD);
$('bexit').onclick = e => { e.stopPropagation(); if (SCN === INSIDE) goScene(WORLD, COL.cx, COL.cy + COL.b + 4, 0); else if (SCN === LUDUS) goScene(WORLD, 773, 342, 0); };
$('bsnd').onclick = e => { e.stopPropagation(); $('bsnd').textContent = SFX.toggle() ? '🔊' : '🔇'; };
$('bwatch').onclick = e => { e.stopPropagation(); Q.watch = true; };
let _cb = '';

const cvPlace = $('pname');
let last = performance.now(), lastZone = '', busy = false;
cam.z = innerHeight < 800 ? 2 : 2.4;
const player = { x: 626, y: 356, face: 3, ph: 0, mv: 0, o: { ...L.base(), k: 'toga', hat: 'wreath', c: '#f1ead6', trim: '#7b2a8a' } };
cam.x = player.x; cam.y = player.y;

// minimapa por escena (se dibuja una vez)
const mini = $('mini'), mctx = mini.getContext('2d');
function miniBase(s) {
  const c = document.createElement('canvas'); c.width = 320; c.height = 214; const b = c.getContext('2d'), [mx, my, mw, mh] = s.mapRect;
  b.scale(320 / mw, 214 / mh); b.translate(-mx, -my);
  if (s === WORLD) {
    b.fillStyle = '#6a9a47'; b.fillRect(0, 0, W, H); b.fillStyle = '#4f8fb0'; b.fillRect(0, 0, 28, H);
    for (const a of s.AREAS) { b.fillStyle = a.t === 'dirt' ? '#b79c6c' : '#b9b09c'; b.fillRect(a.x, a.y, a.w, a.h); }
    b.lineJoin = 'round'; for (const r of s.ROADS) { b.strokeStyle = '#4a4a50'; b.lineWidth = Math.max(r.w, 5); b.beginPath(); r.pts.forEach((p, i) => i ? b.lineTo(p[0], p[1]) : b.moveTo(p[0], p[1])); b.stroke(); }
    for (const g of s.GD) if (g.x1 - g.x0 > 40) { b.fillStyle = '#d9cfae'; b.fillRect(g.x0, g.y0, g.x1 - g.x0, g.y1 - g.y0); }
    b.fillStyle = '#c0613a'; for (const q of s.SOL) { if (q.t === 0) { if (q.w > 4 || q.h > 4) b.fillRect(q.x, q.y, q.w, q.h); } else { b.beginPath(); b.ellipse(q.cx, q.cy, q.rx, q.ry, 0, 0, TAU); b.fill(); } }
    b.fillStyle = '#ffd400'; b.fillRect(GATE.x - 4, GATE.y, 14, 12); b.fillRect(765, 326, 16, 10);
  } else if (s === LUDUS) {
    b.fillStyle = '#2a241c'; b.fillRect(mx, my, mw, mh); b.fillStyle = '#b9b09c'; b.fillRect(LC.x - 60, LC.y - 50, 120, 100); b.fillStyle = '#c4a878'; b.fillRect(LC.x - 60, LC.y - 50, 120, 4); b.fillRect(LC.x - 60, LC.y - 46, 4, 77); b.fillRect(LC.x + 56, LC.y - 46, 4, 77);
    for (const [rx, ry, c] of [[38.5, 29.5, '#d6cba9'], [31.8, 23.3, '#ece6d8'], [31, 22.5, '#e3cb92']]) { b.fillStyle = c; b.beginPath(); b.ellipse(LC.x, LC.y + LU.ac, rx, ry, 0, 0, TAU); b.fill(); }
    for (const q of LROOMS) { b.fillStyle = '#d8c8a0'; b.fillRect(LC.x + q[0], LC.y + q[1], q[2] - q[0], q[3] - q[1]); }
  } else {
    b.fillStyle = '#2a241c'; b.fillRect(mx, my, mw, mh);
    for (const [t, c] of [[0, '#bfb393'], [3, '#8a6440'], [10, '#d6cba9'], [44, '#ece6d8'], [52.5, '#e3cb92']]) { const [rx, ry] = ring(t); b.fillStyle = c; b.beginPath(); b.ellipse(AC.x, AC.y, rx, ry, 0, 0, TAU); b.fill(); }
    b.fillStyle = '#3a3026'; b.fillRect(AC.x - AOX, AC.y - 3, AOX - ARX, 6); b.fillRect(AC.x + ARX, AC.y - 3, AOX - ARX, 6);
  }
  return c;
}
WORLD.mini = miniBase(WORLD); INSIDE.mini = miniBase(INSIDE); LUDUS.mini = miniBase(LUDUS);
function drawMini() {
  const [mx, my, mw, mh] = SCN.mapRect, sx = 320 / mw, sy = 214 / mh, hw = VW / (8 * cam.z), hh = VH / (8 * cam.z);
  mctx.drawImage(SCN.mini, 0, 0);
  mctx.strokeStyle = 'rgba(255,255,255,.9)'; mctx.lineWidth = 1.5; mctx.strokeRect((cam.x - hw / 2 - mx) * sx, (cam.y - hh / 2 - my) * sy, hw * sx, hh * sy);
  mctx.fillStyle = '#ffd400'; mctx.strokeStyle = '#000'; mctx.lineWidth = 2; mctx.beginPath(); mctx.arc((player.x - mx) * sx, (player.y - my) * sy, 5, 0, TAU); mctx.fill(); mctx.stroke();
}
function goScene(s, x, y, face) {
  if (busy) return; busy = true; const f = $('fade'); f.style.opacity = 1;
  setTimeout(() => { useScene(s); player.x = cam.x = x; player.y = cam.y = y; player.face = face; lastZone = ''; f.style.opacity = 0; setTimeout(() => busy = false, 400); }, 350);
}
const zoom = f => { cam.z = clamp(cam.z * f, .5, 5); };
$('bzi').onclick = () => zoom(1.3); $('bzo').onclick = () => zoom(1 / 1.3);
addEventListener('wheel', e => { zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12); });
window.onKey = c => { if (c === 'KeyE' || c === 'Space' || c === 'Enter') interact(); if (c === 'Equal' || c === 'NumpadAdd') zoom(1.3); if (c === 'Minus' || c === 'NumpadSubtract') zoom(1 / 1.3); };

function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; TM += dt;
  let ax = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + joy.x, ay = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0) + joy.y;
  const cbs = SCN === INSIDE ? (FIGHT && !Q.watch ? 'w' : 'e') : SCN === LUDUS ? 'e' : ''; if (cbs !== _cb) { _cb = cbs; $('cbar').style.display = cbs ? 'flex' : 'none'; $('bwatch').style.display = cbs === 'w' ? 'block' : 'none'; }
  const run = keys.ShiftLeft || keys.ShiftRight || joy.run, l = Math.hypot(ax, ay);
  if (l > .3 && FIGHT) Q.watch = false;
  if (l > .1 && !busy && !D.open) { if (l > 1) { ax /= l; ay /= l; } const sp = run ? 18 : 10.2, mx = ax * sp * dt, my = ay * sp * dt;
    if (!hit(player.x + mx, player.y, .45)) player.x += mx; if (!hit(player.x, player.y + my, .45)) player.y += my;
    player.face = Math.abs(ax) > Math.abs(ay) ? (ax < 0 ? 1 : 2) : (ay < 0 ? 3 : 0); player.mv = 1; player.ph += dt * (run ? 1.9 : 1.2); } else player.mv = 0;
  // puertas entre escenas
  if (SCN === WORLD && player.x > GATE.x && player.x < GATE.x + GATE.w && player.y > GATE.y && player.y < GATE.y + GATE.h && ay < -.3) { goScene(INSIDE, AC.x, AC.y + AOY - 2, 3); toast('Anfiteatro Flavio · Lanista (oeste) o cuestor (palco) para organizar combates');}
  if (SCN === INSIDE && player.y > AC.y + AOY + .5) goScene(WORLD, COL.cx, COL.cy + COL.b + 4, 0);
  if (SCN === WORLD && player.x > 768 && player.x < 778 && player.y > 322 && player.y < 337 && ay < -.3) { goScene(LUDUS, LC.x, LC.y + 49, 3); toast('Ludus Magnus · habla con el lanista, el centurión o el doctor'); }
  if (SCN === LUDUS && player.y > LC.y + 50.6) goScene(WORLD, 773, 342, 0);
  if (SCN === LUDUS && player.x < LC.x - 59 && !busy) goScene(INSIDE, AC.x + AOX - 9, AC.y, 1);
  if (SCN === INSIDE && player.x > AC.x + AOX - 6 && Math.abs(player.y - AC.y) < 2.6 && !busy) goScene(LUDUS, LC.x - 57, LC.y, 2);
  ludusUpdate(dt);
  fightUpdate(dt);
  const tk = !D.open && nearestTalker(); const ab = $('act'); if (tk) { if (ab.style.display !== 'block') ab.style.display = 'block'; ab.textContent = 'Hablar'; } else if (ab.style.display !== 'none') ab.style.display = 'none';
  const cf = camFocus() || [player.x, player.y]; cam.x += (cf[0] - cam.x) * Math.min(1, dt * 4); cam.y += (cf[1] - cam.y) * Math.min(1, dt * 4);
  for (const n of NPCS) if (n.beh === 'loop' || (Math.abs(n.x - cam.x) < 110 && Math.abs(n.y - cam.y) < 110)) stepNpc(n, dt);
  K = 8 * cam.z * DPR;
  ctx.setTransform(K, 0, 0, K, VW * DPR / 2 - cam.x * K, VH * DPR / 2 - cam.y * K);
  const hw = VW * DPR / 2 / K + 2, hh = VH * DPR / 2 / K + 2, vx0 = cam.x - hw, vx1 = cam.x + hw, vy0 = cam.y - hh, vy1 = cam.y + hh;
  drawChunks(vx0, vy0, vx1, vy1);
  questGround();
  const list = [];
  propsInView(vx0, vy0, vx1, vy1, list);
  for (const n of NPCS) if (n.x > vx0 - 4 && n.x < vx1 + 4 && n.y > vy0 - 4 && n.y < vy1 + 6) list.push({ y: n.y, n });
  list.push({ y: player.y, pl: 1 });
  list.sort((a, b) => a.y - b.y);
  for (const e of list) { if (e.pl) { fe(player.x, player.y + .05, .9, .4, 'rgba(255,212,0,.55)'); person(player.x, player.y, player.o, player.ph, player.face, player.mv, null); } else if (e.n) drawNpc(e.n); else e.fn(); }
  questDraw();
  ctx.globalAlpha = .45; person(player.x, player.y, player.o, player.ph, player.face, player.mv, null); ctx.globalAlpha = 1;
  drawMini();
  const z = SCN.place || placeName(player.x, player.y); if (z !== lastZone) { lastZone = z; cvPlace.textContent = z; }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
