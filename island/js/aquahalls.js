/* 수족관의 옆 관들: 민물관(벽을 따라 흐르는 강, 물 위까지 솟은 연못 원통) · 산호관(커다란 유리 돔) · 심해관(가장 어두운 방의 유리 공).
   수조끼리 겹치지 않게 나란히 두고, 앞에는 낮은 것만 놓아요 */
import * as THREE from 'three';
import { Kit, circle, starPts } from '../../js/paper.js';
import { HALF, TAU, GOLD, NAVY, DARK, GLOW, C, AU, G, N, K, mix, frac, T, GREENS, TONE, PLATE, water, glass, ripple, fall, ceiling, mat, wave, weed, rock, coral, fan, anemone, tube, slab, jellyLamp, plate, drum, buildWet, surface } from './aquakit.js';

/* cam: [보는 높이, 눈이 그보다 위로, 뒤로, 앞쪽으로 나올 수 있는 끝] */
export const SIDE = {
  'aquarium:fresh': { name: '민물관', hello: '왼쪽은 강 수조, 오른쪽은 연못 수조예요!', w: 38, d: 20, tall: 9.4, paper: '#1B4657', floor: '#1D4B5B', plain: true, out: '#07171D', cam: [3.1, 2.5, 11, 7.2], line: '#9C8F55', run: '#143846', pools: [[T.pond.x, T.pond.z, T.pond.r, [.12, .5, .42]]], edge: [T.river.z + T.river.d / 2, .8] },
  'aquarium:reef': { name: '산호관', w: 28, d: 20, tall: 9.2, paper: '#3A3674', floor: '#35407E', plain: true, out: '#120F2C', cam: [3.1, 2.5, 11, 7.2], line: '#B8924A', run: '#2A2F66', pools: [[T.reef.x, T.reef.z, T.reef.r, [.55, .36, .34]], [T.reef.x, T.reef.z, T.reef.r + 1.5, [.05, .25, .34]]] },
  'aquarium:deep': { name: '심해관', w: 28, d: 20, tall: 10.9, paper: '#0F1A42', floor: '#121F4B', plain: true, out: '#040814', cam: [4.05, 2, 12.2, 7.4], line: '#6E6AA8', run: '#0C1537', pools: [[T.deep.x, T.deep.z, 2.9, [.22, .26, .85]], [-9, -9, 1, [.1, .2, .4]], [9, -9, 1, [.1, .2, .4]]] }
};
export const sideGaze = (id) => { const [ly, rise, back, cap] = SIDE[id].cam; return (t, q, look, eye) => { look.y = ly; look.z = Math.min(cap, t.z - 1.3); eye.set(look.x, ly + rise * q, look.z + back * q); }; };
const BED = (x) => T.river.y0 + .55 + Math.max(0, -11.5 - x) * .22 + Math.sin(x * .55) * .18 + Math.sin(x * 1.3 + 1) * .07;      /* 강바닥 높이 */
const CLIFF = { x: -16.1, z: -8.35 };

/* 의자에 앉아서 화면 가득 볼 때 (watch.js) */
/* 강바닥 한 덩어리 (t: 두께, z: 가운데) */
function riverbed(k, t, z) { const { x, w, y0 } = T.river, L = x - w / 2, pts = [[L + w, y0], [L, y0]]; for (let i = 0; i <= 60; i++) { const q = L + w * i / 60; pts.push([q, BED(q)]); } k.sheet(pts, '#CDB487', { t, p: [0, 0, z], edge: '#B79D70', wobble: 0, ...N }); }
const VIEW = {
  river: { flat: true, kind: 'river', x0: T.river.x - T.river.w / 2 + .15, x1: T.river.x + T.river.w / 2 - .15, z: T.river.z + T.river.d / 2, y0: T.river.y0 + .55, y1: T.river.y1 - .15, dip: '#4FB6BC' },
  /* 둥근 수조는 물을 조금 더 넓혀서(r) 한 발 물러나 봐요 */
  pond: { ...T.pond, r: 4.9, wide: 1.5, sweep: .4, mid: 3.72, half: 3.25, lead: 3.1, dip: '#57BBA4' }, reef: { ...T.reef, r: 8.8, cy: T.reef.y0 + .05, sweep: .45, mid: 3.5, half: 2.95, lead: 4.3, dip: '#6FD3EA' },
  deep: { ...T.deep, r: 7.6, cy: T.deep.y, y0: T.deep.y - 2.58, sweep: .45, mid: 6.1, half: 3, lead: 2.5, dip: '#1C2B74' }
};

/* ---------- 전시실 ---------- */
export function buildSide(id, k, c, { bench }, room) {
  const H = SIDE[id], zb = -H.d / 2; if (H.hello) room.hello = H.hello; room.back = { to: 'aquarium', label: '바다관으로 돌아가기' };
  for (let x = -H.w / 2 + 3; x < H.w / 2; x += 4) k.box(.045, .012, H.d, H.line, { p: [x, .006, 0] }); for (let z = zb + 2.4; z < H.d / 2; z += 3.3) k.box(H.w, .012, .045, H.line, { p: [0, .006, z] });
  /* 천장 처마와 작은 불빛 */
  k.box(H.w, .55, .4, H.run, { p: [0, H.tall - .3, zb + .2], ...C }).box(H.w, .08, .48, GOLD, { p: [0, H.tall - .6, zb + .2], ...C }); for (let x = -H.w / 2 + 1; x < H.w / 2; x += 1.9) k.ball(.085, GLOW, { p: [x, H.tall - .3, zb + .44], n: 8, m: 6, ...G });
  const sit = (x, z, ry = Math.PI) => { k.push([x, 0, z], [0, ry, 0]); bench(k); k.pop(); if (ry === Math.PI) c.box(x, z, .95, .35); else c.round(x, z, .6); c.seat('bench', x, z, ry, '앉아서 수조 보기', id === 'aquarium:fresh' ? (ry === Math.PI ? VIEW.river : VIEW.pond) : id === 'aquarium:reef' ? VIEW.reef : VIEW.deep); };
  if (id === 'aquarium:fresh') {
    const { x, z, w, d, y0, y1 } = T.river, zf = z + d / 2; k.box(w + .3, y0, d + .2, NAVY, { p: [x, y0 / 2, z], ...C }); [[y0, .1], [.08, .07]].forEach(([y, h]) => k.box(w + .46, h, d + .36, GOLD, { p: [x, y, z], ...AU })); [-1, 1].forEach((q) => k.box(.13, y1 - y0 + .1, .13, GOLD, { p: [x + q * (w / 2 + .06), (y0 + y1) / 2, zf], ...AU })); k.box(w + .3, .12, .15, GOLD, { p: [x, y1 + .04, zf], ...AU }); [-5.4, 5.4].forEach((q) => plate(k, x + q, y0 / 2 + .01, zf + .17, 3)); c.box(x, z - .2, w / 2 + .2, d / 2 + .4);
    /* 입구에서 두 수조 사이로 이어지는 징검돌과 연잎 무늬 */
    for (let i = 0; i < 9; i++) { const t = i / 8, a = Math.sin(t * 4.4) * 1.5 + t * 3.2, b = 7 - t * 8.6, r = .5 + (i % 3) * .09; k.cyl(r, r, .035, '#5FA3A6', { p: [a, .018, b], n: 24, ...C }).ring(r - .1, .018, '#BFEFE0', { p: [a, .037, b], r: [HALF, 0, 0], n: 28, ...G }); }
    [[-2.6, 5.4, .75], [2.9, 4.6, .6], [-3.3, 1.2, .95], [4.9, 1.9, .55], [-7.8, 3.2, .8], [8.6, 5.4, .7], [-12.4, 4.4, .6], [13.4, 5.2, .85]].forEach(([a, b, s], i) => { const p = [[0, 0]]; for (let j = 0; j <= 18; j++) { const v = .22 + j / 18 * (TAU - .44) + i; p.push([Math.cos(v) * s, Math.sin(v) * s]); } k.sheet(p, i % 2 ? '#2F8060' : '#37906A', { t: .03, p: [a, .02, b], r: [-HALF, 0, 0], wobble: 0, ...C }); });
    drum(k, c, T.pond, T.pond.r + .16, T.pond.y0); k.ring(T.pond.r + .06, .11, GOLD, { p: [T.pond.x, T.pond.y1 + .24, T.pond.z], r: [HALF, 0, 0], n: 60, ...AU }).cyl(T.pond.r + .07, T.pond.r + .07, .22, NAVY, { p: [T.pond.x, T.pond.y1 + .12, T.pond.z], n: 56, ...C });
    [[4.9, -7.6, '#F9B7D6', 1.15], [5.1, -2.2, '#FFE2A0', .8], [17.3, -7.4, '#F9B7D6', 1.2], [17.5, -2.4, '#FFE2A0', .85]].forEach(([a, b, q, s]) => { lotus(k, a, b, q, s); c.round(a, b, .5 * s); }); sit(-7.6, -2.6); sit(16.2, .9, Math.atan2(-.66, -.75));
  } else if (id === 'aquarium:reef') {
    drum(k, c, T.reef, T.reef.r + .14, T.reef.y0); [-1, 1].forEach((q) => { c.round(q * 11, -7.6, 1.5); c.box(q * 8.2, -9.2, 2, .8); sit(q * 8.6, 2.5, Math.atan2(-q * .82, -.57)); });
    for (let i = 0; i < 16; i++) { const a = HALF + (i - 7.5) * .17; k.cyl(.1, .1, .03, i % 2 ? '#FFC9B8' : '#BFEFFF', { p: [T.reef.x + Math.cos(a) * 7.6, .03, T.reef.z + Math.sin(a) * 7.6], n: 9, ...G }); }
  } else {
    /* 잠수함 같은 둥근 창 */
    [[-11, 5.9, 1.15], [-7.6, 3.7, .95], [7.6, 3.7, .95], [11, 5.9, 1.15]].forEach(([x, y, r]) => { k.ring(r + .12, .16, GOLD, { p: [x, y, zb + .16], n: 36, ...C }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.ball(.07, '#FFE9B0', { p: [x + Math.cos(a) * (r + .13), y + Math.sin(a) * (r + .13), zb + .33], n: 7, m: 5, ...G }); } });
    const s = T.deep.r / 2.6, q = Math.sqrt(2.6 * 2.6 - 1.5 * 1.5); drum(k, c, T.deep, 2.95, 1.1); k.push([T.deep.x, T.deep.y - 3.6 * s, T.deep.z], [0, 0, 0], [s, s, s]);
    k.cyl(1.25, 1.75, .6, DARK, { p: [0, .96, 0], n: 32, ...C }).ring(q + .05, .1, GOLD, { p: [0, 2.1, 0], r: [HALF, 0, 0], n: 48, ...C }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + HALF / 3; k.stick([Math.cos(a) * 1.6, .74, Math.sin(a) * 1.6], [Math.cos(a) * (q + .08), 2.1, Math.sin(a) * (q + .08)], .09, GOLD, { n: 8, ...AU }).ball(.14, GOLD, { p: [Math.cos(a) * (q + .08), 2.1, Math.sin(a) * (q + .08)], n: 9, m: 7, ...C }); } k.ring(.5, .07, GOLD, { p: [0, 6.18, 0], r: [HALF, 0, 0], n: 24, ...AU }).ball(.16, GOLD, { p: [0, 6.32, 0], n: 10, m: 8, ...C }); k.pop(); c.round(T.deep.x, T.deep.z, 3.3);
    [[-5.6, -4.6, '#A9DDF9', 1.7], [5.6, -4.6, '#D9C2F7', 1.7], [-10.4, -1.6, '#D9C2F7', 1.35], [10.4, -1.6, '#F9B7D6', 1.35]].forEach(([x, z, col, h]) => { jellyLamp(k, x, z, col, h); c.round(x, z, .36); }); [-1, 1].forEach((q_) => sit(q_ * 7.2, 2.4, Math.atan2(-q_ * .77, -.64)));
  }
}
/* 연꽃 등 */
function lotus(k, x, z, col, s) {
  k.cyl(.5 * s, .56 * s, .1, DARK, { p: [x, .05, z], n: 22, ...C }).ring(.51 * s, .03, GOLD, { p: [x, .1, z], r: [HALF, 0, 0], n: 24 }).cyl(.5 * s, .44 * s, .06, '#4E9E62', { p: [x, .16, z], n: 18, ...C });
  [[.34, .3, 8, .62], [.2, .42, 6, .5]].forEach(([r, h, n, t], j) => { for (let i = 0; i < n; i++) { const a = (i + j * .5) / n * TAU; k.ball(.19 * s, j ? '#FFF1F6' : col, { p: [x + Math.cos(a) * r * s, .2 + h * s, z + Math.sin(a) * r * s], r: [Math.sin(a) * t, 0, -Math.cos(a) * t], s: [.72, 1.7, .72], n: 8, m: 7, ...G }); } }); k.ball(.15 * s, '#FFE27A', { p: [x, .2 + .42 * s, z], n: 9, m: 7, ...G });
}

/* ---------- 물속 풍경 ---------- */
const WET = {
  'aquarium:fresh'(k) {
    /* 강: 겹겹이 선 산, 물속 언덕, 폭포가 떨어지는 벼랑, 자갈 바닥 */
    const { x, z, w, d, y0, y1 } = T.river, zb = z - d / 2, L = x - w / 2, R = x + w / 2; riverbed(k, d - .12, z);
    /* 뒷벽 전체를 덮는 산 그림 */
    [['#1F6573', 3.2, .36, .5], ['#1C585F', 2.3, .55, .42], ['#1D5F50', 1.3, .85, .32]].forEach(([c, h, n, a], i) => k.sheet(wave(38, y1 + h, n, a, i * 2 + 1), c, { t: .04, p: [0, 0, -9.96 + i * .06], edge: c, wobble: 0, ...G })); k.sheet(circle(.85, 34), '#FFF1BF', { t: .03, p: [5, 7.5, -9.985], wobble: 0, ...G });
    [[4.2, 1.7], [5.5, 2.2], [6.4, 1.5], [16.7, 2], [18, 1.6]].forEach(([a, s]) => { k.cyl(.09 * s, .12 * s, .5 * s, '#8C5E3C', { p: [a, .25 * s, -9.35], n: 8, ...K }); [0, .5, .95].forEach((h, i) => k.cone((.5 - i * .12) * s, .8 * s, i % 2 ? '#3F8F5E' : '#2F7C53', { p: [a, (.4 + h) * s, -9.35], n: 10 })); }); [['#2C97A3', 2.9, .42, .5], ['#267F8E', 1.9, .7, .36]].forEach(([c, h, n, a], i) => k.sheet(wave(w, h, n, a, i * 3), c, { t: .04, p: [x, y0, zb + .08 + i * .08], edge: c, wobble: 0, ...G }));
    [-9.6, -8.2, -4.9, -3.6, -1.9, .4, 1.9].forEach((a, j) => { const s = .8 + (j % 3) * .28; [0, .5, .95].forEach((h, i) => k.cone((.66 - i * .16) * s, .9 * s, i % 2 ? '#4FA86A' : '#3E9460', { p: [a, y1 + .5 + h * s, zb + .32], n: 9 })); });
    const { x: cx, z: cz } = CLIFF; for (let i = 0; i < 9; i++) { const r = 1.72 - i * .07, pts = []; for (let j = 0; j < 14; j++) { const a = j / 14 * TAU, e = r * (1 + Math.sin(j * 2.1 + i * 1.7) * .09); pts.push([cx + Math.cos(a) * e * .95 + Math.sin(i) * .08, cz + Math.sin(a) * e * .74]); } slab(k, pts, y0 + i * .78, .8, ['#8C9A92', '#7A8A84', '#9BA896'][i % 3], { edge: '#64756F' }); }
    const top = y0 + 7; slab(k, [[cx - 1.5, cz - 1], [cx + 1.3, cz - 1], [cx + 1.35, cz + .5], [cx + .6, cz + .95], [cx - 1.4, cz + .8]], top, .18, '#6DBB63', { edge: '#4FA04E' });
    /* 바닥의 돌과 물풀, 쓰러진 통나무 */
    for (let i = 0; i < 17; i++) { const a = mix(L + 4.2, R - .8, frac(i * .618 + .07)), b = zb + .75 + frac(i * .381) * 2.5; rock(k, a, BED(a) - .08, b, .5 + frac(i * .37) * .65, ['#9AA99F', '#B4AC9A', '#8C9A92', '#A9B3B8'][i % 4]); } for (let i = 0; i < 18; i++) { const a = mix(L + 4, R - .5, frac(i * .618 + .4)), b = zb + (i % 3 ? .5 + frac(i * .47) * .9 : 3.1), h = i % 3 ? 1.6 + frac(i * .29) * 1.7 : .7 + frac(i * .29) * .5; weed(k, a, BED(a) - .1, b, h, GREENS[i % 4], 1.5); weed(k, a + .26, BED(a) - .1, b + .05, h * .68, GREENS[(i + 1) % 4], 1.3); }
    k.push([-6.3, BED(-6.3) + .5, z + .2], [0, .16, .11]); k.cyl(.34, .42, 4.8, '#A9764A', { p: [0, 0, 0], r: [0, 0, HALF], n: 12, ...K }).cyl(.3, .3, .05, '#F0D9A8', { p: [-2.42, 0, 0], r: [0, 0, HALF], n: 12 }).cyl(.11, .15, .9, '#A9764A', { p: [.9, .5, 0], r: [0, 0, -.5], n: 8, ...K }); [[-1.3, .36], [.2, .33], [1.5, .38]].forEach(([a, b]) => k.ball(.26, '#6FBF6A', { p: [a, b, .05], s: [1.5, .5, 1], n: 8, m: 6, ...C })); k.pop();
    /* 오른쪽 물가의 부들 */
    for (let i = 0; i < 9; i++) { const a = R - .4 - i * .3, b = zb + .5 + (i % 3) * .3, h = y1 + 1.1 + frac(i * .618) * 1.1; k.stick([a, BED(a), b], [a + .1, h, b], .03, '#5E9C4E', { n: 5, ...C }).cyl(.09, .09, .55, '#8C5A38', { p: [a + .1, h - .1, b], n: 9, ...K }); weed(k, a + .14, y1 - .5, b, 1.7, '#7FBF5E', 1.1); }

    /* 연못: 바닥에서 물 위까지 올라가는 연잎 줄기와 연꽃. 옆으로만 넓혀요 */
    const P = T.pond, H = P.y1 - P.y0, S = P.r / 2.3; k.push([P.x, P.y0, P.z], [0, 0, 0], [S, 1, S]); k.cyl(2.26, 2.26, .2, '#B7A46C', { p: [0, .09, 0], n: 44, ...N }); [[-.8, .2, .9], [1.05, -.5, .8], [.3, 1.2, .5], [-1.5, -.7, .7]].forEach(([a, b, s], i) => rock(k, a, .18, b, s, i % 2 ? '#A8A58C' : '#8F9C86'));
    [[-1.3, -.7, .66], [.2, -1.35, .74], [1.45, -.45, .56], [-.45, .5, .46], [1, 1.05, .4], [-1.45, .9, .42], [.35, 1.65, .3], [-.5, -.5, .34], [.65, -.1, .32], [-.5, 1.6, .26], [1.85, .5, .28]].forEach(([a, b, s], i) => {
      const at = (t) => [a * (.45 + t * .55) + Math.sin(t * 4 + i) * .1, .1 + (H - .15) * t, b * (.45 + t * .55)]; for (let j = 0; j < 8; j++) k.stick(at(j / 8), at((j + 1) / 8), .024, i % 2 ? '#6BAF5C' : '#548F4E', { n: 6, ...C }); k.cyl(s, s * .94, .06, i % 2 ? '#74CB68' : '#5DB862', { p: [a, H + .02, b], n: 22, ...C }); for (let j = 0; j < 7; j++) { const v = j / 7 * TAU; k.stick([a, H - .03, b], [a + Math.cos(v) * s * .86, H - .03, b + Math.sin(v) * s * .86], .01, '#3F8A4C', { n: 4 }); }
      if (i % 3 === 0) { for (let j = 0; j < 9; j++) { const v = j / 9 * TAU, e = j % 2 ? .12 : .19; k.ball(.11, j % 2 ? '#FBC9DA' : '#F79FC0', { p: [a + Math.cos(v) * e, H + .26, b + Math.sin(v) * e], s: [.8, 2.4, .8], n: 8, m: 6, ...C }); } k.ball(.07, '#FFE27A', { p: [a, H + .36, b], s: [1, 1.7, 1], n: 8, m: 6, ...G }); } });
    [[-1.75, .3, 2.4], [1.8, .2, 3], [2, -.8, 2], [-1, -1.6, 3.6], [1.2, -1.5, 4], [-.2, -1.9, 2.8]].forEach(([a, b, h], i) => { weed(k, a, .16, b, h, GREENS[i % 4], 1); weed(k, a * .9, .16, b * .92, h * .66, GREENS[(i + 2) % 4], .9); }); k.pop();
  },
  'aquarium:reef'(k) {
    const { x, z, r, y0 } = T.reef, S = r / 3.35; k.push([x, y0, z], [0, 0, 0], [S, S, S]); k.cyl(3.3, 3.3, .2, '#FBEBC4', { p: [0, .04, 0], n: 56, ...N }); [[0, 0, .1, 1.5], [-.7, .2, .2, 1], [.75, -.1, .2, 1.1], [.1, 0, .95, 1.05], [-.2, .1, 1.5, .7]].forEach(([a, b, h, s], i) => k.ball(.72 * s, i % 2 ? '#9FB0C8' : '#B3C1D4', { p: [a, h, b], s: [1.15, .85, 1], n: 12, m: 9, ...N }));
    [[-.1, 0, 1.95, .8], [-.95, .35, 1.05, .8], [.85, .2, 1.15, .85], [-1.5, .4, .35, .75], [1.55, .3, .3, .8], [.1, .8, .95, .7], [-.6, -.6, 1.3, .8], [.45, .45, 1.45, .55], [-.45, .75, .75, .5], [1.1, .8, .5, .6]].forEach(([a, b, h, s], i) => { const [p, q] = TONE[i % 5]; if (i % 3 === 1) fan(k, a, h, b, s * .85, p); else coral(k, a, h, b, s, p, q); }); k.pop();
    /* 둘레의 작은 산호 정원 */
    const on = (a, e) => [x + Math.cos(a) * e, z + Math.sin(a) * e]; for (let i = 0; i < 15; i++) { const [a, b] = on(HALF + (i - 7) * .36, 4.35 + (i % 3) * .42), [p, q] = TONE[(i * 2 + 1) % 5], s = .62 + (i % 4) * .12; rock(k, a, y0 + .15, b, s * .7, '#B3C1D4'); if (i % 4 === 0) tube(k, a, y0 + .2, b, s, p, q); else if (i % 4 === 1) anemone(k, a, y0 + .2, b, s * 1.25, ['#E888B0', '#9BD88F', '#F2A65A'][i % 3]); else if (i % 4 === 2) fan(k, a, y0 + .2, b, s * 1.2, p); else coral(k, a, y0 + .25, b, s * 1.3, p, q); }
    [[1.55, .28, '#F7894A'], [2.15, .22, '#F58FB0'], [.95, .25, '#FFD166']].forEach(([a, s, c]) => { const [p, q] = on(a, 5.3); k.sheet(starPts(s, .5), c, { t: .07, p: [p, y0 + .2, q], r: [-HALF, 0, a], ...C }); });
    /* 뒤쪽 양옆의 산호 나무 */
    [-1, 1].forEach((m) => { const a = m * 11, b = -7.6; rock(k, a, 0, b, 1.9, '#8E9BC4', '#7F8CB8'); coral(k, a, .7, b, 3.5, m > 0 ? '#F58F7A' : '#B98FE8', m > 0 ? '#FFC2A8' : '#DCC2F7'); fan(k, a - m * 1.3, .1, b + .5, 1.3, m > 0 ? '#F7B23C' : '#F58FB0'); tube(k, a + m * 1.15, 0, b + .7, 1.1, '#5CC9B8', '#A6EBDD'); anemone(k, a + m * .1, .1, b + 1.25, 1, '#F2A65A'); });
  },
  'aquarium:deep'(k) {
    /* 연기 나는 굴뚝과 빛나는 알갱이 */
    const { x, z, r, y } = T.deep, S = r / 2.6, f = -1.65; k.push([x, y, z], [0, 0, 0], [S, S, S]); k.cyl(1.98, 1.5, .3, '#56639A', { p: [0, f - .1, 0], n: 36, ...N }); [[-1, -.7, 1.5], [-.35, -1.1, 1], [1.15, -.6, 1.2]].forEach(([a, b, h], i) => { k.cyl(.15, .34, h, '#5A679E', { p: [a, f + h / 2, b], n: 10, ...C }); for (let j = 0; j < 4; j++) k.ball(.1 + j * .045, '#7F8FC9', { p: [a + Math.sin(j * 2 + i) * .12, f + h + .12 + j * .24, b], n: 7, m: 5, ...C }); }); rock(k, .5, f + .05, .5, .6, '#67749F'); rock(k, -1, f + .05, .7, .5, '#5A679E'); rock(k, 1.35, f + .05, .2, .4, '#67749F'); [[-.2, .2, '#7CE3E8'], [1.4, .55, '#C49BF2'], [-1.4, .1, '#F59BD0'], [.5, -1.2, '#7CE3E8'], [-.6, 1.15, '#C49BF2']].forEach(([a, b, c], i) => fan(k, a, f + .04, b, .4 + (i % 2) * .14, c, '#E9FBFF')); k.pop();
    for (let i = 0; i < 64; i++) { const v = i * 2.4, h = Math.sin(i * 7.7) * r * .82, e = Math.sqrt(Math.max(.1, (r - .25) ** 2 - h * h)) * (.35 + frac(i * .37) * .62); k.sheet(starPts(.05 + (i % 3) * .025), ['#FFF3B0', '#BFEFFF', '#F5C6EE'][i % 3], { t: .02, p: [x + Math.cos(v) * e, y + h, z + Math.sin(v) * e], wobble: 0, ...G }); }
    /* 둥근 창 너머의 바닷속 */
    const zb = -SIDE['aquarium:deep'].d / 2; [[-11, 5.9, 1.15], [-7.6, 3.7, .95], [7.6, 3.7, .95], [11, 5.9, 1.15]].forEach(([a, b, q], i) => { k.sheet(circle(q, 30), '#2C55B8', { t: .03, p: [a, b, zb + .04], wobble: 0, ...G }).sheet(wave(q * 1.5, q * .5, 3, .12, i), '#1B3A8A', { t: .03, p: [a, b - q * .66, zb + .08], wobble: 0, ...G }); for (let j = 0; j < 7; j++) { const v = j * 2.4 + i, e = Math.sqrt((j + .5) / 7) * q * .8; k.sheet(circle(.03 + (j % 3) * .02, 8), '#CFE6FF', { t: .02, p: [a + Math.cos(v) * e, b + Math.sin(v) * e, zb + .11], wobble: 0, ...G }); } });
  }
};

/* ---------- 물, 유리, 물고기 ---------- */
export function fillSide(id, stage, group, room, text) {
  const { put, keep, dry, full, bed, craft, lanes, floor, count, up, spot, finish } = stage, H = SIDE[id], plane = (w, h) => new THREE.PlaneGeometry(w, h), wet = new Kit(); WET[id](wet); keep(buildWet(wet));
  dry(put(plane(H.w, H.d).rotateX(-HALF), mat(`ripple:${id}`, () => ripple(H.pools, ...(H.edge || []))), 0, .034, 0, 1));
  const around = (kind, r, list) => list.forEach((a) => spot(kind, T[kind].x + Math.cos(HALF + a) * r, T[kind].z + Math.sin(HALF + a) * r, 1.9));

  if (id === 'aquarium:fresh') {
    const { x, z, w, d, y0, y1 } = T.river, h = y1 - y0, zf = z + d / 2, zb = z - d / 2; put(plane(w, h), mat('rback', () => water('#7BDDE0', '#1B6F8C', y0, y1, { rays: .5 })), x, (y0 + y1) / 2, zb + .02, 0); dry(put(plane(w, h), mat('rfront', () => glass('#BFE9FB', .06, .2)), x, (y0 + y1) / 2, zf - .02, 6)); put(plane(w, d - .1).rotateX(-HALF), mat('rtop', () => surface('#8FDDE8', .5)), x, y1 - .12, z, 3);
    full(plane(w, d - .1).rotateX(HALF), mat('rtop2', () => ceiling('#7BDDE0', '#F0FFFC', zb, zf)), x, y1 - .15, z, 0); [-1, 1].forEach((q) => full(plane(d, h).rotateY(-q * HALF), mat('rback'), x + q * (w / 2 - .02), (y0 + y1) / 2, z, 0));
    craft((q) => riverbed(q, 1.8, zf + .84));      /* 앉아서 볼 때 잘린 앞면이 안 보이게 강바닥을 앞으로 이어요 */
    dry(put(plane(2.1, 2.75), mat('fall', fall), CLIFF.x + .1, y1 + 1.2, CLIFF.z + 1.42, 4)); dry(put(plane(1.7, .9).rotateX(-1.2), mat('fall', fall), CLIFF.x + .1, y1 + 2.66, CLIFF.z + 1.05, 4)); [-5.4, 5.4].forEach((q) => text(count('river'), 2.9, x + q, y0 / 2 + .01, zf + .24, PLATE));
    const size = (it) => Math.min((it.big || .72) * 1.4, 2.4), L = x - w / 2 + .25, R = x + w / 2 - .25; lanes('river', size, [{ y: 2.35, z: zf - .75, x0: L, x1: R, amp: 1.5, v: .45, max: 1.5, low: BED }, { y: 3.45, z: zb + 1.6, x0: -13.9, x1: R, amp: 1.7, v: .5 }, { y: 4.5, z: zf - .95, x0: L, x1: R, amp: 1.9, v: .55, max: 1.9 }]);
    floor('river', size, [[-15, R]], (q) => BED(q) + .03, (i) => zf - .4 - (i % 2) * .25);
    const P = T.pond, ph = P.y1 - P.y0, tall = (R) => new THREE.CylinderGeometry(R, R, ph, 60, 1, true), y = (P.y0 + P.y1) / 2; dry(put(tall(P.r - .05), mat('pback', () => water('#8BE3CB', '#1F7F78', P.y0, P.y1, { rays: .35, alpha: .88, side: THREE.BackSide })), P.x, y, P.z, 2)); dry(put(tall(P.r), mat('pfront', () => glass('#C9F5E6', .05, .55)), P.x, y, P.z, 5)); dry(put(new THREE.CircleGeometry(P.r - .06, 48).rotateX(-HALF), mat('ptop', () => surface('#A6ECD8', .45)), P.x, P.y1, P.z, 3)); full(new THREE.CylinderGeometry(VIEW.pond.r, VIEW.pond.r, ph + .2, 60, 1, true).scale(VIEW.pond.wide, 1, 1), mat('pback2', () => water('#8BE3CB', '#1F7F78', P.y0, P.y1, { rays: .35, side: THREE.BackSide })), P.x, y, P.z, 0); full(new THREE.CircleGeometry(VIEW.pond.r, 48).rotateX(HALF).scale(VIEW.pond.wide, 1, 1), mat('ptop2', () => ceiling('#8BE3CB', '#F4FFE9', P.z - P.r, P.z + P.r)), P.x, P.y1 + .05, P.z, 0); bed(P.x, P.y0 + .2, P.z, VIEW.pond.r, '#B7A46C', VIEW.pond.wide); text(count('pond'), 3.3, P.x, P.y0 / 2 + .01, P.z + P.r + .16 + .2, PLATE);
    { const s2 = (it) => (it.big || .72) * 1.4, A = [P.x, P.z, 3.7], row = (y_, amp, v, max) => ({ y: y_, arc: A, x0: P.x - 3.55, x1: P.x + 3.55, amp, v, max }), loop = (y_, r, v, room_) => ({ y: y_, arc: [P.x, P.z, r], ring: room_, v });
      lanes('pond', s2, [row(2.15, .7, .32), loop(3.05, 2.9, .26, 3.4), row(3.95, .8, .36), loop(4.85, 2.7, .3, 3.4), row(5.75, .7, .32), loop(6.6, 2.9, .24, 2.6)]); floor('pond', s2, [[-3.6, 3.6]], () => P.y0 + .2, null, [P.x, P.z, 3.15]); }
    up(P.x + 1, P.y0 + .2, P.z + 1.6, 6.3, 14, .3, .9); up(P.x - 2, P.y0 + .2, P.z - .4, 6.3, 10, .25, .9); up(-3.6, BED(-3.6), zf - .8, 3.2, 9, .3); up(-9.8, BED(-9.8), zf - 1, 3.2, 9, .3); up(CLIFF.x + .1, y1 - .7, CLIFF.z + 1.55, .8, 30, 1.05, .9);
    [-15, -11.6, -7.6, -3.4, .6].forEach((q) => spot('river', q, zf + .95, 2)); around('pond', P.r + .95, [-1.25, -.5, .5, 1.25]);
  } else if (id === 'aquarium:reef') {
    const { x, z, r, y0 } = T.reef, dome = (R) => new THREE.SphereGeometry(R, 56, 22, 0, TAU, 0, HALF); dry(put(dome(r - .05), mat('fback', () => water('#8FE9F5', '#2FA3CF', y0, y0 + r, { rays: .3, alpha: .85, side: THREE.BackSide })), x, y0 + .05, z, 2)); dry(put(dome(r), mat('ffront', () => glass('#D6F7FF', .04, .6)), x, y0 + .05, z, 5)); full(dome(VIEW.reef.r), mat('fback2', () => water('#8FE9F5', '#2FA3CF', y0, y0 + r, { rays: .3, side: THREE.BackSide })), x, y0 + .05, z, 0); bed(x, y0 + .265, z, VIEW.reef.r, '#FBEBC4'); text(count('reef'), 3.3, x, y0 / 2 + .01, z + r + .14 + .2, PLATE);
    { const s2 = (it) => Math.min((it.big || .72) * 1.35, 2.4), row = (h, r_, amp, v, max) => ({ y: y0 + h, arc: [x, z, r_], x0: x - r_ + .15, x1: x + r_ - .15, amp, v, max }); lanes('reef', s2, [row(1.45, 5.35, .9, .42, 1.2), row(2.45, 4.95, 1, .48, 1.3), row(3.6, 4.2, .9, .55), row(4.75, 2.8, .7, .4, 1.1)]); floor('reef', s2, [[-4.9, 4.9]], () => y0 + .18, null, [x, z, 5.15]); }
    [[-3, 2.3], [2.7, 2.6], [-4.4, .4], [4.5, .2], [0, 4.2]].forEach(([a, b]) => up(x + a, y0 + .2, z + b, 3, 9, .22)); around('reef', r + .95, [-1.3, -.85, -.42, 0, .42, .85, 1.3]);
  } else {
    const { x, z, r, y } = T.deep, ball = (R) => new THREE.SphereGeometry(R, 48, 32); dry(put(ball(r - .04), mat('dback', () => water('#3148AE', '#0A1030', y - r, y + r, { side: THREE.BackSide })), x, y, z, 0)); dry(put(ball(r), mat('dfront', () => glass('#9FB4FF', .04, .7)), x, y, z, 5)); full(ball(VIEW.deep.r), mat('dback'), x, y, z, 0); bed(x, y - 2.57, z, Math.sqrt(VIEW.deep.r ** 2 - 2.57 ** 2), '#56639A'); text(count('deep'), 3.4, x, .56, z + 2.95 + .2, { ...PLATE, w: 620 });
    { const s2 = (it) => Math.min((it.big || .72) * 1.05, 2.3), row = (h, r_, amp, v, max) => ({ y: y + h, arc: [x, z - .4, r_], x0: x - r_ + .1, x1: x + r_ - .1, amp, v, max }); lanes('deep', s2, [row(-1.05, 3.7, .65, .3, 1.3), row(.25, 3.85, .8, .36), row(1.6, 3.45, .7, .32), row(2.8, 2.5, .5, .28, 1)]); floor('deep', s2, [[-3, 3]], () => y - 1.5 * r / 2.6, null, [x, z, 2.6]); }
    up(x - .3, y - 2.2, z + .9, 4.6, 12, .35); [[-8, -7], [8, -7], [-12, 0], [12, 0], [-9, 5], [9, 5]].forEach(([a, b]) => up(a, .2, b, 7.5, 8, 2.2, .45)); around('deep', 4.15, [-1.2, -.6, 0, .6, 1.2]);
  }
  finish();
}
