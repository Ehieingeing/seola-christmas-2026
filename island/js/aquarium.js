/* 수족관 안: 가운데 커다란 바다 수조, 양옆에 강과 깊은 바다, 앞쪽에 연못과 산호 수조가 있는 넓은 전시관이에요 */
import * as THREE from 'three';
import { rect, circle, starPts } from '../../js/paper.js';
import { ITEMS } from './data.js';
import { iconMaterial } from './icons.js';

const HALF = Math.PI / 2, SNOW = '#FFFDF6', KRAFT = '#D9AC73';
export const HALL = { w: 34, d: 13, tall: 5.4, paper: '#93CDF5', floor: '#A6D3F2', plain: true };
/* x, z 가운데 · w, d 크기 · y0 물 바닥 · y1 물 위 · free: 가운데 놓여서 앞뒤로 다 보여요 */
export const TANKS = [
  { kind: 'river', name: '강 수조', x: -12.8, z: -5.1, w: 7.4, d: 2.4, y0: .8, y1: 3.6, back: ['#5FA8E0', '#79BBEA', '#9BD0F2'], sand: '#C9AE78', base: '#4B8FBF' },
  { kind: 'sea', name: '바다 수조', x: 0, z: -4.95, w: 16.4, d: 2.7, y0: .7, y1: 4.9, back: ['#2F6FB8', '#3F86CC', '#5BA3DD'], sand: '#F0D9A2', base: '#2F6FA8' },
  { kind: 'deep', name: '깊은 바다 수조', x: 12.8, z: -5.1, w: 7.4, d: 2.4, y0: .8, y1: 3.6, back: ['#1C2A52', '#24366A', '#2F4682'], sand: '#5B6488', base: '#2B3763' },
  { kind: 'pond', name: '연못 수조', x: -10, z: 1.3, w: 7, d: 2.3, y0: .75, y1: 2.15, free: '#8FD6C0', sand: '#A89A62', base: '#5E9A78' },
  { kind: 'reef', name: '산호 수조', x: 10, z: 1.3, w: 7, d: 2.3, y0: .75, y1: 2.25, free: '#7FD0EE', sand: '#F8E3B4', base: '#E8867C' }
];
/* 물결 모양 종이 */
const wave = (w, h, n, a, ph = 0) => { const p = [[-w / 2, 0], [w / 2, 0]]; for (let i = 0; i <= 40; i++) { const x = w / 2 - w * i / 40; p.push([x, h + Math.sin(x * n + ph) * a]); } return p; };
const weed = (k, x, y, z, h, c) => k.sheet([[-.08, 0], [.08, 0], [.17, h * .35], [.04, h * .62], [.13, h * .82], [0, h], [-.12, h * .7], [-.02, h * .45], [-.15, h * .28]], c, { t: .04, p: [x, y, z], bucket: 'glow' });
const rock = (k, x, y, z, s, c = '#9AA3B8') => k.ball(.3 * s, c, { p: [x, y + .06 * s, z], s: [1.4, .8, 1], n: 8, m: 6, bucket: 'crayon' }).ball(.2 * s, c, { p: [x + .32 * s, y + .03 * s, z + .08], s: [1.3, .8, 1], n: 8, m: 6, bucket: 'crayon' });
/* 나뭇가지 산호와 부채 산호 */
const coral = (k, x, y, z, s, c) => [[0, 0, 0, .9], [0, .35, -.32, .8], [0, .3, .34, .85], [-.2, .62, -.42, 1.02], [.22, .58, .5, 1.05]].forEach(([a, b, d, e]) => k.stick([x + a * s, y + b * s, z], [x + d * s, y + e * s, z], .065 * s, c).ball(.09 * s, c, { p: [x + d * s, y + e * s, z], n: 7, m: 5 }));
const fan = (k, x, y, z, s, c) => { const p = [[-.08 * s, 0], [.08 * s, 0]]; for (let i = 0; i <= 14; i++) { const a = -.15 + i / 14 * 3.44; p.push([Math.cos(a) * s * (.62 + (i % 2) * .1), s * .5 + Math.sin(a) * s * (.55 + (i % 2) * .1)]); } k.sheet(p, c, { t: .05, p: [x, y, z], bucket: 'glow' }); };
const anemone = (k, x, y, z, s, c) => { for (let i = 0; i < 9; i++) { const a = (i - 4) * .22; k.stick([x + a * s * .6, y, z], [x + a * s * 1.5, y + (.52 - Math.abs(a) * .2) * s, z + (i % 2) * .08], .05 * s, c).ball(.07 * s, '#FFE9F0', { p: [x + a * s * 1.5, y + (.54 - Math.abs(a) * .2) * s, z + (i % 2) * .08], n: 6, m: 5 }); } };

export function buildHall(k, c, { counter, plant, bench }) {
  TANKS.forEach((t) => {
    const { x, z, w, d, y0, y1 } = t, zb = z - d / 2 + .12, y = y0 + .08;
    k.box(w + .3, y0, d, t.base, { p: [x, y0 / 2, z], bucket: 'crayon' }).box(w + .5, .1, d + .2, KRAFT, { p: [x, y0 - .04, z], bucket: 'kraft' }).box(w, .14, d - .1, t.sand, { p: [x, y0 + .05, z], bucket: 'snow' });
    const n = Math.max(1, Math.round(w / 5.5)), posts = [zb - .06, z + d / 2 - .04];
    posts.forEach((q) => { for (let i = 0; i <= n; i++) k.box(.13, y1 - y0 + .1, .13, SNOW, { p: [x - w / 2 + w * i / n, (y0 + y1) / 2, q] }); });
    if (t.free) posts.forEach((q) => k.box(w + .3, .13, .18, KRAFT, { p: [x, y1 + .05, q], bucket: 'kraft' })); else k.box(w + .5, .26, d + .15, KRAFT, { p: [x, y1 + .14, z], bucket: 'kraft' }).box(w + .3, .1, d, SNOW, { p: [x, y1 + .3, z] });
    /* 뒤쪽 물: 색종이를 겹겹이 */
    if (t.back) t.back.slice().reverse().forEach((q, i) => k.sheet(i ? wave(w, (y1 - y0) * (1 - i * .3), 1.1 + i * .35, .16, i * 2) : rect(w, y1 - y0), q, { t: .04, p: [x, y0, zb + i * .05], bucket: 'glow', edge: q, wobble: 0 }));
    c.box(x, z, w / 2 + .15, d / 2);
  });
  const T = Object.fromEntries(TANKS.map((t) => [t.kind, t])), at = (kind, dx, dz) => [T[kind].x + dx, T[kind].y0 + .1, T[kind].z + dz];
  /* 강: 자갈과 물풀, 쓰러진 통나무 */
  [[-3.2, 1.6], [-2.8, 1.1], [-.6, 1.3], [1.4, .9], [3.1, 1.8], [3.4, 1.2]].forEach(([a, h], i) => weed(k, ...at('river', a, -.4 + (i % 3) * .2), h, ['#4FAE55', '#7CCB6A', '#3F9F62'][i % 3])); rock(k, ...at('river', -1.8, -.2), 1.3); rock(k, ...at('river', 2.3, .1), 1, '#B4AC9A');
  { const [a, b, e] = at('river', .4, -.35); k.cyl(.2, .24, 2.3, '#A9764A', { p: [a, b + .22, e], r: [0, .1, HALF - .08], n: 9, bucket: 'kraft' }).cyl(.17, .17, .05, '#F0D9A8', { p: [a + 1.17, b + .31, e - .1], r: [0, .1, HALF - .08], n: 9 }); }
  /* 바다: 해초 숲, 바위 언덕, 가라앉은 배와 보물 상자 */
  [[-7.6, 2.4], [-7.1, 1.7], [-6.6, 2.9], [-3.4, 1.2], [2.9, 1.1], [6.5, 1.8], [7.1, 2.8], [7.6, 2]].forEach(([a, h], i) => weed(k, ...at('sea', a, -.7 + (i % 3) * .22), h, ['#3F9F62', '#57B862', '#8FCB6B'][i % 3])); rock(k, ...at('sea', -5.4, -.4), 1.9, '#7F8CAA'); rock(k, ...at('sea', 5.2, -.5), 1.6, '#8C97B2'); coral(k, ...at('sea', -4.3, .2), .8, '#F58F7A'); coral(k, ...at('sea', 4.2, .1), .9, '#F2B84B'); fan(k, ...at('sea', -1.9, -.6), .9, '#E888B0');
  { const [a, b, e] = at('sea', 1.1, -.75); k.push([a, b, e], [0, 0, -.13]); k.sheet([[-1.7, .95], [-1.25, 0], [1.05, 0], [1.75, 1.15], [1.1, .82], [-.9, .74]], '#A9764A', { t: .3, bucket: 'kraft', edge: '#8C5E3C' }).sheet([[-1.4, .5], [-1.32, .35], [1.3, .35], [1.45, .5]], '#8C5E3C', { t: .05, p: [0, 0, .18] }).stick([.05, .6, 0], [.05, 2.3, 0], .06, '#8C5E3C').sheet([[0, 0], [0, 1.15], [.85, .2]], '#FFF1D8', { t: .04, p: [.12, 1, .02] }); [-.5, .1, .7].forEach((q) => k.ring(.12, .035, '#FFCF6B', { p: [q, .62, .19], n: 12 })); k.pop(); }
  { const [a, b, e] = at('sea', 3.1, .45); k.box(.7, .32, .42, '#A9764A', { p: [a, b + .16, e], bucket: 'kraft' }).box(.72, .06, .44, '#FFCF33', { p: [a, b + .33, e] }).box(.7, .3, .1, '#C98A4B', { p: [a, b + .5, e - .22], r: [-.35, 0, 0], bucket: 'kraft' }); [[-.2, .02], [0, .08], [.2, .02]].forEach(([q, h]) => k.ball(.09, '#FFE27A', { p: [a + q, b + .38 + h, e], n: 7, m: 5, bucket: 'glow' })); }
  /* 깊은 바다: 어두운 바위 굴뚝, 별처럼 반짝이는 알갱이 */
  [[-2.9, 1.7], [-2.3, 1.1], [3, 1.4]].forEach(([a, h], i) => { const [q, b, e] = at('deep', a, -.45); k.cyl(.2, .42, h, '#3E4870', { p: [q, b + h / 2, e], n: 8, bucket: 'crayon' }); for (let j = 0; j < 3; j++) k.ball(.13 + j * .06, '#6C7AAE', { p: [q + Math.sin(j * 2 + i) * .12, b + h + .16 + j * .3, e], n: 7, m: 5, bucket: 'glow' }); }); rock(k, ...at('deep', .7, -.3), 1.4, '#4B567F'); [[-.9, '#7CE3E8'], [.2, '#C49BF2'], [1.9, '#7CE3E8'], [2.3, '#F59BD0']].forEach(([a, q], i) => fan(k, ...at('deep', a, -.55), .5 + (i % 2) * .2, q));
  for (let i = 0; i < 26; i++) { const a = Math.sin(i * 12.9) * 3.5, h = .4 + Math.abs(Math.sin(i * 78.2)) * 2.2; k.sheet(starPts(.05 + (i % 3) * .02), ['#FFF3B0', '#BFEFFF', '#F5C6EE'][i % 3], { t: .02, p: [T.deep.x + a, T.deep.y0 + h, T.deep.z - T.deep.d / 2 + .3], bucket: 'glow', wobble: 0 }); }
  /* 연못: 연잎과 연꽃 */
  [[-3.1, .7], [-2.6, .9], [2.7, .8], [3.2, 1], [.3, .6]].forEach(([a, h], i) => weed(k, ...at('pond', a, -.6 + (i % 2) * .3), h, i % 2 ? '#5DB56B' : '#8FCB6B')); rock(k, ...at('pond', -1.4, -.4), .9, '#8F9C86'); rock(k, ...at('pond', 1.6, .3), .7, '#A8A58C');
  [[-2.3, .1, .42], [-1.6, -.5, .32], [1.1, -.35, .4], [2.3, .3, .34], [2.7, -.5, .28]].forEach(([a, b, r], i) => { k.cyl(r, r, .03, i % 2 ? '#62BC62' : '#4FAE55', { p: [T.pond.x + a, T.pond.y1 - .06, T.pond.z + b], n: 14 }); if (i % 2 === 0) { for (let j = 0; j < 6; j++) { const q = j / 6 * 6.283; k.ball(.09, '#F9B7CF', { p: [T.pond.x + a + Math.cos(q) * .1, T.pond.y1 + .05, T.pond.z + b + Math.sin(q) * .1], s: [1, 1.2, .7], n: 6, m: 5 }); } k.ball(.06, '#FFE27A', { p: [T.pond.x + a, T.pond.y1 + .1, T.pond.z + b], n: 6, m: 5 }); } });
  /* 산호: 알록달록 */
  [[-3, '#F2705E', 1], [-1.4, '#F7B23C', .8], [1.9, '#B07BE0', .95], [3.1, '#F2705E', .85]].forEach(([a, q, s], i) => coral(k, ...at('reef', a, -.55 + (i % 2) * .2), s, q)); [[-2.2, '#F58FB0', .7], [.4, '#8FD88A', .8], [2.6, '#FFCF6B', .6]].forEach(([a, q, s]) => fan(k, ...at('reef', a, -.72), s, q)); anemone(k, ...at('reef', -.5, .15), 1, '#E888B0'); anemone(k, ...at('reef', 1.1, .3), .8, '#9BD88F');
  /* 안내대, 바다를 바라보는 긴 의자, 화분, 바닥의 물결 무늬 */
  counter(k, 4.1, 3.4, 2, '#5E9FDB'); c.box(4.1, 3.4, 1.05, .4); k.cyl(.2, .16, .24, '#E6F4FC', { p: [3.5, 1.13, 3.4], n: 12 }).cyl(.17, .15, .14, '#7CC4EC', { p: [3.5, 1.12, 3.4], n: 12, bucket: 'glow' }).box(.5, .04, .36, SNOW, { p: [4.5, 1.04, 3.4], r: [0, .2, 0] });
  [-3, 3].forEach((x) => { k.push([x, 0, -.9], [0, Math.PI, 0]); bench(k); k.pop(); c.box(x, -.9, .95, .35); c.seat('bench', x, -.9, Math.PI); });
  [[-16.2, 5.4], [16.2, 5.4], [-5.4, 5.4], [7.2, 5.2]].forEach(([x, z]) => { plant(k, x, z, 1.25); c.round(x, z, .32); });
  [['#A9CCE6', 5.2, 3.1], ['#C3DDF0', 4.5, 2.5]].forEach(([q, a, b], i) => { const p = []; for (let j = 0; j < 48; j++) { const t = j / 48 * 6.283, r = 1 + Math.sin(t * 12) * .03; p.push([Math.cos(t) * a * r, Math.sin(t) * b * r]); } k.sheet(p, q, { t: .02, p: [0, .012 + i * .01, .2], r: [-HALF, 0, 0], wobble: 0 }); });
  [-10, 10].forEach((x) => [[-2.4, 4.6], [0, 5], [2.4, 4.6]].forEach(([a, z], i) => k.sheet(circle(.34 + (i % 2) * .14, 18), '#C3DDF0', { t: .02, p: [x + a, .014, z], r: [-HALF, 0, 0], wobble: 0 })));
}

/* 유리와 물빛, 물고기, 뽀글뽀글 거품 */
export function fillTanks(group, museum, room, text) {
  const pane = (w, h, x, y, z, color, opacity, order) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide })); m.position.set(x, y, z); m.renderOrder = order; m.frustumCulled = false; group.add(m); };
  const plate = new THREE.PlaneGeometry(1, 1); plate.translate(0, .42, 0); const bubbles = [];
  TANKS.forEach((t) => {
    const all = Object.keys(ITEMS).filter((id) => ITEMS[id].kind === t.kind), here = all.filter((id) => museum[id]), mid = (t.y0 + t.y1) / 2, h = t.y1 - t.y0, front = t.z + t.d / 2;
    text(`${t.name}  ${here.length} / ${all.length}`, t.kind === 'sea' ? 3.4 : 2.9, t.x, t.y0 / 2 - .02, front + .03, { w: 512, h: 96, size: 62, color: SNOW });
    pane(t.w, h, t.x, mid, front - .02, '#D6F0FF', t.free ? .16 : .13, 5); if (t.free) { pane(t.w, h, t.x, mid, t.z - t.d / 2 + .05, t.free, .5, 3); const top = new THREE.Mesh(new THREE.PlaneGeometry(t.w, t.d - .1), new THREE.MeshBasicMaterial({ color: t.free, transparent: true, opacity: .42, depthWrite: false })); top.rotation.x = -HALF; top.position.set(t.x, t.y1 - .1, t.z); top.renderOrder = 4; top.frustumCulled = false; group.add(top); }
    all.forEach((id, i) => {
      if (!museum[id]) return; const it = ITEMS[id], s = Math.min(it.big || .72, h * .98), n = it.crowd || 1, amp = Math.max(.2, t.w / 2 - s * .62 - (n > 1 ? .5 : 0)), spread = (i * .618 + .3) % 1, room_ = h - s - .22;
      const y = t.y0 + .16 + (it.low ? 0 : (.12 + spread * .88) * Math.max(0, room_)), z = t.z + t.d / 2 - .3 - Math.min(.95, .15 + s * .22 + (i % 4) * .16) * (t.d - .75);
      for (let j = 0; j < n; j++) {
        const m = new THREE.Mesh(plate, iconMaterial(id)); m.userData.shared = j > 0; m.scale.setScalar(s); m.frustumCulled = false; group.add(m);
        const a = j * 2.4, r = j ? .34 + (j % 3) * .15 : 0, fy = Math.min(t.y1 - s - .02, Math.max(t.y0 + .1, y + Math.sin(a) * r * .8));
        m.position.set(t.x, fy, z + (j % 3) * .05); room.fish.push({ m, x: t.x + Math.cos(a) * r, y: fy, s, amp, v: (it.low ? .22 : .34 + ((i * 7) % 5) * .07) / amp, ph: i * 2.1, bob: it.low ? .015 : .07 });
      }
    });
    for (let i = 0, n = Math.round(t.w * 1.1); i < n; i++) bubbles.push([t.x + Math.sin(i * 37.7 + t.x) * (t.w / 2 - .4), t.y0 + .1, h - .25, t.z + Math.sin(i * 11.3) * (t.d / 2 - .5), .35 + Math.abs(Math.sin(i * 5.1)) * .4, i * .37]);
  });
  const foam = new THREE.InstancedMesh(new THREE.SphereGeometry(.055, 7, 5), new THREE.MeshBasicMaterial({ color: '#EAF8FF', transparent: true, opacity: .75, depthWrite: false }), bubbles.length), mat = new THREE.Matrix4(); foam.frustumCulled = false; foam.renderOrder = 4; group.add(foam);
  room.foam = (clock) => { bubbles.forEach(([x, y, h, z, v, ph], i) => { const q = (clock * v * .5 + ph) % 1; mat.makeScale(.5 + q, .5 + q, .5 + q); mat.setPosition(x + Math.sin(clock * 2 + ph * 9) * .06, y + q * h, z); foam.setMatrixAt(i, mat); }); foam.instanceMatrix.needsUpdate = true; };
  /* 다가가서 보는 자리 */
  TANKS.forEach((t) => { const spot = (x, z, r = 2.15) => room.spots.push({ tank: t.kind, x, z, h: Math.min(2.7, t.y1 + .3), r, label: `${t.name} 보기` }), f = t.z + t.d / 2 + .55; (t.w > 10 ? [-5.6, -1.9, 1.9, 5.6] : [-1.9, 1.9]).forEach((dx) => { spot(t.x + dx, f); if (t.free) spot(t.x + dx, t.z - t.d / 2 - .3, 1.15); }); });
}
