/* 수족관 바다관: 뒤쪽 벽이 통째로 바다 수조이고, 가운데 아치로 들어가면 물속을 걷는 유리 길과 둥근 유리 방이 나와요.
   왼쪽 빛의 문은 민물관, 오른쪽은 산호관, 유리 방 바닥의 둥근 문은 심해관으로 이어져요 (aquahalls.js) */
import * as THREE from 'three';
import { Kit, circle } from '../../js/paper.js';
import { HALF, TAU, SNOW, GOLD, NAVY, DARK, GLOW, C, AU, G, N, K, mix, clamp, frac, smooth, GREENS, TONE, PLATE, water, glass, ripple, beam, ceiling, shader, mat, wave, weed, kelp, rock, coral, fan, anemone, tube, slab, jellyLamp, buildWet, createStage } from './aquakit.js';
import { SIDE, buildSide, fillSide } from './aquahalls.js';
import { done } from './tankdeco.js';

export const AQUA = { aquarium: { w: 40, d: 24, tall: 8.7, paper: '#22396A', floor: '#213B69', plain: true, out: '#081226' }, ...SIDE };
/* 바다: z1 앞 유리 · z0 뒷벽 · y0 모래 · y1 물 위 */
const SEA = { w: 40, z0: -11.9, z1: -3.2, y0: .7, y1: 8.1 };
/* 물속 길: r 아치 반지름 · y 아치가 시작하는 높이 · end 길 끝 · 유리 방은 dz 가운데, dr 반지름, dy 벽 높이 */
const PATH = { r: 1.55, y: 1.5, end: -5.95, dz: -7.9, dr: 2.4, dy: 1.25 };
/* 옆 관으로 가는 빛의 문 */
const PORTAL = { r: 1.4, y: 1.25, z: SEA.z1 + .4, list: [{ id: 'aquarium:fresh', x: -5.1, name: '민물관', c: '#63D8AE', d: '#0E4A4C' }, { id: 'aquarium:reef', x: 5.1, name: '산호관', c: '#FF9F8F', d: '#5A2F5E' }] };

/* 카메라: 수조가 높으니까 눈높이를 낮추고, 물속 길에 들어가면 바짝 다가가서 올려다봐요 */
const SIGHT = { z: 20, n: 0 };
export function gaze(t, q, look, eye) {
  const n = SIGHT.n = smooth((SEA.z1 + .7 - t.z) / 2.4), w = mix(q, .55 + q * .45, n); look.x = mix(look.x, t.x * .55, n); look.y = mix(2.6, 2.3, n); look.z = mix(Math.min(9.1, t.z - 1.3), t.z - 1.6, n);
  eye.set(look.x, look.y + mix(2.5, .42, n) * w, look.z + mix(10.6, 8.3, n) * w); SIGHT.z = eye.z;
}

/* ---------- 전시관: 어두운 곳 ---------- */
const ray = (r, e) => Array.from({ length: 8 }, (_, i) => { const a = i / 4 * Math.PI, q = i % 2 ? r * e : r; return [Math.cos(a) * q, Math.sin(a) * q]; });
export function buildHall(id, k, c, tools, room) {
  if (SIDE[id]) { buildSide(id, k, c, tools, room); return; } const { counter, bench } = tools;
  /* 큰 돌판 바닥과 금빛 줄, 입구에서 바다까지 이어지는 불빛 길 */
  for (let x = -16; x <= 16; x += 4) if (x) k.box(.045, .012, 15, '#B8924A', { p: [x, .006, 4.4] }); for (let z = -1.2; z < 12; z += 3.3) [-1, 1].forEach((q) => k.box(18, .012, .045, '#B8924A', { p: [q * 11, .006, z] }));
  k.box(4, .02, 15, '#1A3059', { p: [0, .008, 4.4], ...C }).box(.07, .024, 15, GOLD, { p: [-2, .012, 4.4] }).box(.07, .024, 15, GOLD, { p: [2, .012, 4.4] }); for (let z = -2.6; z < 11.6; z += .95) [-1, 1].forEach((q) => k.cyl(.085, .085, .03, '#BFEFFF', { p: [q * 1.72, .03, z], n: 9, ...G }));
  /* 가운데 바닥의 나침반 무늬와, 빛의 문까지 이어지는 점점이 불빛 */
  k.cyl(2.75, 2.75, .03, '#1C3566', { p: [0, .016, 3.7], n: 48, ...C }).ring(2.72, .05, GOLD, { p: [0, .03, 3.7], r: [HALF, 0, 0], n: 56 }).ring(2.1, .025, GOLD, { p: [0, .034, 3.7], r: [HALF, 0, 0], n: 48 }); [[ray(1.95, .24), '#E6B94F', 0], [ray(1.25, .34), '#7FC6EC', Math.PI / 4]].forEach(([p, col, a], i) => k.sheet(p, col, { t: .02, p: [0, .05 - i * .012, 3.7], r: [-HALF, 0, a], wobble: 0, ...C }));
  PORTAL.list.forEach(({ x, c: col }) => { for (let i = 0; i < 11; i++) { const t = i / 10; k.cyl(.085, .085, .03, col, { p: [Math.sign(x) * 2.9 + (x - Math.sign(x) * 2.9) * t, .03, 2.6 - 4.2 * t], n: 9, ...G }); } });
  /* 바다 수조의 받침과 천장 처마: 유리는 벽에서 벽까지 한 장 */
  const open = PATH.r + .1, half = SEA.w / 2 - open; [-1, 1].forEach((q) => { const x = q * (open + half / 2); k.box(half, SEA.y0 + .06, .34, NAVY, { p: [x, (SEA.y0 + .06) / 2, SEA.z1 + .12], ...C }).box(half, .07, .42, GOLD, { p: [x, SEA.y0 + .08, SEA.z1 + .12], ...C }).box(half, .05, .38, GOLD, { p: [x, .1, SEA.z1 + .13] }); });
  k.box(SEA.w, .9, .5, NAVY, { p: [0, 8.35, SEA.z1 + .1], ...C }).box(SEA.w, .09, .58, GOLD, { p: [0, 7.92, SEA.z1 + .1], ...C }).box(SEA.w, .07, .56, GOLD, { p: [0, 8.74, SEA.z1 + .1], ...C }); for (let x = -19; x <= 19; x += 1.9) k.ball(.1, GLOW, { p: [x, 8.34, SEA.z1 + .38], n: 8, m: 6, ...G });
  c.box(-open - half / 2, (PATH.end + SEA.z1 + .3) / 2, half / 2, (SEA.z1 + .3 - PATH.end) / 2); c.box(open + half / 2, (PATH.end + SEA.z1 + .3) / 2, half / 2, (SEA.z1 + .3 - PATH.end) / 2);
  for (let z = PATH.end; z > -12; z -= .35) { const d = z - .175 - PATH.dz, r = PATH.dr - .2, w = Math.max(Math.abs(d) < r ? Math.sqrt(r * r - d * d) : 0, z > PATH.end - .6 ? open : 0); if (!w) { c.box(0, (z - 12) / 2, 20, (z + 12) / 2); break; } [-1, 1].forEach((q) => c.box(q * (w + 20) / 2, z - .175, (20 - w) / 2, .175)); }
  /* 바루의 안내대, 바다를 바라보는 긴 의자. 물고기를 가리지 않게 낮은 것만 놓아요 */
  counter(k, 4.6, 7.6, 2.2, '#3F78B8', GOLD); c.box(4.6, 7.6, 1.15, .4); k.cyl(.2, .16, .24, '#E6F4FC', { p: [3.95, 1.13, 7.6], n: 12 }).cyl(.17, .15, .14, '#7CC4EC', { p: [3.95, 1.12, 7.6], n: 12, ...G }).box(.5, .04, .36, SNOW, { p: [5.1, 1.04, 7.6], r: [0, .2, 0] });
  [-15.8, -11.4, 11.4, 15.8].forEach((x) => { k.push([x, 0, -.3], [0, Math.PI, 0]); bench(k); k.pop(); c.box(x, -.3, .95, .35); c.seat('bench', x, -.3, Math.PI, '앉아서 바다 보기', { flat: true, kind: 'sea', deep: 2.6, x0: -SEA.w / 2 + .05, x1: SEA.w / 2 - .05, z: SEA.z1, y0: SEA.y0, y1: SEA.y1 - .1, dip: '#3FB2DE' }); });
  [[-7.6, '#A9DDF9'], [7.6, '#F9B7D6'], [-18.9, '#D9C2F7'], [18.9, '#D9C2F7']].forEach(([x, q]) => { jellyLamp(k, x, -2.35, q, 1.45); c.round(x, -2.35, .36); });
  PORTAL.list.forEach((q) => portal(k, q));
}
/* 빛의 문: 벽에 붙은 얇은 테라서 뒤의 바다가 그대로 비쳐요 */
const bow = (r, y, n = 22) => Array.from({ length: n + 1 }, (_, i) => [Math.cos(i / n * Math.PI) * r, y + Math.sin(i / n * Math.PI) * r]), hoop = (a, b, y) => [[a, 0], ...bow(a, y), [-a, 0], [-b, 0], ...bow(b, y).reverse(), [b, 0]];
function portal(k, { x, c: col, d }) {
  const { r, y, z } = PORTAL, top = y + r; k.sheet(hoop(r + .34, r, y), NAVY, { t: .34, p: [x, 0, z], wobble: 0, edge: '#1A2F55', ...C }).sheet(hoop(r + .4, r + .28, y), GOLD, { t: .1, p: [x, 0, z + .15], wobble: 0, edge: '#B98A35', ...AU }).sheet(hoop(r + .06, r - .05, y), GOLD, { t: .1, p: [x, 0, z + .16], wobble: 0, edge: '#B98A35', ...AU });
  for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; k.ball(.055, col, { p: [x + Math.cos(a) * (r + .17), y + Math.sin(a) * (r + .17), z + .2], n: 8, m: 6, ...G }); }
  k.box(2.5, .68, .14, GOLD, { p: [x, top + .62, z + .1], ...AU }).box(2.34, .53, .16, d, { p: [x, top + .62, z + .115], ...C }).box(2.7, .03, 1.3, d, { p: [x, .03, z + .8], ...C }).box(2.8, .025, 1.4, GOLD, { p: [x, .018, z + .8] }); [-.9, -.3, .3, .9].forEach((a) => k.cyl(.07, .07, .03, col, { p: [x + a, .05, z + 1.25], n: 9, ...G }));
}
const veil = (col, deep) => shader('uniform vec3 col, deep; void main() { float h = clamp(vP.y / 2.65, 0., 1.), s = sin(vP.x * 5. + sin(vP.y * 2.2 - clock * .9) * 1.3) * .5 + .5; gl_FragColor = vec4(mix(deep, col, .25 + .55 * s * (.4 + h * .6)), mix(.97, .5, smoothstep(.25, 1., h))); }', { col, deep });
/* 아치 문: 물속 길에 들어가면 카메라를 가리지 않게 비켜 줘요 */
function archway(k) {
  const gate = (a, b, col, z, t) => k.sheet([[a, 0], ...bow(a, PATH.y), [-a, 0], [-b, 0], ...bow(b, PATH.y).reverse(), [b, 0]], col, { t, p: [0, 0, z], wobble: 0, edge: col === GOLD ? '#B98A35' : '#1A2F55', ...(col === GOLD ? AU : C) });
  gate(2.35, 1.6, NAVY, SEA.z1 + .28, .5); gate(2.42, 2.28, GOLD, SEA.z1 + .5, .12); gate(1.72, 1.58, GOLD, SEA.z1 + .5, .14); for (let i = 1; i < 12; i++) { const a = i / 12 * Math.PI; k.ball(.07, GLOW, { p: [Math.cos(a) * 2, PATH.y + Math.sin(a) * 2, SEA.z1 + .55], n: 8, m: 6, ...G }); }
  k.box(3.3, .78, .16, GOLD, { p: [0, 4.22, SEA.z1 + .56], ...AU }).box(3.12, .62, .18, DARK, { p: [0, 4.22, SEA.z1 + .575], ...C }); k.push([0, 4.64, SEA.z1 + .56]); k.sheet([[-.5, 0], [.5, 0], [.72, .36], [.5, .72], [.2, .9], [0, .96], [-.2, .9], [-.5, .72], [-.72, .36]], '#F9C9D4', { t: .14, ...C }); [-.44, -.2, 0, .2, .44].forEach((x) => k.stick([x * .4, .05, .09], [x * 1.2, .8 - Math.abs(x) * .5, .09], .02, SNOW)); k.ball(.13, '#FFFFFF', { p: [0, .1, .14], n: 10, m: 8, ...G }); k.pop();
}

/* ---------- 바닷속: 환한 곳 ---------- */
function decor() {
  const k = new Kit();
  /* 바다 바닥: 물속 길과 둥근 유리 방 자리는 비워요 */
  const q = PATH.r + .1, ring = []; for (let i = 0; i <= 26; i++) { const a = .71 + i / 26 * (TAU - 1.42); ring.push([-Math.sin(a) * 2.52, PATH.dz + Math.cos(a) * 2.52]); }
  slab(k, [[-20, SEA.z1], [-q, SEA.z1], ...ring, [q, SEA.z1], [20, SEA.z1], [20, -12], [-20, -12]].reverse(), 0, SEA.y0, '#E6CF9E', { edge: '#3B62A0' });
  [['#1C66A8', 3.1, .5, .75, 0, -11.84], ['#185893', 2.1, .72, .6, 2, -11.74], ['#15497C', 1.25, 1.05, .42, 4, -11.62]].forEach(([c, h, n, a, ph, z]) => k.sheet(wave(40, h, n, a, ph), c, { t: .03, p: [0, SEA.y0, z], edge: c, wobble: 0, ...G }));
  const y = SEA.y0 - .02, greens = GREENS, tone = TONE;
  /* 켈프 숲 (왼쪽) */
  [[-19.2, -5, 6.2], [-18.3, -7.5, 6.9], [-17.4, -5.9, 5.1], [-16.5, -9.4, 7], [-15.6, -7, 5.8], [-14.5, -10.2, 6.4], [-13.4, -8.4, 4.4], [-18.9, -10.4, 7.1], [19.1, -9.8, 6.8], [18.2, -7.4, 5.4], [6.1, -10.8, 5], ...(done('castle') ? [] : [[-5.4, -11, 5.6]])].forEach(([x, z, h], i) => kelp(k, x, y, z, h, greens[i % 4], '#2F8A5C'));
  /* 바위 아치 */
  for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI; k.ball(.62 + Math.sin(i * 2.3) * .12, i % 2 ? '#6F83AC' : '#8296BD', { p: [-9.6 + Math.cos(a) * 2.35, y + Math.sin(a) * 2.9, -9.5 + Math.sin(i) * .15], s: [1.15, 1, 1.1], n: 9, m: 7, ...N }); } [-11.6, -7.5].forEach((x, i) => { coral(k, x, y + .2, -8.5, 1.5, ['#F58F7A', '#F2B84B'][i]); fan(k, x + .9, y, -8.7, 1.1, ['#E888B0', '#B98FE8'][i]); }); fan(k, -9.6, y + 3.3, -9.3, .8, '#F58FB0');
  /* 가라앉은 배 */
  k.push([10.2, y + .15, -9.7], [0, -.22, -.16], [1.95, 1.95, 1.95]); k.sheet([[-1.7, .95], [-1.25, 0], [1.05, 0], [1.75, 1.15], [1.1, .82], [-.9, .74]], '#B07C4C', { t: .62, edge: '#8C5E3C', ...K }).sheet([[-1.45, .56], [-1.34, .36], [1.34, .36], [1.5, .56]], '#8C5E3C', { t: .05, p: [0, 0, .33] }).sheet([[-1.72, .98], [-1.6, .8], [-.9, .78], [-.9, .9]], '#D9AC73', { t: .66 }); [-.75, -.25, .25, .75].forEach((x) => k.ring(.13, .035, GOLD, { p: [x, .6, .34], n: 14, ...AU }).sheet(circle(.1, 10), '#2B4A6E', { t: .02, p: [x, .6, .33], wobble: 0 }));
  k.stick([-.1, .7, 0], [.02, 2.75, 0], .06, '#8C5E3C', K).stick([-.75, 2.2, 0], [.8, 2.3, 0], .035, '#8C5E3C', K).sheet([[-.66, 0], [.7, .06], [.62, -1.05], [.3, -.86], [.05, -1.1], [-.2, -.9], [-.5, -1.06]], '#FFF1D8', { t: .03, p: [0, 2.2, .05], ...C }).sheet(circle(.16, 14), '#E8685C', { t: .03, p: [0, 1.75, .09], wobble: 0 }).sheet([[0, 0], [.42, -.12], [0, -.24]], '#E8685C', { t: .02, p: [.02, 2.74, 0], wobble: 0 }); k.pop(); c_(k, 12.6, y, -7.6);
  /* 가라앉은 신전 */
  [[15.4, 3.6], [17, 4.4], [18.6, 2.3]].forEach(([x, h]) => { k.cyl(.34, .4, h, '#DDE6EE', { p: [x, y + h / 2, -10.3], n: 14, ...C }).box(1.05, .2, 1, '#C6D3E0', { p: [x, y + .1, -10.3], ...C }); for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; k.stick([x + Math.cos(a) * .37, y + .2, -10.3 + Math.sin(a) * .37], [x + Math.cos(a) * .34, y + h, -10.3 + Math.sin(a) * .34], .022, '#B5C5D6', { n: 4 }); } if (h > 3) k.box(1, .24, 1, '#C6D3E0', { p: [x, y + h + .1, -10.3], ...C }); }); k.box(2.9, .34, .9, '#DDE6EE', { p: [16.2, y + 4.36, -10.3], r: [0, 0, .4], ...C });
  /* 물속 길 양옆의 산호 정원: 길에서 가장 가까이 보여요 */
  [[2.5, -4.3, 1.1], [3.7, -5.3, 1.5], [3.3, -6.9, 1.2], [3.9, -8.9, 1.5], [5.3, -6.5, 1.7], [6.6, -4.6, 1.2], [8.4, -6, 1.3], [13.4, -5.2, 1.4], [16.4, -6.4, 1.3]].forEach(([x, z, s], i) => [-1, 1].forEach((m) => { const [a, b] = tone[(i + (m > 0 ? 0 : 2)) % 5], X = m * x + (m > 0 ? 0 : .3); if (i % 4 === 3) tube(k, X, y, z, s * .85, a, b); else if (i % 4 === 1) { rock(k, X, y, z, s * .9); fan(k, X, y + .3 * s, z, s, a); } else { rock(k, X, y, z, s * .7); coral(k, X, y + .2 * s, z, s, a, b); } }));
  [[2.35, -5.7], [-2.5, -6.1], [4.6, -4.1], [-4.4, -4.3], [-7.6, -4.5], [11, -4.6]].forEach(([x, z], i) => anemone(k, x, y, z, .8 + (i % 2) * .2, ['#E888B0', '#9BD88F', '#F2A65A'][i % 3])); [[-3.1, -4, 1.2], [2.9, -7.9, 1.5], [-2.9, -8, 1.7], [7.5, -4.2, 1.3], [-10, -4.4, 1.5], [-12.4, -5, 1.9], [15, -4.4, 1.2], [18.8, -5, 2]].forEach(([x, z, h], i) => { weed(k, x, y, z, h, greens[i % 4], 1.5); weed(k, x + .3, y, z + .1, h * .7, greens[(i + 1) % 4], 1.4); });
  /* 유리 방 뒤쪽: 들어가면 정면으로 보여요 */
  [[-2.6, 1.5, 0], [-1.1, 1.15, 1], [.5, 1.6, 0], [2.1, 1.2, 2]].forEach(([x, s, m], i) => { const [a, b] = tone[(i * 2 + 1) % 5]; rock(k, x, y, -10.95, s * .7); if (m === 1) fan(k, x, y + .2, -10.9, s * 1.1, a); else if (m) tube(k, x, y, -10.8, s, a, b); else coral(k, x, y + .2, -10.9, s, a, b); }); [[-3.5, 3.2], [-1.9, 2.1], [1.3, 2.4], [3.1, 3.6]].forEach(([x, h], i) => { weed(k, x, y, -11.1, h, greens[i % 4], 1.7); weed(k, x + .35, y, -11.05, h * .66, greens[(i + 1) % 4], 1.5); });
  /* 보물 상자 */
  k.push([6, y, -5.9], [0, -.35, 0], [1.5, 1.5, 1.5]); k.box(.7, .32, .42, '#B07C4C', { p: [0, .16, 0], ...K }).box(.72, .06, .44, '#FFCF33', { p: [0, .33, 0] }).box(.7, .3, .1, '#C98A4B', { p: [0, .5, -.22], r: [-.35, 0, 0], ...K }); [[-.2, .02], [0, .08], [.2, .02], [-.08, .1], [.1, .1]].forEach(([a, h]) => k.ball(.09, '#FFE27A', { p: [a, .38 + h, 0], n: 7, m: 5, ...G })); k.pop();
  return buildWet(k);
}
/* 배 옆에 쓰러진 항아리 */
const c_ = (k, x, y, z) => [[0, .5, 1], [.9, -.6, .75]].forEach(([a, r, s]) => { k.push([x + a, y + .28 * s, z + a * .3], [0, a, r], [s, s, s]); k.ball(.36, '#D9936A', { p: [0, 0, 0], s: [1, 1.15, 1], n: 12, m: 9, ...C }).cyl(.15, .2, .3, '#C97B55', { p: [0, .48, 0], n: 11, ...C }).ring(.17, .05, '#E6AE88', { p: [0, .62, 0], r: [HALF, 0, 0], n: 13, ...C }).ring(.36, .025, SNOW, { p: [0, .05, 0], r: [HALF, 0, 0], n: 20 }); k.pop(); });

/* 아치 길의 유리 */
function tunnel() {
  const n = 20, prof = [[PATH.r, SEA.y0], ...Array.from({ length: n + 1 }, (_, i) => [Math.cos(i / n * Math.PI) * PATH.r, PATH.y + Math.sin(i / n * Math.PI) * PATH.r]), [-PATH.r, SEA.y0]], z = [SEA.z1, PATH.end], pos = [], idx = [];
  prof.forEach(([x, y]) => z.forEach((q) => pos.push(x, y, q))); for (let i = 0; i < prof.length - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function beams() {
  const list = [-18, -14.5, -11, -7.5, -4, -1, 2.2, 5.4, 9, 12.6, 16], pos = [], uv = [], ph = [];
  list.forEach((x, i) => { const z = -5 - frac(i * .618) * 5.6, w = .5 + (i % 3) * .2, a = [x, 8.1], b = [x - 2.2 - (i % 2) * .6, 1 + (i % 3) * .5], v = [[b[0] - w * 1.8, b[1], 0, 0], [b[0] + w * 1.8, b[1], 1, 0], [a[0] + w, a[1], 1, 1], [a[0] - w, a[1], 0, 1]]; [0, 1, 2, 0, 2, 3].forEach((j) => { pos.push(v[j][0], v[j][1], z); uv.push(v[j][2], v[j][3]); ph.push(i * 1.9); }); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('ph', new THREE.Float32BufferAttribute(ph, 1)); return g;
}

/* ---------- 물, 유리, 빛, 물고기 ---------- */
export function fillTanks(id, group, museum, room, text) {
  const stage = createStage(group, museum, room); if (SIDE[id]) { fillSide(id, stage, group, room, text); return; }
  const { put, keep, dry, full, lanes, floor, count, up, spot } = stage, plane = (w, h) => new THREE.PlaneGeometry(w, h); keep(decor());
  put(plane(SEA.w, SEA.y1 + .2), mat('sea', () => water('#4CC3EE', '#0C3A78', 0, SEA.y1, { rays: 1 })), 0, (SEA.y1 + .2) / 2, SEA.z0 - .02, 0);
  put(beams(), mat('beam', beam), 0, 0, 0, 4); dry(put(plane(SEA.w, SEA.y1 - SEA.y0), mat('front', () => glass('#8FD3F5', .035, .12)), 0, (SEA.y0 + SEA.y1) / 2, SEA.z1, 6));
  full(plane(SEA.w, SEA.z1 - SEA.z0).rotateX(HALF), mat('seatop', () => ceiling('#4CC3EE', '#E4FBFF', SEA.z0, SEA.z1)), 0, SEA.y1, (SEA.z0 + SEA.z1) / 2, 0); [-1, 1].forEach((q) => full(plane(SEA.z1 - SEA.z0, SEA.y1).rotateY(-q * HALF), mat('sea'), q * (SEA.w / 2 - .03), SEA.y1 / 2, (SEA.z0 + SEA.z1) / 2, 0));
  full(plane(SEA.w, 9).rotateX(-HALF), mat('seabase', () => new THREE.MeshBasicMaterial({ color: '#16305F' })), 0, .01, -7.5, 0);
  const clear = mat('tube', () => { const m = glass('#BFE9FB', .045, .55); m.side = THREE.DoubleSide; return m; }); put(tunnel(), clear, 0, 0, 0, 5); put(new THREE.SphereGeometry(PATH.dr, 32, 12, 0, TAU, 0, HALF), clear, 0, PATH.dy, PATH.dz, 5); put(new THREE.CylinderGeometry(PATH.dr, PATH.dr, PATH.dy - SEA.y0, 32, 1, true), clear, 0, (PATH.dy + SEA.y0) / 2, PATH.dz, 5);
  const ribs = [-4.5, -5.8].map((z) => { const q = new Kit(); q.ring(PATH.r + .02, .04, GOLD, { p: [0, PATH.y, z], arc: Math.PI, n: 26, ...AU }); [-1, 1].forEach((s) => q.stick([s * (PATH.r + .02), .7, z], [s * (PATH.r + .02), PATH.y, z], .04, GOLD, AU)); const g = q.build({ cast: false }); g.userData.z = z; return keep(g); }), gate = new Kit(); archway(gate); const door = gate.build({ cast: false }); group.add(door);
  const frame = new Kit(); frame.ring(PATH.dr + .02, .06, GOLD, { p: [0, SEA.y0 + .05, PATH.dz], r: [HALF, 0, 0], n: 44, ...AU }); [-1, 1].forEach((q) => frame.box(.12, .08, 2.8, GOLD, { p: [q * (PATH.r + .03), SEA.y0 + .04, -4.6], ...AU })); for (let i = 0; i < 18; i++) { const a = HALF + .8 + i / 17 * (TAU - 1.6); frame.ball(.07, '#BFEFFF', { p: [Math.cos(a) * 2.3, .1, PATH.dz + Math.sin(a) * 2.3], n: 7, m: 5, ...G }); } keep(frame.build({ cast: false }));
  dry(put(plane(40, 24).rotateX(-HALF), mat('ripple', () => ripple([], SEA.z1, 1)), 0, .034, 0, 1));
  PORTAL.list.forEach((q) => { dry(put(new THREE.ShapeGeometry(new THREE.Shape([[-PORTAL.r, .04], [PORTAL.r, .04], ...bow(PORTAL.r, PORTAL.y)].map(([a, b]) => new THREE.Vector2(a, b)))), mat(q.id, () => veil(q.c, q.d)), q.x, 0, PORTAL.z - .02, 7)); text(q.name, 1.9, q.x, PORTAL.y + PORTAL.r + .62, PORTAL.z + .21, { ...PLATE, w: 384, size: 92, font: '"Single Day"', weight: 400 }); });
  /* 유리 방 바닥의 둥근 문: 심해관으로 내려가요 */
  { const h = new Kit(), z = PATH.dz - 1.05; h.cyl(.78, .78, .05, '#101C4A', { p: [0, .04, z], n: 32, ...C }).ring(.78, .075, GOLD, { p: [0, .07, z], r: [HALF, 0, 0], n: 36, ...AU }).ring(.56, .03, '#8FB4FF', { p: [0, .08, z], r: [HALF, 0, 0], n: 30, ...G }).sheet([[-.26, .1], [.26, .1], [0, -.26]], '#BFD4FF', { t: .03, p: [0, .09, z], r: [-HALF, 0, 0], wobble: 0, ...G }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; h.ball(.055, GLOW, { p: [Math.cos(a) * .67, .09, z + Math.sin(a) * .67], n: 7, m: 5, ...G }); } keep(h.build({ cast: false })); }

  let sign = null; text('바닷속 길 · 심해관', 2.95, 0, 4.2, SEA.z1 + .68, { ...PLATE, w: 600, size: 84, font: '"Single Day"', weight: 400 }, 0, (m) => { sign = m; }); [-13.6, 13.6].forEach((x) => text(count('sea'), 3, x, .36, SEA.z1 + .3, PLATE));
  /* 큰 친구들은 위층, 작은 친구들은 문 바깥쪽과 유리 방 뒤쪽. 같은 층끼리는 나란히 다녀서 겹치지 않아요 */
  const seaSize = (it) => Math.min(3.9, (it.big || .72) * (it.big > 1.15 ? 1.5 : 1.35)), far = (z) => (-4.4 - z) / 6.4;
  lanes('sea', seaSize, [
    { y: 5.85, z: -8.3, x0: -19.6, x1: 19.6, amp: 5.5, v: .8 }, { y: 4.25, z: -9.05, x0: -19.6, x1: 19.6, amp: 4.5, v: .72, max: 2.8 }, { y: 2.95, z: -10.8, x0: -19, x1: 19, amp: 3.5, v: .55, max: 1.7 },
    { y: 2.35, z: -4.5, x0: -19.6, x1: -7.3, amp: 1, v: .42, max: 1.5 }, { y: 2.35, z: -4.5, x0: 7.3, x1: 19.6, amp: 1, v: .42, max: 1.5 }], { school: 2, far });
  floor('sea', seaSize, [[-19.3, -7.4], [7.4, 19.3]], () => SEA.y0 - .02, (i) => SEA.z1 - .7 - (i % 2) * .35);
  [[-2.3, -4.6], [2.5, -7.4], [-12.4, -7.5], [7.9, -6.4], [16, -7], [-6.4, -9]].forEach(([x, z]) => up(x, SEA.y0, z, 7.1, 11, .3, .9));
  /* 저 멀리 은빛 물고기 떼가 공처럼 뭉쳐 돌아요 (풍경) */
  const shape = new THREE.Shape(); shape.moveTo(-.16, 0); shape.quadraticCurveTo(-.02, .1, .1, .01); shape.lineTo(.17, .07); shape.lineTo(.15, 0); shape.lineTo(.17, -.07); shape.lineTo(.1, -.01); shape.quadraticCurveTo(-.02, -.1, -.16, 0);
  const COUNT = 130, flock = new THREE.InstancedMesh(new THREE.ShapeGeometry(shape, 4), mat('flock', () => { const m = new THREE.MeshBasicMaterial({ color: '#8FD0F2', side: THREE.DoubleSide, transparent: true, opacity: .62, depthWrite: false }); m.defines = { NO_FADE: '' }; return m; }), COUNT); flock.frustumCulled = false; flock.renderOrder = 1; keep(flock);
  stage.finish((clock, one) => {
    door.visible = SIGHT.n < .3 && !room.watching; if (sign) sign.visible = door.visible; ribs.forEach((q) => { q.visible = SIGHT.n < .3 || q.userData.z < SIGHT.z - 4.6; });
    const X = Math.sin(clock * .07) * 9, Y = 5.2 + Math.sin(clock * .19) * .7; for (let i = 0; i < COUNT; i++) { const u = i * 2.4, r = Math.sqrt((i + .5) / COUNT) * 2.1, w = clock * (.5 - r * .1) + u, c = Math.cos(w), d = -Math.sin(w) < 0 ? 1 : -1, k = 1 + (i % 4) * .14; one.makeScale(d * k, k, k); one.setPosition(X + c * r * 1.35, Y + Math.sin(u * 1.7) * r * .55, SEA.z0 + .62 + Math.sin(w) * .25); flock.setMatrixAt(i, one); } flock.instanceMatrix.needsUpdate = true;
  });

  /* 다가가서 보는 자리와 문 */
  [-17.5, -13.6, -9.6, 9.6, 13.6, 17.5].forEach((x) => spot('sea', x, SEA.z1 + .75, 1.9)); spot('sea', 0, PATH.dz + .75, 1.5, 2.9); room.spots.push({ stroll: { x: 0, z: PATH.dz + .6 }, x: 0, z: SEA.z1 + 1, h: 2.4, r: 1.55, label: '바닷속 길로 들어가기' });
  PORTAL.list.forEach((q) => room.spots.push({ to: q.id, x: q.x, z: SEA.z1 + 1.1, h: 3.5, r: 1.5, label: `${q.name} 들어가기` })); room.spots.push({ to: 'aquarium:deep', x: 0, z: PATH.dz - 1.05, h: 2.2, r: 1.15, label: '심해관으로 내려가기' });
  room.hello = '왼쪽 문은 민물관, 오른쪽 문은 산호관이에요. 바닷속 길 끝에는 심해관이 있어요!';
  room.doors = { 'aquarium:fresh': { x: -5.1, z: -1.6 }, 'aquarium:reef': { x: 5.1, z: -1.6 }, 'aquarium:deep': { x: 0, z: PATH.dz + .5 } };
}
