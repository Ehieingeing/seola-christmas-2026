/* 수족관 의자에 앉으면 수조를 화면 가득 보여 줘요. 메뉴와 이름표는 잠시 숨고, 밀거나 끌면 옆으로 둘러봐요.
   의자마다 볼 수조(watch)가 정해져 있고, 화면 귀퉁이가 모두 물속에 들어오는 가장 먼 자리에 카메라를 세워요.
   물빛(dip)이 화면을 덮은 사이에 방과 유리를 숨기고 카메라를 옮겨요 (숨기는 일은 aquakit.js의 finish)
   물고기를 누르면 이름표가 나오고, 물을 누르면 그 자리에 먹이를 줘요 (feeding.js)
   벽 수조: { flat, x0, x1, z, y0, y1, deep 먹이가 떨어지는 깊이 }
   둥근 수조: { x, z, r, y0, y1, cy, wide, sweep, mid, half, lead } (cy가 있으면 공이나 돔, 없으면 원통. wide: 옆으로 늘린 만큼, sweep: 정면에서 양옆으로 돌 수 있는 각도,
   mid·half: 물고기 층의 가운데 높이와 그 위아래, lead: 가운데에서 앞줄 물고기까지) */
import * as THREE from 'three';
import { el, btn, won, josa } from './panels.js';
import { icon } from './icons.js';
import { ITEMS } from './data.js';
import { save } from './save.js';
import { world } from './net.js';

const clamp = (v, a, b) => Math.min(Math.max(v, a), b), FAR = 5.6, NEAR = .6, REST = 5;
const EDGE = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]], TURN = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, 1], KeyW: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1] };

/* 높이 y, 거리 d에서 똑바로 볼 때 화면 가장자리가 모두 유리 안쪽인지 */
function fills(w, t, a, d, y) {
  if (w.flat) return y - t * d > w.y0 + .14 && y + t * d < w.y1 - .1;
  const R = w.r * .975, ball = w.cy !== undefined, e = ball ? y - w.cy : 0, k = w.wide || 1;
  return [0, w.sweep].every((v) => EDGE.every(([p, q]) => {
    const s = Math.sin(v), c = Math.cos(v), ox = s * d / k, oz = c * d, dx = (p * t * a * c - s) / k, dz = -c - p * t * a * s, dy = q * t, A = dx * dx + dz * dz + (ball ? dy * dy : 0), B = ox * dx + oz * dz + e * (ball ? dy : 0), D = B * B - A * (ox * ox + oz * oz + e * e - R * R); if (D <= 0) return false;
    const h = y + dy * Math.max(0, (-B - Math.sqrt(D)) / A); return h > w.y0 + .1 && (ball || h < w.y1 - .12);
  }));
}
/* 그 거리에서 고개를 들고 내릴 수 있는 높이 [아래, 위] */
function heights(w, t, a, d) { let lo = null, hi = null; for (let y = w.y0; y < (w.y1 || w.cy + w.r); y += .04) if (fills(w, t, a, d, y)) { if (lo === null) lo = y; hi = y; } return lo === null ? null : [lo, hi]; }

/* camera: 섬의 카메라 · tank(): 지금 있는 방 (fish 물고기들, feed 먹이 주기) · onPick(id): 물고기를 눌렀을 때 · onFeed(자리, 온 마리 수): 먹이를 줬을 때 */
export function createWatch({ still, touch, onStand, covered, camera, tank, onPick = () => {}, onFeed = () => {} }) {
  const hint = el('p', 'watch-hint'), card = el('article', 'watch-card'), mark = el('i', 'watch-mark'); let up; const box = el('section', 'watch', mark, hint, card, el('div', 'watch-btns', up = btn('일어나기', 'plain', () => onStand()), btn('먹이 주기', 'green', () => sprinkle(innerWidth / 2, innerHeight * .46)))); box.hidden = card.hidden = mark.hidden = true; card.setAttribute('aria-live', 'polite'); box.setAttribute('aria-label', '수조 보기'); document.body.append(box);
  const cover = el('div', 'watch-dip'), held = new Set(), fingers = new Map(); let P = null, clock = 0, pinch = 0, wet = false, cut = false, timer = 0, fov = 40; box.before(cover);
  /* 물빛으로 덮고, 다 덮였을 때 물속으로 들어가거나 나와요 */
  function plunge(to) { clearTimeout(timer); cover.classList.add('on'); timer = setTimeout(() => { if (wet !== to) { wet = to; cut = true; } timer = setTimeout(() => cover.classList.remove('on'), 90); }, 320); }
  const wake = () => { if (P) { P.calm = clock; box.classList.remove('calm'); } }, shape = (aspect) => Math.min(.6, .96 / Math.hypot(1, aspect));
  function measure(aspect) {
    const w = P.w, t = shape(aspect); P.a = aspect; P.t = t; fov = Math.atan(t) * 360 / Math.PI; P.far = w.flat ? 2 : w.lead + 2;
    for (let d = w.flat ? FAR : w.half / t + w.lead; d > P.far; d -= .1) if (w.flat ? heights(w, t, aspect, d) : fills(w, t, aspect, d, w.mid)) { P.far = d; break; }
    const at = heights(w, t, aspect, P.far); P.tilt = w.flat || !at ? .2 : clamp((w.mid - at[0]) / (at[1] - at[0] || 1), 0, 1);
  }
  /* 지금 가까이 본 만큼의 거리와, 그 자리에서 둘러볼 수 있는 끝 */
  const back = () => (P.w.flat ? P.far * P.zoom : P.w.lead + Math.max(1.5, (P.far - P.w.lead) * P.zoom));
  function ends(d) { const w = P.w; if (!w.flat) return [-w.sweep, w.sweep]; const h = P.t * P.a * d, a = w.x0 + h, b = w.x1 - h; return a < b ? [a, b] : [(a + b) / 2, (a + b) / 2]; }
  function slide(dx, dy) { const d = back(), wide = 2 * P.t * (P.w.flat ? d + 3 : d); P.pan -= dx / innerHeight * wide / (P.w.flat ? 1 : P.w.lead * 2.2); P.tilt = clamp(P.tilt + dy / innerHeight * 1.6, 0, 1); P.moved = clock; }

  /* ---------- 물고기 이름표 ---------- */
  let chosen = null, fedAt = -9, tap = null; const at3 = new THREE.Vector3(), ray = new THREE.Raycaster(), plane = new THREE.Plane(), spot = new THREE.Vector3();
  const middle = (f) => at3.set(f.m.position.x, f.m.position.y + .42 * f.s, f.m.position.z), onScreen = (f) => { const d = middle(f).distanceTo(camera.position); at3.project(camera); return { x: (at3.x + 1) / 2 * innerWidth, y: (1 - at3.y) / 2 * innerHeight, r: f.s * .5 / (d * P.t) * innerHeight / 2, d }; };
  function choose(f) {
    chosen = f; card.hidden = mark.hidden = !f; box.classList.toggle('picked', !!f); if (!f) return; const it = ITEMS[f.id], m = world.museum[f.id], mine = save.seen[f.id], home = P.w.owner;
    const from = home ? `${home}네 집에 사는 친구` : m ? `${josa(m.n, '이', '가')} 데려온 친구${m.at ? ` · ${new Date((m.at - world.skew) * 1000).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })}` : ''}` : '';
    card.replaceChildren(icon(f.id, 58), el('div', '', el('b', '', it.name), from ? el('small', '', from) : null, el('p', '', it.note), mine && mine.max ? el('small', 'mine', `내가 낚은 가장 큰 크기 ${won(mine.max)} cm`) : null)); onPick(f.id);
  }
  /* 누른 곳에서 가장 가까운 물고기. 겹쳐 있으면 앞쪽 친구 */
  function fishAt(x, y) { let best = null, score = 1; ((tank() || {}).fish || []).forEach((f) => { if (P.w.kind && ITEMS[f.id].kind !== P.w.kind) return; const q = onScreen(f); if (q.d < .5) return; const k = Math.hypot(q.x - x, q.y - y) / Math.max(q.r * .86, touch ? 26 : 18) + q.d * .012; if (k < score) { score = k; best = f; } }); return best; }
  /* 화면의 그 자리에 먹이 뿌리기 */
  function sprinkle(x, y) {
    const w = P && P.w, room = tank(); if (!w || !wet || !room || !room.feed || clock - fedAt < 1.4) return; fedAt = clock; ray.setFromCamera({ x: x / innerWidth * 2 - 1, y: 1 - y / innerHeight * 2 }, camera); const s = Math.sin(P.pan), c = Math.cos(P.pan), deep = w.deep || 1.5, lead = w.flat ? 0 : w.lead * .72;
    if (w.flat) plane.set(new THREE.Vector3(0, 0, 1), deep - w.z); else plane.set(new THREE.Vector3(s, 0, c), -(w.x * s + w.z * c + lead)); if (!ray.ray.intersectPlane(plane, spot)) return;
    const lo = w.y0 + .2, hi = w.y1 || w.cy + Math.sqrt(Math.max(1, w.r * w.r - lead * lead)) * .9; spot.y = clamp(spot.y, lo + .7, hi - .7); if (w.flat) spot.x = clamp(spot.x, w.x0 + 1, w.x1 - 1);
    const at = { x: spot.x, y: spot.y, z: spot.z, lo, hi, kind: w.kind }; onFeed(at, room.feed({ ...at, ...(w.flat ? { eye: camera.position.clone() } : { round: 1 }) }));
  }

  box.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; wake(); tap = fingers.size ? null : { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() }; try { box.setPointerCapture(e.pointerId); } catch { /* 이미 떨어진 손가락 */ } fingers.set(e.pointerId, [e.clientX, e.clientY]); pinch = 0; });
  box.addEventListener('pointermove', (e) => {
    wake(); if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > (touch ? 12 : 6)) tap = null; const f = fingers.get(e.pointerId); if (!f || !P) return; const [x, y] = f; fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (fingers.size === 1) { slide(e.clientX - x, e.clientY - y); return; }
    const [p, q] = [...fingers.values()], gap = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; if (pinch) P.near = clamp(P.near * pinch / gap, NEAR, 1); pinch = gap; P.moved = clock;
  });
  ['pointerup', 'pointercancel'].forEach((n) => box.addEventListener(n, (e) => {
    fingers.delete(e.pointerId); pinch = 0; const t = tap; tap = null; if (n !== 'pointerup' || !t || t.id !== e.pointerId || performance.now() - t.t > 500 || !P || !wet) return;
    const f = fishAt(e.clientX, e.clientY); if (f) choose(f === chosen ? null : f); else if (chosen) choose(null); else sprinkle(e.clientX, e.clientY);
  }));
  box.addEventListener('wheel', (e) => { e.preventDefault(); if (!P) return; wake(); P.near = clamp(P.near * (1 + Math.sign(e.deltaY) * .08), NEAR, 1); P.moved = clock; }, { passive: false });
  box.addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('keydown', (e) => {
    if (!P || covered() || e.ctrlKey || e.metaKey || e.altKey || e.target.closest && e.target.closest('input, textarea')) return; const go = ['Space', 'Enter', 'KeyE'].includes(e.code); if (go && e.target.closest && e.target.closest('button')) return;
    if (!TURN[e.code] && !go && !['Escape', 'KeyB', 'KeyC', 'KeyM', 'KeyF'].includes(e.code)) return; e.preventDefault(); e.stopImmediatePropagation(); wake();
    if (TURN[e.code]) held.add(e.code); else if (e.code === 'KeyF' && !e.repeat) sprinkle(innerWidth / 2, innerHeight * .46); else if ((go || e.code === 'Escape') && !e.repeat) { if (e.code === 'Escape' && chosen) choose(null); else onStand(); }
  }, true);
  addEventListener('keyup', (e) => held.delete(e.code)); addEventListener('blur', () => { held.clear(); fingers.clear(); });

  return {
    /* on: 앉아서 보는 중 · wet: 화면이 물속일 때 (앉고 조금 뒤부터 일어나고 조금 뒤까지) · cut: 방금 바뀌어서 카메라를 바로 옮겨야 할 때 */
    get on() { return !!P; }, get wet() { return wet; }, cut() { const c = cut; cut = false; return c; }, get fov() { return fov; }, get state() { return P; }, get face() { return P && !P.w.flat ? P.pan : 0; },
    open(w, seat, aspect) {
      up.textContent = seat.stand ? '그만 보기' : '일어나기';
      P = { w, pan: w.flat ? seat.x : Math.atan2(seat.x - w.x, seat.z - w.z) * .3, tilt: .2, flow: 0, t0: 0, zoom: 1, near: 1, way: w.flat ? Math.sign((w.x0 + w.x1) / 2 - seat.x) || 1 : 1, moved: clock, calm: clock }; held.clear(); fingers.clear(); measure(aspect);
      hint.textContent = touch ? `물고기를 눌러 보세요! 밀면 둘러보고, 두 손가락으로 가까이 봐요${aspect < .8 ? '. 휴대폰을 눕히면 더 넓어요' : ''}` : '물고기를 눌러 보세요! 끌면 둘러보고, 휠로 가까이 봐요'; choose(null); box.hidden = false; box.classList.remove('calm', 'told'); document.body.classList.add('watching'); cover.style.background = w.dip; plunge(true);
    },
    /* now: 방을 나갈 때처럼 바로 끝내야 할 때 */
    close(now) { if (!P) return; choose(null); P = null; held.clear(); fingers.clear(); box.hidden = true; document.body.classList.remove('watching', 'pals'); if (!now) { plunge(false); return; } clearTimeout(timer); cover.classList.remove('on'); if (wet) { wet = false; cut = true; } },
    frame(dt, aspect, eye, look) {
      const w = P.w; clock += dt; if (Math.abs(aspect - P.a) > .001) measure(aspect); P.zoom += (P.near - P.zoom) * Math.min(1, dt * 7); P.t0 += dt; if (P.t0 > REST) box.classList.add('told'); if (clock - P.calm > REST) box.classList.add('calm');
      held.forEach((k) => { const [x, y] = TURN[k]; slide(-x * dt * innerHeight * .42, y * dt * innerHeight * .4); });
      const d = back(), [a, b] = ends(d), [lo, hi] = heights(w, P.t, aspect, d) || [P.y, P.y];
      /* 가만히 있으면 천천히 옆으로 흘러가며 보여 줘요 */
      if (!still && !fingers.size && clock - P.moved > REST && b - a > .05) { const s = w.flat ? 1 : .14, left = P.way > 0 ? b - P.pan : P.pan - a; P.flow += (P.way * .42 * s * clamp(left / s, .06, 1) - P.flow) * Math.min(1, dt * 1.2); P.pan += P.flow * dt; if (left < .05 * s) P.way = -P.way; } else P.flow = 0;
      if (chosen && wet) { if (!((tank() || {}).fish || []).includes(chosen)) choose(null); else { const q = onScreen(chosen), r = Math.max(22, q.r * 1.1); mark.style.transform = `translate(${q.x - r}px, ${q.y - r}px)`; mark.style.width = mark.style.height = `${r * 2}px`; } }
      P.pan = clamp(P.pan, a, b); P.y = lo + (hi - lo) * P.tilt;
      if (w.flat) { look.set(P.pan, P.y, w.z); eye.set(P.pan, P.y, w.z + d); } else { look.set(w.x, P.y, w.z); eye.set(w.x + Math.sin(P.pan) * d, P.y, w.z + Math.cos(P.pan) * d); }
    }
  };
}
