'use strict';
// ===== Bucle principal: cámara libre para recorrer el mapa =====
buildTextures(); buildWorld(); buildPeople();
const cvPlace = $('pname');
let last = performance.now(), drag = null, lastZone = '';
cam.z = innerHeight < 800 ? 2 : 2.4;
const player = { x: 214, y: 238, face: 0, ph: 0, mv: 0, o: { ...L.base(), k: 'toga', hat: 'wreath', c: '#f1ead6', trim: '#7b2a8a' } };
cam.x = player.x; cam.y = player.y;
// minimapa: se dibuja una vez
const mini = $('mini'), mctx = mini.getContext('2d'), base = document.createElement('canvas'); base.width = 320; base.height = 214;
(function () {
  const b = base.getContext('2d'), sx = 320 / W, sy = 214 / H; b.scale(sx, sy);
  b.fillStyle = '#6a9a47'; b.fillRect(0, 0, W, H); b.fillStyle = '#4f8fb0'; b.fillRect(0, 0, 28, H);
  for (const a of AREAS) { b.fillStyle = a.t === 'dirt' ? '#b79c6c' : '#b9b09c'; b.fillRect(a.x, a.y, a.w, a.h); }
  b.lineJoin = 'round'; for (const r of ROADS) { b.strokeStyle = '#4a4a50'; b.lineWidth = Math.max(r.w, 5); b.beginPath(); r.pts.forEach((p, i) => i ? b.lineTo(p[0], p[1]) : b.moveTo(p[0], p[1])); b.stroke(); }
  for (const g of GD) if (g.x1 - g.x0 > 40) { b.fillStyle = '#d9cfae'; b.fillRect(g.x0, g.y0, g.x1 - g.x0, g.y1 - g.y0); }
  b.fillStyle = '#c0613a'; for (const s of SOL) { if (s.t === 0) { if (s.w > 4 || s.h > 4) b.fillRect(s.x, s.y, s.w, s.h); } else { b.beginPath(); b.ellipse(s.cx, s.cy, s.rx, s.ry, 0, 0, TAU); b.fill(); } }
})();
function drawMini() {
  mctx.drawImage(base, 0, 0); const sx = 320 / W, sy = 214 / H, hw = VW / (8 * cam.z), hh = VH / (8 * cam.z);
  mctx.strokeStyle = 'rgba(255,255,255,.9)'; mctx.lineWidth = 1.5; mctx.strokeRect((cam.x - hw / 2) * sx, (cam.y - hh / 2) * sy, hw * sx, hh * sy);
  mctx.fillStyle = '#ffd400'; mctx.strokeStyle = '#000'; mctx.lineWidth = 2; mctx.beginPath(); mctx.arc(player.x * sx, player.y * sy, 5, 0, TAU); mctx.fill(); mctx.stroke();
}
const zoom = f => { cam.z = clamp(cam.z * f, .25, 5); };
$('bzi').onclick = () => zoom(1.3); $('bzo').onclick = () => zoom(1 / 1.3);
addEventListener('wheel', e => { zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12); });
//, e => { drag = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y }; cv.setPointerCapture(e.pointerId); });
//, e => { if (drag) { cam.x = drag.cx - (e.clientX - drag.x) / (8 * cam.z); cam.y = drag.cy - (e.clientY - drag.y) / (8 * cam.z); } });

window.onKey = c => { if (c === 'Equal' || c === 'NumpadAdd') zoom(1.3); if (c === 'Minus' || c === 'NumpadSubtract') zoom(1 / 1.3); };

function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; TM += dt;
  let ax = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + joy.x, ay = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0) + joy.y;
  const run = keys.ShiftLeft || keys.ShiftRight || joy.run, l = Math.hypot(ax, ay);
  if (l > .1) { if (l > 1) { ax /= l; ay /= l; } const sp = run ? 18 : 10.2, mx = ax * sp * dt, my = ay * sp * dt;
    if (!hit(player.x + mx, player.y, .45)) player.x += mx; if (!hit(player.x, player.y + my, .45)) player.y += my;
    player.face = Math.abs(ax) > Math.abs(ay) ? (ax < 0 ? 1 : 2) : (ay < 0 ? 3 : 0); player.mv = 1; player.ph += dt * (run ? 1.9 : 1.2); } else player.mv = 0;
  cam.x += (player.x - cam.x) * Math.min(1, dt * 6); cam.y += (player.y - cam.y) * Math.min(1, dt * 6);
  for (const n of NPCS) if (n.beh === 'loop' || (Math.abs(n.x - cam.x) < 130 && Math.abs(n.y - cam.y) < 130)) stepNpc(n, dt);
  K = 8 * cam.z * DPR;
  ctx.setTransform(K, 0, 0, K, VW * DPR / 2 - cam.x * K, VH * DPR / 2 - cam.y * K);
  const hw = VW * DPR / 2 / K + 4, hh = VH * DPR / 2 / K + 4, vx0 = cam.x - hw, vx1 = cam.x + hw, vy0 = cam.y - hh, vy1 = cam.y + hh;
  drawGround(vx0, vy0, vx1, vy1);
  const list = []; const near = n => n.x > vx0 - 4;
  for (const p of PR) if (p.x1 > vx0 - 4 && p.x0 < vx1 + 4 && p.y > vy0 - 2 && p.y - p.top < vy1 + 40) list.push(p);
  for (const n of NPCS) if (n.x > vx0 - 4 && n.x < vx1 + 4 && n.y > vy0 - 4 && n.y < vy1 + 6) list.push({ y: n.y, n, fn: null });
  list.push({ y: player.y, pl: 1 });
  list.sort((a, b) => a.y - b.y);
  for (const e of list) { if (e.pl) { fe(player.x, player.y + .05, .9, .4, 'rgba(255,212,0,.55)'); person(player.x, player.y, player.o, player.ph, player.face, player.mv, null); } else if (e.n) drawNpc(e.n); else e.fn(); }
  ctx.globalAlpha = .45; person(player.x, player.y, player.o, player.ph, player.face, player.mv, null); ctx.globalAlpha = 1;
  drawMini();
  const z = placeName(player.x, player.y); if (z !== lastZone) { lastZone = z; cvPlace.textContent = z; }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
