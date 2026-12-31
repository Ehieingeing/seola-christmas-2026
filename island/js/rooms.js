/* 건물 안: 마을사무소, 상점, 박물관, 수족관, 찻집, 그리고 친구들의 집. 인형의 집처럼 앞이 트여 있어요 */
import * as THREE from 'three';
import { Kit, rect, circle, starPts, textPlane, seeded } from '../../js/paper.js';
import { PAPER } from '../../js/config.js';
import { windowPane, bulbLine, wreath } from '../../js/world.js';
import { XMAS } from './season.js';
import { ITEMS, HOME, TOWN, sizeOf, footOf, angleOf, onSale, today } from './data.js';
import { world, houseOf } from './net.js';
import { DECOR } from './decor.js';
import { paperArt, floorArt } from './surfaces.js';
import { stars } from './town.js';
import { iconMaterial } from './icons.js';

const HALF = Math.PI / 2, SNOW = '#FFFDF6', TALL = 3.4;
const dim = (c, q) => `#${new THREE.Color(c).multiplyScalar(q).getHexString()}`;
/* 수조마다 사는 물고기, 박물관 진열 순서 */
const ofKind = (list) => Object.keys(ITEMS).filter((id) => list.includes(ITEMS[id].kind));
export const TANKS = [['river', '강 수조'], ['pond', '연못 수조'], ['sea', '바다 수조']];

/* ---------- 방 껍데기 ---------- */
function shell(k, w, d, { paper: wrap, floor, windows = [], plain = false, curtain = '#F9C7D5', mat = true }) {
  const art = typeof wrap === 'string' ? { c: wrap } : wrap, paper = art.c;
  k.box(w + .5, .5, d + .5, '#C99A62', { p: [0, -.32, 0], bucket: 'kraft' }); floorArt(k, typeof floor === 'string' ? { c: floor } : floor, w, d);
  k.sheet(rect(w + .3, TALL), paper, { t: .16, p: [0, 0, -d / 2 - .08], bucket: 'crayon', wobble: 0 });
  [-1, 1].forEach((q) => k.sheet(rect(d + .1, TALL), dim(paper, .93), { t: .16, p: [q * (w / 2 + .08), 0, 0], r: [0, HALF, 0], bucket: 'crayon', wobble: 0 }).box(.05, .24, d, SNOW, { p: [q * (w / 2 - .02), .12, 0] }));
  if (!plain) { k.push([0, 0, -d / 2]); paperArt(k, art, w, TALL); k.pop(); if (art.pat) [-1, 1].forEach((q) => { k.push([q * w / 2, 0, 0], [0, -q * HALF, 0]); paperArt(k, art, d, TALL, false); k.pop(); }); }
  k.box(w, .24, .05, SNOW, { p: [0, .12, -d / 2 + .04] }).box(w + .5, .14, .34, '#D9AC73', { p: [0, TALL + .05, -d / 2 - .08], bucket: 'kraft' }); [-1, 1].forEach((q) => k.box(.34, .14, d + .3, '#D9AC73', { p: [q * (w / 2 + .08), TALL + .05, 0], bucket: 'kraft' }));
  windows.forEach(([x, y = 1.9]) => { windowPane(k, 1.1, 1.05, [x, y, -d / 2 + .06], { bar: '#A8632E' }); [-1, 1].forEach((q) => k.sheet([[0, 0], [.34 * q, -.08], [.42 * q, -1.35], [.1 * q, -1.3]], curtain, { t: .05, p: [x + q * .36, y + .72, -d / 2 + .16], bucket: 'crayon' })); k.stick([x - .85, y + .74, -d / 2 + .16], [x + .85, y + .74, -d / 2 + .16], .035, PAPER.bark); });
  if (XMAS) { const n = Math.round(w / 3.6); for (let i = 0; i < n; i++) bulbLine(k, [-w / 2 + w * i / n, TALL - .22, -d / 2 + .3], [-w / 2 + w * (i + 1) / n, TALL - .22, -d / 2 + .3], 9, .24); }
  /* 나가는 문 앞 깔개 (2층에는 없어요) */
  if (mat) k.sheet(rect(1.7, .8, 0, -.4), '#B33429', { t: .03, p: [0, .02, d / 2 - .5], r: [-HALF, 0, 0] }).sheet(rect(1.5, .6, 0, -.3), '#E8685C', { t: .03, p: [0, .035, d / 2 - .5], r: [-HALF, 0, 0] }).sheet([[-.25, .06], [.25, .06], [0, -.2]], SNOW, { t: .02, p: [0, .06, d / 2 - .46], r: [-HALF, 0, 0], wobble: 0 });
}
function counter(k, x, z, w, color, top = '#D9AC73') { k.box(w, .92, .7, color, { p: [x, .46, z], bucket: 'crayon' }).box(w + .16, .1, .86, top, { p: [x, .96, z], bucket: 'kraft' }); for (let i = 0, n = Math.round(w / .7); i < n; i++) k.box(w / n - .14, .62, .03, dim(color, 1.08), { p: [x - w / 2 + (i + .5) * w / n, .46, z + .36] }); }
function shelf(k, x, z, w, fill) { k.box(w, 1.9, .5, '#C98A4B', { p: [x, .95, z], bucket: 'crayon' }); [.2, .78, 1.36].forEach((y, j) => { k.box(w - .14, .46, .05, '#8C5E3C', { p: [x, y + .23, z + .24] }).box(w, .06, .56, '#D9A15E', { p: [x, y - .02, z + .03] }); fill(x - w / 2 + .1, y + .02, z + .3, w - .2, j); }); }
const plant = (k, x, z, s = 1) => { k.cyl(.26 * s, .2 * s, .4 * s, '#D9764A', { p: [x, .2 * s, z], n: 10 }); [-.6, -.3, 0, .3, .6].forEach((a, i) => k.sheet([[-.07, 0], [.07, 0], [.13, .5], [0, .95], [-.13, .5]].map(([p, q]) => [p * s, q * s]), i % 2 ? '#5DB56B' : '#4FAE55', { t: .04, p: [x, .36 * s, z + (i % 2) * .06], r: [0, 0, a], wobble: 0 })); };

/* ---------- 집 단계마다 다른 모습 ---------- */
/* 텐트: 양쪽 위로 천이 비스듬히 내려오고, 가운데 기둥 끝에 등이 매달려 있어요 */
function tentRoof(k, w, d, roof) {
  const z = -d / 2 + .2, a = w / 2 + .1, low = 1.75; [-1, 1].forEach((q) => { for (let i = 0; i < 5; i++) { const s = i / 5, e = (i + 1) / 5, x = (t) => q * (a - a * t), y = (t) => low + (TALL + .1 - low) * t; k.sheet(q > 0 ? [[x(s), TALL + .1], [x(e), TALL + .1], [x(e), y(e)], [x(s), y(s)]] : [[x(e), TALL + .1], [x(s), TALL + .1], [x(s), y(s)], [x(e), y(e)]], i % 2 ? SNOW : roof, { t: .05, p: [0, 0, z], bucket: 'crayon', wobble: 0 }); } k.stick([q * a, low, z + .06], [0, TALL + .1, z + .06], .06, PAPER.bark); });
  k.stick([0, TALL, z + .1], [0, TALL - .45, z + .1], .025, PAPER.bark).ball(.17, '#FFE27A', { p: [0, TALL - .6, z + .12], n: 9, m: 7, bucket: 'glow' }).cyl(.08, .19, .1, PAPER.red, { p: [0, TALL - .44, z + .12], n: 9 });
}
/* 2층: 지붕 밑 방이라 양쪽 위가 나무 판자로 비스듬해요 */
function attic(k, w, d) {
  const z = -d / 2 + .1; [-1, 1].forEach((q) => { const a = q * (w / 2 + .1), b = q * (w / 2 - 2.3); k.sheet(q > 0 ? [[b, TALL + .1], [a, 2], [a, TALL + .1]] : [[a, 2], [b, TALL + .1], [a, TALL + .1]], '#E3B982', { t: .06, p: [0, 0, z], bucket: 'kraft', wobble: 0 }).stick([a, 2, z + .08], [b, TALL + .1, z + .08], .07, '#A9764A'); });
}
/* 계단: 오른쪽 벽을 따라 안쪽으로 올라가요. 2층에서는 난간을 두른 내려가는 자리 */
export const STAIR = { w: 1.3, front: .7 };
function stairs(k, c, w, d) {
  const x = w / 2 - STAIR.w / 2, n = 9, z0 = STAIR.front, run = z0 + d / 2, step = run / n;
  for (let i = 0; i < n; i++) { const h = (i + 1) * .34; k.box(STAIR.w - .1, h, step, i % 2 ? '#D9AC73' : '#E3BE88', { p: [x, h / 2, z0 - (i + .5) * step], bucket: 'kraft' }).box(STAIR.w - .5, .03, step - .06, '#E8685C', { p: [x, h + .015, z0 - (i + .5) * step] }); }
  const rx = x - STAIR.w / 2 + .02; [0, 4, 8].forEach((i) => k.cyl(.05, .06, .85, '#FFFDF6', { p: [rx, (i + 1) * .34 + .4, z0 - (i + .5) * step], n: 8 }).ball(.085, PAPER.yellow, { p: [rx, (i + 1) * .34 + .86, z0 - (i + .5) * step], n: 8, m: 6 })); k.stick([rx, 1.1, z0 - .5 * step], [rx, 3.82, z0 - 8.5 * step], .045, '#FFFDF6');
  c.box(x, z0 - run / 2, STAIR.w / 2 - .05, run / 2);
}
function stairwell(k, c, w, d) {
  const x = w / 2 - STAIR.w / 2, z0 = STAIR.front, z1 = -d / 2 + .15, mid = (z0 + z1) / 2, len = z0 - z1, rx = x - STAIR.w / 2;
  k.box(STAIR.w, .03, len, '#6B4A32', { p: [x, .02, mid] }); for (let i = 0; i < 6; i++) k.box(STAIR.w - .2, .03, .3, ['#E3BE88', '#D3A56C', '#BC8C55', '#9E7144', '#835B38', '#70492E'][i], { p: [x, .045, z0 - .28 - i * .45], bucket: 'kraft' });
  for (let i = 0; i <= 5; i++) k.cyl(.045, .05, .8, SNOW, { p: [rx, .4, z0 - i * len / 5], n: 8 }); k.box(.09, .08, len + .1, '#D9AC73', { p: [rx, .84, mid], bucket: 'kraft' }).ball(.09, PAPER.yellow, { p: [rx, .94, z0], n: 8, m: 6 });
  c.box(x, mid, STAIR.w / 2, len / 2);
}

/* 크리스마스에 건물 안에 두는 작은 트리 */
function firTree(k, c, x, z) {
  k.push([x, 0, z]); k.cyl(.26, .2, .34, PAPER.red, { p: [0, .17, 0], n: 10 }).cyl(.07, .07, .3, PAPER.bark, { p: [0, .42, 0], n: 7 });
  [[.62, .85, .5, '#36984B'], [.48, .75, .95, '#43A955'], [.33, .65, 1.36, '#57B862']].forEach(([r, h, y, q], i) => { k.cone(r, h, q, { p: [0, y, 0], n: 10, bucket: 'crayon' }); for (let j = 0; j < 6 - i; j++) { const a = j / (6 - i) * 6.283 + i; k.ball(.06, [PAPER.red, PAPER.yellow, PAPER.sky, PAPER.pink][(i + j) % 4], { p: [Math.sin(a) * r * .86, y + .12, Math.cos(a) * r * .86], n: 7, m: 5, bucket: 'glow' }); } });
  k.sheet(starPts(.19), PAPER.yellow, { t: .07, p: [0, 2.08, 0], bucket: 'glow' });
  [[-.42, .36, .3, PAPER.sky, PAPER.red], [.36, .46, .26, PAPER.yellow, PAPER.green]].forEach(([a, b, s, q, r]) => k.box(s, s, s, q, { p: [a, s / 2, b], bucket: 'crayon' }).box(s + .02, s + .02, .07, r, { p: [a, s / 2, b] }).box(.07, s + .02, s + .02, r, { p: [a, s / 2, b] }));
  k.pop(); c.round(x, z, .5);
}

const SPEC = {
  office: { w: 8, d: 6.4, paper: '#FBE9D2', floor: '#D9AC73', windows: [[-2.7], [2.7]] },
  shop: { w: 13.4, d: 6.4, paper: '#E3F1D6', floor: '#E0B983' },
  museum: { w: 15, d: 7.6, paper: '#E6E2F0', floor: '#C9BCA8', plain: true },
  aquarium: { w: 15, d: 7, paper: '#BFDDF0', floor: '#A9C7DF', plain: true },
  cafe: { w: 8, d: 6.4, paper: '#F1DCBD', floor: '#A8764E', windows: [[-2.6], [2.7]] }
};
const BUILD = {
  office(k, c) {
    counter(k, 0, -1.05, 3.4, '#E8685C'); c.box(0, -1.05, 1.75, .4); k.box(.5, .06, .36, SNOW, { p: [-.7, 1.04, -1], r: [0, .2, 0] }).box(.5, .04, .36, '#FFF3B8', { p: [-.66, 1.08, -1], r: [0, .1, 0] }).cyl(.1, .13, .14, PAPER.red, { p: [.2, 1.08, -.95], n: 9 }).cyl(.05, .05, .16, PAPER.bark, { p: [.2, 1.2, -.95], n: 7 }).cyl(.13, .1, .2, PAPER.sky, { p: [1.1, 1.1, -1.05], n: 9 }); [-.04, .04, 0].forEach((x, i) => k.stick([1.1 + x, 1.1, -1.05], [1.1 + x * 3, 1.5, -1.05], .02, [PAPER.red, PAPER.yellow, PAPER.green][i]));
    /* 별점 액자, 서류장, 마을 사업 칠판 */
    k.sheet(rect(2.5, 1.15, 0, -.575), '#C97B3F', { t: .1, p: [0, 2.35, -3.1] }).sheet(rect(2.3, .95, 0, -.475), '#FFF8E6', { t: .06, p: [0, 2.35, -3.03] });
    shelf(k, 2.9, -2.8, 1.7, (x, y, z, w, j) => { const r = seeded(j + 9); for (let q = 0, i = 0; q < w - .1; i++) { const t = .12 + r() * .06; k.box(t, .36, .26, ['#5E9FDB', '#7CCB6A', '#F2A33C', '#E8685C'][(i + j) % 4], { p: [x + q + t / 2, y + .19, z - .05] }); q += t + .02; } }); c.box(2.9, -2.8, .9, .4);
    k.push([-3.05, 0, -2.2], [0, .5, 0]); k.cyl(.05, .06, 1.9, PAPER.bark, { p: [-.75, .95, 0], n: 7 }).cyl(.05, .06, 1.9, PAPER.bark, { p: [.75, .95, 0], n: 7 }).sheet(rect(1.8, 1.2), '#A9764A', { t: .1, p: [0, .72, .05] }).sheet(rect(1.62, 1.02), '#3F6F5B', { t: .06, p: [0, .81, .1] }); [[-.45, 1.35, PAPER.yellow], [.05, 1.3, SNOW], [.5, 1.38, PAPER.pink]].forEach(([x, y, q]) => k.sheet(rect(.36, .4, 0, -.2), q, { t: .02, p: [x, y, .15], r: [0, 0, x * .15] })); k.pop(); c.round(-3.05, -2.2, .7);
    plant(k, -3.4, 1.1, 1.1); c.round(-3.4, 1.1, .3); if (XMAS) firTree(k, c, 3.2, 1.75); else { plant(k, 3.4, .9); c.round(3.4, .9, .3); } k.push([3.2, 0, -.6], [0, -HALF, 0]); DECOR.bench(k); k.pop(); c.box(3.2, -.6, .35, .95);
    k.sheet(circle(1.5, 30), '#F9C6DE', { t: .02, p: [0, .015, .9], r: [-HALF, 0, 0], wobble: 0 }).sheet(circle(1.3, 30), '#FFF6E4', { t: .02, p: [0, .025, .9], r: [-HALF, 0, 0], wobble: 0 });
  },
  shop(k, c) {
    counter(k, 0, -1.2, 3, '#4FB38A'); c.box(0, -1.2, 1.55, .4); k.box(.62, .34, .46, '#5B6070', { p: [.9, 1.18, -1.2] }).box(.5, .24, .1, '#FFF3B8', { p: [.9, 1.42, -1.3] });
    k.cyl(.17, .14, .3, '#F6E7CF', { p: [-.95, 1.16, -1.1], n: 10 }).ball(.12, '#F2A33C', { p: [-.95, 1.33, -1.1], n: 8, m: 6 });
    const goods = [(x, y, z, w) => { for (let i = 0; i < 5; i++) k.ball(.14, ['#EC5448', '#F9A13B', '#FBB3A6'][i % 3], { p: [x + .15 + i * (w - .3) / 4, y + .15, z], n: 8, m: 6 }); }, (x, y, z, w) => { for (let i = 0; i < 4; i++) k.cyl(.13, .13, .32, ['#6FB7E8', '#FFCF33', '#F58FB0', '#7CCB6A'][i], { p: [x + .17 + i * (w - .34) / 3, y + .17, z], n: 10 }).cyl(.14, .14, .05, SNOW, { p: [x + .17 + i * (w - .34) / 3, y + .35, z], n: 10 }); }, (x, y, z, w) => { for (let i = 0; i < 5; i++) k.box(.24, .3, .06, ['#FFF3B8', '#DDF2D0', '#FFD9DF'][i % 3], { p: [x + .16 + i * (w - .32) / 4, y + .17, z + .04], r: [-.12, 0, 0] }).ball(.05, ['#F28A2E', '#E8483C', '#EC5448'][i % 3], { p: [x + .16 + i * (w - .32) / 4, y + .18, z + .09], n: 6, m: 5 }); }];
    shelf(k, -2.55, -2.85, 2.4, (x, y, z, w, j) => goods[j](x, y, z, w)); c.box(-2.55, -2.85, 1.25, .4); shelf(k, 2.55, -2.85, 2.4, (x, y, z, w, j) => goods[(j + 1) % 3](x, y, z, w)); c.box(2.55, -2.85, 1.25, .4);
    /* 묘목 화분과 과일 상자 */
    [[-3.3, -.5], [-3.3, .5], [-3.3, 1.5]].forEach(([x, z], i) => { k.cyl(.3, .23, .36, '#D9764A', { p: [x, .18, z], n: 10 }).stick([x, .3, z], [x, .95, z], .045, PAPER.bark).ball(.36, ['#62BC62', '#F9C0D4', '#4AA869'][i], { p: [x, 1.15, z], n: 9, m: 7, bucket: 'snow' }); c.round(x, z, .32); });
    [[3.1, -.3, '#EC5448'], [3.1, .85, '#F9A13B']].forEach(([x, z, q]) => { k.box(1, .5, .8, '#D9AC73', { p: [x, .25, z], bucket: 'kraft' }); for (let i = 0; i < 6; i++) k.ball(.17, q, { p: [x - .3 + (i % 3) * .3, .55, z - .17 + Math.floor(i / 3) * .34], n: 8, m: 6 }); c.box(x, z, .5, .4); });
    if (XMAS) { firTree(k, c, 3.2, 2.2); [-1.9, 1.9].forEach((x) => wreath(k, .24, [x, 2.65, -3.05])); }
    k.sheet(rect(3.2, .7), '#C97B3F', { t: .1, p: [0, 2.35, -3.1] }).sheet(rect(3, .54), '#FFF8E6', { t: .06, p: [0, 2.43, -3.03] });
    /* 왼쪽: 벽에 붙인 벽지 견본과 두루마리 통, 바닥재 견본 */
    WALLS.forEach((id, i) => { const p = HOME.paper[ITEMS[id].at]; k.push([-5.92 + (i % 3) * .84, i < 3 ? 1.5 : .7, -3.14]); k.sheet(rect(.78, .78, 0, -.03), '#C98A4B', { t: .05, wobble: 0 }).sheet(rect(.7, .7), p.c, { t: .05, p: [0, .01, .02], bucket: 'crayon', wobble: 0 }); k.push([0, .01, .045], undefined, .5); paperArt(k, p, 1.4, 1.4); k.pop(); k.pop(); });
    [[-5.08, 2.3, '#5E9FDB'], [5.35, 2.2, '#E8685C']].forEach(([x, w, q]) => k.sheet(rect(w, .5), q, { t: .06, p: [x, 2.29, -3.13] }).sheet(rect(w - .12, .38), '#FFF8E6', { t: .05, p: [x, 2.35, -3.08], wobble: 0 }));
    k.box(1.9, .5, .55, '#D9AC73', { p: [-5.08, .25, -2.55], bucket: 'kraft' }); WALLS.forEach((id, i) => { const p = HOME.paper[ITEMS[id].at], x = -5.8 + i * .29; k.cyl(.11, .11, .8 + (i % 2) * .14, p.c, { p: [x, .62, -2.55], r: [.12, 0, (i % 3 - 1) * .1], n: 10 }).cyl(.115, .115, .07, p.e, { p: [x, .74, -2.55 + .015], r: [.12, 0, (i % 3 - 1) * .1], n: 10 }); }); c.box(-5.08, -2.55, 1, .32);
    k.box(1.9, .12, 3, '#C98A4B', { p: [-5.55, .06, .35], bucket: 'kraft' }); TILES.forEach((id, i) => { k.push([-5.98 + (i % 2) * .87, .19, -.62 + Math.floor(i / 2) * .97]); k.box(.84, .05, .92, SNOW, { p: [0, -.085, 0] }); floorArt(k, HOME.floor[ITEMS[id].at], .78, .86); k.pop(); }); c.box(-5.55, .35, .95, 1.5);
    /* 오른쪽: 오늘의 반값 가구를 놓아 둔 진열대 */
    k.box(2.5, .1, 5.6, '#C98A4B', { p: [5.35, .02, -.35], bucket: 'kraft' }).box(2.36, .1, 5.46, '#FFE9B8', { p: [5.35, .035, -.35], bucket: 'crayon' });
    onSale().forEach((id, i) => { const z = [-2.2, -.3, 1.5][i], [w, d] = sizeOf('decor', { i: id }); k.push([5.35, .085, z]); DECOR[id](k); k.pop(); c.box(5.35, z, w / 2 - .1, d / 2 - .1); });
  },
  cafe(k, c) {
    counter(k, 0, -1.2, 3.2, '#8C5E3C', '#E3B982'); c.box(0, -1.2, 1.65, .4); k.box(.7, .7, .5, '#B9BDCB', { p: [-1, 1.35, -1.25], bucket: 'crayon' }).ball(.07, PAPER.red, { p: [-1.15, 1.45, -.98], n: 6, m: 5 }).ball(.07, PAPER.yellow, { p: [-.85, 1.45, -.98], n: 6, m: 5 });
    [.4, .8, 1.2].forEach((x, i) => k.cyl(.12, .08, .16, [PAPER.pink, PAPER.sky, PAPER.yellow][i], { p: [x, 1.09, -1.1], n: 9 })); k.cyl(.3, .3, .04, SNOW, { p: [.1, 1.03, -1.1], n: 12 }).cone(.24, .22, '#A8764E', { p: [.1, 1.05, -1.1], n: 8 });
    shelf(k, 0, -2.85, 2.6, (x, y, z, w, j) => { for (let i = 0; i < 6; i++) k.cyl(.11, .08, .18, ['#FFFDF6', '#F9C6DE', '#CFE8F6'][(i + j) % 3], { p: [x + .15 + i * (w - .3) / 5, y + .1, z], n: 9 }); }); c.box(0, -2.85, 1.35, .4);
    [[-2.4, .7], [2.5, .5]].forEach(([x, z], i) => { k.cyl(.72, .72, .09, '#D9AC73', { p: [x, .78, z], n: 18, bucket: 'crayon' }).cyl(.08, .28, .76, PAPER.bark, { p: [x, .38, z], n: 9 }).cyl(.12, .08, .16, i ? PAPER.sky : PAPER.pink, { p: [x + .2, .9, z + .1], n: 9 }).cyl(.2, .2, .03, SNOW, { p: [x - .25, .84, z], n: 10 }).ball(.1, '#C98A4B', { p: [x - .25, .9, z], s: [1.3, .6, 1], n: 8, m: 5 }); c.round(x, z, .7); [-1, 1].forEach((q) => { k.push([x + q * 1.05, 0, z]); DECOR[i ? 'mushstool' : 'logstool'](k); k.pop(); c.round(x + q * 1.05, z, .25); }); });
    plant(k, -3.5, -2.5, 1.2); c.round(-3.5, -2.5, .3); k.sheet(circle(1.2, 26), '#C97B6B', { t: .02, p: [0, .015, .9], r: [-HALF, 0, 0], wobble: 0 });
  },
  museum(k, c) {
    counter(k, 0, -2.9, 1.8, '#7E8FC4'); c.box(0, -2.9, .95, .4);
    [-6.9, -2.3, 2.3, 6.9].forEach((x) => k.cyl(.17, .2, 3.2, SNOW, { p: [x, 1.6, -3.55], n: 12 }).box(.5, .16, .5, '#E8EBF2', { p: [x, .08, -3.55] }).box(.5, .16, .5, '#E8EBF2', { p: [x, 3.2, -3.55] }));
    k.sheet(rect(1.3, 5.6, 0, -2.8), '#8E3F4E', { t: .02, p: [0, .012, .6], r: [-HALF, 0, 0] }).sheet(rect(1.1, 5.6, 0, -2.8), '#C65B66', { t: .02, p: [0, .022, .6], r: [-HALF, 0, 0] });
  },
  aquarium(k, c) {
    TANKS.forEach((_, i) => {
      const x = (i - 1) * 4.7, z = -2.6; k.box(4.3, .7, 1.5, '#3D7FB8', { p: [x, .35, z], bucket: 'crayon' }).box(4.4, .1, 1.6, '#D9AC73', { p: [x, .72, z], bucket: 'kraft' }); k.sheet(rect(4.2, 2), ['#5FA8E0', '#6CBFA8', '#3D7FC8'][i], { t: .06, p: [x, .76, z - .66], bucket: 'glow' });
      k.box(4.2, .16, 1.3, ['#D9C08C', '#B5A06A', '#F3DCA6'][i], { p: [x, .84, z], bucket: 'snow' }); [-1, 1].forEach((q) => k.box(.1, 2.1, .1, SNOW, { p: [x + q * 2.12, 1.8, z + .7] }).box(.1, 2.1, .1, SNOW, { p: [x + q * 2.12, 1.8, z - .66] })); k.box(4.4, .12, 1.6, SNOW, { p: [x, 2.88, z] });
      [[-1.7, .8], [-1.3, 1.1], [1.5, .9], [1.8, .6], [.4, .5]].forEach(([a, h], j) => k.sheet([[-.07, 0], [.07, 0], [.14, h * .5], [0, h], [-.12, h * .55]], ['#4FAE55', '#7CCB6A', '#E8685C'][(i + j) % 3], { t: .04, p: [x + a, .9, z - .3 + (j % 2) * .3], bucket: 'glow' })); k.ball(.24, '#9AA3B8', { p: [x - .5, .95, z - .1], s: [1.3, .7, 1], n: 8, m: 6 });
      c.box(x, z, 2.25, .85);
    });
    counter(k, 5.6, .3, 1.7, '#5E9FDB'); c.box(5.6, .3, .9, .4);
  }
};

/* 상점에 견본으로 걸어 두는 벽지와 바닥재 */
const WALLS = ['wp-flower', 'wp-night', 'wp-lemon', 'wp-brick', 'wp-heart', 'wp-sea'], TILES = ['fl-check', 'fl-flowertile', 'fl-grass', 'fl-parquet', 'fl-carpet', 'fl-pool'];

/* ---------- 방 만들기 ---------- */
export function createRoom(id) {
  /* 집은 home:주인, 이층집의 2층은 home:주인:2 */
  const homeOwner = id.startsWith('home:') ? id.split(':')[1] : null, up = !!homeOwner && id.endsWith(':2'), house = () => (homeOwner ? houseOf(homeOwner) : null);
  const spec = homeOwner ? null : SPEC[id], lv = () => (house() ? house().data.lv : 0);
  const room = { id, homeOwner, up, scene: new THREE.Scene(), w: 0, d: 0, colliders: [], spots: [], fish: [], look: null, keeper: homeOwner ? null : TOWN[id] ? TOWN[id].keeper : id === 'office' ? 'squirrel' : 'bear', at: null };
  room.scene.background = new THREE.Color(id === 'aquarium' ? '#27486B' : '#4B3A4F');
  const hemi = new THREE.HemisphereLight('#FFFFFF', '#E8D2B8', 2.1), sun = new THREE.DirectionalLight('#FFE9CC', 1.7); sun.position.set(-4, 9, 7); sun.castShadow = true; sun.shadow.mapSize.setScalar(1024); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: 1, far: 24 }); sun.shadow.bias = -.001; sun.shadow.normalBias = .03; room.scene.add(hemi, sun, sun.target);
  let group = null, key = '';
  const clear = () => { if (!group) return; room.scene.remove(group); group.traverse((o) => { if (o.geometry && !o.userData.shared) o.geometry.dispose(); if (o.userData.own) { o.material.map.dispose(); o.material.dispose(); } }); };
  const text = (t, w, x, y, z, o = {}, rx = 0) => { const f = { w: 384, h: 96, size: 60, font: 'Gaegu', weight: 700, color: '#3B2A1E', ...o }, g = group; document.fonts.load(`${f.weight} 60px ${f.font}`, t).catch(() => {}).then(() => { if (g !== group) return; const m = textPlane(t, w, f); m.position.set(x, y, z); m.rotation.x = rx; m.userData.own = true; g.add(m); }); };
  const plate = new THREE.PlaneGeometry(1, 1); plate.translate(0, .42, 0);
  const show = (item, x, y, z, s) => { const m = new THREE.Mesh(plate, iconMaterial(item)); m.userData.shared = true; m.scale.setScalar(s); m.position.set(x, y, z); m.frustumCulled = false; m.castShadow = true; group.add(m); return m; };
  function refresh() {
    const h = house(), next = JSON.stringify(homeOwner ? (h ? [h.n, h.data.lv, h.data.roof, up ? h.data.up : [h.data.paper, h.data.floor, h.data.curtain, h.data.light, h.data.items], room.held, room.look] : 0) : id === 'shop' ? today() : TOWN[id] ? Object.keys(world.museum).sort() : id === 'office' ? [stars().stars] : 0);
    if (group && next === key) return; key = next; clear(); const k = new Kit(), names = []; room.colliders = []; room.spots = []; room.fish = [];
    const c = { box: (x, z, hx, hz) => room.colliders.push({ x, z, hx, hz, a: 0 }), round: (x, z, r) => room.colliders.push({ x, z, r }) }, icons = [];
    if (homeOwner) {
      /* look: 인테리어를 바꾸기 전에 입혀 보는 모습 (나한테만 보여요) */
      const d = { lv: 0, paper: 0, floor: 0, curtain: 0, light: 0, items: [], ...(h && h.data), ...(up && h && h.data.up), ...room.look }, L = HOME.light[d.light]; [room.w, room.d] = up ? HOME.upper : HOME.room[d.lv]; const cloth = d.lv === 0;
      /* 벽에 무언가를 걸면 그 자리 창문은 비켜 줘요 */
      const hung = d.items.filter((q) => ITEMS[q[0]].wall), clear = ([x]) => !hung.some((q) => Math.abs(q[1] - x) < (ITEMS[q[0]].w || 1) / 2 + .7);
      shell(k, room.w, room.d, { paper: HOME.paper[d.paper], floor: HOME.floor[d.floor], curtain: HOME.curtain[d.curtain].c, mat: !up, windows: (up ? [[-1.7], [1.7]] : cloth ? [] : d.lv === 1 ? [[-2.5], [2.5]] : [[-4], [0], [4]]).filter(clear) });
      hemi.color.set(L.h[0]); hemi.intensity = L.h[1]; sun.color.set(L.s[0]); sun.intensity = L.s[1]; room.scene.background.set(L.out);
      room.stair = null; if (cloth) tentRoof(k, room.w, room.d, HOME.roof[d.roof || 0]);
      if (up) { attic(k, room.w, room.d); stairwell(k, c, room.w, room.d); } else if (d.lv > 1) stairs(k, c, room.w, room.d);
      if (up || d.lv > 1) { room.stair = { x: room.w / 2 - STAIR.w / 2, z: STAIR.front + .55 }; room.spots.push({ ...room.stair, to: up ? `home:${homeOwner}` : `home:${homeOwner}:2`, h: 1.5, r: 2.3, label: up ? '1층으로 내려가기' : '2층으로 올라가기' }); }
      d.items.forEach((q) => { if (room.held && q.join() === room.held) return; const [i, x, z, r] = q, [w, dd, l] = sizeOf('decor', { i }), it = ITEMS[i]; if (it.wall) { k.push([x, 0, -room.d / 2 + .03]); DECOR[i](k); k.pop(); return; }
        k.push([x, 0, z], [0, -angleOf(r), 0]); DECOR[i](k); k.pop(); if (l) room.colliders.push({ x, z, hx: w / 2 - .12, hz: dd / 2 - .12, a: -angleOf(r) }); if (it.use) room.spots.push({ use: i, x, z, h: 1.7, r: .85 + Math.max(w, dd) / 2, label: `${it.name} ${it.use[0]}` }); });
    } else {
      room.w = spec.w; room.d = spec.d; shell(k, spec.w, spec.d, spec); BUILD[id](k, c);
      if (id === 'office') { const s = stars(); names.push(['종이섬 별점', 1.9, 0, 2.55, -2.97, { size: 58, color: '#2F6FB0' }], ['★'.repeat(s.stars) + '☆'.repeat(5 - s.stars), 2, 0, 2.13, -2.97, { size: 74, color: '#F2A33C' }]); room.board = { x: -2.6, z: -1.5, h: 2.1, r: 1.5, label: '마을 사업 보기' }; }
      if (id === 'shop') { names.push(['곰실 상점', 2.5, 0, 2.7, -2.96, { size: 76, font: '"Single Day"', weight: 400, color: '#B33429' }], ['벽지 · 바닥재', 1.95, -5.08, 2.54, -3.03, { size: 70, font: '"Single Day"', weight: 400, color: '#2F6FB0' }], ['오늘의 반값', 1.85, 5.35, 2.54, -3.03, { size: 74, font: '"Single Day"', weight: 400, color: '#B33429' }]);
        room.spots.push({ aisle: 'wear', x: 2.5, z: -2, h: 2, r: 1.3, label: '물건 구경하기' }, { aisle: 'prop', x: -2.5, z: -2, h: 2, r: 1.3, label: '소품 구경하기' }, { aisle: 'paper', x: -4.9, z: -1.7, h: 2, r: 1.35, label: '벽지 고르기' }, { aisle: 'floor', x: -4.6, z: .5, h: 1.1, r: 1.4, label: '바닥재 고르기' });
        onSale().forEach((q, i) => room.spots.push({ aisle: 'furn', x: 4.6, z: [-2.2, -.3, 1.5][i], h: 1.8, r: 1.35, label: `${ITEMS[q].name} 보기` })); }
      if (id === 'museum') {
        const ids = ofKind(TOWN.museum.takes), big = ids.filter((x) => ITEMS[x].kind === 'fossil'), small = ids.filter((x) => ITEMS[x].kind !== 'fossil');
        const stand = (item, x, z, s, base) => { const m = world.museum[item]; k.box(base, .7, base * .8, m ? SNOW : '#D8D3E4', { p: [x, .35, z], bucket: 'crayon' }).box(base + .12, .08, base * .8 + .12, m ? '#D9A15E' : '#B9B3C9', { p: [x, .73, z] }); c.box(x, z, base / 2, base * .4); names.push([m ? ITEMS[item].name : '???', base * 1.05, x, .42, z + base * .4 + .03, { size: 62, color: m ? '#3B2A1E' : '#8C86A0' }]); if (m) icons.push([item, x, .78, z, s]); room.spots.push({ item, x, z: z + .5, h: 1.6 + s * .5, r: 1.15, label: m ? `${ITEMS[item].name} 보기` : '빈 자리 보기' }); };
        big.forEach((item, i) => stand(item, [-6, -3.9, 3.9, 6, -1.7][i], i === 4 ? -2.5 : -2.4, 1.45, 1.35)); small.forEach((item, i) => { const side = i % 2 ? 1 : -1, n = Math.floor(i / 2); stand(item, side * (1.75 + (n % 3) * 2.1), n < 3 ? -.2 : 2, .95, 1); });
        room.at = [1.9, -2.6];
      }
      if (id === 'aquarium') TANKS.forEach(([kind, name], i) => {
        const x = (i - 1) * 4.7, all = ofKind([kind]), mine = all.filter((q) => world.museum[q]); names.push([`${name} ${mine.length}/${all.length}`, 2.2, x, .38, -1.83, { size: 64, color: SNOW }]); mine.forEach((q, j) => icons.push([q, x, 1 + j * .27, -2.6 + (j % 2 ? -.25 : .2), q === 'seabream' || q === 'salmon' || q === 'catfish' ? .95 : .72, { x, i: j }])); room.spots.push({ tank: kind, x, z: -1.2, h: 2.6, r: 1.6, label: `${name} 보기` });
        icons.push(['glass', x]); room.at = [5.6, -.6];
      });
    }
    if (!up) room.spots.push({ exit: true, x: 0, z: room.d / 2 - .35, h: 1, r: 1.05, label: '밖으로 나가기' }); if (room.board) room.spots.push(room.board);
    group = k.build(); group.traverse((o) => { o.frustumCulled = false; }); room.scene.add(group);
    icons.forEach(([item, x, y, z, s, swim]) => { if (item === 'glass') { const m = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2), new THREE.MeshBasicMaterial({ color: '#CDEBFF', transparent: true, opacity: .2, depthWrite: false })); m.position.set(x, 1.8, -1.9); m.renderOrder = 4; group.add(m); return; } const m = show(item, x, y, z, s); if (swim) room.fish.push({ m, x: swim.x, y, s, v: .35 + swim.i * .11, ph: swim.i * 2.1 }); });
    names.forEach((n) => text(...n));
  }
  refresh();
  room.refresh = refresh;
  room.update = (dt, clock) => room.fish.forEach((f) => { const a = clock * f.v + f.ph, q = Math.sin(a) * 1.45; f.m.position.x = f.x + q; f.m.position.y = f.y + Math.sin(clock * 1.3 + f.ph) * .07; f.m.scale.x = Math.cos(a) > 0 ? -f.s : f.s; });
  /* 집 안에 가구를 놓아도 되는지 */
  room.test = (kind, data, x, z, r, self) => {
    const [w, d, l] = footOf(kind, data, r), tip = r > 3 && l < 3 ? (w + d) * .3 - .12 : 0 /* 비스듬하면 모서리가 벽을 뚫지 않게 조금 더 떨어져요 */, h = house(), have = h ? (up ? h.data.up : h.data).items : [], stair = room.stair && room.w / 2 - STAIR.w - .1, rest = have.filter((q) => !self || q.join() !== self.id).map((q) => { const s = footOf('decor', { i: q[0] }, q[3]); return { x: q[1], z: s[2] === 3 ? z : q[2], w: s[0], d: s[1], l: s[2] }; }).filter((q) => q.l === l);
    const cells = [], nx = Math.max(1, Math.round(w / .5)), nz = Math.max(1, Math.round(d / .5)), sx = w / nx, sz = d / nz; let why = '';
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const cx = x - w / 2 + (i + .5) * sx, cz = z - d / 2 + (j + .5) * sz, bad = Math.abs(cx) > room.w / 2 - .2 || Math.abs(cz) > room.d / 2 - .1 || tip && (Math.abs(x) + tip > room.w / 2 || Math.abs(z) + tip > room.d / 2) ? '벽에 닿아요' : room.stair && cx > stair && cz < STAIR.front + 1 ? '계단 자리예요' : !up && l === 1 && Math.abs(cx) < .9 && cz > room.d / 2 - 1.1 ? '문 앞은 비워 주세요' : rest.some((q) => Math.abs(q.x - cx) < (q.w + sx) / 2 - .06 && Math.abs(q.z - cz) < (q.d + sz) / 2 - .06) ? (l === 3 ? '다른 벽 장식과 겹쳐요' : '다른 가구와 겹쳐요') : ''; if (bad && !why) why = bad; cells.push([cx, cz, sx, sz, !bad]); }
    if (!why && !self && have.length >= HOME.items) { why = '가구가 꽉 찼어요'; cells.forEach((c) => { c[4] = false; }); } return { ok: !why, why, cells };
  };
  return room;
}
