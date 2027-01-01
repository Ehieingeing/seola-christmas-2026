/* 바다 나라: 별주부 거북이를 타고 내려가는 해저마을(sea:town)과 용궁 대전(sea:palace).
   탐험 섬(trip.js)처럼 방으로 다뤄서, 같이 내려간 친구가 서로 보여요. 이야기는 seastory.js, 모형은 seakit.js, 고래 배 속은 belly.js */
import * as THREE from 'three';
import { Kit, rect, circle, starPts, seeded, textPlane } from '../../js/paper.js';
import { spriteMaterial } from '../../js/world.js';
import { Sticker } from '../../js/actors.js';
import { Flock, inside, lay, wall, road, blob, groundY, DRY } from './land.js';
import { iconMaterial } from './icons.js';
import { ITEMS } from './data.js';
import { save } from './save.js';
import { kday } from './weather.js';
import { FOLK, folkArt } from './seafolk.js';
import * as M from './seakit.js';

const HALF = Math.PI / 2, TAU = Math.PI * 2, SNOW = '#FFFDF6', C = { bucket: 'crayon' }, K = { bucket: 'kraft' };
export const seaDay = () => Math.floor(Date.parse(kday()) / 864e5);
/* 본섬(40 x 27)의 절반 넓이 */
const SIZE = { rx: 28, rz: 19 };
const MOOD = {
  day: { top: '#C9F5F2', mid: '#5FBBD6', low: '#2F86B4', fog: '#58B0CC', sky: '#DDF8FB', ground: '#8FC0CC', hemi: 1.95, sunColor: '#EAFBFF', sun: 1.55, glow: .55, paper: '#EDF8FA' },
  dusk: { top: '#4E86BC', mid: '#2C5C9A', low: '#1D3B70', fog: '#31609A', sky: '#AFCBF2', ground: '#5F7DAE', hemi: 1.7, sunColor: '#BBD3FF', sun: 1, glow: 1, paper: '#CBDAF2' }
};
/* 내리는 곳, 용궁 문 앞, 거북이가 쉬는 자리 */
export const SEAT = { turtle: { x: -4.6, z: 14.6 }, dock: { x: -1.2, z: 15 }, door: { x: 0, z: -4.3 }, horn: { x: 17.7, z: 12.2 }, secret: { x: 22.5, z: -12 } };

/* 본섬에서 거북이가 쉬는 바닷가 (왼쪽 아래)와 내리는 자리 */
export const SHORE = { x: -27, z: 20, dock: { x: -23.6, z: 20.2 } };
export function turtleRest(scene, land, turtle) {
  const { x, z } = SHORE, y = groundY(x, z), k = new Kit(); turtle.root.position.set(x, y, z); scene.add(turtle.root);
  k.cyl(.07, .09, 1.5, '#B98A55', { p: [0, .75, 0], n: 8, ...K }).sheet(rect(1.9, .78), '#FFF4DC', { t: .1, p: [0, 1.05, .07], r: [0, 0, .04], ...C }).sheet(circle(.16, 7), '#F9B7CF', { t: .06, p: [.9, 1.82, .16] }).sheet(starPts(.19, .5), '#F9885C', { t: .06, p: [-.86, 1.1, .17], ...C }); const g = k.build(); g.position.set(x - .5, groundY(x - .5, z - 1.9), z - 1.9); scene.add(g); label(g, '용궁 가는 거북이', 1.72, 0, 1.44, .2, { size: 50, color: '#2F6FB0' }, [0, 0, .04]);
  land.colliders.push({ x, z, hx: 1.7, hz: 1.05, a: 0 }, { x: x - .5, z: z - 1.9, hx: .9, hz: .16, a: 0 }); land.wild.beach = land.wild.beach.filter((p) => Math.hypot(p.x - x, p.z - z) > 3.6);
}

/* ---------- 물속 빛: 바닥에 어른거리는 물그림자, 위에서 내려오는 빛줄기 ---------- */
let netTex = null, rayTex = null;
function lightNet() {
  if (netTex) return netTex; const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), img = g.createImageData(N, N), W = [[1, 2, 0], [-2, 1, 1.7], [3, 1, 4.1], [1, -3, 2.6], [-2, -3, 5.3]];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let u = x / N * TAU, v = y / N * TAU; const a = u + .55 * Math.sin(2 * v + 1) + .3 * Math.sin(3 * u + v), b = v + .55 * Math.sin(2 * u + 2.4) + .3 * Math.sin(3 * v - u); let s = 0; W.forEach(([p, q, r]) => { s += Math.sin(p * a + q * b + r); }); const e = Math.pow(Math.max(0, 1 - Math.abs(s) * .62), 3), i = (y * N + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = 255; img.data[i + 3] = e * 255; }
  g.putImageData(img, 0, 0); netTex = new THREE.CanvasTexture(c); netTex.wrapS = netTex.wrapT = THREE.RepeatWrapping; return netTex;
}
function rayMap() {
  if (rayTex) return rayTex; const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d');
  for (let x = 0; x < 64; x++) { const q = Math.pow(Math.sin((x + .5) / 64 * Math.PI), 1.6), l = g.createLinearGradient(0, 0, 0, 128); l.addColorStop(0, `rgba(255,255,255,${.9 * q})`); l.addColorStop(.55, `rgba(255,255,255,${.4 * q})`); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(x, 0, 1, 128); }
  rayTex = new THREE.CanvasTexture(c); return rayTex;
}

/* 바닷속에서는 모두 바닥에서 살짝 떠서 둥실거려요 */
export const afloat = (env) => (x, z) => .2 + (env.still ? 0 : Math.sin(env.time() * 1.7 + x * .5 + z * .3) * .09);

/* ---------- 바다 나라 사람: 제자리에 서서 나를 바라봐요 ---------- */
export function crowd(scene, env, list, lift = () => 0) {
  const folk = {}, day = seaDay();
  Object.entries(list).forEach(([id, [x, z, y = 0, r = 2.2]]) => { const s = new Sticker(id, folkArt(id, day)); s.home = { x, z, y }; s.root.position.set(x, y + lift(x, z), z); scene.add(s.root); env.cast.push(s); folk[id] = s; s.spot = { x, z, h: FOLK[id].height + y + .5, r, label: `${FOLK[id].name}에게 말 걸기`, run: () => env.meet(id, s) }; });
  return {
    folk, spots: Object.values(folk).map((s) => s.spot), colliders: Object.values(folk).map((s) => ({ x: s.home.x, z: s.home.z, r: .36 })),
    update(dt, clock) { const name = env.speaker(); Object.values(folk).forEach((s) => { const dx = env.pos.x - s.home.x, near = Math.hypot(dx, env.pos.z - s.home.z) < 3.2; s.lookX = near ? Math.max(-1, Math.min(1, dx / 2.4)) * .4 : Math.sin(clock * .5 + s.phase) * .16; if (name === s.info.name) s.talking = .1; if (!env.still && !name && Math.random() < dt * .07) s.hop(.35); s.update(dt, 0, 0, clock); s.body.position.y += s.home.y ? .05 : .2; if (!env.still) { s.body.position.y += Math.sin(clock * 1.5 + s.phase) * (s.home.y ? .04 : .1); s.body.rotation.z += Math.sin(clock * 1.1 + s.phase) * .035; } }); },
    leave() { Object.values(folk).forEach((s) => { const i = env.cast.indexOf(s); if (i >= 0) env.cast.splice(i, 1); }); }
  };
}
const label = (scene, text, w, x, y, z, o = {}, r = [0, 0, 0]) => { const f = { w: 384, h: 100, size: 72, color: '#5B3A24', font: '"Single Day"', weight: 400, ...o }; document.fonts.load(`400 60px ${f.font}`, text).catch(() => {}).then(() => { const m = textPlane(text, w, f); m.position.set(x, y, z); m.rotation.set(...r); m.userData.text = true; scene.add(m); }); };
export function wipe(scene) { scene.traverse((o) => { if (o.geometry && o.isMesh && !o.userData.keep) o.geometry.dispose(); if (o.isSprite || o.userData.own || o.userData.text) o.material.dispose(); if (o.userData.text) o.material.map.dispose(); }); }

/* env: { bits, still, few, audio, cast, pos, speaker(), meet(주민, 스티커), turtle, time(), riding(), dark(), board(), enter(), ride(물방울 자리), find(물건), finds, onTake(), table() } */
export function createSea(env) {
  const { rx, rz } = SIZE, scene = new THREE.Scene(), rnd = seeded(77), ticks = [], dock = { ...SEAT.dock };
  const line = (grow) => Array.from({ length: 180 }, (_, i) => { const a = i / 180 * TAU, c = Math.cos(a), s = Math.sin(a), w = 1 + .03 * Math.sin(a * 3 + 1) + .022 * Math.sin(a * 5 + 2) + .012 * Math.sin(a * 11); return [Math.sign(c) * Math.pow(Math.abs(c), .84) * (rx + grow) * w, Math.sign(s) * Math.pow(Math.abs(s), .84) * (rz + grow) * w]; });
  const S = SEAT.secret, shore = line(0), edge = line(-.8), nook = blob(S.x, S.z, 7.6, 5.6, 5, 40), nookIn = blob(S.x, S.z, 6.9, 4.9, 5, 40), canWalk = (x, z) => inside(edge, x, z) || inside(nookIn, x, z);
  const room = { id: 'sea:town', sea: true, wild: true, deep: true, name: '바다 나라', scene, w: (rx + 4) * 2, d: (rz + 3) * 2, outX: 0, reach: rx - 7, dock, colliders: [], spots: [], doors: { 'sea:palace': { x: SEAT.door.x, z: SEAT.door.z }, 'sea:whale': { x: SEAT.horn.x, z: SEAT.horn.z } }, refresh() {}, canWalk, floorY: afloat(env) };

  /* ---------- 땅: 산호 모래, 조개 길, 아래로 층층이 깊어지는 바다 ---------- */
  const k = new Kit(); k.dry = true; lay(k, shore, 0, '#F0DFB4', 'snow', DRY); wall(k, shore, 0, -.7, '#D9BE8C', 'edge');
  [[1.3, -.7, '#7FB9C6', '#6CA6B8'], [3, -1.5, '#5E9DB8', '#4F8CAB'], [5.2, -2.4, '#447FA6', '#386F97']].forEach(([g, y, c, d]) => { lay(k, line(g), y, c, 'crayon', DRY); wall(k, line(g), y, y - 1, d, 'edge'); });
  lay(k, blob(S.x + .6, S.z, 9, 7, 5, 40), -.7, '#7C9CC0', 'crayon', DRY); lay(k, nook, .006, '#CDBBE0', 'snow', DRY); wall(k, nook, .006, -.7, '#A895C4', 'edge');
  let made = 0; for (let i = 0; i < 300 && made < 24; i++) { const x = (rnd() - .5) * rx * 2, z = (rnd() - .5) * rz * 2, r = 1 + rnd() * 2, p = blob(x, z, r, r * .66, i + 40); if (!p.every(([a, b]) => inside(edge, a, b))) continue; lay(k, p, .008 + (made % 4) * .003, ['#F7EAC6', '#E6D2A2', '#DDE3C4', '#F9E3CF'][made++ % 4], 'snow', DRY); }
  const ways = [[[[0, 17], [.5, 12], [-.3, 7], [0, -4.6]], 2.7], [[[-1, 3.4], [-7, 1.6], [-13, 0], [-19.5, 3.4]], 1.9], [[[1, 3.4], [7, 1.6], [13, 0], [20, 3.2]], 1.9], [[[-1.4, 6], [-6, 8.6], [-12.6, 9.6]], 1.7], [[[1.4, 6], [6, 8.6], [12.6, 9.6], [17.6, 12]], 1.7]], roads = ways.map(([p, w]) => road(p, w));
  ways.forEach(([p, w]) => { lay(k, road(p, w), .024, '#D7B98C', 'kraft', DRY); lay(k, road(p, w - .32), .034, '#FFF4DC', 'paper', DRY); });
  lay(k, blob(0, 3.6, 4.5, 3.7, 3, 44), .04, '#D7B98C', 'kraft', DRY); lay(k, blob(0, 3.6, 4.2, 3.4, 3, 44), .05, '#CFEFF0', 'paper', DRY); lay(k, blob(0, 3.6, 3.2, 2.5, 3, 44), .058, '#FFF4DC', 'paper', DRY);
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; k.sheet(circle(.17, 8, 0, 0, .8), ['#F9B7CF', '#8FD0E8', '#FFE27A'][i % 3], { t: .03, p: [Math.cos(a) * 3.72, .075, 3.6 + Math.sin(a) * 2.95], r: [-HALF, 0, 0], wobble: 0, ...C }); }
  const flat = k.build({ cast: false }); scene.add(flat);
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(200, 130, 1, 76), new THREE.MeshLambertMaterial({ color: '#2F6C98' })); bed.rotation.x = -HALF; bed.position.set(0, -3.4, -14); bed.receiveShadow = true; bed.userData.own = true; scene.add(bed);
  /* 뒤쪽: 깊은 바다의 종이 언덕 네 겹 */
  const back = new Kit(); ['#4E9DBB', '#3F87AE', '#33719E', '#285C8C'].forEach((c, i) => { const p = [[-110, -7], [110, -7]]; for (let x = 110; x >= -110; x -= 1.7) p.push([x, -.6 + i * 2.1 + Math.sin(x * .1 + i * 2.1) * (1.1 + i * .6) + Math.sin(x * .27 + i * 4) * .6]); const z = -25 - i * 5.5; back.sheet(p.map(([x, y], j) => [x, j < 2 ? y : y + .17]), '#BFE6EE', { t: .2, p: [0, 0, z - .3], wobble: 0 }).sheet(p, c, { t: .4, p: [0, 0, z], wobble: 0, ...C }); });
  scene.add(back.build({ cast: false }));
  const net = new Kit(); net.dry = true; lay(net, edge, .07, '#FFFFFF', 'paper', DRY); const nets = [[.055, .27, 1], [-.04, .17, 1.55]].map(([v, o, s]) => { const t = lightNet().clone(); t.repeat.setScalar(s * .62); t.needsUpdate = true; const g = net.build({ cast: false, receive: false }), m = new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: o, color: '#D9FBFF', blending: THREE.AdditiveBlending, depthWrite: false, fog: false }); g.children.forEach((q) => { q.material = m; q.renderOrder = 1; q.userData.own = true; }); g.position.y = o > .2 ? 0 : .01; scene.add(g); return { t, v, m, o }; });

  /* ---------- 건물과 큰 것들 ---------- */
  const big = new Kit(), taken = [], hit = (x, z, c, ry = 0) => { const q = typeof c === 'number' ? { x, z, r: c } : { x, z, hx: c.hx, hz: c.hz, a: ry }; room.colliders.push(q); taken.push({ x, z, r: q.r || Math.hypot(q.hx, q.hz) }); }, put = (f, x, z, ry = 0, s = 1, c = 0) => { big.push([x, 0, z], [0, ry, 0], s); f(big); big.pop(); if (c) hit(x, z, c, ry); };
  put(M.palace, 0, -10.2); hit(0, -10.2, { hx: 7.9, hz: 3.95 }); hit(0, -5.8, { hx: 2.1, hz: .75 }); label(scene, '용궁', 1.7, 0, 5.72, -8.38, { w: 220, h: 100, size: 96, color: '#FFF3C4' });
  put(M.clam, 0, 3.4, 0, 1, 2.05); put(M.gate, 0, 11.4); [-1.9, 1.9].forEach((x) => hit(x, 11.4, .42)); label(scene, '바다 나라', 2.7, 0, 3.13, 11.55, { color: '#2F6FB0' });
  put(M.HOUSES.jar, -13.6, -5, .12, 1, 2.35); label(scene, '먹물 글방', 1.85, -13.6 + Math.sin(.12) * 2.3, 2.37, -5 + Math.cos(.12) * 2.3, {}, [0, .12, 0]);
  put(M.HOUSES.bakery, -13.4, 6, .1, 1, 2.35); label(scene, '빵빵이네 빵집', 1.85, -13.4 + Math.sin(.1) * 2.27, 2.4, 6 + Math.cos(.1) * 2.27, { size: 60 }, [0, .1, 0]);
  put(M.HOUSES.bottle, 13.6, -4.8, -.1, 1, { hx: 3.3, hz: 1.7 }); label(scene, '바다 우체국', 1.95, 13.6 - Math.sin(.1) * 1.78, 2.32, -4.8 + Math.cos(.1) * 1.78, { size: 66 }, [0, -.1, 0]);
  const glass = new THREE.MeshLambertMaterial({ color: '#BFF0EA', transparent: true, opacity: .3, depthWrite: false, side: THREE.DoubleSide }), bottle = new THREE.Group(); [[new THREE.CylinderGeometry(1.5, 1.5, 4.15, 28, 1, true), -.03], [new THREE.CylinderGeometry(.62, 1.5, .8, 28, 1, true), 2.45], [new THREE.CylinderGeometry(.58, .62, .7, 20, 1, true), 3.2], [new THREE.CircleGeometry(1.5, 28), -2.1]].forEach(([g, x], i) => { const m = new THREE.Mesh(g, glass); if (i < 3) m.rotation.z = -HALF; else m.rotation.y = -HALF; m.position.set(x, 1.62, 0); m.renderOrder = 4; m.userData.own = true; bottle.add(m); }); const shine = new Kit(); shine.stick([-1.7, 2.66, .95], [-.3, 2.66, .95], .05, '#FFFFFF', { bucket: 'glow' }).stick([.1, 2.66, .95], [.5, 2.66, .95], .05, '#FFFFFF', { bucket: 'glow' }); bottle.add(shine.build()); bottle.position.set(13.6, 0, -4.8); bottle.rotation.y = -.1; scene.add(bottle);
  put(M.HOUSES.salon, 13.4, 6, -.1, 1, 2.35); label(scene, '싹둑 미용실', 1.85, 13.4 - Math.sin(.1) * 1.82, 2.26, 6 + Math.cos(.1) * 1.82, { size: 66, color: '#B33429' }, [0, -.1, 0]);
  put(M.HOUSES.shells, -21.4, 1.4, .25, 1, { hx: 2.4, hz: .9 }); label(scene, '헌 집 줄게 새 집 다오', 2.55, -21.4 - Math.sin(.25) * .95, 1.66, 1.4 - Math.cos(.25) * .95, { w: 460, size: 54 }, [0, .25, 0]);
  put(M.anchor, -20.8, -9, .3, 1.15, { hx: 1.5, hz: .7 }); put(M.HOUSES.kettle, 18.9, -14, .18, .95, 2.05); put(M.HOUSES.boot, 25.4, -13.6, -.14, .9, { hx: 2, hz: 1.15 }); put(M.scoreboard, 22.2, -12.6, 0, 1, { hx: 1, hz: .2 });
  label(scene, '가위바위보', 1.5, 22.2, 1.7, -12.44, { size: 62, color: '#FFE27A' }); label(scene, '1204 : 0', 1.5, 22.2, 1.24, -12.44, { size: 78, color: SNOW });
  put(M.whaleStop, SEAT.horn.x, SEAT.horn.z - 1.5); hit(SEAT.horn.x - 1.1, SEAT.horn.z - 1.5, .5); hit(SEAT.horn.x + .6, SEAT.horn.z - 1.45, .75); label(scene, '고래 정류장', 1.6, SEAT.horn.x - 1.1, 1.99, SEAT.horn.z - 1.34, { size: 66, color: '#2F6FB0' }); room.spots.push({ x: SEAT.horn.x, z: SEAT.horn.z - .3, h: 4, r: 2, label: '소라 나팔 불기', run: env.horn });
  const vents = [[-7.2, 12.6], [7.6, 13], [-8.2, -2.2]]; vents.forEach(([x, z]) => { put(M.vent, x, z, x, 1, .75); room.spots.push({ x, z: z + .9, h: 1.7, r: 1.9, label: '물방울 타기', run: () => env.ride({ x, z }) }); });
  /* 바다 밑 낭떠러지에 솟은 바위들 */
  [[-34, -6, 4.2], [-32, 7, 3], [33, 4, 3.4], [36, -8, 4.6], [-27, -19, 3.6], [-14, -24, 3], [13, -24, 3.2], [-37, 16, 3.6], [34, 17, 3.2]].forEach(([x, z, s], i) => big.push([x, -3.4, z], [0, i, 0], s).ball(1, ['#5E86A8', '#6C93B4', '#547A9E'][i % 3], { p: [0, .5, 0], s: [1, 1.5, .9], n: 9, m: 7, bucket: 'snow' }).ball(.6, '#7BA2C0', { p: [.7, .3, .3], s: [1, 1.2, 1], n: 8, m: 6, bucket: 'snow' }).pop());
  scene.add(big.build());

  /* ---------- 산호 숲과 해초 (일렁일렁 흔들려요) ---------- */
  const whole = { x: 0, half: 999, near: 999, far: -999 }, swaying = [], isRoad = (x, z) => roads.some((p) => inside(p, x, z)) || Math.hypot(x / 4.6, (z - 3.6) / 3.8) < 1 || Math.hypot(x - dock.x, z - dock.z) < 2 || Math.hypot(x - SEAT.turtle.x, z - SEAT.turtle.z) < 2.6;
  const FOLKS = { octo: [-10.4, -2], seahorse: [9.6, -2], puffer: [-10, 8.2], crab: [10, 8.2], hermit: [-19.2, 1.6], angler: [20.9, 1.4], shrimp: [-2.9, -4.5], shrimp2: [2.9, -4.5], cucumber: [20.7, -10.6], urchin: [23.8, -10.5] }, people = crowd(scene, env, FOLKS); room.people = people.folk; room.spots.push(...people.spots); room.colliders.push(...people.colliders); Object.values(FOLKS).forEach(([x, z]) => taken.push({ x, z, r: 1.1 }));
  const some = (n, test, gap, [lo, hi] = [.85, 1.25]) => { const out = []; for (let i = 0; i < n * 50 && out.length < n; i++) { const x = (rnd() - .5) * rx * 1.94, z = (rnd() - .5) * rz * 1.94; if (!inside(edge, x, z) || inside(nook, x, z) || isRoad(x, z) || !test(x, z) || taken.some((t) => Math.hypot(t.x - x, t.z - z) < t.r + Math.min(gap, 1.4) * .7) || out.some((t) => Math.hypot(t.x - x, t.z - z) < gap)) continue; out.push({ x, z, s: lo + rnd() * (hi - lo), ry: (rnd() - .5) * 1.2, ph: rnd() * 6 }); } return out; };
  const many = (kit, items, r, sway) => { if (!items.length) return; const f = new Flock(scene, kit, items, { cast: !!r }); f.update(whole); if (sway && !env.still) swaying.push(f); if (r) items.forEach((t) => { room.colliders.push({ x: t.x, z: t.z, r: r * t.s }); taken.push({ x: t.x, z: t.z, r: r * t.s }); }); };
  const lamps = [[-2.1, 8.4], [2.1, 8.4], [-4.5, -2.6], [4.5, -2.6], [-7, 3.6], [7, 3.6], [-15.6, 1.6], [15.6, 1.6], [21.6, 4.6]], glows = []; many(M.lampKit(), lamps.map(([x, z]) => ({ x, z, s: 1, ry: 0 })), .3);
  const glow = (x, y, z, s, o, tint) => { const m = new THREE.Sprite(spriteMaterial(o)); if (tint) m.material.color.set(tint); m.scale.setScalar(s); m.position.set(x, y, z); scene.add(m); glows.push([m, o]); return m; }; lamps.forEach(([x, z]) => glow(x, 2.5, z + .2, 2.6, .8)); glow(0, 1.4, 3.9, 3.6, .7); glow(0, 9, -9.6, 3.4, .7); glow(18.9, 1.5, -11.6, 3, .5); glow(24.9, 2.2, -12.2, 2.4, .5);
  /* 구석을 가리는 해초 울타리. 오른쪽 끝에 틈이 하나 있어요 */
  const wallAt = []; { const p = [[15.2, -16.4], [14.7, -13.2], [15.5, -10.4], [17.6, -8], [20.2, -6.6], [22.6, -6.1], [24.3, -6.3]], c = new THREE.CatmullRomCurve3(p.map(([x, z]) => new THREE.Vector3(x, 0, z))), n = 25; for (let i = 0; i <= n; i++) { const q = c.getPointAt(i / n); wallAt.push({ x: q.x, z: q.z, s: 1.05 + (i * 7 % 5) * .07, ry: (i % 3 - 1) * .3, ph: i * .8 }); } } wallAt.forEach((t) => taken.push({ x: t.x, z: t.z, r: .6 })); taken.push({ x: 26, z: -5.4, r: 2 });
  many(M.weedKit(['#2F8A6B', '#3FA37A', '#276F5E'], 3.1), wallAt, .52, 1);
  many(M.weedKit(['#3E9C7A', '#5FBF8F', '#2F8A6B']), some(26, (x, z) => Math.abs(x) > 5 || z < -14, 2.2, [.8, 1.35]), .3, 1); many(M.weedKit(['#8FC75E', '#B4D96A', '#6FAE4E'], 1.4), some(34, () => 1, 1, [.7, 1.2]), 0, 1); many(M.weedKit(['#C86A8E', '#E089A8', '#A9507A'], 1.7), some(14, () => 1, 1.5, [.8, 1.2]), 0, 1);
  many(M.coralKit('#F2705E', '#F9A08F'), some(10, (x) => Math.abs(x) > 4, 2.2, [.9, 1.6]), .32); many(M.coralKit('#F7B23C', '#FFD27A'), some(8, (x) => Math.abs(x) > 4, 2.2, [.8, 1.4]), .32); many(M.fanKit('#E888B0'), some(9, (x) => Math.abs(x) > 4, 2, [.85, 1.35]), .3, 1); many(M.fanKit('#A98BE0'), some(7, (x) => Math.abs(x) > 4, 2, [.8, 1.25]), .3, 1);
  many(M.tubeKit('#7C9BE0', '#B7CBF7'), some(8, () => 1, 1.8, [.8, 1.25]), .45); many(M.anemoneKit('#F58FB0', '#FFE9F0'), some(10, () => 1, 1.4, [.8, 1.3]), .32); many(M.anemoneKit('#8FD88A', '#F7FFD9'), some(8, () => 1, 1.4, [.8, 1.2]), .32); many(M.rockKit('#8FA3B5', '#A9BCCB'), some(11, () => 1, 2.4, [.7, 1.3]), .85);
  many(M.starKit('#F9885C'), some(14, () => 1, 1.2)); many(M.starKit('#E888B0'), some(9, () => 1, 1.2));

  /* ---------- 떠다니는 것들: 물고기, 해파리, 물방울, 고래 (바닷속이라 실에 매달지 않아요) ---------- */
  const o = new THREE.Object3D(), still = env.still, plate = new THREE.PlaneGeometry(1, 1); plate.userData = {};
  const SCHOOLS = [['clownfish', 7, -9, 2.9, 4.5, 3, 2.6, .34, .62], ['bluetang', 6, 8.5, 3.6, 3, 4, 2.2, -.28, .7], ['butterflyfish', 5, -17, 3.2, -2.5, 3, 2.6, .25, .72], ['damselfish', 9, 17, 3, -.5, 3.4, 2.4, .36, .5], ['seahorse', 3, 5.2, 2.7, 9.8, 1.6, 1, .2, .7], ['mackerel', 9, 0, 6.2, -8, 11, 4, -.16, .85], ['parrotfish', 4, -3, 5, 7, 8, 2, .17, .9], ['mackerel', 8, -14, 7, -13, 8, 3, .18, .8]].filter(([id]) => ITEMS[id]), swim = [];

  SCHOOLS.forEach(([id, n, x, y, z, a, b, v, s]) => { const m = new THREE.InstancedMesh(plate, iconMaterial(id), n); m.frustumCulled = false; scene.add(m); for (let i = 0; i < n; i++) swim.push({ m, i, x, y: y + Math.sin(i * 2.3) * .55, z, a: a + Math.cos(i * 1.9) * .6, b: b + Math.sin(i * 3.1) * .5, v, s: s * (1 + Math.sin(i * 5) * .1), ph: i * .36 + Math.sin(i * 7) * .12 }); });
  const jellies = [['#F7C9E4', '#F29BC6', [[-6.4, 4.6, -5.4], [-17, 3.9, 6.6], [17, 4.4, 10.2], [-24, 4.2, -3]]], ['#CFC2F7', '#A98BE0', [[6.6, 4.9, -5.2], [3.4, 5.4, 15], [22, 4.3, -2.4], [-10, 4.8, 15], [16.6, 4.2, -9]]]].flatMap(([c, d, list]) => { const kit = M.jellyKit(c, d); return list.map(([x, y, z], i) => { const g = kit.build({ cast: false, receive: false }); g.position.set(x, y, z); g.scale.setScalar(.9 + (i % 3) * .2); scene.add(g); return { g, x, y, z, ph: i * 2.1 + y, halo: glow(x, y, z + .5, 2.5, .5, d) }; }); });
  const POP = env.few ? 46 : 84, foam = new THREE.InstancedMesh(new THREE.SphereGeometry(.09, 9, 7), new THREE.MeshBasicMaterial({ color: '#EAFBFF', transparent: true, opacity: .62, depthWrite: false }), POP), drops = Array.from({ length: POP }, (_, i) => { const v = i < 36 ? vents[i % 3] : null, x = v ? v[0] : (rnd() - .5) * 52, z = v ? v[1] : (rnd() - .5) * 34; return { x, z, tight: !!v, v: .8 + rnd() * .9, s: .5 + rnd() * 1.3, ph: rnd() * 9, top: v ? 7.5 : 9 }; }); foam.frustumCulled = false; foam.renderOrder = 5; foam.userData.own = true; scene.add(foam);
  const rays = [[-16, -6, 3.4], [-8, 3, 2.6], [-2, -12, 4.4], [5, 7, 2.4], [10, -6, 3.6], [18, 2, 3], [24, -11, 2.6], [-23, 6, 2.8]].map(([x, z, w], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 17, 1, 6), new THREE.MeshBasicMaterial({ map: rayMap(), transparent: true, opacity: .2, color: '#E4FFFB', blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.material.defines = { NO_FADE: '' }; m.position.set(x, 7.6, z); m.rotation.z = -.24; m.renderOrder = 6; m.frustumCulled = false; m.userData.own = true; scene.add(m); return { m, x, ph: i * 1.9 }; });
  const whale = M.whaleKit().build({ cast: false, receive: false }); whale.scale.setScalar(1.25); scene.add(whale); room.whale = whale;

  /* ---------- 날마다 떨어져 있는 조개껍데기 (하루에 아홉 군데, 주우면 다음 날까지 비어 있어요) ---------- */
  const day = seaDay(); if (save.met.sd !== day) { save.met.sd = day; save.met.sm = 0; } const lay_ = seeded(day * 13 + 5), places = [], things = [];
  for (let i = 0; i < 9; i++) for (let t = 0; t < 200; t++) { const x = (lay_() - .5) * rx * 1.9, z = (lay_() - .5) * rz * 1.9; if (!inside(edge, x, z) || isRoad(x, z) || inside(nook, x, z) || Math.abs(z + 15) < 3.4 || room.colliders.some((c) => Math.hypot(c.x - x, c.z - z) < (c.r || Math.hypot(c.hx, c.hz)) + .8) || places.some((p) => Math.hypot(p.x - x, p.z - z) < 4)) continue; places.push({ x, z }); break; }
  const pick = new THREE.PlaneGeometry(1, 1); pick.translate(0, .42, 0); let r0 = day; places.forEach((p, i) => { r0 = Math.imul(r0 ^ 0x9E3779B9, 0x85EBCA6B + i) >>> 0; const sum = env.finds.reduce((n, [, w]) => n + w, 0); let q = (r0 % 1000) / 1000 * sum, item = env.finds[0][0]; for (const [id, w] of env.finds) { if (q < w) { item = id; break; } q -= w; } if (save.met.sm & 1 << i) return;
    const m = new THREE.Mesh(pick, iconMaterial(item)); m.castShadow = true; m.frustumCulled = false; m.scale.setScalar(.85); m.rotation.x = -.25; m.position.set(p.x, 0, p.z); scene.add(m); const s = { x: p.x, z: p.z, h: 1.2, r: 1.6, label: `${ITEMS[item].name} 줍기`, run() { if (!things.includes(t) || !env.find(item)) return; things.splice(things.indexOf(t), 1); room.spots.splice(room.spots.indexOf(s), 1); scene.remove(m); save.met.sm = (save.met.sm || 0) | 1 << i; env.onTake(); } }, t = { m, s, ph: lay_() * 6 }; things.push(t); room.spots.push(s); });
  room.left = () => things.length;

  /* ---------- 거북이와 용궁 문 ---------- */
  const T = SEAT.turtle; hit(T.x, T.z, { hx: 1.7, hz: 1.05 }); room.spots.push({ x: T.x + 1.5, z: T.z, h: 2.9, r: 2.9, weak: true, label: '별주부에게 말 걸기', run: env.board }, { x: SEAT.door.x, z: SEAT.door.z, h: 3.2, r: 1.5, label: '용궁 들어가기', run: env.enter });
  scene.traverse((m) => { m.frustumCulled = false; });
  room.mood = (name) => MOOD[name === 'dusk' ? 'dusk' : 'day'];

  let blow = 3; room.update = (dt, clock) => {
    const t = still ? 0 : clock; people.update(dt, clock); ticks.forEach((f) => f(dt, clock)); nets.forEach((n, i) => { n.t.offset.set(t * n.v * .22, t * n.v * (i ? -.12 : .16)); n.m.opacity = n.o * (.5 + .5 * Math.sin(t * .6 + i * 2) ** 2) * (env.dark() ? .55 : 1); });
    swaying.forEach((f) => { f.items.forEach((q) => { q.tilt = Math.sin(clock * .9 + q.ph + q.x * .22) * .085; }); f.update(whole); });
    swim.forEach((f) => { const a = t * f.v + f.ph, x = f.x + Math.cos(a) * f.a, z = f.z + Math.sin(a) * f.b, y = f.y + Math.sin(t * .8 + f.ph * 3) * .16, dx = -Math.sin(a) * f.v; o.position.set(x, y, z); o.rotation.set(0, 0, Math.sin(t * 2.2 + f.ph * 5) * .06); o.scale.set(f.s * (dx > 0 ? -1 : 1) * Math.max(.3, Math.min(1, Math.abs(dx / f.v) * 2.2)), f.s, 1); o.updateMatrix(); f.m.setMatrixAt(f.i, o.matrix); });
    jellies.forEach((j) => { const q = t * .9 + j.ph, y = j.y + Math.sin(q) * .38, sq = 1 + Math.sin(q * 2) * .05; j.g.position.y = y; j.g.rotation.z = Math.sin(q * .6) * .1; j.g.children.forEach((m) => m.scale.set(sq, 2 - sq, sq)); j.halo.position.y = y; });
    new Set(swim.map((f) => f.m)).forEach((m) => { m.instanceMatrix.needsUpdate = true; });
    drops.forEach((d, i) => { const u = ((clock * d.v * (still ? .15 : 1) + d.ph) % d.top) / d.top, w = d.tight ? .12 + u * .55 : .2; o.position.set(d.x + Math.sin(u * 9 + d.ph) * w, .6 + u * d.top, d.z + Math.cos(u * 7 + d.ph) * w); o.rotation.set(0, 0, 0); o.scale.setScalar(d.s * (.6 + u * .7) * Math.min(1, (1 - u) * 8)); o.updateMatrix(); foam.setMatrixAt(i, o.matrix); }); foam.instanceMatrix.needsUpdate = true;
    rays.forEach((r) => { r.m.position.x = r.x + Math.sin(t * .12 + r.ph) * 1.6; r.m.material.opacity = (env.dark() ? .07 : .17) * (.55 + .45 * Math.sin(t * .35 + r.ph)); }); glows.forEach(([m, b]) => { m.material.opacity = b * (env.dark() ? .95 : .5) * (still ? 1 : .92 + .08 * Math.sin(clock * 2 + m.position.x)); });
    const w = ((t * .9 + 30) % 130) - 65; whale.position.set(w, 8.5 + Math.sin(t * .3) * .9, -23.5); whale.rotation.z = Math.sin(t * .5) * .05; things.forEach((q) => { q.m.rotation.z = Math.sin(clock * 1.6 + q.ph) * .05; });
    if (env.turtle.root.parent === scene && !env.riding()) { const q = env.turtle.root.position; env.turtle.look = Math.max(-.9, Math.min(1.2, Math.atan2(-(env.pos.z - q.z), env.pos.x - q.x - 1.4))) * (Math.hypot(env.pos.x - q.x, env.pos.z - q.z) < 6 ? .8 : 0); if (!still && (blow -= dt) < 0) { blow = 2.5 + Math.random() * 3; for (let i = 0; i < 4; i++) env.bits.add([q.x + 2.2, 1.2 + i * .1, q.z], [(Math.random() - .5) * .3, .9 + Math.random() * .5, 0], i % 2 ? '#FFFFFF' : '#CFF3F8', { life: 2.2, size: .7, gravity: -.25 }); } }
  };
  room.dispose = () => { people.leave(); nets.forEach((n) => n.t.dispose()); wipe(scene); };
  return room;
}

/* ---------- 용궁 대전 ---------- */
export function createPalace(env) {
  const w = 21, d = 13.4, tall = 6.6, scene = new THREE.Scene(), room = { id: 'sea:palace', sea: true, own: true, scene, w, d, tall, outX: 0, colliders: [], spots: [], back: { to: 'sea:town' }, refresh() {}, floorY: afloat(env) }; scene.background = new THREE.Color('#1E4468');
  const hemi = new THREE.HemisphereLight('#F4FDFF', '#BFD8DC', 2.05), sun = new THREE.DirectionalLight('#FFF0D2', 1.6); sun.position.set(-4, 10, 8); sun.castShadow = true; sun.shadow.mapSize.setScalar(1024); Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 9, bottom: -9, near: 1, far: 28 }); sun.shadow.bias = -.001; sun.shadow.normalBias = .03; scene.add(hemi, sun, sun.target);
  const k = new Kit(), box = (x, z, hx, hz) => room.colliders.push({ x, z, hx, hz, a: 0 }), round = (x, z, r) => room.colliders.push({ x, z, r });
  /* 바닥: 비취색 물결 타일과 붉은 융단 */
  k.box(w + .5, .5, d + .5, '#3E7F8C', { p: [0, -.32, 0], ...K }); for (let i = 0; i < 14; i++) for (let j = 0; j < 9; j++) k.box(1.47, .05, 1.46, (i + j) % 2 ? '#A8DDD8' : '#CFEFE8', { p: [-9.75 + i * 1.5, -.05, -5.96 + j * 1.49], ...C });
  k.box(3, .04, 10.2, '#B33429', { p: [0, .01, 1.6], ...C }).box(2.6, .05, 10.2, '#D9503F', { p: [0, .015, 1.6], ...C }); for (let i = 0; i < 9; i++) k.sheet(circle(.3, 14), '#F2C14B', { t: .02, p: [0, .05, -2.4 + i * 1.05], r: [-HALF, 0, 0], wobble: 0 }).sheet(circle(.18, 12), '#D9503F', { t: .02, p: [0, .062, -2.4 + i * 1.05], r: [-HALF, 0, 0], wobble: 0 });
  /* 벽: 깊은 바다색 종이에 물결 무늬 */
  k.sheet(rect(w + .3, tall), '#2F7C92', { t: .16, p: [0, 0, -d / 2 - .08], wobble: 0, ...C }); [-1, 1].forEach((q) => k.sheet(rect(d + .1, tall), '#2A6F86', { t: .16, p: [q * (w / 2 + .08), 0, 0], r: [0, HALF, 0], wobble: 0, ...C })); for (let r = 0; r < 5; r++) for (let i = 0; i < 17; i++) { const x = -10 + i * 1.25 + (r % 2) * .6; if (Math.abs(x) < 10.2) for (let q = 0; q < 2; q++) k.ring(.42 - q * .17, .025, q ? '#5FB3C0' : '#489BAC', { p: [x, .9 + r * 1.02, -d / 2 + .03], arc: Math.PI, n: 9 }); }
  k.box(w, .4, .12, '#CF4436', { p: [0, .2, -d / 2 + .08], ...C }).box(w, .09, .14, '#F2C14B', { p: [0, .44, -d / 2 + .08] }); M.beam(k, w, tall - .35, -d / 2 + .2, .6); [-1, 1].forEach((q) => k.box(.34, .14, d + .3, '#3E9C8F', { p: [q * (w / 2 + .08), tall + .05, 0], ...C }));
  [-9.6, -5.2, 5.2, 9.6].forEach((x) => { M.pillar(k, x, -5.5, 0, tall - .6, .34); round(x, -5.5, .5); for (let i = 0; i < 9; i++) k.ball(.13, '#F2C14B', { p: [x + Math.sin(i * .9) * .36, 1 + i * .5, -5.5 + Math.cos(i * .9) * .36], s: [1.3, .7, 1], n: 7, m: 5 }); }); [-9.7, 9.7].forEach((x) => [-1.2, 3.1].forEach((z) => { M.pillar(k, x, z, 0, tall - .6, .3); round(x, z, .45); }));
  /* 둥근 창 너머로 산호 숲이 보여요 */
  [-7.4, 7.4].forEach((x) => { k.cyl(1.12, 1.12, .1, '#7FD3E4', { p: [x, 3.3, -d / 2 + .1], r: [HALF, 0, 0], n: 32, bucket: 'glow' }).ring(1.15, .13, '#F2C14B', { p: [x, 3.3, -d / 2 + .16], n: 32, ...C }); k.push([x - .35, 2.3, -d / 2 + .22], [0, 0, 0], .9); M.coral(k, 0, 0, 0, 1, '#F2705E', '#F9A08F'); k.pop(); k.push([x + .45, 2.36, -d / 2 + .2], [0, 0, 0], .7); M.fanCoral(k, 0, 0, 0, 1, '#A98BE0'); k.pop(); [[-.3, 4], [.4, 3.7], [.1, 4.1]].forEach(([a, y], i) => k.ball(.08 + i * .02, '#F2FCFF', { p: [x + a, y, -d / 2 + .2], s: [1, 1, .4], n: 8, m: 6, bucket: 'glow' })); });
  /* 단 위의 옥좌와 일월오봉도 병풍 */
  [[7.6, 3.4, '#9DB7C6'], [6.8, 2.9, '#BFD3DC'], [6, 2.4, '#DDE9EE']].forEach(([a, b, c], i) => k.box(a, .22, b, c, { p: [0, .11 + i * .22, -d / 2 + .2 + b / 2], ...C })); box(0, -4.9, 3.75, 1.75); k.push([0, .66, -6.1]); M.screen(k, 6.6, 3.5); k.pop(); k.push([0, .66, -5.35], [0, 0, 0], 1.12); M.throne(k); k.pop(); [-3.3, 3.3].forEach((x) => M.pearl(k, x, 1.1, -3.7, .34)); [-3.3, 3.3].forEach((x) => k.cyl(.16, .24, .8, '#F58F7F', { p: [x, .4, -3.7], n: 10, ...C }));
  /* 수라상, 청자 항아리, 진주 더미 */
  k.push([-5.6, 0, -.6]); M.feast(k); k.pop(); round(-5.6, -.6, 1); [[-7, -3.9], [7, -3.9]].forEach(([x, z]) => { k.ball(.5, '#9CCBB4', { p: [x, .55, z], s: [1, 1.08, 1], n: 18, m: 12, ...C }).cyl(.2, .3, .3, '#9CCBB4', { p: [x, 1.16, z], n: 14, ...C }).ring(.22, .05, '#7FB49C', { p: [x, 1.3, z], r: [HALF, 0, 0], n: 16 }); k.sheet(circle(.16, 10), SNOW, { t: .02, p: [x, .62, z + .5], wobble: 0 }); M.coral(k, x, 1.2, z, .9, '#F58F7F', '#F9B0A4'); round(x, z, .6); });
  [[5.2, .3], [5.8, .1], [5.5, -.35], [5.05, -.2], [6.1, -.4], [5.55, 0]].forEach(([x, z], i) => M.pearl(k, x + .9, i > 4 ? .66 : .24, z + 1.6, .25, ['#FFF7EE', '#FBE3EA', '#E6F2FA'][i % 3])); round(6.5, 1.5, .85);
  k.sheet(rect(1.9, .9, 0, -.45), '#B33429', { t: .03, p: [0, .06, d / 2 - .55], r: [-HALF, 0, 0] }).sheet([[-.28, .08], [.28, .08], [0, -.22]], SNOW, { t: .02, p: [0, .09, d / 2 - .5], r: [-HALF, 0, 0], wobble: 0 });
  const g = k.build(); scene.add(g);
  /* 등불도 줄 없이 물에 떠 있어요 */
  const lit = new Kit(); M.lantern(lit, 0, 0, 0); const lanterns = [[-3.6, 4.7, .2], [3.6, 4.7, .2], [-7.6, 4.5, 1], [7.6, 4.5, 1]].map(([x, y, z], i) => { const q = new THREE.Group(), m = new THREE.Sprite(spriteMaterial(.5)); q.add(lit.build({ cast: false, receive: false }), m); m.scale.setScalar(2.6); m.position.set(0, .05, .3); q.position.set(x, y, z); scene.add(q); return { q, y, ph: i * 1.7 }; });
  const people = crowd(scene, env, { king: [0, -4.85, 1.35, 2.4], flounder: [4.6, -2.6, 0, 2.2] }); people.folk.king.spot.z = -2; people.folk.king.spot.h = 5.1; people.folk.king.home = { x: 0, z: -4.85, y: 1.35 }; room.people = people.folk; room.spots.push(...people.spots, { x: -5.6, z: .6, h: 1.8, r: 1.7, label: '수라상 구경하기', run: env.table }); round(4.6, -2.6, .4);
  const fish = [['clownfish', 2.9, .32], ['butterflyfish', 3.6, -.25], ['bluetang', 4.1, .2]].filter(([id]) => ITEMS[id]).map(([id, y, v], i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), iconMaterial(id)); m.scale.setScalar(.62); scene.add(m); return { m, y, v, ph: i * 2.3 }; });
  scene.traverse((m) => { m.frustumCulled = false; });
  room.update = (dt, clock) => { people.update(dt, clock); const t = env.still ? 1 : clock; fish.forEach((f) => { const a = t * f.v + f.ph, dx = -Math.sin(a) * f.v; f.m.position.set((f.v > 0 ? 6 : -6) + Math.cos(a) * 2.3, f.y + Math.sin(t + f.ph) * .18, -3 + Math.sin(a) * 1); f.m.scale.set(.62 * (dx > 0 ? -1 : 1), .62, 1); }); lanterns.forEach((l) => { l.q.position.y = l.y + Math.sin(t * 1.1 + l.ph) * .14; l.q.rotation.z = Math.sin(t * .8 + l.ph) * .06; }); };
  room.dispose = () => { people.leave(); sun.dispose(); wipe(scene); };
  return room;
}
