/* 큰 마을 사업 넷: 별빛 천문대, 종이섬 온천, 비버 공방, 햇살 목장의 겉모습과 안쪽. 값과 지기는 data.js의 TOWN과 RESIDENTS */
import * as THREE from 'three';
import { Kit, rect, arch, circle, starPts, seeded } from '../../js/paper.js';
import { PAPER } from '../../js/config.js';
import { body, windowPane } from '../../js/world.js';
import { Snowfall } from '../../js/actors.js';
import { ROOF_SNOW } from './season.js';
import { PAINTS } from './plenty.js';
import { SIGNS, chart } from './signs.js';

const HALF = Math.PI / 2, TAU = Math.PI * 2, SNOW = '#FFFDF6', NAVY = '#4B5AA8', GOLD = '#F2C14B', STEEL = '#C3C8D6';
const dim = (c, q) => `#${new THREE.Color(c).multiplyScalar(q).getHexString()}`;
const wedge = (r, i, n, seg = 10) => new THREE.SphereGeometry(r, 3, seg, i / n * TAU, TAU / n, 0, HALF);
/* 망원경: 눈 쪽이 0, 하늘 쪽이 길이 L. 앞(-z)으로 눕힌 다음 세워요 */
function tube(k, L, s = 1) {
  k.cyl(.3 * s, .24 * s, L, '#FFF3DC', { p: [0, L / 2, 0], n: 18, bucket: 'crayon' }).cyl(.36 * s, .36 * s, .2 * s, GOLD, { p: [0, L - .06, 0], n: 18 }).cyl(.3 * s, .3 * s, .05, '#8ACBF1', { p: [0, L + .05 * s, 0], n: 18, bucket: 'glow' });
  [.28, .62].forEach((q) => k.cyl((.27 + q * .06) * s, (.265 + q * .06) * s, .12 * s, '#E8685C', { p: [0, L * q, 0], n: 18 })); k.cyl(.13 * s, .13 * s, .34 * s, '#5B4636', { p: [0, -.14 * s, 0], n: 12 }).cyl(.17 * s, .17 * s, .1 * s, GOLD, { p: [0, -.3 * s, 0], n: 12 });
}

/* ---------- 겉모습 ---------- */
export const GRAND = {
  /* 둥근 탑 위의 열리는 지붕. 틈으로 커다란 망원경이 나와 있어요 */
  observatory(k) {
    const z = 1.72, R = 1.95, top = 2.75, N = 16;
    k.cyl(2.05, 2.15, .24, STEEL, { p: [0, .12, 0], n: 28 }).cyl(1.8, 1.85, 2.5, '#F6EBD8', { p: [0, 1.45, 0], n: 28, bucket: 'crayon' }).cyl(2, 2, .2, GOLD, { p: [0, top, 0], n: 28 }).cyl(1.94, 1.94, .12, SNOW, { p: [0, top + .13, 0], n: 28 });
    for (let i = 0; i < N; i++) if (i !== 4 && i !== 5) k.solid(wedge(R, i, N), i % 2 ? NAVY : '#5866B6', { p: [0, top + .16, 0], bucket: 'crayon' });
    k.solid(wedge(R - .16, 4, 8), '#FFE9A8', { p: [0, top + .12, 0], bucket: 'glow' }); k.solid(new THREE.SphereGeometry(R - .2, 20, 10, 0, TAU, 0, HALF), '#2C3568', { p: [0, top + .1, 0] });
    const a = 112.5 / 360 * TAU, up = .72, d = [-Math.cos(a) * Math.cos(up), Math.sin(up), Math.sin(a) * Math.cos(up)]; k.push([d[0] * .9, top + .35 + d[1] * .9, d[2] * .9], new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...d))).toArray().slice(0, 3)); tube(k, 1.75, 1.05); k.pop();
    /* 지붕에 붙인 금박 별 */
    [[.55, 1, .2], [2.6, .8, .17], [3.5, 1.05, .2], [5.8, .75, .18], [.15, .55, .13]].forEach(([p, t, r], i) => { const x = -Math.cos(p) * Math.sin(t), y = Math.cos(t), q = Math.sin(p) * Math.sin(t); if (q > -.2) k.sheet(starPts(r), '#FFE27A', { t: .04, p: [x * (R + .03), top + .16 + y * (R + .03), q * (R + .03)], r: [-(HALF - t), Math.atan2(x, q), i], bucket: 'glow', wobble: 0 }); });
    if (ROOF_SNOW) k.solid(new THREE.SphereGeometry(R + .05, 20, 5, 0, TAU, 0, .42), SNOW, { p: [0, top + .17, 0], bucket: 'snow' });
    k.sheet(arch(1.3, 1.85), NAVY, { t: .14, p: [0, .2, z] }).sheet(arch(1.06, 1.66), '#8C5E3C', { t: .12, p: [0, .2, z + .07] }).sheet(starPts(.2), '#FFE27A', { t: .05, p: [0, 1.28, z + .15], bucket: 'glow' }).ball(.06, GOLD, { p: [.34, .95, z + .15], n: 7, m: 5 }); k.box(1.7, .16, .8, '#D8DCE6', { p: [0, .08, z + .45] });
    [-1, 1].forEach((q) => { const x = q * 1.28; k.push([x, 1.45, Math.sqrt(1.83 ** 2 - x * x)], [0, q * .78, 0]); windowPane(k, .5, .5, [0, 0, 0], { round: true, bar: NAVY }); k.pop(); });
    /* 옆에 세운 행성 팻말과 작은 덤불 */
    k.cyl(.05, .06, 1.25, PAPER.bark, { p: [2.35, .62, 1.1], n: 7, bucket: 'kraft' }).ball(.3, '#F2A96B', { p: [2.35, 1.5, 1.1], n: 14, m: 10 }).ring(.46, .045, '#FFE27A', { p: [2.35, 1.5, 1.1], r: [1.2, .35, 0], n: 22 }); [[-2.3, .9, .36], [-2, 1.35, .26]].forEach(([x, q, r]) => k.ball(r, '#4FA85A', { p: [x, r * .7, q], s: [1, .8, 1], n: 9, m: 7, bucket: 'snow' }));
  },
  /* 목욕탕 굴뚝과 기와지붕. 옆에는 발을 담그는 작은 물 */
  spa(k) {
    const z = 1.52; body(k, { w: 5, d: 3, h: 2.35, rh: 1.25, wall: '#E3BE88', side: '#D3A56C', roof: '#5F6C90', snow: ROOF_SNOW, tapes: false });
    [-2.4, -1.05, 1.05, 2.4].forEach((x) => k.box(.16, 2.35, .1, '#8C5E3C', { p: [x, 1.17, z], bucket: 'kraft' })); k.box(5, .14, .12, '#8C5E3C', { p: [0, .5, z], bucket: 'kraft' }).box(5, .16, .14, '#8C5E3C', { p: [0, 2.3, z], bucket: 'kraft' }); [-1.72, 1.72].forEach((x) => { k.sheet(rect(1, 1.1, 0, -.55), '#FFF3D0', { t: .05, p: [x, 1.4, z], bucket: 'glow', wobble: 0 }); [-.25, .25].forEach((q) => k.box(.04, 1.1, .04, '#8C5E3C', { p: [x + q, 1.4, z + .04] })); [-.28, 0, .28].forEach((q) => k.box(1, .04, .04, '#8C5E3C', { p: [x, 1.4 + q, z + .04] })); });
    k.sheet(rect(1.8, 1.95), '#5A3A28', { t: .06, p: [0, .02, z] }); [-.6, 0, .6].forEach((x, i) => k.sheet([[-.29, 0], [.29, 0], [.28, -.95], [-.28, -.9]], ['#E8685C', '#F0796D', '#E8685C'][i], { t: .05, p: [x, 1.98, z + .1], r: [.06, 0, 0], bucket: 'crayon', wobble: 0 })); k.stick([-1, 2, z + .1], [1, 2, z + .1], .035, '#8C5E3C');
    [-.6, 0, .6].forEach((x) => steamMark(k, x, 1.32, z + .2, .19));
    /* 굴뚝 */
    k.cyl(.36, .48, 4.6, '#D98A74', { p: [-1.75, 2.3, -.75], n: 14, bucket: 'crayon' }); [1.2, 2.2, 3.2, 4.2].forEach((y) => k.cyl(.37 + (4.6 - y) * .026, .375 + (4.6 - y) * .026, .1, '#F3DCC6', { p: [-1.75, y, -.75], n: 14 })); k.cyl(.44, .44, .18, '#B9604E', { p: [-1.75, 4.62, -.75], n: 14 }).sheet(circle(.46, 24), SNOW, { t: .06, p: [-1.75, 3.72, -.33] }); steamMark(k, -1.75, 3.62, -.27, .3, '#D9473F');
    [[-1.7, 5, .24], [-1.45, 5.35, .31], [-1.1, 5.72, .22]].forEach(([x, y, r]) => k.ball(r, SNOW, { p: [x, y, -.75], n: 10, m: 8, bucket: 'snow' }));
    /* 족욕 */
    pool(k, 2.75, 1.25, .78, .6, 11, '#8ED6D2', 5); k.ball(.13, '#F9A13B', { p: [2.6, .3, 1.35], n: 8, m: 6 }).ball(.1, SNOW, { p: [3, .52, .95], n: 8, m: 6, bucket: 'snow' }).ball(.14, SNOW, { p: [2.8, .78, .9], n: 8, m: 6, bucket: 'snow' });
  },
  /* 통나무 작업장. 커다란 톱날과 붓이 간판이에요 */
  workshop(k) {
    const z = 1.48; body(k, { w: 4.7, d: 2.9, h: 2.15, rh: 1.3, wall: '#D9AC73', side: '#C99558', roof: '#4F8AC8', snow: ROOF_SNOW });
    [.28, .72, 1.16, 1.6, 2.02].forEach((y) => { [[-1.72, 1.2], [1.72, 1.2]].forEach(([x, w]) => k.cyl(.13, .13, w, '#C08A52', { p: [x, y, z], r: [0, 0, HALF], n: 9, bucket: 'kraft' }).cyl(.1, .1, .03, '#F0D9A8', { p: [x + Math.sign(x) * (w / 2 + .01), y, z], r: [0, 0, HALF], n: 9 })); });
    k.sheet(arch(2.1, 1.95), '#5A3A28', { t: .08, p: [0, .02, z] }).sheet(arch(1.86, 1.8), '#FFE3A8', { t: .06, p: [0, .02, z + .03], bucket: 'glow' }); k.box(1.5, .1, .34, '#A9764A', { p: [0, .62, z + .14], bucket: 'kraft' }); [-.6, .6].forEach((x) => k.box(.1, .6, .28, '#8C5E3C', { p: [x, .3, z + .14], bucket: 'kraft' })); [['#E8483C', -.45], ['#3D8FD6', -.15], ['#FFCF33', .15]].forEach(([c, x]) => k.cyl(.1, .09, .18, STEEL, { p: [x, .76, z + .14], n: 10 }).cyl(.085, .085, .02, c, { p: [x, .86, z + .14], n: 10 }));
    /* 톱날과 붓 */
    const teeth = Array.from({ length: 32 }, (_, i) => { const a = i / 32 * TAU, r = i % 2 ? .62 : .5; return [Math.cos(a) * r, Math.sin(a) * r]; }); k.sheet(teeth, STEEL, { t: .08, p: [0, 2.95, z + .1], wobble: 0 }).cyl(.16, .16, .06, '#E8685C', { p: [0, 2.95, z + .18], r: [HALF, 0, 0], n: 16 }).ball(.05, SNOW, { p: [0, 2.95, z + .23], n: 7, m: 5 });
    k.push([1.72, 2.3, .6], [0, 0, -.42]); k.cyl(.07, .1, 1.5, '#F2B66B', { p: [0, .9, 0], n: 9, bucket: 'crayon' }).cyl(.13, .12, .28, STEEL, { p: [0, 1.75, 0], n: 10 }).cone(.17, .55, '#E8483C', { p: [0, 1.85, 0], n: 10, fold: .98 }); k.pop();
    /* 쌓아 둔 통나무와 그루터기 도마 */
    [[2.55, .2], [2.98, .2], [2.77, .55]].forEach(([x, y]) => k.cyl(.21, .21, 1.25, '#A9764A', { p: [x, y, .7], r: [HALF, 0, 0], n: 11, bucket: 'kraft' }).cyl(.17, .17, .02, '#F0D9A8', { p: [x, y, 1.33], r: [HALF, 0, 0], n: 11 }).ring(.09, .012, '#B98A55', { p: [x, y, 1.345], n: 12 }));
    k.cyl(.3, .34, .46, '#B98A55', { p: [-2.55, .23, 1.35], n: 11, bucket: 'kraft' }).cyl(.27, .27, .03, '#F0D9A8', { p: [-2.55, .47, 1.35], n: 11 }).stick([-2.5, .5, 1.35], [-2.2, 1.05, 1.4], .035, '#8C5E3C').sheet([[-.16, -.1], [.16, -.06], [.16, .12], [-.1, .16]], STEEL, { t: .06, p: [-2.47, .56, 1.38], wobble: 0 });
  },
  /* 지붕이 두 번 꺾인 빨간 헛간과 사일로. 울타리 앞에 건초와 병아리 */
  ranch(k) {
    const z = 1.6, x0 = .45, RED = '#D9534A', W = 2.2, side = [[W, 1.95], [1.62, 3.1], [0, 3.85]], face = [[-W, 0], [W, 0], ...side, [-1.62, 3.1], [-W, 1.95]];
    k.push([x0, 0, 0]); [z - .07, -z + .07].forEach((q) => k.sheet(face, RED, { t: .14, p: [0, 0, q], bucket: 'crayon' })); [-1, 1].forEach((q) => k.box(.14, 1.95, z * 2 - .2, '#C7463F', { p: [q * (W - .07), .975, 0], bucket: 'crayon' }));
    for (let i = -4; i <= 4; i++) k.box(.03, 1.9, .02, '#B93C36', { p: [i * .46, .95, z + .01] });
    /* 지붕: 아래쪽은 가파르게, 위쪽은 완만하게 */
    [-1, 1].forEach((q) => [[side[0], side[1], .34, 0], [side[1], side[2], .16, .1]].forEach(([a, b, over, lap], i) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), n = l + over + lap, m = (l + lap - over) / 2 / l, t = Math.atan2(dy, dx); k.push([q * (a[0] + dx * m), a[1] + dy * m + .07, 0], [0, 0, q * t]); k.box(n, .13, z * 2 + .5, i ? '#7C86A6' : '#6B7596', { bucket: 'crayon' }); [-1, 1].forEach((e) => k.box(n, .16, .09, SNOW, { p: [0, .01, e * (z + .25)] })); if (ROOF_SNOW && i) k.box(n - .1, .12, z * 2 + .42, SNOW, { p: [0, .1, 0], bucket: 'snow' }); k.pop(); }));
    /* 두 짝 문과 다락 창 */
    k.sheet(rect(1.9, 1.72), SNOW, { t: .06, p: [0, .02, z + .01], wobble: 0 }); [-.45, .45].forEach((x) => { k.sheet(rect(.84, 1.58), '#B93C36', { t: .06, p: [x, .04, z + .05], bucket: 'crayon', wobble: 0 }); k.stick([x - .36, .12, z + .1], [x + .36, 1.54, z + .1], .035, SNOW).stick([x + .36, .12, z + .1], [x - .36, 1.54, z + .1], .035, SNOW); }); k.box(.07, .2, .05, GOLD, { p: [.07, .86, z + .12] });
    k.sheet(circle(.36, 24), SNOW, { t: .08, p: [0, 3.06, z + .02] }).sheet(circle(.28, 22), '#FFE3A8', { t: .06, p: [0, 3.06, z + .06], bucket: 'glow' }); [[-.14, -.06, -.5], [.02, -.02, .1], [.15, -.07, .6]].forEach(([x, y, a]) => k.stick([x, 2.98 + y, z + .12], [x + a * .26, 2.72 + y, z + .17], .035, '#E9C56A'));
    /* 꼭대기의 닭 풍향계 */
    k.stick([0, 3.9, z - .3], [0, 4.55, z - .3], .03, '#5B4636').stick([-.34, 4.25, z - .3], [.34, 4.25, z - .3], .022, '#5B4636').sheet([[.34, 4.34], [.2, 4.25], [.34, 4.16]].map(([a, b]) => [a + .1, b - 4.25]), '#5B4636', { t: .04, p: [0, 4.25, z - .3], wobble: 0 }).sheet([[-.3, .02], [-.1, -.1], [.14, -.08], [.2, .1], [.16, .3], [.06, .26], [.06, .12], [-.12, .08], [-.28, .3]], GOLD, { t: .05, p: [0, 4.6, z - .3], wobble: 0 }); k.pop();
    /* 사일로 */
    k.cyl(.68, .7, 3.3, '#D8DCE6', { p: [-2.62, 1.65, -.35], n: 22, bucket: 'crayon' }); [.55, 1.3, 2.05, 2.8].forEach((y) => k.cyl(.71, .71, .08, '#A9B0C2', { p: [-2.62, y, -.35], n: 22 })); k.solid(new THREE.SphereGeometry(.74, 20, 8, 0, TAU, 0, HALF), '#E8685C', { p: [-2.62, 3.3, -.35], bucket: 'crayon' }).cyl(.77, .77, .1, SNOW, { p: [-2.62, 3.3, -.35], n: 22 }); if (ROOF_SNOW) k.solid(new THREE.SphereGeometry(.79, 20, 5, 0, TAU, 0, .9), SNOW, { p: [-2.62, 3.31, -.35], bucket: 'snow' }); [-.14, .14].forEach((x) => k.box(.035, 2.9, .035, '#8A90A4', { p: [-2.62 + x, 1.6, .37] })); for (let y = .3; y < 3; y += .3) k.box(.28, .03, .03, '#8A90A4', { p: [-2.62, y, .38] });
    /* 울타리와 건초, 병아리 두 마리 */
    [[-3.45, 1.75], [-2.7, 1.75], [-1.95, 1.75]].forEach(([x, q]) => k.box(.11, .66, .11, SNOW, { p: [x, .33, q] })); [.24, .5].forEach((y) => k.box(1.62, .09, .05, SNOW, { p: [-2.7, y, 1.79] }));
    k.cyl(.4, .4, .62, '#E9C56A', { p: [3.15, .4, .95], r: [0, .35, HALF], n: 20, bucket: 'kraft' }); [-1, 1].forEach((q) => k.ring(.24, .02, '#C99B3A', { p: [3.15 + q * .3, .4, .95 - q * .11], r: [0, HALF + .35, 0], n: 16 }));
    [[2.72, 1.85, 1], [3.15, 2.02, -1]].forEach(([x, q, s]) => k.ball(.13, '#FFD95C', { p: [x, .15, q], n: 10, m: 8 }).ball(.09, '#FFD95C', { p: [x + s * .06, .3, q + .02], n: 9, m: 7 }).cone(.03, .08, '#F2913C', { p: [x + s * .15, .29, q + .04], r: [0, 0, -s * HALF], n: 6 }).ball(.016, '#2E241E', { p: [x + s * .09, .33, q + .1], n: 5, m: 4 }));
  }
};
/* 온천 표시: 김이 세 줄기 */
function steamMark(k, x, y, z, s, color = SNOW) { const c = []; for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI; c.push([Math.cos(a) * s * 1.15, Math.sin(a) * s * .6]); } for (let i = 12; i >= 0; i--) { const a = Math.PI + i / 12 * Math.PI; c.push([Math.cos(a) * s * .85, Math.sin(a) * s * .35]); } k.sheet(c, color, { t: .03, p: [x, y - s * .1, z], wobble: 0 }); [-1, 0, 1].forEach((q) => { const h = q ? .85 : 1.1, p = [], b = []; for (let i = 0; i <= 8; i++) { const t = i / 8, dx = Math.sin(t * 5.5) * s * .13; p.push([q * s * .5 + dx - s * .075, t * h * s]); b.push([q * s * .5 + dx + s * .075, t * h * s]); } k.sheet([...b, ...p.reverse()], color, { t: .03, p: [x, y - s * .15, z], wobble: 0 }); }); }
/* 돌로 두른 물 */
function pool(k, x, z, rx, rz, stones, water, seed = 1, snow = false) {
  const rnd = seeded(seed), ell = (q) => circle(1, 40).map(([a, b]) => [a * rx * q, b * rz * q]), big = Math.min(rx, rz);
  k.sheet(ell(1.08), '#8E96A8', { t: .1, p: [x, .05, z], r: [-HALF, 0, 0], wobble: 0 }).sheet(ell(.99), water, { t: .05, p: [x, big > 1 ? .4 : .2, z], r: [-HALF, 0, 0], bucket: 'glow', edge: water, wobble: 0 });
  for (let i = 0; i < stones; i++) { const a = i / stones * TAU, front = Math.sin(a) < -.2, r = big * (big > 1 ? .2 + rnd() * .07 : .3 + rnd() * .1), px = x + Math.cos(a) * rx * 1.05, pz = z - Math.sin(a) * rz * 1.08, h = front && big > 1 ? .78 : 1; k.ball(r, ['#B4B9CB', '#9EA6BA', '#C6CBD8', '#A9B0C2'][i % 4], { p: [px, r * .62 * h, pz], s: [1.25, .95 * h, 1], r: [0, rnd() * 3, 0], n: 9, m: 7 }); if (snow) k.ball(r * .86, SNOW, { p: [px, r * 1.12 * h, pz], s: [1.2, .5, .95], n: 9, m: 6, bucket: 'snow' }); }
}

/* ---------- 안쪽 ---------- */
export const GRAND_SPEC = {
  observatory: { w: 10.4, d: 6.8, paper: '#3E4C90', floor: '#8A6650' },
  spa: { w: 12, d: 7.8, paper: '#DDB985', floor: '#B98F5E', plain: true },
  workshop: { w: 9.6, d: 6.4, paper: '#F0DDB8', floor: '#C79B66', windows: [[-3.2]], curtain: '#F7D9A0' },
  ranch: { w: 15, d: 8, paper: '#D98A66', floor: { c: '#A5D67A', e: '#82C25F', f: '#FFFDF6', pat: 'grass', q: .75 }, plain: true }
};
/* 목장의 세 자리: 캐릭터 순서대로 가운데 x. 폭은 모두 같아요 */
export const PENS = { x: [-1.7, 1.95, 5.6], w: 3.5, z: [-2.1, 2.35] };
export const POOL = { x: 1, z: -.25, rx: 3.1, rz: 1.62 };
const jar = (k, x, y, z, c, s = 1) => k.cyl(.13 * s, .12 * s, .26 * s, '#E8F2F8', { p: [x, y + .13 * s, z], n: 11 }).cyl(.115 * s, .115 * s, .2 * s, c, { p: [x, y + .13 * s, z + .025], n: 11, bucket: 'crayon' }).cyl(.14 * s, .14 * s, .05 * s, '#C98A4B', { p: [x, y + .28 * s, z], n: 11 });
/* 바깥 하늘 한 조각: 낮과 밤, 구름과 눈 */
function sky(k, w, h, air, seed, z) {
  const rnd = seeded(seed), wet = air.sky !== 'sunny', c = air.night ? (wet ? '#454E7C' : '#27336B') : air.sky === 'snow' ? '#C9DBEB' : wet ? '#B5C5D2' : '#A9D8F2';
  k.sheet(rect(w, h), c, { t: .04, p: [0, 0, z], bucket: 'glow', edge: c, wobble: 0 });
  if (air.night && !wet) for (let i = 0; i < 26; i++) { const r = .025 + rnd() * .045; k.sheet(i % 4 ? circle(r, 7) : starPts(r * 1.9), i % 5 ? '#FFFDF6' : '#FFE27A', { t: .02, p: [(rnd() - .5) * (w - .4), h * (.3 + rnd() * .66), z + .04], r: [0, 0, rnd() * 2], bucket: 'glow', wobble: 0 }); }
  if (air.night && !wet) k.sheet(circle(.3, 26), '#FFEFB0', { t: .03, p: [w * .33, h * .78, z + .05], bucket: 'glow' }).sheet(circle(.27, 24), c, { t: .03, p: [w * .33 - .13, h * .78 + .07, z + .07], bucket: 'glow', edge: c });
  if (!air.night && !wet) k.sheet(circle(.3, 24), '#FFD45E', { t: .03, p: [w * .33, h * .78, z + .05], bucket: 'glow' });
  if (wet || !air.night) [[-.3, .74, 1], [.06, .86, .8], [.38, .6, .9]].forEach(([x, y, s]) => [[-.34, 0, .2], [0, .06, .28], [.34, 0, .19]].forEach(([a, b, r]) => k.sheet(circle(r * s, 18), air.night ? '#6E77A6' : wet ? '#E4EAF0' : SNOW, { t: .04, p: [x * w + a * s, h * y + b * s, z + .08], bucket: 'glow' })));
}
export const GRAND_BUILD = {
  observatory({ k, c, names, room, moving }, { counter, bench, air }) {
    const w = room.w, d = room.d, back = -d / 2, rnd = seeded(7);
    for (let i = 0; i < 34; i++) { const x = (rnd() - .5) * (w - .6), y = 1 + rnd() * 2.2; if (x > -.9 && x < 4 && y < 3) continue; const r = .03 + rnd() * .05; k.sheet(i % 3 ? circle(r, 7) : starPts(r * 1.8), i % 4 ? '#F3E8C8' : '#FFE27A', { t: .02, p: [x, y, back + .03], r: [0, 0, rnd() * 2], bucket: 'glow', wobble: 0 }); }
    /* 지붕이 열린 큰 창 */
    k.push([1.55, .5, back + .05]); k.sheet(arch(4.7, 2.75, 24), GOLD, { t: .08 }); k.pop(); k.push([1.55, .6, back + .1]); { const p = arch(4.45, 2.58, 24), q = air.night && air.sky === 'sunny' ? '#1F2A5E' : air.night ? '#454E7C' : air.sky === 'sunny' ? '#A9D8F2' : '#B9C7D3'; k.sheet(p, q, { t: .06, bucket: 'glow', edge: q, wobble: 0 });
      if (air.night && air.sky === 'sunny') { for (let i = 0; i < 30; i++) { const a = rnd() * Math.PI, r = Math.sqrt(rnd()) * 2, s = .025 + rnd() * .04, x = Math.cos(a) * r, y = Math.min(2.4, .3 + Math.sin(a) * r * 1.1); k.sheet(i % 4 ? circle(s, 7) : starPts(s * 2), i % 5 ? SNOW : '#FFE27A', { t: .02, p: [x, y, .06], bucket: 'glow', wobble: 0 }); } constellation(k, 'z-uma', 0, 1.3, .07, .95, '#FFE9A3'); }
      else { (air.night ? [] : [0]).forEach(() => air.sky === 'sunny' && k.sheet(circle(.34, 24), '#FFD45E', { t: .03, p: [1.25, 1.7, .05], bucket: 'glow' })); [[-1.1, 1.5, 1.1], [.5, .95, 1.3], [-.2, 2, .8]].forEach(([x, y, s]) => [[-.34, 0, .2], [0, .06, .28], [.34, 0, .19]].forEach(([a, b, r]) => k.sheet(circle(r * s, 18), air.night ? '#7780AC' : SNOW, { t: .04, p: [x + a * s, y + b * s, .07], bucket: 'glow' }))); } } k.pop();
    k.box(5, .16, .34, '#D9AC73', { p: [1.55, .52, back + .18], bucket: 'kraft' }); [-.75, .75].forEach((x) => k.box(.06, 2.5, .05, GOLD, { p: [1.55 + x, 1.8, back + .18] }));
    /* 커다란 망원경 */
    k.cyl(1.25, 1.35, .14, '#5B6AB8', { p: [1.55, .07, -.75], n: 28, bucket: 'crayon' }).cyl(1.05, 1.05, .05, GOLD, { p: [1.55, .16, -.75], n: 28 }); [0, 2.1, 4.2].forEach((a) => k.stick([1.55 + Math.sin(a) * .62, .16, -.75 + Math.cos(a) * .5], [1.55, 1.35, -.75], .07, '#8C5E3C')); k.ball(.2, GOLD, { p: [1.55, 1.38, -.75], n: 12, m: 9 });
    k.push([1.85, .98, -.18], [-.86, 0, .32]); tube(k, 2.5, 1.02); k.stick([.42, .5, 0], [.42, 1.35, 0], .07, GOLD); k.pop();
    c.round(1.55, -.75, 1.05); room.spots.push({ stars: true, x: 1.9, z: .35, h: 2.3, r: 1.55, label: '망원경 들여다보기' });
    /* 부엉의 책상, 별자리 카드 네 장 */
    counter(k, -2.6, -1.05, 2.3, '#6A78C2'); c.box(-2.6, -1.05, 1.2, .4); k.box(.5, .07, .36, '#E8685C', { p: [-3.3, 1.05, -1], r: [0, .3, 0] }).box(.46, .07, .34, '#4FB38A', { p: [-3.28, 1.12, -1], r: [0, .1, 0] }).cyl(.1, .13, .05, GOLD, { p: [-1.85, 1.03, -1.05], n: 10 }).stick([-1.85, 1.05, -1.05], [-1.85, 1.35, -1.05], .025, GOLD).ball(.13, '#FFE9A3', { p: [-1.85, 1.42, -1.05], n: 10, m: 8, bucket: 'glow' }).sheet(rect(.62, .42, 0, -.21), '#FFF8E6', { t: .02, p: [-2.55, 1.03, -1], r: [-HALF, 0, 0] }); [[-2.7, -1.05], [-2.5, -.95], [-2.4, -1.1]].forEach(([x, z]) => k.ball(.025, '#4B5AA8', { p: [x, 1.05, z], n: 6, m: 4 }));
    [['z-cas', -4.45], ['z-cyg', -3.35], ['z-ori', -2.25], ['z-leo', -1.15]].forEach(([id, x], i) => { k.push([x, 2.25, back + .06], [0, 0, [.04, -.03, .03, -.04][i]]); k.sheet(rect(.92, 1.14, 0, -.57), '#FFF8E6', { t: .04 }).sheet(rect(.8, .84, 0, -.3), '#2F3B7C', { t: .05, p: [0, .02, 0] }); constellation(k, id, 0, .14, .05, .33, '#FFE9A3', .7); k.pop(); names.push([SIGNS[id].name, .74, x, 1.81, back + .13, { size: 52, font: '"Single Day"', weight: 400, color: '#4B5AA8' }]); });
    /* 별이 그려진 공과 둥근 깔개 */
    k.cyl(.3, .4, .1, '#8C5E3C', { p: [4.45, .05, -2.5], n: 12 }).cyl(.05, .07, .7, '#8C5E3C', { p: [4.45, .4, -2.5], n: 8 }).ring(.62, .04, GOLD, { p: [4.45, 1.25, -2.5], r: [0, 0, .4], n: 26 }).ball(.52, NAVY, { p: [4.45, 1.25, -2.5], n: 20, m: 14, bucket: 'crayon' }); for (let i = 0; i < 18; i++) { const a = rnd() * Math.PI, b = Math.acos(rnd() * 1.8 - .9); k.ball(.03, '#FFE27A', { p: [4.45 + Math.cos(a) * Math.sin(b) * .53, 1.25 + Math.cos(b) * .53, -2.5 + Math.sin(a) * Math.sin(b) * .53], n: 5, m: 4, bucket: 'glow' }); } c.round(4.45, -2.5, .55);
    k.sheet(circle(1.15, 30), '#5B6AB8', { t: .03, p: [-2.4, .02, 1.2], r: [-HALF, 0, 0], bucket: 'crayon' }).sheet(starPts(.85), '#FFE27A', { t: .02, p: [-2.4, .045, 1.2], r: [-HALF, 0, 0], wobble: 0 });
    k.push([-4.3, 0, 1.1], [0, HALF, 0]); bench(k); k.pop(); c.box(-4.3, 1.1, .35, .8); c.seat('bench', -4.3, 1.1, HALF);
    k.push([4.5, 0, .9], [0, -HALF, 0]); bench(k); k.pop(); c.box(4.5, .9, .35, .8); c.seat('bench', 4.5, .9, -HALF);
    names.push(['별빛 천문대', 1.9, -2.8, 3.02, back + .1, { size: 70, font: '"Single Day"', weight: 400, color: '#FFE9A3' }]);
    /* 태양과 여덟 행성: 안쪽 행성일수록 빨리 돌아요 */
    moving.push({ m: { parts: PLANETS, at(clock, put) { put('sun', 0, 0, 0, clock * .1); ORBIT.forEach(([id, r, v], i) => { const a = clock * v + i * 2.1; put(id, Math.cos(a) * r * .78, Math.sin(a * 2 + i) * .03, Math.sin(a) * r * .6, 0); }); } }, x: 4, y: 2.95, z: -1.5, ry: 0 });
    k.stick([4, 3.15, -1.5], [4, 6.5, -1.5], .01, '#C9CFEA');
  },
  spa({ k, c, names, room }, { counter, bench, air, chair, bath }) {
    const [WATER, SHINE] = bath || ['#8FD8D3', '#B2E7E0'];
    const w = room.w, d = room.d, back = -d / 2, snow = air.sky === 'snow' || air.pile > .5, P = POOL, OW = 8.4, ox = 1.35;
    /* 산이 보이는 바깥: 하늘, 겹겹이 산, 소나무, 대나무 울타리 */
    k.push([ox, .05, back + .02]); sky(k, OW, 3.15, air, 11, 0); const ridge = (pts, col, z, cap) => { k.sheet([[-OW / 2, 0], [OW / 2, 0], ...pts.map(([x, y]) => [x * OW / 2, y]).reverse()], col, { t: .04, p: [0, 0, z], bucket: 'crayon', edge: col, wobble: 0 }); if (cap && snow) pts.forEach(([x, y], i) => { const a = pts[i - 1], b = pts[i + 1]; if (!a || !b || a[1] > y || b[1] > y) return; const q = .34, l = [x + (a[0] - x) * q, y + (a[1] - y) * q], r = [x + (b[0] - x) * q, y + (b[1] - y) * q]; k.sheet([[l[0] * OW / 2, l[1]], [(x - .012) * OW / 2, y - (y - l[1]) * .62], [(x + .02) * OW / 2, y - (y - r[1]) * 1], [r[0] * OW / 2, r[1]], [x * OW / 2, y + .02]], SNOW, { t: .03, p: [0, 0, z + .03], wobble: 0 }); }); };
    const n = air.night; ridge([[-1, 1.2], [-.72, 2.15], [-.45, 1.3], [-.1, 2.5], [.22, 1.45], [.55, 2.2], [1, 1.25]], n ? '#3E4A80' : '#9FB3D1', .12, true); ridge([[-1, 1.05], [-.55, 1.5], [-.2, 1], [.35, 1.62], [.7, 1.1], [1, 1.4]], n ? '#33456B' : '#7FA394', .18, true);
    [[-3.6, 1.15], [-2.9, .9], [2.6, 1], [3.3, 1.25], [3.9, .9], [.2, .75]].forEach(([x, s], i) => { [[.52, 0, .62], [.42, .38, .56], [.3, .74, .5]].forEach(([r, y, h], j) => k.sheet([[-r * s, 0], [r * s, 0], [0, h * s]], n ? '#2E5548' : ['#4F9468', '#478A5E'][i % 2], { t: .04, p: [x, .5 + y * s, .24 + j * .02], bucket: 'crayon', wobble: 0 })); if (snow) [[.3, .1], [.24, .5], [.18, .88]].forEach(([r, y], j) => k.sheet([[-r * s, .1 * s], [r * s, .1 * s], [0, .42 * s]], SNOW, { t: .03, p: [x, .6 + y * s, .27 + j * .02], wobble: 0 })); });
    for (let i = 0; i < 29; i++) { const x = -OW / 2 + .15 + i * (OW - .3) / 28, h = .82 + (i % 3) * .05; k.cyl(.07, .07, h, i % 2 ? '#C9B562' : '#D8C678', { p: [x, h / 2, .4], n: 7, bucket: 'kraft' }); if (snow) k.ball(.085, SNOW, { p: [x, h + .01, .4], s: [1, .6, 1], n: 7, m: 5, bucket: 'snow' }); } [.25, .62].forEach((y) => k.box(OW - .1, .05, .06, '#8C5E3C', { p: [0, y, .48] })); k.pop();
    [ox - OW / 2, ox + OW / 2].forEach((x) => k.box(.26, 3.3, .3, '#8C5E3C', { p: [x, 1.65, back + .18], bucket: 'kraft' })); k.box(OW + .3, .26, .36, '#8C5E3C', { p: [ox, 3.22, back + .18], bucket: 'kraft' }); for (let i = 0; i < 7; i++) { const x = ox - OW / 2 + (i + .5) * OW / 7; k.cyl(.11, .13, .22, i % 2 ? '#E8685C' : '#FFE9A3', { p: [x, 2.85, back + .32], n: 10, bucket: 'glow' }).stick([x, 2.95, back + .32], [x, 3.12, back + .32], .012, '#5B4636'); }
    /* 돌바닥과 온천 */
    { const rnd = seeded(4); for (let i = 0; i < 30; i++) { const a = rnd() * TAU, r = 1.18 + rnd() * .34, x = P.x + Math.cos(a) * P.rx * r, z = P.z + Math.sin(a) * P.rz * (r + .15); if (Math.abs(x) < w / 2 - .5 && z > back + .9 && z < d / 2 - 1) k.cyl(.3 + rnd() * .12, .34 + rnd() * .1, .03, ['#C6CBD8', '#B4B9CB', '#D2D6E0'][i % 3], { p: [x, .015, z], n: 9 }); } }
    pool(k, P.x, P.z, P.rx, P.rz, 34, WATER, 9, snow); k.sheet(circle(1, 36).map(([a, b]) => [a * P.rx * .72, b * P.rz * .66]), SHINE, { t: .02, p: [P.x, .44, P.z], r: [-HALF, 0, 0], bucket: 'glow', edge: SHINE, wobble: 0 });
    c.box(P.x, P.z, P.rx * .8, P.rz * .86); [-1, 1].forEach((q) => c.round(P.x + q * P.rx * .62, P.z, P.rz * .84)); c.seat('spapool', P.x, P.z, 0, '온천에 들어가기'); Object.assign(room.spots[room.spots.length - 1], { r: 4, h: 2.3, wide: [P.rx + .95, P.rz + .95] });
    /* 물 나오는 돌 */
    k.ball(.55, '#9EA6BA', { p: [P.x + 2.5, .5, P.z - 1.55], s: [1.2, 1.1, 1], n: 11, m: 9 }).ball(.4, '#B4B9CB', { p: [P.x + 2, .4, P.z - 1.75], n: 10, m: 8 }).cyl(.1, .1, .7, '#C9B562', { p: [P.x + 2.15, .98, P.z - 1.15], r: [1.25, 0, .4], n: 9, bucket: 'kraft' }).sheet([[-.07, 0], [.07, 0], [.1, .5], [-.1, .5]], '#CFF3EE', { t: .04, p: [P.x + 2.02, .42, P.z - .82], bucket: 'glow', wobble: 0 }); if (snow) k.ball(.42, SNOW, { p: [P.x + 2.5, .98, P.z - 1.55], s: [1.25, .5, 1], n: 10, m: 7, bucket: 'snow' });
    /* 둥실의 매점: 바나나 우유, 맥반석 달걀, 식혜 */
    counter(k, -4.55, -1.1, 2.1, '#E8A65C'); c.box(-4.55, -1.1, 1.1, .4); [-5.2, -4.95, -4.7].forEach((x) => k.cyl(.07, .1, .24, '#FFE08A', { p: [x, 1.14, -1.05], n: 10 }).cyl(.05, .05, .06, '#4FB38A', { p: [x, 1.28, -1.05], n: 9 })); k.cyl(.24, .17, .14, '#D9AC73', { p: [-4.2, 1.08, -1.05], n: 12, bucket: 'kraft' }); [[-.09, 0], [.08, .04], [0, -.08]].forEach(([x, z]) => k.ball(.08, '#B98A6A', { p: [-4.2 + x, 1.18, -1.05 + z], s: [.85, 1.1, .85], n: 8, m: 6 })); k.cyl(.12, .09, .2, '#8C5E3C', { p: [-3.82, 1.1, -1.05], n: 10 }).cyl(.1, .1, .02, '#F7EBCB', { p: [-3.82, 1.2, -1.05], n: 10 });
    k.box(1.9, .08, .3, '#8C5E3C', { p: [-4.55, 2.02, back + .16] }); [['#F2A33C', -5.2], ['#7FB6EC', -4.8], ['#F58FB0', -4.35], ['#8FD27A', -3.95]].forEach(([q, x]) => [0, .11, .22].forEach((y, i) => k.box(.34, .1, .26, i % 2 ? SNOW : q, { p: [x, 2.12 + y, back + .18], bucket: 'crayon' }))); names.push(['둥실 매점', 1.35, -4.55, 2.82, back + .1, { size: 74, font: '"Single Day"', weight: 400, color: '#B3502C' }]);
    /* 바가지와 대야, 오리, 귤 */
    [[-1.95, 1.75, '#FFCF33'], [-1.55, 2.05, '#7FB6EC']].forEach(([x, z, q]) => k.cyl(.27, .21, .2, q, { p: [x, .1, z], n: 14, bucket: 'crayon' }).cyl(.22, .22, .02, '#DFF3F6', { p: [x, .19, z], n: 14 })); c.round(-1.75, 1.9, .42);
    k.push([-4.95, 0, 1.55], [0, .5, 0]); chair(k); k.pop(); c.box(-4.95, 1.55, .5, .45); c.seat('armchair', -4.95, 1.55, .5, '안마 의자에 앉기');
    k.push([5.25, 0, 1.6], [0, -HALF, 0]); bench(k); k.pop(); c.box(5.25, 1.6, .35, .8); c.seat('bench', 5.25, 1.6, -HALF);
  },
  workshop({ k, c, names, room }, { counter }) {
    const w = room.w, d = room.d, back = -d / 2;
    for (let i = 0; i < 12; i++) k.box(.035, TALL_, .03, '#D8BE8E', { p: [-w / 2 + (i + .5) * w / 12, TALL_ / 2, back + .01] });
    /* 작업대 */
    counter(k, 0, -1.05, 3.2, '#A9764A', '#E3BE88'); c.box(0, -1.05, 1.65, .4); k.box(1.5, .07, .3, '#F0D9A8', { p: [-.55, 1.05, -1], r: [0, .12, 0], bucket: 'kraft' }); k.push([-.2, 1.3, -.95], [0, .2, -.35]); k.sheet([[-.5, -.05], [.4, -.16], [.4, .12], [-.5, .06]], STEEL, { t: .025, wobble: 0 }).box(.24, .3, .07, '#E8685C', { p: [.5, -.02, 0], bucket: 'crayon' }); k.pop(); [[.5, .1], [.62, -.05], [.75, .12], [.9, 0]].forEach(([x, z], i) => k.ring(.05, .014, '#F3E0B4', { p: [x, 1.04 + (i % 2) * .02, -1 + z], r: [HALF, 0, i], n: 10 })); k.cyl(.11, .09, .2, '#4F8AC8', { p: [1.25, 1.1, -1.1], n: 10 }); ['#F2A33C', '#4FB38A', '#E8685C'].forEach((q, i) => k.stick([1.25 + (i - 1) * .04, 1.15, -1.1], [1.25 + (i - 1) * .1, 1.48, -1.1], .018, q));
    /* 연장이 걸린 벽 */
    k.sheet(rect(2.5, 1.15), '#C99558', { t: .06, p: [0, 1.75, back + .04], bucket: 'kraft' }); k.push([-.8, 2.3, back + .12], [0, 0, .5]); k.sheet([[-.34, -.05], [.26, -.12], [.26, .1], [-.34, .05]], STEEL, { t: .03, wobble: 0 }).box(.16, .24, .06, '#E8685C', { p: [.34, -.02, 0] }); k.pop(); k.box(.06, .62, .05, '#8C5E3C', { p: [0, 2.24, back + .12] }).box(.34, .15, .1, '#8A90A4', { p: [0, 2.58, back + .12] }).ring(.16, .03, '#FFCF33', { p: [.55, 2.42, back + .12], n: 18 }).box(.1, .7, .03, '#FFE08A', { p: [.95, 2.3, back + .12], r: [0, 0, -.14] });
    /* 통나무와 쌓아 놓은 판자 */
    [[-3.95, .24, -2.35], [-3.4, .24, -2.35], [-3.68, .68, -2.35]].forEach(([x, y, z]) => k.cyl(.26, .26, 1.3, '#A9764A', { p: [x, y, z], r: [HALF, 0, 0], n: 12, bucket: 'kraft' }).cyl(.21, .21, .02, '#F0D9A8', { p: [x, y, z + .66], r: [HALF, 0, 0], n: 12 }).ring(.11, .014, '#B98A55', { p: [x, y, z + .675], n: 14 })); c.box(-3.68, -2.35, .6, .7);
    [0, 1, 2, 3, 4].forEach((i) => k.box(1.7, .09, .36, i % 2 ? '#E3BE88' : '#F0D9A8', { p: [-3.55 + (i % 2) * .08, .1 + i * .1, .35], r: [0, (i % 3 - 1) * .05, 0], bucket: 'kraft' })); c.box(-3.55, .35, .85, .28); [-3.95, -3.15].forEach((x) => k.box(.1, .1, .5, '#8C5E3C', { p: [x, .03, .35] }));
    /* 물감 선반: 색 열 가지 */
    const colors = Object.values(PAINTS).map((q) => q[1]); [1.35, 1.95].forEach((y, r) => { k.box(2, .07, .34, '#8C5E3C', { p: [3.05, y, back + .2] }); colors.slice(r * 5, r * 5 + 5).forEach((q, i) => jar(k, 2.26 + i * .395, y + .035, back + .22, q, 1.15)); });
    k.cyl(.62, .62, .08, '#E3BE88', { p: [3.3, .72, -.85], n: 20, bucket: 'kraft' }).cyl(.09, .22, .7, '#8C5E3C', { p: [3.3, .35, -.85], n: 9 }); c.round(3.3, -.85, .55); [['#E8483C', -.3, .05], ['#FFCF33', .02, .24], ['#3D8FD6', .3, 0]].forEach(([q, x, z]) => k.cyl(.15, .12, .14, SNOW, { p: [3.3 + x, .83, -.85 + z], n: 12 }).cyl(.125, .125, .02, q, { p: [3.3 + x, .9, -.85 + z], n: 12 })); k.stick([3.25, .8, -1.1], [3.6, 1.15, -1.2], .025, '#F2B66B');
    /* 칠하다 만 의자: 반은 파랑, 반은 나무 */
    k.sheet(rect(1.9, 1.5, 0, -.75), '#FFF8E6', { t: .02, p: [3.1, .02, 1.3], r: [-HALF, 0, .1] }); [['#3D8FD6', 2.5, 1.5, .1], ['#F58FB0', 3.75, .95, .12], ['#FFCF33', 3.55, 1.75, .09]].forEach(([q, x, z, r]) => k.sheet(circle(r, 10), q, { t: .015, p: [x, .045, z], r: [-HALF, 0, 0], wobble: .05 })); k.push([3.1, .04, 1.3], [0, -.35, 0]); [[-.24, -.2], [.24, -.2], [-.24, .22], [.24, .22]].forEach(([x, z]) => k.box(.08, .45, .08, x < 0 ? '#3D8FD6' : '#D9AC73', { p: [x, .22, z] })); [-1, 1].forEach((q) => { const a = q < 0 ? '#3D8FD6' : '#D9AC73'; k.box(.29, .08, .58, a, { p: [q * .145, .48, 0], bucket: 'crayon' }).box(.29, .55, .08, a, { p: [q * .145, .78, -.25], bucket: 'crayon' }); }); k.pop(); c.round(3.1, 1.3, .5); jar(k, 2.35, .03, 1.15, '#3D8FD6', 1.1); k.stick([2.35, .3, 1.15], [2.55, .62, 1.2], .025, '#F2B66B');
    room.spots.push({ works: 'plank', x: -3.55, z: .55, h: 1.5, r: 1.5, label: '판자 켜기' }, { works: 'paint', x: 3.3, z: -.6, h: 1.9, r: 1.4, label: '물감 만들기' }, { dye: true, x: 3.1, z: 1.5, h: 1.7, r: 1.35, label: '가구 칠하기' });
    names.push(['비버 공방', 1.9, 0, 3.12, back + .1, { size: 74, font: '"Single Day"', weight: 400, color: '#8A4B22' }]);
  },
  ranch({ k, c, names }, { counter, bench, air }) {
    const d = 8, back = -d / 2, snow = air.sky === 'snow' || air.pile > .5, n = air.night, OW = 11, ox = 1.95, green = n ? ['#35566B', '#2F5A55', '#376A52'] : snow ? ['#DDE8F0', '#EEF4F7', SNOW] : ['#8CC7A0', '#8FCB72', '#A5D67A'];
    /* 활짝 열린 헛간 벽 너머: 하늘, 언덕, 풍차 */
    k.push([ox, .05, back + .02]); sky(k, OW, 3.2, air, 23, 0);
    const hill = (pts, col, z) => k.sheet([[-OW / 2, 0], [OW / 2, 0], ...pts.map(([x, y]) => [x * OW / 2, y]).reverse()], col, { t: .04, p: [0, 0, z], bucket: 'crayon', edge: col, wobble: 0 }), curve = (a, b, f, p) => Array.from({ length: 25 }, (_, i) => { const x = -1 + i / 12; return [x, a + Math.sin(x * f + p) * b]; });
    hill(curve(1.5, .28, 4.2, .6), green[0], .1); k.push([-1.33, 1.42, .13]); k.sheet([[-.2, 0], [.2, 0], [.13, .75], [-.13, .75]], SNOW, { t: .03, bucket: 'crayon' }).sheet([[-.19, .72], [.19, .72], [0, .95]], '#E8685C', { t: .04 }); [0, 1, 2, 3].forEach((i) => k.push([0, .74, .05], [0, 0, i * HALF + .5]).sheet([[-.03, 0], [.05, .08], [.05, .52], [-.03, .52]], '#FFF1D8', { t: .02, wobble: 0 }).pop()); k.pop();
    hill(curve(1.1, .2, 5.5, 2.4), green[1], .17); [[-4.6, .95, .9], [-2.5, 1, .75], [.9, .92, .95], [3.2, 1.05, .8], [4.5, .9, 1]].forEach(([x, y, s], i) => { k.box(.08 * s, .3 * s, .03, '#8C5E3C', { p: [x, y + .1, .22] }); [[0, .42, .28], [-.17, .3, .2], [.17, .3, .2]].forEach(([a, b, r]) => k.sheet(circle(r * s, 14), n ? '#2E6650' : ['#5DB56B', '#4FA85A'][i % 2], { t: .04, p: [x + a * s, y + b * s, .23 + r * .1], bucket: 'crayon' })); if (snow) k.sheet(circle(.2 * s, 12), SNOW, { t: .03, p: [x, y + .55 * s, .28] }); });
    hill(curve(.5, .06, 7, 1), green[2], .3); k.pop();
    /* 헛간 기둥과 들보, 하얀 울타리 */
    [ox - OW / 2, .125, 3.775, ox + OW / 2].forEach((x) => k.box(.24, 3.4, .3, '#A8502E', { p: [x, 1.7, back + .2], bucket: 'crayon' })); k.box(OW + .3, .28, .36, '#A8502E', { p: [ox, 3.26, back + .2], bucket: 'crayon' });
    PENS.x.forEach((x) => { [-1, 1].forEach((q) => k.stick([x + q * 1.62, 2.62, back + .24], [x + q * 1.1, 3.14, back + .24], .06, '#A8502E')); k.box(1.9, .5, .07, '#E3BE88', { p: [x, 2.62, back + .36], bucket: 'kraft' }).box(1.78, .39, .03, '#FFF8E6', { p: [x, 2.62, back + .4] }); [-.7, .7].forEach((q) => k.stick([x + q, 2.86, back + .34], [x + q, 3.14, back + .3], .018, '#8C5E3C')); });
    for (let x = ox - OW / 2 + .5; x < ox + OW / 2 - .3; x += .78) k.box(.1, .82, .08, SNOW, { p: [x, .41, back + .5] }); [.3, .62].forEach((y) => k.box(OW - .5, .09, .05, SNOW, { p: [ox, y, back + .55] }));
    /* 자리마다 여물통 */
    PENS.x.forEach((x, i) => { k.box(1.5, .26, .46, '#B9814B', { p: [x, .25, back + .98], bucket: 'kraft' }).box(1.34, .05, .32, '#8C5E3C', { p: [x, .38, back + .98] }); [-.6, .6].forEach((q) => k.box(.1, .3, .5, '#8C5E3C', { p: [x + q, .15, back + .98] })); const rnd = seeded(i + 3); for (let q = 0; q < 16; q++) k.stick([x - .6 + rnd() * 1.2, .39, back + .86 + rnd() * .24], [x - .7 + rnd() * 1.4, .47 + rnd() * .09, back + .84 + rnd() * .3], .018, rnd() < .5 ? '#F2D583' : '#DDB24F', { n: 4 }); c.box(x, back + .98, .8, .26); });
    /* 새벽의 자리: 판자 바닥, 달걀 바구니와 우유병이 놓인 계산대 */
    for (let i = 0; i < 8; i++) k.box(.46, .05, 4.1, i % 2 ? '#C79B66' : '#BC8F5A', { p: [-7.25 + i * .48, .012, -1.95], bucket: 'kraft' });
    counter(k, -5.6, -1.25, 2.3, '#D9534A'); c.box(-5.6, -1.25, 1.2, .4); k.cyl(.26, .18, .16, '#C98A4B', { p: [-6.3, 1.1, -1.2], n: 14, bucket: 'kraft' }); [[-.1, .02], [.08, .06], [0, -.08], [.14, -.05]].forEach(([x, z], i) => k.ball(.085, ['#FFF6E6', '#E9BE93', '#FFF6E6', '#FFD45E'][i], { p: [-6.3 + x, 1.22, -1.2 + z], s: [.85, 1.12, .85], n: 9, m: 7 })); [-5.15, -4.88].forEach((x) => k.cyl(.085, .1, .24, SNOW, { p: [x, 1.14, -1.2], n: 11 }).cyl(.05, .07, .09, SNOW, { p: [x, 1.3, -1.2], n: 10 }).cyl(.06, .06, .04, '#5E9FDB', { p: [x, 1.36, -1.2], n: 10 })); k.ball(.17, '#FFF8EC', { p: [-5.62, 1.16, -1.25], s: [1.2, .9, 1], n: 10, m: 8, bucket: 'snow' }).ball(.13, '#FFF8EC', { p: [-5.48, 1.13, -1.1], n: 9, m: 7, bucket: 'snow' });
    /* 벽에 걸린 갈퀴와 말굽, 뒤쪽의 둥지 선반 */
    for (let i = 0; i < 8; i++) k.box(.035, 3.4, .03, '#C06F4E', { p: [-7.3 + i * .48, 1.7, back + .01] }); k.stick([-7.05, 1.1, back + .1], [-6.75, 2.75, back + .1], .035, '#C98A4B').box(.4, .05, .05, STEEL, { p: [-7.06, 1.1, back + .1], r: [0, 0, -.18] }); [-.16, -.05, .06, .17].forEach((x) => k.stick([-7.06 + x, 1.1, back + .1], [-7.1 + x, .82, back + .12], .014, STEEL)); k.ring(.17, .045, GOLD, { p: [-6.35, 2.55, back + .08], r: [0, 0, -2.55], arc: 4.8, n: 18 });
    k.box(1.9, .07, .5, '#A9764A', { p: [-4.75, 1.5, back + .28] }); [[-5.25, '#E9C56A'], [-4.62, '#F2D583'], [-4.1, '#E9C56A']].forEach(([x, q], i) => { k.ring(.2, .09, q, { p: [x, 1.62, back + .3], r: [HALF, 0, 0], n: 14 }).cyl(.2, .2, .04, '#C99B3A', { p: [x, 1.58, back + .3], n: 12 }); if (i !== 1) k.ball(.1, '#FFF6E6', { p: [x, 1.68, back + .3], s: [.85, 1.1, .85], n: 9, m: 7 }); });
    /* 건초 더미와 우유통, 긴 의자 */
    const bale = (x, y, z, r = 0) => { k.push([x, y + .25, z], [0, r, 0]); k.box(1, .5, .6, '#E9C56A', { bucket: 'kraft' }); [-.25, .25].forEach((q) => k.box(.04, .52, .62, '#D9534A', { p: [q, 0, 0] })); const rnd = seeded(Math.round(x * 9 + y * 5)); for (let i = 0; i < 9; i++) { const a = (rnd() - .5) * .8, b = (rnd() - .5) * .36; k.stick([a, b, .31], [a + .16, b + (rnd() - .5) * .08, .315], .012, '#C99B3A', { n: 4 }); } k.pop(); };
    bale(-6.75, 0, 1.15, .1); bale(-6.7, .5, 1.1, -.12); bale(-5.72, 0, 1.25, -.18); c.box(-6.3, 1.15, 1.1, .42); [[-4.1, -2.95], [-3.72, -2.6]].forEach(([x, z]) => { k.cyl(.2, .23, .5, STEEL, { p: [x, .25, z], n: 16 }).cyl(.12, .2, .14, STEEL, { p: [x, .56, z], n: 16 }).cyl(.15, .15, .07, '#A9B0C2', { p: [x, .66, z], n: 16 }); }); c.box(-3.95, -2.8, .4, .4);
    k.push([-6.2, 0, 2.75], [0, .35, 0]); bench(k); k.pop(); c.box(-6.2, 2.75, .8, .35); c.seat('bench', -6.2, 2.75, .35);
    names.push(['햇살 목장', 1.9, -5.55, 2.98, back + .1, { size: 74, font: '"Single Day"', weight: 400, color: '#FFF3D0' }]);
  }
};
const TALL_ = 3.4;

/* 별자리 그림: 가운데 (x, y), 반지름 s */
function constellation(k, id, x, y, z, s, color, thick = 1) { const g = SIGNS[id], p = chart(g.stars).map(([a, b]) => [x + a * s, y + b * s]); g.lines.forEach(([a, b]) => k.stick([...p[a], z], [...p[b], z], .011 * thick, color, { n: 4, bucket: 'glow' })); p.forEach(([a, b], i) => k.ball((.05 - g.stars[i][2] * .006) * thick, SNOW, { p: [a, b, z + .01], n: 7, m: 5, bucket: 'glow' })); }

/* 천장에 매달린 태양계 모형: [이름, 도는 거리, 빠르기] */
const ORBIT = [['mercury', .36, .9], ['venus', .5, .66], ['earth', .66, .5], ['mars', .82, .4], ['jupiter', 1.05, .24], ['saturn', 1.34, .17], ['uranus', 1.6, .12], ['neptune', 1.8, .09]];
const ball = (r, c, more) => (k) => { k.ball(r, c, { n: 14, m: 10 }).stick([0, r, 0], [0, .42, 0], .006, '#C9CFEA', { n: 3 }); if (more) more(k); };
const PLANETS = {
  sun: (k) => { k.ball(.2, '#FFD45E', { n: 18, m: 12, bucket: 'glow' }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; k.sheet([[-.045, 0], [.045, 0], [0, .1]], '#F2913C', { t: .03, p: [Math.cos(a) * .2, Math.sin(a) * .2, 0], r: [0, 0, a - HALF], bucket: 'glow', wobble: 0 }); } },
  mercury: ball(.035, '#B9AFA6'), venus: ball(.055, '#F0CE8A'), earth: ball(.06, '#5E9FDB', (k) => k.ball(.045, '#6FBF6A', { p: [.02, .015, .02], n: 8, m: 6 })), mars: ball(.045, '#D9704A'),
  jupiter: ball(.14, '#E3B98C', (k) => k.cyl(.137, .137, .03, '#C98A5E', { p: [0, .03, 0], n: 16 }).cyl(.136, .136, .025, '#F3DCC0', { p: [0, -.04, 0], n: 16 }).ball(.03, '#D9604A', { p: [.05, -.03, .125], n: 7, m: 5 })),
  saturn: ball(.115, '#EBCB8B', (k) => k.ring(.19, .022, '#D9B27A', { r: [1.25, .2, 0], s: [1, 1, .4], n: 24 })), uranus: ball(.085, '#9ADDE0'), neptune: ball(.083, '#5470CF')
};

/* ---------- 온천의 김과 눈. 방이 그려지는 동안만 움직여요 ---------- */
let puff = null;
const puffMat = () => { if (!puff) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), a = g.createRadialGradient(32, 32, 6, 32, 32, 31); a.addColorStop(0, 'rgba(255,255,255,.9)'); a.addColorStop(.6, 'rgba(255,255,255,.55)'); a.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = a; g.fillRect(0, 0, 64, 64); puff = new THREE.CanvasTexture(c); } return new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: 0, fog: false }); };
export function createSteam(scene, air) {
  const N = 16, list = Array.from({ length: N }, (_, i) => { const m = new THREE.Sprite(puffMat()); scene.add(m); return { m, t: i / N, x: 0, z: 0, s: 1 }; }); let snow = null;
  const snowIn = () => { const s = new Snowfall(scene, 170), a = s.geo.attributes.position; s.box = [11.6, 4.6, 7.2]; s.mesh.material.size = .11; for (let i = 0; i < a.count; i++) a.setXYZ(i, (Math.random() - .5) * 11.6, Math.random() * 4.6, (Math.random() - .5) * 7.2); return s; };
  const place = (p) => { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * .85; p.x = POOL.x + Math.cos(a) * r * POOL.rx; p.z = POOL.z + Math.sin(a) * r * POOL.rz; p.s = .7 + Math.random() * .8; }; list.forEach(place);
  /* 장난감 오리와 귤이 물 위를 동동 떠다녀요 */
  const k = new Kit(); k.ball(.15, '#FFCF33', { p: [0, .08, 0], s: [1.25, .8, 1], n: 12, m: 9 }).ball(.1, '#FFCF33', { p: [.12, .22, 0], n: 11, m: 8 }).cone(.045, .09, '#F2913C', { p: [.21, .2, 0], r: [0, 0, -HALF], n: 7, fold: 1 }); [-1, 1].forEach((q) => k.ball(.016, '#3B2A1E', { p: [.18, .25, q * .06], n: 6, m: 4 })); const duck = k.build(); scene.add(duck);
  const fruit = [0, 1, 2, 3].map(() => { const f = new Kit(); f.ball(.13, '#F9A13B', { p: [0, .05, 0], n: 11, m: 8 }).ball(.035, '#4FAE55', { p: [0, .17, 0], s: [1.4, .5, 1.4], n: 6, m: 4 }); const g = f.build(); scene.add(g); return g; });
  return (dt, clock) => {
    list.forEach((p) => { p.t += dt * .17; if (p.t >= 1) { p.t -= 1; place(p); } p.m.position.set(p.x + Math.sin(clock * .5 + p.s * 9) * .2, .55 + p.t * 2.1, p.z); p.m.scale.setScalar(p.s * (.75 + p.t * 1.1)); p.m.material.opacity = Math.sin(p.t * Math.PI) * (air.sky === 'snow' ? .5 : .34); });
    const at = (g, a, q) => { g.position.set(POOL.x + Math.cos(a) * POOL.rx * q, .42 + Math.sin(clock * 1.7 + a * 3) * .015, POOL.z + Math.sin(a) * POOL.rz * q); }; at(duck, clock * .09, .82); duck.rotation.set(0, -clock * .09 - HALF, Math.sin(clock * 1.9) * .07); fruit.forEach((g, i) => { at(g, clock * .05 + i * 1.65 + .8, .56 + (i % 2) * .28); g.rotation.z = Math.sin(clock + i) * .25; });
    if (air.sky === 'snow' && !snow) snow = snowIn(); if (snow) { snow.mesh.visible = air.sky === 'snow'; if (snow.mesh.visible) snow.update(dt, clock, { x: 0, z: 0 }); }
  };
}
