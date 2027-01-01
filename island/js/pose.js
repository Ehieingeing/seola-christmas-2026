/* 가구에 앉기 · 눕기 · 타기 · 먹기. 종이 인형처럼 다리만 앞으로 접어서 걸터앉아요 (원래 그림은 그대로 써요)
   q = { id 가구, n 몇 번째 자리, x, z, y 바닥, ry 가구가 돌아간 각도, t 시작하고 지난 시간 }. 자리 정보는 plays.js의 SEATS */
import * as THREE from 'three';
import { Kit } from '../../js/paper.js';
import { PAPER } from '../../js/config.js';
import { MOVE } from './lux.js';
import { moonSeat } from './furniture4.js';
import { SEATS, TREATS, sips } from './plays.js';
import { iconCanvas, iconMaterial } from './icons.js';

const smooth = (t) => t * t * (3 - 2 * t), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), HALF = Math.PI / 2, LEG = .13, HOP = .42;
const MOUTH = { seola: [.5, .5], puppy: [.52, .5], bird: [.43, .55] };

/* ---------- 지금 앉아 있는 사람들 (나와 친구들). 자리가 찼는지와 그네가 흔들리는 정도를 여기서 봐요 ---------- */
const sitters = new Map();
const same = (q, id, x, z) => q.id === id && Math.abs(q.x - x) < .1 && Math.abs(q.z - z) < .1;
export const seated = (id, x, z, n) => { for (const q of sitters.values()) if (same(q, id, x, z) && (n === undefined || q.n === n)) return q; return null; };
/* 가까운 빈자리. 없으면 -1 */
export function pickSeat(id, x, z, ry, px, pz) { let best = -1, near = 99; SEATS[id].at.forEach((a, n) => { if (seated(id, x, z, n)) return; const [wx, wz] = spin(a[0], a[2], ry), d = Math.hypot(x + wx - px, z + wz - pz); if (d < near) { near = d; best = n; } }); return best; }
const spin = (x, z, ry) => { const c = Math.cos(ry), s = Math.sin(ry); return [x * c + z * s, z * c - x * s]; };
/* 친구에게 보내는 모양과 받은 것 확인하기 */
export const seatWire = (q) => (q ? [q.id, q.n, +q.x.toFixed(2), +q.z.toFixed(2), +q.ry.toFixed(2)] : undefined);
export function readSeat(p) { if (!Array.isArray(p) || typeof p[0] !== 'string' || !Object.hasOwn(SEATS, p[0])) return null; const [id, n, x, z, ry] = p; return Number.isInteger(n) && SEATS[id].at[n] && [x, z, ry].every((v) => Number.isFinite(v) && Math.abs(v) < 80) ? { id, n, x, z, ry, y: 0, t: 0 } : null; }

/* ---------- 몸을 접고 펴기 ---------- */
function fold(s, on) {
  if (!!s.folded === on) return; s.folded = on; s.flat = s.flat || s.body.children[0].geometry;
  if (!s.sitGeo) {
    /* 위에서부터 몸, 그리고 다리 두 마디. 다리는 앞으로 누웠다가 발끝이 살짝 내려가요 */
    const { width: w, height: h } = s.flat.parameters, g = new THREE.PlaneGeometry(w, h, 1, 3), p = g.attributes.position, uv = g.attributes.uv, crease = LEG * h - h * .025;
    [1, LEG, LEG * .5, 0].forEach((v, row) => { for (let i = 0; i < 2; i++) { const j = row * 2 + i, d = (LEG - v) * h; uv.setY(j, v); p.setY(j, d > 0 ? crease - d * .5 : v * h - h * .025); p.setZ(j, d > 0 ? d * .87 : 0); } }); g.computeVertexNormals(); s.sitGeo = g;
  }
  s.body.children.forEach((m) => { if (m.geometry === (on ? s.flat : s.sitGeo)) m.geometry = on ? s.sitGeo : s.flat; });
}
export const freePose = (s) => { sitters.delete(s); if (s.sitGeo) s.sitGeo.dispose(); if (s.quilt) s.quilt.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); };

/* 이불: 몸의 아래쪽을 덮는 둥근 종이 */
function quilt(s, color, w, len) {
  const key = `${color}`; if (s.quilt && s.quilt.userData.key === key) return s.quilt;
  if (s.quilt) s.quilt.removeFromParent(); const k = new Kit(), N = 8, r = .1; if (color) {
    for (let i = 0; i < N; i++) { const a = -HALF + (i + .5) / N * Math.PI, step = w / N; k.box(step + .03, .05, len, i % 2 ? color : '#FFFDF6', { p: [(i + .5) * step - w / 2, Math.cos(a) * r, 0], r: [0, 0, -Math.sin(a) * .35], bucket: 'crayon' }); }
    k.box(w + .04, .07, .16, '#FFFDF6', { p: [0, r + .01, -len / 2], bucket: 'crayon' });
  }
  const g = s.quilt = color ? k.build() : new THREE.Group(); g.userData.key = key; g.traverse((o) => { o.frustumCulled = false; }); s.root.add(g); return g;
}
/* 쿨쿨: z 세 개가 번갈아 떠올라요 */
let zMat = null; const zGeo = new THREE.PlaneGeometry(1, 1);
function snore(s, clock, on, x, y, z) {
  if (!on) { if (s.zzz) s.zzz.forEach((m) => { m.visible = false; }); return; }
  if (!zMat) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round'; [['#FFFDF6', 20], ['#5B6FA8', 9]].forEach(([q, w]) => { g.strokeStyle = q; g.lineWidth = w; g.beginPath(); g.moveTo(16, 16); g.lineTo(48, 16); g.lineTo(16, 48); g.lineTo(48, 48); g.stroke(); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; zMat = new THREE.MeshBasicMaterial({ map: t, alphaTest: .5, side: THREE.DoubleSide }); zMat.defines = { NO_FADE: '' }; }
  if (!s.zzz) s.zzz = [0, 1, 2].map(() => { const m = new THREE.Mesh(zGeo, zMat); m.frustumCulled = false; s.root.add(m); return m; });
  s.zzz.forEach((m, i) => { const q = (clock * .38 + i / 3) % 1; m.visible = true; m.position.set(x + q * .55 + Math.sin(q * 7 + i) * .07, y + .25 + q * 1.1, z + .1); m.scale.setScalar(.01 + Math.sin(Math.min(1, q * 1.15) * Math.PI) * .32); m.rotation.set(-.3, 0, Math.sin(clock * 1.5 + i) * .2); });
}

/* ---------- 그네: 앉은 사람이 있으면 크게, 없으면 바람에 살랑 ---------- */
const swingAt = (q, clock, n) => (q ? Math.sin((q.t - HOP) * 2.5) * .52 * smooth(clamp((q.t - HOP) / 3, 0, 1)) : Math.sin(clock * 1.1 + n * 1.7) * .03);
const swinging = (id) => (clock, put, up, q) => SEATS[id].at.forEach((a, n) => put(`s${n}`, a[0], SEATS[id].hinge, a[2], 0, 0, swingAt(q && seated(id, q.x, q.z, n), clock, n)));
const rope = '#B4B9CB';
Object.assign(MOVE, {
  swing: { parts: Object.fromEntries([PAPER.green, PAPER.sky].map((c, n) => [`s${n}`, (k) => { [-.15, .15].forEach((d) => k.stick([d, 0, 0], [d, -1.34, 0], .015, rope, { n: 4 })); k.box(.42, .06, .24, c, { p: [0, -1.36, 0], bucket: 'crayon' }); }])), at: swinging('swing') },
  moonswing: { parts: { s0: moonSeat }, at: swinging('moonswing') }
});

/* ---------- 미끄럼틀과 트램펄린 ---------- */
const SLIDE = [[0, 0, -1.12], [0, 1.3, -.72], [0, 1.3, -.46], [0, .24, 1.05], [0, .22, 1.22]];
function slideAt(t) { const at = (a, b, q) => a.map((v, i) => v + (b[i] - v) * q), [A, B, C, D, E] = SLIDE; return t < .9 ? [at(A, B, t / .9), false, Math.abs(Math.sin(t * 14)) * .05] : t < 1.25 ? [at(B, C, (t - .9) / .35), false, 0] : t < 1.6 ? [C, true, 0] : t < 2.35 ? [at(C, D, Math.pow((t - 1.6) / .75, 1.7)), true, 0] : [at(D, E, Math.min(1, (t - 2.35) / .25)), true, 0]; }
/* 한 번 뛰는 시간은 높이에 따라 달라요. 내려앉을 때 맞춰 누르면 더 높이 뛰어요 */
function bounce(q, dt) {
  q.h = q.h || .7; q.b = (q.b || 0) + dt / (.62 * Math.sqrt(q.h / .7)); if (q.b >= 1) { q.b -= 1; q.hops = (q.hops || 0) + 1; q.h = q.push ? Math.min(3.4, q.h + .55) : Math.max(.7, q.h - .22); q.spin = q.push && q.h > 1.5; q.landed = q.push ? 2 : 1; q.push = false; } return 4 * q.b * (1 - q.b) * q.h;
}

/* ---------- 자세 잡기: 캐릭터의 update 다음에 불러요 ---------- */
export function startPose(s, q, from) { q.from = from || { x: s.root.position.x, y: s.root.position.y, z: s.root.position.z }; q.t = 0; s.pose = q; s.slip = null; sitters.set(s, q); return q; }
export function pose(s, dt, clock) {
  const q = s.pose, d = SEATS[q.id], a = d.at[q.n] || d.at[0], h = s.info.height, scale = d.s || .9, crease = (LEG - .025) * h * scale; q.t += dt;
  const on = smooth(clamp(q.t / HOP, 0, 1)), w = q.t - HOP; if (s.ghost) s.ghost.visible = false;
  let x = a[0], y = q.y + a[1], z = a[2], yaw = 0, legs = false, pitch = 0, flat = false; const turn = Math.atan2(Math.sin(q.ry), Math.cos(q.ry)), body = s.body;
  if (d.kind === 'sit') {
    const behind = !d.open && Math.abs(turn) > 2; yaw = d.open ? 0 : behind ? 0 : clamp(turn, -.75, .75); legs = !behind; y -= behind ? h * .3 * scale : crease + .05; if (d.bob) y += Math.sin(clock * 1.7) * d.bob;
  } else if (d.kind === 'soak') { y -= h * .4 * scale - Math.sin(clock * 1.5) * .02; }
  else if (d.kind === 'swing') { const th = swingAt(q, clock, q.n), L = d.hinge - a[1]; y = q.y + d.hinge - Math.cos(th) * L; z += .11 - Math.sin(th) * L; y -= crease + .05; pitch = th * Math.cos(turn); body.rotation.z = -th * Math.sin(turn); legs = true; }
  else if (d.kind === 'slide') { const [p, sits, step] = slideAt(Math.max(0, w)); x = p[0]; y = q.y + p[1] + step - (sits ? crease : 0); z = p[2]; legs = sits; yaw = clamp(turn, -.6, .6); if (w > 2.9) q.done = true; }
  else if (d.kind === 'bounce') { const up = w > 0 ? bounce(q, dt) : 0; y += up; if (q.spin) yaw = q.b * Math.PI * 2; const sq = w > 0 ? Math.max(0, 1 - Math.min(q.b, 1 - q.b) * 9) : 0; body.scale.set(1 + sq * .16, 1 - sq * .2, 1); }
  else if (d.kind === 'lie') flat = true;
  fold(s, legs && on > .6);
  if (flat) {
    /* 머리를 베개 쪽으로 하고 천장을 봐요. side 는 해먹처럼 옆으로 눕는 것 */
    const len = a[3], k = Math.min(scale, len / (h * .9)), down = on, rock = d.sway ? Math.sin(clock * 1.2) * .06 : 0, top = a[2] + h * k * .97, [fx, fz] = d.side ? [x + h * k * .5, a[2]] : [x, top], [wx, wz] = spin(fx, fz, q.ry), ry = q.ry + (d.side ? HALF : 0);
    const P = s.root.position; P.set(q.from.x + (q.x + wx - q.from.x) * on, q.from.y + (y + .03 - q.from.y) * on + Math.sin(on * Math.PI) * .9, q.from.z + (q.z + wz - q.from.z) * on); s.root.scale.setScalar(1 + (k - 1) * on); s.root.rotation.set(0, ry * down, rock * on);
    body.position.y = .06; body.rotation.set(-HALF * down * .97, 0, 0); body.scale.set(1, 1, 1); const B = quilt(s, d.cloth, h * .9, h * .44); B.visible = on > .95 && !!d.cloth; B.position.set(0, .05 + Math.sin(clock * 1.6) * .012, -h * (d.side ? .17 : .1)); B.scale.z = d.side ? .72 : 1; snore(s, clock, w > .8, .25, .2, -h * .8); return;
  }
  const [wx, wz] = spin(x, z, q.ry), P = s.root.position; P.set(q.from.x + (q.x + wx - q.from.x) * on, q.from.y + (y - q.from.y) * on + (q.t < HOP ? Math.sin(on * Math.PI) * .7 : 0), q.from.z + (q.z + wz - q.from.z) * on + q.n * .012); s.root.scale.setScalar(1 + (scale - 1) * on); s.root.rotation.set(0, 0, 0);
  body.rotation.x = -.04 + pitch; body.rotation.y = yaw; if (d.kind === 'sit' || d.kind === 'soak') body.rotation.z += Math.sin(clock * 1.1 + s.phase) * .018;
}
/* 일어나기: 있던 자리에서 제자리까지 미끄러지듯 돌아와요 */
export function endPose(s) {
  if (!s.pose) return; const p = s.root.position; s.slip = { x: p.x, y: p.y, z: p.z, t: 0 }; s.pose = null; sitters.delete(s); fold(s, false); s.root.rotation.set(0, 0, 0); s.root.scale.setScalar(1); if (s.quilt) s.quilt.visible = false; snore(s, 0, false);
}
/* 제자리에 놓인 다음에 불러요 */
export function slip(s, dt) { const q = s.slip; if (!q) return; q.t += dt / .3; if (q.t >= 1) { s.slip = null; return; } const k = 1 - smooth(q.t), p = s.root.position, far = Math.hypot(q.x - p.x, q.z - p.z); if (far > 4) { s.slip = null; return; } p.set(p.x + (q.x - p.x) * k, p.y + (q.y - p.y) * k + Math.sin(q.t * Math.PI) * .5, p.z + (q.z - p.z) * k); }

/* ---------- 먹기: 손에 들고 세 입. 베어 문 자리에는 속이 보여요 ---------- */
const bites = {}, foodGeo = new THREE.PlaneGeometry(1, 1), BITE = [[.8, .2, .19], [.6, .33, .17], [.86, .48, .16], [.42, .26, .17], [.66, .58, .17]];
function bitten(id, n) {
  const T = TREATS[id] || {}, art = T.art || id; if (!n || sips(id)) return iconMaterial(art); const key = `${id}:${n}`; if (bites[key]) return bites[key];
  const src = iconCanvas(art), c = document.createElement('canvas'), S = c.width = c.height = src.width, g = c.getContext('2d'), list = BITE.slice(0, n === 1 ? 2 : 5); g.drawImage(src, 0, 0);
  const ring = (grow, color, mode) => { g.globalCompositeOperation = mode; g.fillStyle = color; g.beginPath(); list.forEach(([x, y, r]) => { g.moveTo((x + r) * S + grow * S, y * S); g.arc(x * S, y * S, r * S + grow * S, 0, 6.3); }); g.fill(); };
  ring(.1, '#3B2A1E', 'source-atop'); ring(.075, T.fill || '#FFF1D2', 'source-atop'); ring(.022, '#FFFDF6', 'source-atop'); ring(0, '#000', 'destination-out');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.MeshBasicMaterial({ map: t, alphaTest: .5, side: THREE.DoubleSide }); m.defines = { NO_FADE: '' }; return (bites[key] = m);
}
const SEC = 1.05, IN = .35;
export function serve(s, id, onBite) { unserve(s); const m = new THREE.Mesh(foodGeo, bitten(id, 0)); m.frustumCulled = false; m.renderOrder = 3; s.body.add(m); s.meal = { id, t: 0, n: 0, m, onBite, sip: sips(id) }; }
export function unserve(s) { if (s.meal) { s.meal.m.removeFromParent(); s.meal = null; } }
export function eating(s, dt) {
  const q = s.meal; if (!q) return; q.t += dt; const h = s.info.height, w = s.body.children[0].geometry.parameters ? s.flat ? s.flat.parameters.width : s.body.children[0].geometry.parameters.width : h * .8, [mx, my] = MOUTH[s.id] || [.5, .55];
  const t = q.t - IN, n = Math.floor(t / SEC), f = t / SEC - n; if (n >= 3) { const end = q.onBite; unserve(s); if (end) end(3); return; }
  const near = t < 0 ? 0 : smooth(clamp(f < .5 ? (f - .12) / .3 : (.86 - f) / .28, 0, 1)), chomp = t >= 0 && f > .42 && f < .7 ? Math.sin((f - .42) / .28 * Math.PI * 3) * .05 : 0;
  if (t >= 0 && f > .48 && q.n <= n) { q.n = n + 1; if (!q.sip && q.n < 3) q.m.material = bitten(q.id, q.n); if (q.onBite) q.onBite(q.n, q.sip); }
  const gone = q.n >= 3 && !q.sip ? 0 : 1, hx = (mx + .3 - .5) * w, hy = h * (1 - my - .17) - h * .025, tx = (mx - .5) * w + (q.sip ? .04 : -.06), ty = h * (1 - my) - h * .025 - (q.sip ? .12 : .06), size = h * .36 * Math.min(1, q.t / IN) * gone;
  q.m.position.set(hx + (tx - hx) * near, hy + (ty - hy) * near, .1); q.m.scale.setScalar(Math.max(.001, size)); q.m.rotation.z = q.sip ? near * .55 : near * .25 - .08; s.body.scale.y *= 1 + chomp; s.body.scale.x *= 1 - chomp;
}
