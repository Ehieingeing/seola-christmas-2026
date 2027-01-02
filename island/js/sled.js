/* 눈썰매: 겨울 놀이터 언덕에서 깃발 사이로 미끄러져 내려가며 기록을 재요. 코스는 월요일마다 바뀌고, 그 주에는 모두 같은 코스를 타요 */
import * as THREE from 'three';
import { Kit, rect, seeded, textPlane, SEE } from '../../js/paper.js';
import { PAPER, CAST } from '../../js/config.js';
import { Sticker } from '../../js/actors.js';
import { ISLAND, ITEMS } from './data.js';
import { icon } from './icons.js';
import { save, touch } from './save.js';
import { share, bookOf, jot, penName } from './share.js';
import { WHO } from './mail.js';
import { dayNo } from './trip.js';
import { weekNo } from './weather.js';
import { inCase } from './champs.js';
import { Flock } from './land.js';
import { sledKit } from './winter.js';
import { el, btn, head, won, josa } from './panels.js';

const HALF = Math.PI / 2, SNOW = '#FFFDF6', clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
export { weekNo };
const NAMES = ['토끼 발자국 길', '고드름 굽이길', '북극곰 등줄기', '뽀드득 비탈', '은빛 다람쥐길', '얼음꽃 골짜기', '눈송이 회오리', '펭귄 미끄럼길'];
/* 메달: 이 시간(0.01초)보다 빠르면 받아요. 상품은 한 번씩 */
export const SLED = { paid: 3, pay: 60, miss: 150, medals: [{ name: '완주', at: 99999, gift: 'skigoggles' }, { name: '은메달', at: 4000, gift: 'minisled' }, { name: '금메달', at: 3300, gift: 'sledcup' }] };
const TRACK = { len: 640, half: 5.6, gate: 1.75, base: 20, top: 31 };

/* ---------- 코스: 씨앗 하나로 언제나 똑같이 만들어져요 ---------- */
/* 언덕을 통째로 낮춰 둬요: 종이 셰이더가 '땅보다 높고 카메라에 가까운 것'을 비쳐 보이게 해서, 높이 0 근처면 발밑 눈밭이 사라져요 */
const LOW = -60;
export function courseOf(week) {
  const r = seeded(week * 97 + 11), p1 = r() * 6.28, p2 = r() * 6.28, a1 = 7 + r() * 4, a2 = 2.4 + r() * 1.6, dir = r() < .5 ? -1 : 1, ease = (d) => clamp(d / 50, 0, 1) * clamp((TRACK.len + 20 - d) / 50, 0, 1);
  const cx = (d) => ease(d) * dir * (Math.sin(d / 47 + p1) * a1 + Math.sin(d / 24 + p2) * a2 - Math.sin(p1) * a1 * .2), y = (d) => LOW - .13 * d + Math.sin(d / 19 + p2) * .55 * ease(d);
  const gates = [], rocks = [], ramps = []; let side = r() < .5 ? -1 : 1;
  for (let d = 34; d < TRACK.len - 20; d += 26 + r() * 6) { side = r() < .78 ? -side : side; gates.push({ d, x: cx(d) + side * (1 + r() * 2.5) }); }
  for (let i = 3; i < gates.length - 1; i += 4 + Math.floor(r() * 2)) { const g = gates[i]; ramps.push({ d: g.d + 7, x: g.x }); }
  gates.forEach((g, i) => { if (i < 2 || i > gates.length - 2) return; const d = g.d + 11 + r() * 3, n = gates[i + 1], t = (d - g.d) / (n.d - g.d), mid = mix(g.x, n.x, t); if (r() < .62 && !ramps.some((q) => d - q.d > 0 && d - q.d < 6)) { const s = r() < .5 ? -1 : 1, x = mid + s * (2.1 + r() * 1.2); if (Math.abs(x - cx(d)) < TRACK.half) rocks.push({ d, x, k: r() < .5 ? 0 : 1 }); } });
  return { week, name: NAMES[week % NAMES.length], cx, y, gates, rocks, ramps };
}
/* 한 번 타는 동안의 움직임. 화면과 따로라서 시험하기 쉬워요 */
export function createRun(C) {
  const S = { d: 0, x: 0, vx: 0, v: 6, h: 0, vy: 0, t: 0, miss: 0, hit: 0, combo: 0, next: 0, over: false, tumble: 0, say: null };
  S.step = (dt, steer) => {
    if (S.over) return; S.t += dt; S.say = null; const off = S.x - C.cx(S.d), deep = Math.abs(off) > TRACK.half, air = S.h > 0; S.tumble = Math.max(0, S.tumble - dt);
    const want = S.tumble ? 7 : deep ? 9 : TRACK.base; S.v += (want - S.v) * Math.min(1, dt * (S.v > want ? deep || S.tumble ? 2.6 : .42 : .9)); S.v = Math.min(TRACK.top, S.v);
    const grip = air ? 1.3 : 6.5, side = clamp(steer, -1, 1) * (S.tumble ? 2 : 11.5) * (.62 + S.v / 50); S.vx += (side - S.vx) * Math.min(1, dt * grip); S.x += S.vx * dt; const was = S.d; S.d += S.v * dt;
    const lim = TRACK.half + 3.2, o2 = S.x - C.cx(S.d); if (Math.abs(o2) > lim) { S.x = C.cx(S.d) + Math.sign(o2) * lim; S.vx *= .4; }
    if (air || S.vy > 0) { S.h += S.vy * dt; S.vy -= 17 * dt; if (S.h <= 0) { S.h = 0; S.vy = 0; S.v = Math.min(TRACK.top, S.v + 2); S.say = 'land'; } }
    C.ramps.forEach((r) => { if (was < r.d && S.d >= r.d && S.h <= 0 && Math.abs(S.x - r.x) < 1.7) { S.vy = 5.2 + S.v * .09; S.h = .01; S.say = 'jump'; } });
    C.rocks.forEach((r) => { if (!r.gone && was < r.d && S.d >= r.d && S.h < .7 && Math.abs(S.x - r.x) < 1.15) { r.gone = 1; S.hit++; S.combo = 0; S.v *= .35; S.tumble = .55; S.say = 'hit'; } });
    while (S.next < C.gates.length && S.d >= C.gates[S.next].d) { const g = C.gates[S.next++]; g.ok = Math.abs(S.x - g.x) < TRACK.gate + .15; if (g.ok) { S.combo++; S.v = Math.min(TRACK.top, S.v + 2.1 + Math.min(1.2, S.combo * .12)); S.say = 'gate'; } else { S.miss++; S.combo = 0; S.say = 'miss'; } }
    if (S.d >= TRACK.len) { S.t -= (S.d - TRACK.len) / S.v; S.over = true; S.say = 'end'; }
  };
  S.time = () => Math.round(S.t * 100) + S.miss * SLED.miss; return S;
}
const clock_ = (t) => `${Math.floor(t / 100)}.${String(t % 100).padStart(2, '0')}초`;

export function createSled({ renderer, art, audio, coins, gain, panels, tip, confetti, dark, still, few, onOn }) {
  const shout = el('div', 'mill-shout sled-shout'), timeEl = el('b', '', '0.00'), gateEl = el('span', 'mill-sec', ''), bar = el('i'), box = el('section', 'mill sled', el('div', 'mill-hud', el('div', 'mill-top', el('div', 'mill-score', timeEl), el('div', 'mill-time', bar), gateEl)), btn('그만하기', 'plain', () => stop()), shout);
  box.hidden = true; box.setAttribute('aria-label', '눈썰매 타기'); box.tabIndex = -1; shout.setAttribute('aria-live', 'polite'); document.body.append(box);
  let G = null, last = null; const held = new Set(); let drag = null;

  /* ---------- 눈 언덕 그리기 ---------- */
  function backdrop(night) {
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 512; c.height = 512; const s = g.createLinearGradient(0, 0, 0, 330); (night ? ['#4E5FA8', '#9A8BC8', '#F2C2B0'] : ['#7FC0EC', '#BFE2F7', '#F4FAFF']).forEach((q, i) => s.addColorStop(i / 2, q)); g.fillStyle = s; g.fillRect(0, 0, 512, 512);
    [[night ? '#8C90C4' : '#BCD3EE', 250, 62, 5.1], [night ? '#A9A9D6' : '#D5E5F7', 285, 44, 2.2]].forEach(([color, y, a, p]) => { g.beginPath(); g.moveTo(0, 512); for (let x = 0; x <= 512; x += 6) { const q = Math.abs(((x / 128 + p) % 1) - .5) * 2; g.lineTo(x, y - a * q * (.6 + .4 * Math.sin(x / 70 + p))); } g.lineTo(512, 512); g.fillStyle = color; g.fill(); g.lineWidth = 7; g.strokeStyle = '#FFFDF6'; g.stroke(); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const dot = () => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.beginPath(); g.arc(16, 16, 15, 0, 7); g.fill(); return new THREE.CanvasTexture(c); };
  function strip(C, offs, lift) {
    const N = Math.ceil((TRACK.len + 130) / 4), g = new THREE.PlaneGeometry(1, 1, offs.length - 1, N), p = g.attributes.position; let i = 0;
    for (let j = 0; j <= N; j++) for (let k = 0; k < offs.length; k++, i++) { const d = j * 4 - 24, [o, h] = offs[k]; p.setXYZ(i, C.cx(d) + o + (k === 0 || k === offs.length - 1 ? 0 : Math.sin(d * .7 + k * 2) * .18), C.y(d) + h + lift + (Math.abs(o) > 9 ? Math.sin(d / 7 + k) * .35 : 0), -d); }
    /* 앞으로 갈수록 -z라 면이 아래를 봐서, 차례를 뒤집어 위를 보게 해요 */
    const ix = g.index; for (let t = 0; t < ix.count; t += 3) { const q = ix.getX(t); ix.setX(t, ix.getX(t + 1)); ix.setX(t + 1, q); } g.computeVertexNormals(); return g;
  }
  function build(C) {
    const night = dark(), scene = new THREE.Scene(); scene.background = backdrop(night); scene.fog = new THREE.Fog(night ? '#B9B2DC' : '#E3EFFA', 46, 112); scene.add(new THREE.HemisphereLight(night ? '#CDD0FA' : '#FFFFFF', night ? '#8E8FC0' : '#BFD3EC', night ? 2 : 2.3)); const sun = new THREE.DirectionalLight(night ? '#FFD9B8' : '#FFF6E4', night ? 1.2 : 1.6); sun.position.set(-8, 14, 6); scene.add(sun);
    const T = TRACK.half, k = new Kit(); k.solid(strip(C, [[-60, 9], [-34, 4.6], [-18, 1.9], [-10, .8], [-T - 1, .22], [-T, 0], [T, 0], [T + 1, .22], [10, .8], [18, 1.9], [34, 4.6], [60, 9]], 0), night ? '#E4E8FA' : '#F7FAFF', { bucket: 'snow' });
    k.solid(strip(C, [[-T, 0], [0, 0], [T, 0]], .035), night ? '#C3CCEF' : '#D9E7F7', { bucket: 'snow' }); [-T, T].forEach((o) => k.solid(strip(C, [[o - .13, 0], [o + .13, 0]], .07), '#9DBBE4')); [-1.9, .4, 2.2].forEach((o) => k.solid(strip(C, [[o - .09, 0], [o + .09, 0]], .055), night ? '#B2BEE8' : '#C6D9F0'));
    /* 출발과 도착 문 */
    [[2, '출발', PAPER.red], [TRACK.len, '도착', PAPER.blue]].forEach(([d, t, c]) => { const x = C.cx(d), y = C.y(d); [-1, 1].forEach((q) => { k.cyl(.22, .26, 6, SNOW, { p: [x + q * (T + .5), y + 3, -d], n: 12 }); for (let i = 0; i < 6; i++) k.cyl(.265, .265, .46, c, { p: [x + q * (T + .5), y + .6 + i, -d], r: [0, 0, .14], n: 12 }); k.ball(.42, PAPER.yellow, { p: [x + q * (T + .5), y + 6.2, -d], n: 12, m: 9 }); }); k.sheet(rect(T * 2 + 1.6, 1.3), c, { t: .2, p: [x, y + 4.7, -d] }).sheet(rect(T * 2 + 1.1, 1), SNOW, { t: .1, p: [x, y + 4.85, -d + .14] }); const m = textPlane(d > 9 ? `${t} · ${C.name}` : t, 7, { w: 900, h: 128, size: 96, color: d > 9 ? '#2F6FB0' : '#B33429' }); m.position.set(x, y + 5.35, -d + .28); scene.add(m); });
    for (let i = 0; i < 12; i++) k.box(T / 6, .03, 1, i % 2 ? '#3B3A4A' : SNOW, { p: [C.cx(TRACK.len) - T + T / 12 + i * T / 6, C.y(TRACK.len) + .09, -TRACK.len + (i % 2 ? .5 : 0)] }).box(T / 6, .03, 1, i % 2 ? SNOW : '#3B3A4A', { p: [C.cx(TRACK.len) - T + T / 12 + i * T / 6, C.y(TRACK.len) + .09, -TRACK.len - 1 + (i % 2 ? .5 : 0)] });
    /* 점프대 */
    C.ramps.forEach((r) => { const y = C.y(r.d), s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(3.4, 0); s.lineTo(3.4, .95); s.quadraticCurveTo(1.9, .25, 0, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 3.3, bevelEnabled: false, curveSegments: 7 }); g.translate(0, 0, -1.65); g.rotateY(HALF); k.solid(g, '#8FC3F0', { p: [r.x, y - .25, -r.d + 3.1], bucket: 'crayon' }); [-.8, 0, .8].forEach((o) => k.sheet([[-.3, 0], [0, .4], [.3, 0], [.3, -.16], [0, .24], [-.3, -.16]], PAPER.yellow, { t: .03, p: [r.x + o, y + .2, -r.d + 1.2], r: [-1.25, 0, 0], wobble: 0 })); });
    const solid = k.build({ cast: false }); solid.traverse((o) => { o.frustumCulled = false; }); scene.add(solid);
    /* 나무, 바위, 깃발 */
    const flocks = [], add = (kit, list) => { const f = new Flock(scene, kit, list); flocks.push(f); return f; }, rnd = seeded(C.week + 5), pine = (a) => { const q = new Kit(); q.cyl(.18, .24, 1, PAPER.bark, { p: [0, .4, 0], n: 7, bucket: 'kraft' }); [[1.5, 1.9, .7], [1.15, 1.7, 1.7], [.8, 1.6, 2.7]].forEach(([r, h, y], i) => q.cone(r, h, a[i], { p: [0, y, 0], n: 8, bucket: 'crayon' }).cone(r * .74, h * .62, SNOW, { p: [0, y + h * .4, 0], n: 8, bucket: 'snow' })); return q; };
    const woods = [[], []]; for (let d = -14; d < TRACK.len + 90; d += few ? 5.2 : 3.6) [-1, 1].forEach((s) => { const o = s * (8.4 + rnd() * 17), x = C.cx(d) + o, a = Math.abs(o); woods[rnd() < .5 ? 0 : 1].push({ x, y: C.y(d) + (a < 10 ? .5 : a < 18 ? .8 + (a - 10) * .14 : 1.9 + (a - 18) * .17) - .2, z: -d, s: .9 + rnd() * .9, ry: rnd() * 6 }); }); add(pine(['#3E8E74', '#4BA183', '#62B798']), woods[0]); add(pine(['#4A7FA8', '#5B94BE', '#79AED2']), woods[1]);
    const rock = new Kit().ball(1, '#8E9BB8', { p: [0, .45, 0], s: [1.1, .85, .9], n: 9, m: 7 }).ball(.8, SNOW, { p: [-.05, .98, 0], s: [1.15, .4, 1], n: 10, m: 6, bucket: 'snow' }), stump = new Kit().cyl(.62, .74, .9, '#A9764A', { p: [0, .45, 0], n: 13, bucket: 'kraft' }).cyl(.6, .6, .05, '#EFCF9B', { p: [0, .92, 0], n: 13 }).ball(.66, SNOW, { p: [.05, .98, -.05], s: [1, .3, .8], n: 11, m: 6, bucket: 'snow' });
    [rock, stump].forEach((q, n) => add(q, C.rocks.filter((r) => r.k === n).map((r) => ({ x: r.x, y: C.y(r.d), z: -r.d, s: 1, ry: 0 }))));
    const flag = (c) => new Kit().cyl(.07, .07, 2.5, SNOW, { p: [0, 1.25, 0], n: 8 }).ball(.13, c, { p: [0, 2.55, 0], n: 8, m: 6 }).sheet([[0, 0], [1.05, -.34], [0, -.72]], c, { t: .05, p: [.05, 2.4, 0], bucket: 'crayon' }), G_ = TRACK.gate;
    const reds = add(flag(PAPER.red), C.gates.map((g) => ({ x: g.x - G_, y: C.y(g.d), z: -g.d, s: 1, ry: Math.PI, g }))), blues = add(flag(PAPER.blue), C.gates.map((g) => ({ x: g.x + G_, y: C.y(g.d), z: -g.d, s: 1, ry: 0, g })));
    /* 깃발 사이를 가리키는 바닥 무늬 */
    const mat = new Kit(); [0, .8].forEach((z) => mat.sheet([[-.75, 0], [0, .55], [.75, 0], [.75, -.3], [0, .25], [-.75, -.3]], '#FFC94A', { t: .02, p: [0, .1, z], r: [-HALF, 0, 0], wobble: 0 })); add(mat, C.gates.map((g) => ({ x: g.x, y: C.y(g.d), z: -g.d + 3, s: 1, ry: 0 })));
    const rider = new THREE.Group(), sk = new Kit(); sledKit(sk, PAPER.red); const sg = sk.build({ cast: false }); sg.rotation.y = Math.PI; sg.scale.setScalar(1.25); const me = new Sticker(save.who, art(), false); me.root.scale.setScalar(.92); me.root.position.set(0, .4, .1); rider.add(sg, me.root); rider.traverse((o) => { o.frustumCulled = false; }); scene.add(rider);
    const shade = new THREE.Mesh(new THREE.CircleGeometry(.8, 20).rotateX(-HALF), new THREE.MeshBasicMaterial({ color: '#5B77AE', transparent: true, opacity: .3, depthWrite: false })); scene.add(shade);
    /* 날리는 눈 */
    const N = few ? 90 : 170, pts = new Float32Array(N * 3), pv = []; for (let i = 0; i < N; i++) pv.push({ life: 0, x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0 }); const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pts, 3)); const spray = new THREE.Points(pg, new THREE.PointsMaterial({ color: '#FFFFFF', size: .26, map: dot(), transparent: true, opacity: .92, depthWrite: false })); spray.frustumCulled = false; scene.add(spray);
    return { scene, flocks, rider, me, shade, spray, pv, pts, at: 0, flags: [reds, blues], drop: false };
  }
  const camera = new THREE.PerspectiveCamera(58, 1, .3, 260), eye = new THREE.Vector3(), look = new THREE.Vector3(); let asp = 0;
  const puff = (n, x, y, z, p = 1) => { const V = G.view; for (let i = 0; i < n; i++) { const q = V.pv[V.at = (V.at + 1) % V.pv.length]; q.life = .5 + Math.random() * .4; q.x = x + (Math.random() - .5) * .9; q.y = y + .1; q.z = z; q.vx = (Math.random() - .5) * 4 * p; q.vy = (1.4 + Math.random() * 2.6) * p; q.vz = Math.random() * 2; } };
  function cheer(text, sec = .8) { shout.textContent = text; G.shout = sec; }

  function frame(dt) {
    if (!G) return; G.t += dt; const { run: S, course: C, view: V } = G;
    if (G.phase === 'ready') { const n = 3 - Math.floor(G.t / .8), text = n > 0 ? String(n) : '출발!'; if (shout.textContent !== text) { shout.textContent = text; audio[n > 0 ? 'pop' : 'pick'](); } if (G.t > 2.4) { G.phase = 'run'; G.shout = .5; audio.blow(); } }
    else if (G.shout > 0 && (G.shout -= dt) <= 0) shout.textContent = '';
    if (G.phase === 'run') {
      const key = (held.has('r') ? 1 : 0) - (held.has('l') ? 1 : 0), steer = key || (drag ? clamp((drag.x - drag.from) / (innerWidth < 760 ? 52 : 110), -1, 1) : 0); G.steer += (steer - G.steer) * Math.min(1, dt * 14);
      let left = dt; while (left > 0 && !S.over) { const q = Math.min(left, 1 / 90); S.step(q, G.steer); left -= q; const y = C.y(S.d); if (S.say === 'gate') { audio.blip(520 + Math.min(S.combo, 12) * 45); if (S.combo > 2 && S.combo % 5 === 0) cheer(`${S.combo}번 연속!`); } if (S.say === 'miss') { audio.nibble(); cheer('+1.5초', .6); } if (S.say === 'jump') { audio.puff(); puff(14, S.x, y, -S.d); } if (S.say === 'land') { audio.step(false); puff(26, S.x, y, -S.d, 1.3); } if (S.say === 'hit') { audio.knock(); cheer('꽈당!', .6); puff(44, S.x, y, -S.d, 1.7); } }
      timeEl.textContent = (S.time() / 100).toFixed(2); bar.style.transform = `scaleX(${clamp(S.d / TRACK.len, 0, 1)})`; gateEl.textContent = `${S.next - S.miss}/${C.gates.length}`;
      if (S.over) { G.phase = 'end'; G.t = 0; cheer('도착!', 9); audio.fanfare(); held.clear(); drag = null; }
    }
    if (G.phase === 'end') { S.d += S.v * dt; S.v *= Math.exp(-dt * 1.5); S.x += (C.cx(S.d) - S.x) * Math.min(1, dt * 2); if (G.t > 1.9) { finish(); return; } }
    const out = Math.max(0, Math.abs(S.x - C.cx(S.d)) - TRACK.half), lift = out < 1 ? out * .3 : .3 + (out - 1) * .19, y = C.y(S.d) + lift + S.h, tum = S.tumble ? Math.sin(S.tumble * 26) * .5 : 0; V.rider.position.set(S.x, y, -S.d); V.rider.rotation.z = -S.vx * .028 + tum; V.rider.rotation.y = -S.vx * .03; V.rider.rotation.x = S.h > 0 ? clamp(S.vy * .05, -.3, .35) : -.08; V.me.update(dt, 0, 0, G.t); V.me.body.rotation.y = 0; V.shade.position.set(S.x, C.y(S.d) + lift + .09, -S.d); V.shade.scale.setScalar(Math.max(.45, 1 - S.h * .16));
    if (S.h <= 0 && S.v > 8 && Math.random() < .5 + Math.abs(G.steer) * .5) puff(Math.abs(G.steer) > .5 ? 2 : 1, S.x - Math.sign(S.vx) * .3, y, -S.d + .5, .35 + Math.abs(S.vx) * .04);
    V.pv.forEach((q, i) => { if (q.life > 0) { q.life -= dt; q.vy -= 6 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.life <= 0) q.y = -999; } V.pts[i * 3] = q.x; V.pts[i * 3 + 1] = q.y; V.pts[i * 3 + 2] = q.z; }); V.spray.geometry.attributes.position.needsUpdate = true;
    /* 지나간 깃발은 통과하면 커졌다가, 놓치면 기울어요 */
    V.flags.forEach((f, n) => { let hit = false; f.items.forEach((q) => { if (q.g.ok === undefined || q.done) return; q.done = 1; if (q.g.ok) q.s = 1.25; else q.tilt = n ? -.5 : .5; hit = true; }); if (hit) V.stale = true; });
    if (V.stale || Math.abs((V.seen ?? -99) - S.d) > 6) { V.seen = S.d; V.stale = false; const w = { x: S.x, half: 80, near: -S.d + 14, far: -S.d - 120 }; V.flocks.forEach((f) => f.update(w)); }
    const a = innerWidth / innerHeight; if (a !== asp) { asp = a; camera.aspect = a; } const wide = a < .8 ? 68 : 56, fov = wide + (still ? 0 : clamp((S.v - 18) * .55, 0, 7)); camera.fov += (fov - camera.fov) * Math.min(1, dt * 3); camera.updateProjectionMatrix();
    SEE.w = 0; const slim = a < .8, cx = mix(S.x, C.cx(S.d + 10), slim ? .1 : .28), cy = C.y(S.d), k = G.t < .05 && G.phase === 'ready' ? 1 : Math.min(1, dt * 7); eye.x += (cx - eye.x) * k; eye.y = cy + 4.3 + S.h * .35; eye.z = -S.d + (a < .8 ? 9.4 : 8.2); look.x += (mix(S.x, C.cx(S.d + 16), slim ? .14 : .45) - look.x) * k; look.y = cy + .9 + S.h * .4; look.z = -S.d - 7; camera.position.copy(eye); camera.lookAt(look); if (!still) camera.rotateZ(-S.vx * .0035); camera.updateMatrixWorld();
    renderer.render(V.scene, camera);
  }

  /* ---------- 시작과 끝 ---------- */
  function start() {
    panels.close(); held.clear(); drag = null; const course = courseOf(weekNo()), run = createRun(course); G = { phase: 'ready', t: 0, course, run, steer: 0, shout: 0, view: build(course) }; box.hidden = false; timeEl.textContent = '0.00'; gateEl.textContent = `0/${course.gates.length}`; bar.style.transform = 'scaleX(0)'; shout.textContent = ''; document.body.classList.add('milling', 'sledding'); onOn(true); box.focus({ preventScroll: true }); camera.fov = 56;
  }
  function stop() {
    if (!G) return; const s = G.view.scene; G = null; s.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); if (s.background && s.background.dispose) s.background.dispose(); held.clear(); drag = null; box.hidden = true; document.body.classList.remove('milling', 'sledding'); onOn(false);
  }
  box.addEventListener('pointerdown', (e) => { if (e.target.closest('.btn')) return; e.preventDefault(); drag = { id: e.pointerId, from: e.clientX, x: e.clientX }; try { box.setPointerCapture(e.pointerId); } catch { /* 이미 떨어진 손가락 */ } });
  box.addEventListener('pointermove', (e) => { if (drag && e.pointerId === drag.id) { drag.x = e.clientX; const m = innerWidth < 760 ? 52 : 110; if (drag.x - drag.from > m) drag.from = drag.x - m; if (drag.from - drag.x > m) drag.from = drag.x + m; } }); ['pointerup', 'pointercancel'].forEach((n) => box.addEventListener(n, (e) => { if (drag && e.pointerId === drag.id) drag = null; }));
  const KEY = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
  addEventListener('keydown', (e) => { if (!G) return; if (KEY[e.code]) { held.add(KEY[e.code]); e.preventDefault(); } else if (e.code === 'Escape') { e.preventDefault(); stop(); } }); addEventListener('keyup', (e) => held.delete(KEY[e.code])); addEventListener('blur', () => held.clear());

  /* ---------- 기록과 상품 ---------- */
  const mine = () => { const s = bookOf(save.who).sled; return s || null; }, week = () => { const s = mine(); return s && s.w === weekNo() ? s.t : 0; };
  function finish() {
    const S = G.run, t = S.time(), C = G.course; stop(); const m = save.met, day = dayNo(), old = week(), best = mine() ? mine().b || mine().t : 0; if (m['sled:d'] !== day) { m['sled:d'] = day; m['sled:n'] = 0; }
    last = { t, miss: S.miss, hit: S.hit, gates: C.gates.length, rec: !best || t < best, wk: !old || t < old, pay: 0, won: [] }; m['sled:all'] = (m['sled:all'] || 0) + 1; if (m['sled:n'] < SLED.paid) { m['sled:n']++; last.pay = SLED.pay; coins(SLED.pay); }
    while ((m['sled:medal'] || 0) < SLED.medals.length && t <= SLED.medals[m['sled:medal'] || 0].at) { const p = SLED.medals[m['sled:medal'] || 0]; m['sled:medal'] = (m['sled:medal'] || 0) + 1; gain(p.gift); last.won.push(p); }
    touch(); if (last.wk || last.rec) jot((q) => { const o = q.sled && q.sled.w === weekNo() ? q.sled.t : 99999, b = q.sled ? q.sled.b || q.sled.t : 99999, h = q.sled ? { ...q.sled.h, [q.sled.w]: q.sled.t } : {}; h[weekNo()] = Math.min(o, t); q.sled = { t: Math.min(o, t), w: weekNo(), d: day, b: Math.min(b, t), h }; }, true); if (last.won.length || last.rec) audio.fanfare(); panels.show('sled');
  }
  function page() {
    const C = courseOf(weekNo()), list = WHO.map((w) => [w, bookOf(w).sled]).filter(([, s]) => s && s.w === weekNo()).sort((a, b) => a[1].t - b[1].t), got = save.met['sled:medal'] || 0, all = WHO.map((w) => [w, bookOf(w).sled]).filter(([, s]) => s).map(([w, s]) => [w, s.b || s.t]).sort((a, b) => a[1] - b[1])[0];
    const res = last ? el('div', 'mill-result', last.rec ? el('em', '', '내 최고 기록!') : last.wk ? el('em', '', '이번 주 최고 기록!') : null, el('strong', '', clock_(last.t)), el('p', '', `깃발 ${last.gates - last.miss}/${last.gates}${last.miss ? ` · 놓친 깃발 +${(last.miss * SLED.miss / 100).toFixed(1)}초` : ' · 하나도 놓치지 않았어요!'}${last.hit ? ` · 꽈당 ${last.hit}번` : ''}`), last.pay ? el('p', '', `${ISLAND.coin} ${last.pay}개를 받았어요`) : null, ...last.won.map((p) => el('p', 'won', icon(p.gift, 44), `${p.name} 상품: ${ITEMS[p.gift].name}${ITEMS[p.gift].cased ? `. ${inCase()}` : ''}`))) : null; last = null;
    panels.fill(...head('눈썰매 언덕', `이번 주 코스는 "${C.name}"이에요. 코스는 월요일마다 바뀌어요.`), res, el('div', 'foot', btn(res ? '한 번 더!' : '출발!', 'green', start)), el('p', 'hint', '왼쪽 오른쪽 방향키를 누르거나, 화면을 누른 채 옆으로 끌어서 방향을 바꿔요. 빨강과 파랑 깃발 사이로 지나가면 빨라지고, 놓치면 1.5초가 더해져요.'),
      el('span', 'lbl top', '이번 주 기록'), list.length ? el('ol', 'ranks', list.map(([w, s], i) => el('li', w === save.who ? 'mine' : '', el('i', `no n${i + 1}`, String(i + 1)), Object.assign(new Image(36, 36), { src: CAST[w].src, alt: '' }), el('b', '', penName(w)), el('span', '', clock_(s.t))))) : el('p', 'hint', '이번 주에는 아직 아무도 타지 않았어요. 첫 기록을 남겨 보세요!'), all ? el('p', 'hint', `지금까지 가장 빠른 기록은 ${penName(all[0])}님의 ${clock_(all[1])}예요.`) : null,
      el('span', 'lbl top', '상품'), el('div', 'shop-list', SLED.medals.map((p, i) => el('div', `good${i < got ? ' has' : ''}`, icon(p.gift, 46), el('div', '', el('b', '', ITEMS[p.gift].name), el('p', '', i ? `${clock_(p.at)} 안에 들어오면 받는 ${p.name} 상품` : '끝까지 내려오면 받아요')), i < got ? el('span', 'done-tag', '받았어요') : null))), el('p', 'hint', `하루 ${SLED.paid}번까지는 탈 때마다 ${ISLAND.coin} ${SLED.pay}개도 받아요. 그 주에 가장 빨랐던 친구의 진열장에는 월요일에 트로피가 놓여요.`));
  }
  panels.add('sled', page);
  return { get on() { return !!G; }, frame, start, stop, open() { last = null; panels.show('sled'); }, get game() { return G; } };
}
