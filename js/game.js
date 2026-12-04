'use strict';
// ===== Bucle principal: cámara libre para recorrer el mapa =====
buildTextures(); buildWorld(); buildPeople();
const cvPlace = $('pname');
let last = performance.now(), drag = null, lastZone = '';
cam.z = innerHeight < 800 ? 1.3 : 1.6; cam.x = 230; cam.y = 235;
const zoom = f => { cam.z = clamp(cam.z * f, .25, 5); };
$('bzi').onclick = () => zoom(1.3); $('bzo').onclick = () => zoom(1 / 1.3);
addEventListener('wheel', e => { zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12); });
cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y }; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => { if (drag) { cam.x = drag.cx - (e.clientX - drag.x) / (8 * cam.z); cam.y = drag.cy - (e.clientY - drag.y) / (8 * cam.z); } });
cv.addEventListener('pointerup', () => drag = null);
window.onKey = c => { if (c === 'Equal' || c === 'NumpadAdd') zoom(1.3); if (c === 'Minus' || c === 'NumpadSubtract') zoom(1 / 1.3); };

function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; TM += dt;
  let ax = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + joy.x, ay = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0) + joy.y;
  const sp = (keys.ShiftLeft ? 90 : 45) / cam.z; cam.x = clamp(cam.x + ax * sp * dt, -10, W + 10); cam.y = clamp(cam.y + ay * sp * dt, -10, H + 10);
  for (const n of NPCS) stepNpc(n, dt);
  K = 8 * cam.z * DPR;
  ctx.setTransform(K, 0, 0, K, VW * DPR / 2 - cam.x * K, VH * DPR / 2 - cam.y * K);
  const hw = VW * DPR / 2 / K + 4, hh = VH * DPR / 2 / K + 4, vx0 = cam.x - hw, vx1 = cam.x + hw, vy0 = cam.y - hh, vy1 = cam.y + hh;
  drawGround(vx0, vy0, vx1, vy1);
  const list = [];
  for (const p of PR) if (p.x1 > vx0 - 4 && p.x0 < vx1 + 4 && p.y > vy0 - 2 && p.y - p.top < vy1 + 40) list.push(p);
  for (const n of NPCS) if (n.x > vx0 - 4 && n.x < vx1 + 4 && n.y > vy0 - 4 && n.y < vy1 + 6) list.push({ y: n.y, n, fn: null });
  list.sort((a, b) => a.y - b.y);
  for (const e of list) { if (e.n) drawNpc(e.n); else e.fn(); }
  const z = placeName(cam.x, cam.y); if (z !== lastZone) { lastZone = z; cvPlace.textContent = z; }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
