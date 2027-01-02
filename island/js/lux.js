/* 명품: 오래 모아서 사는 비싼 물건의 모양과 움직임 (이름과 값은 goods.js의 lux).
   LUX 는 가만히 있는 부분, MOVE 는 움직이는 부분이에요. 발치가 0이고 앞은 +z */
import * as THREE from 'three';
import { rect, arch, circle, starPts } from '../../js/paper.js';
import { PAPER } from '../../js/config.js';
import { heart } from './furniture.js';
import { LIMITED_SHAPE, LIMITED_MOVE } from './lux2.js';
import { LOT_SHAPE, LOT_MOVE } from './lotart.js';
import { LOT_SHAPE2, LOT_MOVE2 } from './lotart2.js';

const HALF = Math.PI / 2, TAU = Math.PI * 2, SNOW = '#FFFDF6', CREAM = '#FFF4E2', INK = '#3B2A1E', WOOD = '#D9AC73', OAK = '#C98A4B', DARK = '#8C5E3C', STONE = '#D5D9E3';
const GOLD = '#F9C93C', DEEP = '#E3A21F', SHINE = '#FFE27A', ROSE = '#E8685C', SKY = '#5E9FDB', WATER = '#8ACBF1';
const C = { bucket: 'crayon' }, K = { bucket: 'kraft' };
const round = (n, fn) => { for (let i = 0; i < n; i++) fn(i / n * TAU, i); };
/* 색종이 조각을 이어 붙인 뾰족 지붕: n조각, 반지름 R, 높이 H, 처마가 y. drop이 있으면 처마 끝에 물결 술이 달려요 */
function tentTop(k, n, R, H, y, colors, drop = 0) {
  const w = R * Math.sin(Math.PI / n), h = R * Math.cos(Math.PI / n), L = Math.hypot(h, H);
  round(n, (a, i) => { k.push([0, y, 0], [0, a, 0]).sheet([[-w, 0], [w, 0], [0, L]], colors[i % colors.length], { t: .05, p: [0, 0, h], r: [-Math.atan2(h, H), 0, 0], wobble: 0, ...C }); if (drop) k.sheet([[-w, -drop * .45], [0, -drop], [w, -drop * .45], [w, .04], [-w, .04]], colors[(i + 1) % colors.length], { t: .05, p: [0, 0, h + .02], wobble: 0, ...C }); k.pop(); });
}
const ringAt = (k, r, t, c, y, o = {}) => k.ring(r, t, c, { p: [0, y, 0], r: [HALF, 0, 0], n: 28, ...o });

/* ---------- 회전목마 ---------- */
const HORSE = 1.32, TURN = .55;
function horse(k, coat, mane, saddle) {
  k.ball(.24, coat, { p: [0, .5, 0], s: [1.5, .92, .85], n: 11, m: 8, ...C }).stick([.24, .58, 0], [.42, .92, 0], .1, coat, { n: 8, ...C }).ball(.13, coat, { p: [.5, .95, 0], s: [1.45, .9, .8], n: 9, m: 7, ...C }).ball(.028, INK, { p: [.52, .99, .1], n: 6, m: 5 });
  [-1, 1].forEach((q) => k.sheet([[-.03, 0], [.03, 0], [0, .11]], coat, { t: .03, p: [.42, 1.05, q * .05], wobble: 0 })); [0, .1, .2, .3].forEach((q) => k.ball(.07, mane, { p: [.36 - q * .45, 1.06 - q, 0], n: 7, m: 5 }));
  k.stick([.22, .42, .08], [.4, .16, .08], .042, coat).stick([.2, .42, -.08], [.24, .1, -.08], .042, coat).stick([-.22, .42, .08], [-.34, .12, .08], .042, coat).stick([-.22, .42, -.08], [-.12, .1, -.08], .042, coat);
  k.stick([-.34, .55, 0], [-.52, .3, 0], .06, mane).ball(.2, saddle, { p: [-.02, .62, 0], s: [.95, .6, 1.02], n: 9, m: 7, ...C }).stick([.02, 0, 0], [.02, 2.02, 0], .03, GOLD, { n: 7 });
}

/* ---------- 대관람차 ---------- */
const WHEEL = 2.25, AXLE = 3.05, SPIN = .42, CABINS = 8;
const cabin = (c) => (k) => {
  k.stick([0, 0, 0], [0, -.16, 0], .035, DEEP).box(.74, .3, .56, c, { p: [0, -.72, 0], ...C }).box(.8, .06, .62, SNOW, { p: [0, -.56, 0] }).box(.66, .04, .5, WOOD, { p: [0, -.85, 0], ...K });
  [[-.33, -.24], [.33, -.24], [-.33, .24], [.33, .24]].forEach(([x, z]) => k.stick([x, -.56, z], [x, -.22, z], .02, SNOW)); k.push([0, -.23, 0], [0, Math.PI / 8, 0]); tentTop(k, 8, .5, .2, 0, [c, SNOW]); k.pop(); k.sheet(heart(.09), SNOW, { t: .02, p: [0, -.72, .29], wobble: 0 });
};
const cabinAt = (t, i) => { const a = i / CABINS * TAU - t * SPIN; return [Math.cos(a) * WHEEL, AXLE + Math.sin(a) * WHEEL]; };

/* ---------- 장난감 기차가 도는 길 ---------- */
const RAIL = [.92, .62], railAt = (a) => [Math.cos(a) * RAIL[0], .5, Math.sin(a) * RAIL[1], Math.atan2(RAIL[1] * Math.cos(a), RAIL[0] * Math.sin(a))];
const wheels = (k) => [-.07, .07].forEach((x) => [-1, 1].forEach((q) => k.cyl(.04, .04, .03, INK, { p: [x, .04, q * .075], r: [HALF, 0, 0], n: 8 })));

/* ---------- 분수의 물방울 ---------- */
const drops = (n, from, to, y0, y1, rise, speed, shift = 0) => (t, put) => { for (let i = 0; i < n; i++) { const u = (t * speed + (i * 7 % n) / n) % 1, a = i / n * TAU + shift, r = from + (to - from) * u; put('drop', Math.cos(a) * r, y0 + (y1 - y0) * u + rise * 4 * u * (1 - u), Math.sin(a) * r); } };
const SPRAY = [drops(12, .06, .6, 2.42, 1.5, .5, .85), drops(16, .66, 1.05, 1.45, .56, .22, .8, .2)];

export const LUX = {
  ...LIMITED_SHAPE, ...LOT_SHAPE, ...LOT_SHAPE2,
  grandfountain(k) {
    k.cyl(1.45, 1.49, .1, '#E9DCC4', { p: [0, .05, 0], n: 30, ...C }); round(16, (a, i) => k.push([0, 0, 0], [0, a, 0]).box(.48, .4, .16, i % 2 ? STONE : '#C3C8D6', { p: [0, .3, 1.2] }).pop());
    k.cyl(1.15, 1.15, .06, '#6FB7E8', { p: [0, .46, 0], n: 28, ...C }); ringAt(k, 1.22, .09, SNOW, .53); [.55, .85].forEach((r) => ringAt(k, r, .014, '#CFEBFA', .495));
    k.cyl(.2, .34, .86, STONE, { p: [0, .9, 0], n: 12 }).cyl(.72, .26, .26, '#E9ECF3', { p: [0, 1.32, 0], n: 22 }).cyl(.63, .63, .04, WATER, { p: [0, 1.45, 0], n: 22, ...C }); ringAt(k, .7, .055, SNOW, 1.47);
    k.cyl(.1, .16, .5, STONE, { p: [0, 1.7, 0], n: 10 }).cyl(.34, .12, .18, '#E9ECF3', { p: [0, 2, 0], n: 16 }).cyl(.28, .28, .04, WATER, { p: [0, 2.1, 0], n: 16, ...C }); ringAt(k, .32, .04, GOLD, 2.11, { n: 20 });
    k.ball(.13, GOLD, { p: [0, 2.28, 0], s: [1, 1.2, 1], n: 11, m: 9, ...C }).ball(.05, SHINE, { p: [0, 2.46, 0], n: 7, m: 6 });
    round(10, (a) => k.push([0, 0, 0], [0, a, 0]).sheet([[-.05, 0], [.05, 0], [.075, -.92], [-.075, -.92]], '#CFEBFA', { t: .02, p: [0, 1.46, .76], r: [-.16, 0, 0], wobble: 0, ...C }).pop());
    /* 물을 뿜는 황금 물고기 넷과 바닥에 반짝이는 솔방울 */
    round(4, (a) => { k.push([0, 0, 0], [0, a + .4, 0]).push([0, .72, 1.18], [.25, 0, 0]).ball(.14, GOLD, { p: [0, 0, 0], s: [.75, .9, 1.35], n: 10, m: 8, ...C }).sheet([[0, 0], [.13, .16], [0, .1], [-.13, .16]], DEEP, { t: .04, p: [0, 0, .16], r: [.7, 0, 0], wobble: 0 }); [-1, 1].forEach((q) => k.ball(.022, INK, { p: [q * .09, .04, -.09], n: 6, m: 5 })); k.pop(); [[1.02, .8, .84, .98], [.84, .98, .64, .92], [.64, .92, .5, .58]].forEach(([z0, y0, z1, y1]) => k.stick([0, y0, z0], [0, y1, z1], .022, '#DDF2FC', { n: 5 })); k.pop(); });
    [[.5, .72], [-.62, .6], [.8, -.3], [-.74, -.4], [.1, .95]].forEach(([x, z]) => k.cyl(.05, .05, .012, GOLD, { p: [x, .497, z], n: 9 }));
  },
  airballoon(k) {
    k.cyl(1.12, 1.17, .14, WOOD, { p: [0, .07, 0], n: 22, ...K }).cyl(.98, .98, .02, '#F3D9A8', { p: [0, .15, 0], n: 22, ...C }); k.sheet(starPts(.62), CREAM, { t: .015, p: [0, .165, 0], r: [-HALF, 0, 0], wobble: 0 });
    round(10, (a, i) => k.push([0, 0, 0], [0, a, 0]).cyl(.045, .05, .32, SNOW, { p: [0, .3, 1.02], n: 7 }).ball(.06, i % 2 ? ROSE : GOLD, { p: [0, .48, 1.02], n: 7, m: 6 }).pop());
    [[-.92, .82], [.95, .75]].forEach(([x, z], i) => k.ball(.15, '#C9A46C', { p: [x, .26, z], s: [1, .9, 1], n: 9, m: 7, ...K }).cone(.07, .1, '#B98A55', { p: [x, .36, z], n: 7 }).ring(.05, .015, i ? ROSE : SKY, { p: [x, .38, z], r: [HALF, 0, 0], n: 9 }));
    k.box(.7, .1, .28, OAK, { p: [0, .05, 1.2], ...K });
  },
  carousel(k) {
    k.cyl(1.9, 1.95, .14, '#E8A6B8', { p: [0, .07, 0], n: 32, ...C }); ringAt(k, 1.92, .045, GOLD, .14, { n: 36 }); round(16, (a, i) => k.push([0, 0, 0], [0, a, 0]).ball(.045, i % 2 ? SHINE : SNOW, { p: [0, .07, 1.95], n: 7, m: 5, bucket: 'glow' }).pop());
    k.box(.8, .08, .34, OAK, { p: [0, .04, 1.86], ...K });
  },
  ferriswheel(k) {
    k.box(4.3, .14, 1.7, '#C98A5E', { p: [0, .07, 0], ...K }).box(4.1, .04, 1.5, '#F3D9A8', { p: [0, .16, 0], ...C });
    [-.62, .62].forEach((z) => { [-1, 1].forEach((q) => k.stick([q * 1.35, .16, z * 1.08], [0, AXLE, z * .8], .085, SNOW, { n: 9 })); k.stick([-.78, 1.4, z * .98], [.78, 1.4, z * .98], .05, '#F39BB8', { n: 7 }).ball(.15, GOLD, { p: [0, AXLE, z * .8], n: 11, m: 8, ...C }); });
    k.stick([0, AXLE, -.55], [0, AXLE, .55], .07, DEEP, { n: 9 });
    /* 매표소와 깃발 */
    k.box(.56, .74, .5, ROSE, { p: [-1.75, .53, .42], ...C }).box(.4, .28, .04, '#CFE8F6', { p: [-1.75, .66, .68] }).box(.62, .06, .2, SNOW, { p: [-1.75, .47, .72] }).push([-1.75, .9, .42]); tentTop(k, 8, .5, .34, 0, [GOLD, SNOW], .12); k.pop();
    [-2, 2].forEach((x, i) => k.stick([x, .16, -.62], [x, 1.5, -.62], .03, OAK).sheet([[0, 0], [.42, -.13], [0, -.26]], i ? SKY : ROSE, { t: .03, p: [x, 1.48, -.62], wobble: 0 }));
    for (let i = 0; i < 9; i++) k.ball(.045, [SHINE, '#F9C6DE', '#BFE0F5'][i % 3], { p: [-2 + i * .5, .14, .87], n: 7, m: 5, bucket: 'glow' });
  },
  goldcone(k) {
    k.box(1.7, .22, 1.7, STONE, { p: [0, .11, 0] }).box(1.4, .2, 1.4, SNOW, { p: [0, .32, 0] }).box(1.08, .46, 1.08, STONE, { p: [0, .64, 0] }).box(1.2, .08, 1.2, SNOW, { p: [0, .9, 0] });
    k.box(.8, .3, .03, GOLD, { p: [0, .64, .555], ...C }).box(.7, .21, .02, '#FFF3C4', { p: [0, .64, .575] }).sheet(starPts(.08), DEEP, { t: .02, p: [0, .64, .59], wobble: 0 }); [-.22, .22].forEach((x) => k.box(.18, .025, .01, DEEP, { p: [x, .64, .588] }));
    /* 아래가 넓고 위가 뾰족한 솔방울: 벌어진 비늘을 한 줄씩 엇갈려 붙여요. 가슴에는 빨간 리본 */
    k.cone(.42, 1.5, '#B9791F', { p: [0, .98, 0], n: 12, ...C }).ball(.44, '#B9791F', { p: [0, 1.2, 0], s: [1, .62, 1], n: 14, m: 9, ...C });
    for (let j = 0; j < 9; j++) { const v = j / 8, y = 1.06 + v * 1.28, r = (.5 + .16 * Math.sin(Math.min(1, v * 3.2) * HALF)) * (1 - v * .86) + .02, n = Math.max(4, Math.round(5 + r * 11)), s = Math.min(.36, r * TAU / n * 1.12); round(n, (a, i) => k.push([0, y, 0], [0, a + (j % 2) * Math.PI / n, 0]).sheet([[-s * .3, -.02], [s * .3, -.02], [s * .52, .13], [s * .3, .24], [-s * .3, .24], [-s * .52, .13]], (i + j) % 3 ? GOLD : SHINE, { t: .07, p: [0, 0, r - .1], r: [1.02 - v * .75, 0, 0], wobble: 0, edge: '#FFF3C4', ...C }).pop()); }
    k.ball(.07, SHINE, { p: [0, 2.56, 0], s: [1, 1.5, 1], n: 8, m: 7 });
    k.push([0, 1.02, .66], [-.1, 0, 0]).sheet([[-.03, 0], [-.3, .15], [-.3, -.15]], ROSE, { t: .05, wobble: 0 }).sheet([[.03, 0], [.3, -.15], [.3, .15]], ROSE, { t: .05, wobble: 0 }).ball(.07, '#D4564B', { p: [0, 0, .03], n: 8, m: 6 }).pop();
    [[-.62, -.62], [.62, -.62], [-.62, .62], [.62, .62]].forEach(([x, z]) => k.cyl(.05, .06, .26, GOLD, { p: [x, .55, z], n: 8 }).ball(.08, SHINE, { p: [x, .72, z], n: 9, m: 7, bucket: 'glow' }));
  },
  trainset(k) {
    [[-1, -.68], [1, -.68], [-1, .68], [1, .68]].forEach(([x, z]) => k.cyl(.06, .05, .36, OAK, { p: [x, .18, z], n: 7, ...K })); k.box(2.3, .1, 1.7, OAK, { p: [0, .4, 0], ...K }).box(2.18, .05, 1.58, '#8CCF6B', { p: [0, .46, 0], ...C });
    k.push([0, .49, 0], [-HALF, 0, 0], [1, RAIL[1] / RAIL[0], 1]).ring(RAIL[0] - .05, .014, '#8C86A0', { n: 40 }).ring(RAIL[0] + .05, .014, '#8C86A0', { n: 40 }).pop();
    round(28, (a) => { const [x, , z, y] = railAt(a); k.box(.035, .015, .17, DARK, { p: [x, .488, z], r: [0, y, 0] }); });
    /* 가운데 산과 마을, 뒤쪽 터널 */
    k.cyl(.02, .34, .52, '#7CC25A', { p: [-.3, .74, -.05], n: 9, ...C }).cyl(.015, .125, .185, SNOW, { p: [-.3, .915, -.05], n: 9 }).cyl(.03, .22, .32, '#8FCF6A', { p: [-.02, .64, -.16], n: 8, ...C });
    k.box(.24, .2, .2, CREAM, { p: [.34, .58, .02], ...C }).push([.34, .68, .02], [0, Math.PI / 4, 0]); tentTop(k, 4, .21, .16, 0, [ROSE]); k.pop(); k.box(.06, .1, .01, SKY, { p: [.34, .54, .125] });
    [[.08, .2], [.52, -.2], [-.56, .22]].forEach(([x, z]) => k.cyl(.018, .022, .1, DARK, { p: [x, .53, z], n: 6 }).ball(.085, '#5DB56B', { p: [x, .64, z], n: 8, m: 6 }));
    k.sheet([[-.2, 0], [-.11, 0], [-.11, .15], [-.06, .21], [.06, .21], [.11, .15], [.11, 0], [.2, 0], [.2, .22], [.1, .31], [-.1, .31], [-.2, .22]], '#C3C8D6', { t: .34, p: [0, .485, -RAIL[1]], r: [0, HALF, 0], wobble: 0 });
    k.box(.34, .03, .13, STONE, { p: [.12, .5, .79] }).stick([.26, .5, .8], [.26, .72, .8], .012, INK).ball(.03, ROSE, { p: [.26, .73, .8], n: 7, m: 5, bucket: 'glow' });
  },
  grandpiano(k) {
    const body = [[-.82, -.52], [.82, -.52], [.82, .16], [.6, .46], [.18, .62], [-.08, .94], [-.42, 1.1], [-.82, 1.02]], EB = '#3E3850', flat = (pts, c, y, t, o = {}) => k.sheet(pts, c, { t, p: [0, y, -.12], r: [-HALF, 0, 0], wobble: 0, ...C, ...o });
    flat(body, EB, .86, .3); flat(body.map(([x, y]) => [x * .93, (y - .25) * .93 + .25]), GOLD, 1.012, .02); flat(body.map(([x, y]) => [x * .9, (y - .25) * .9 + .25]), '#F3D9A8', 1.02, .02); for (let i = 0; i < 9; i++) k.box(.008, .008, .5 + Math.max(0, .42 - i * .06), DEEP, { p: [-.62 + i * .13, 1.04, -.42 - Math.max(0, .21 - i * .03)] });
    k.push([-.82, 1.04, -.12], [0, 0, .62]).sheet(body.map(([x, y]) => [x + .82, y]), EB, { t: .05, p: [0, .02, 0], r: [-HALF, 0, 0], wobble: 0, ...C }).sheet(body.map(([x, y]) => [(x + .82) * .92 + .06, (y - .25) * .9 + .25]), '#574F70', { t: .02, p: [0, -.02, 0], r: [-HALF, 0, 0], wobble: 0, ...C }).pop(); k.stick([.56, 1.02, -.3], [.36, 1.86, -.34], .02, GOLD);
    /* 건반과 악보 */
    k.box(1.64, .12, .36, EB, { p: [0, .8, .54], ...C }).box(1.44, .05, .24, SNOW, { p: [0, .88, .56] }); for (let i = 0; i < 14; i++) k.box(.01, .012, .24, '#8C86A0', { p: [-.66 + i * .102, .908, .56] }); [0, 1, 3, 4, 5, 7, 8, 10, 11, 12].forEach((i) => k.box(.05, .045, .14, INK, { p: [-.66 + i * .102, .925, .51] })); [-.77, .77].forEach((x) => k.box(.1, .2, .38, EB, { p: [x, .88, .54], ...C }));
    k.sheet(rect(.7, .36), GOLD, { t: .03, p: [0, 1.02, .28], r: [-.2, 0, 0], wobble: 0 }).sheet(rect(.5, .32), SNOW, { t: .02, p: [0, 1.05, .31], r: [-.2, 0, 0] }); [[-.13, 1.18], [.02, 1.25], [.14, 1.16]].forEach(([x, y]) => k.ball(.026, INK, { p: [x, y, .3], s: [1.2, 1, .5], n: 6, m: 5 }).box(.01, .1, .01, INK, { p: [x + .028, y + .05, .29] }));
    [[-.66, .34], [.66, .34], [-.5, -.98]].forEach(([x, z]) => k.cyl(.075, .045, .7, EB, { p: [x, .37, z], n: 9, ...C }).ball(.05, GOLD, { p: [x, .05, z], n: 7, m: 6 })); k.stick([0, .74, .1], [0, .16, .16], .03, GOLD).box(.24, .03, .16, GOLD, { p: [0, .12, .22] });
    k.box(.72, .12, .34, ROSE, { p: [0, .47, 1.02], ...C }).box(.76, .05, .38, EB, { p: [0, .39, 1.02], ...C }); [[-.3, .9], [.3, .9], [-.3, 1.14], [.3, 1.14]].forEach(([x, z]) => k.cyl(.03, .025, .38, EB, { p: [x, .19, z], n: 6 }));
    k.cyl(.07, .05, .13, SNOW, { p: [-.62, 1.1, .2], n: 8 }).ball(.08, '#F39BB8', { p: [-.62, 1.22, .2], n: 8, m: 6 }).ball(.06, ROSE, { p: [-.55, 1.19, .24], n: 7, m: 6 });
  },
  canopybed(k) {
    const X = .88, Z = 1, H = 2.35; [[-X, -Z], [X, -Z], [-X, Z], [X, Z]].forEach(([x, z]) => k.cyl(.05, .065, H, CREAM, { p: [x, H / 2, z], n: 9, ...C }).ball(.09, GOLD, { p: [x, H + .06, z], n: 9, m: 7, ...C }).ball(.075, GOLD, { p: [x, .62, z], s: [1, .7, 1], n: 8, m: 6 }));
    k.box(1.72, .3, 1.96, '#F3D9A8', { p: [0, .24, 0], ...C }).box(1.62, .24, 1.86, SNOW, { p: [0, .5, 0], bucket: 'snow' }).box(1.7, .14, 1.2, '#F9A9BE', { p: [0, .6, .33], ...C }).box(1.72, .15, .22, SNOW, { p: [0, .61, -.22] }); for (let i = 0; i < 6; i++) k.sheet(heart(.075), i % 2 ? SNOW : ROSE, { t: .015, p: [-.55 + (i % 3) * .55, .678, .2 + Math.floor(i / 3) * .42], r: [-HALF, 0, 0], wobble: 0 });
    [-.4, .4].forEach((x) => k.ball(.25, SNOW, { p: [x, .7, -.66], s: [1.35, .55, .85], n: 10, m: 7 })); k.ball(.15, '#FBDDE3', { p: [0, .76, -.48], s: [1.3, .8, .7], n: 9, m: 7 });
    k.sheet([[-.88, 0], [.88, 0], [.88, .7], [.6, .92], [.3, .96], [0, 1.18], [-.3, .96], [-.6, .92], [-.88, .7]], '#F39BB8', { t: .1, p: [0, .3, -.99], ...C }).sheet(heart(.17), GOLD, { t: .05, p: [0, 1.02, -.92], wobble: 0 });
    /* 지붕천과 묶은 커튼 */
    [[0, Z, 0, X], [0, -Z, 0, X], [X, 0, HALF, Z], [-X, 0, HALF, Z]].forEach(([x, z, r, s]) => { const n = 7; k.push([x, H - .02, z], [0, r, 0]); for (let i = 0; i < n; i++) { const q = s / n; k.sheet([[-q, .06], [q, .06], [q, -.12], [0, -.27], [-q, -.12]], i % 2 ? SNOW : '#F9A9BE', { t: .04, p: [-s + q * (2 * i + 1), 0, 0], wobble: 0, ...C }); } k.pop(); });
    k.push([0, H, 0], [0, Math.PI / 4, 0], [1, 1, 1]); tentTop(k, 4, 1.36, .5, .03, ['#FBDDE3', '#F9C6DE']); k.pop(); k.ball(.1, GOLD, { p: [0, H + .56, 0], n: 9, m: 7, ...C });
    [[-X, Z], [X, Z], [-X, -Z], [X, -Z]].forEach(([x, z]) => { const q = -Math.sign(x), f = z > 0 ? .04 : -.02; k.sheet([[0, 0], [.42 * q, 0], [.3 * q, -.5], [.12 * q, -1.05], [.02 * q, -1.05]], '#FBDDE3', { t: .04, p: [x, H - .12, z + f], wobble: 0, ...C }).sheet([[.02 * q, 0], [.12 * q, 0], [.24 * q, -.62], [.02 * q, -.62]], '#FBDDE3', { t: .04, p: [x, H - 1.17, z + f], wobble: 0, ...C }).ball(.06, GOLD, { p: [x + q * .07, H - 1.17, z + f * 1.6], s: [1.4, .8, .8], n: 8, m: 6 }); });
  },
  throne(k) {
    const flat = (pts, c, y) => k.sheet(pts, c, { t: .02, p: [0, y, 0], r: [-HALF, 0, 0], wobble: 0, ...C }); flat(circle(.7, 26), '#C9464F', .02); flat(circle(.6, 26), GOLD, .03); flat(circle(.56, 26), '#D9565C', .04);
    k.box(1.02, .16, .9, GOLD, { p: [0, .13, -.08], ...C }).box(.9, .3, .74, DEEP, { p: [0, .34, -.1], ...C }).box(.78, .16, .68, '#C9464F', { p: [0, .56, -.02], ...C });
    k.sheet([[-.5, 0], [.5, 0], [.5, 1.2], [.34, 1.36], [.2, 1.34], [0, 1.6], [-.2, 1.34], [-.34, 1.36], [-.5, 1.2]], GOLD, { t: .14, p: [0, .36, -.42], ...C }).sheet(arch(.7, .92), '#C9464F', { t: .06, p: [0, .66, -.33], wobble: 0, ...C }); [[0, 1.36], [-.18, 1.14], [.18, 1.14], [0, .94]].forEach(([x, y]) => k.ball(.032, SHINE, { p: [x, y, -.29], n: 7, m: 5 }));
    [-1, 1].forEach((q) => k.box(.15, .12, .72, GOLD, { p: [q * .47, .82, -.06], ...C }).cyl(.055, .065, .36, GOLD, { p: [q * .47, .6, .24], n: 9, ...C }).ball(.1, SHINE, { p: [q * .47, .86, .31], n: 9, m: 7, ...C }).ball(.08, '#7FB6EC', { p: [q * .42, 1.62, -.42], n: 9, m: 7 }).ball(.085, DEEP, { p: [q * .44, .06, .32], n: 8, m: 6 }));
    k.sheet([[-.24, 0], [.24, 0], [.3, .3], [.13, .16], [0, .36], [-.13, .16], [-.3, .3]], SHINE, { t: .1, p: [0, 1.92, -.42], wobble: 0, ...C }).ball(.055, ROSE, { p: [0, 2.05, -.35], n: 8, m: 6 }); [[-.3, 2.24], [0, 2.3], [.3, 2.24]].forEach(([x, y]) => k.ball(.045, SNOW, { p: [x, y, -.42], n: 7, m: 6 }));
  }
};

/* parts: 조각의 모양 · at(때, put, 띄운 높이): put(조각, x, y, z, 옆으로 돌리기, 기울이기) 로 자리를 정해요
   seat(때, 띄운 높이, 몇 번째 칸): 탄 사람이 있는 자리 · sec: 타는 시간 · lift: 떠오르는 높이 · size: 탄 동안의 크기 · view: 카메라가 따라 올라가는 정도 */
export const MOVE = {
  ...LIMITED_MOVE, ...LOT_MOVE, ...LOT_MOVE2,
  grandfountain: { parts: { drop: (k) => k.ball(.045, '#EAF7FF', { n: 7, m: 6 }) }, at: (t, put) => SPRAY.forEach((f) => f(t, put)) },
  airballoon: {
    parts: {
      air(k) {
        const R = 1.16, Y = 3.1, cut = 2.2, low = R * Math.sin(cut), yl = Y + R * Math.cos(cut), tones = [ROSE, CREAM, GOLD, CREAM, SKY, CREAM], n = 12;
        for (let i = 0; i < n; i++) { const a = i / n * TAU, c = tones[i % tones.length]; k.solid(new THREE.SphereGeometry(R, 2, 11, a, TAU / n, 0, cut), c, { p: [0, Y, 0], ...C }).solid(new THREE.CylinderGeometry(low, .3, .72, 2, 1, true, a - HALF, TAU / n), c, { p: [0, yl - .36, 0], ...C }); }
        ringAt(k, .31, .04, GOLD, yl - .72, { n: 18 }); ringAt(k, low + .02, .025, GOLD, yl, { n: 34 }); k.ball(.09, GOLD, { p: [0, Y + R + .03, 0], n: 8, m: 6 });
        round(12, (a, i) => k.push([0, yl, 0], [0, a + .13, 0]).sheet([[-.13, 0], [.13, 0], [0, -.2]], i % 2 ? ROSE : SNOW, { t: .03, p: [0, 0, low + .03], wobble: 0 }).pop()); k.sheet(heart(.34), SNOW, { t: .05, p: [0, Y + .02, R + .01], wobble: 0 }).sheet(heart(.24), ROSE, { t: .05, p: [0, Y + .02, R + .05], wobble: 0 });
        k.box(.86, .56, .76, '#C98A4B', { p: [0, .3, 0], ...K }); for (let y = 0; y < 4; y++) for (let i = 0; i < 5; i++) k.box(.15, .1, .03, (i + y) % 2 ? '#D9AC73' : '#B97A3F', { p: [-.34 + i * .17, .1 + y * .13, .39], ...K }); k.box(.98, .09, .88, DARK, { p: [0, .6, 0], ...K });
        [[-.4, -.34], [.4, -.34], [-.4, .34], [.4, .34]].forEach(([x, z]) => k.stick([x, .6, z], [x * .62, yl - .74, z * .62], .018, DARK, { n: 5 })); k.cyl(.1, .13, .1, '#8C86A0', { p: [0, yl - .98, 0], n: 9 }).cone(.09, .22, PAPER.orange, { p: [0, yl - .92, 0], n: 7, bucket: 'glow' }).cone(.05, .14, SHINE, { p: [0, yl - .92, .05], n: 6, bucket: 'glow' });
        [-1, 1].forEach((q) => k.ball(.09, '#E3C08A', { p: [q * .5, .36, .2], s: [1, 1.3, 1], n: 8, m: 6, ...K }));
      }
    },
    at: (t, put, up = 0) => put('air', 0, .24 + Math.sin(t * .9) * .07 + up, 0, Math.sin(t * .3) * .2, Math.sin(t * .7) * .025),
    seat: (t, up) => [0, .5 + Math.sin(t * .9) * .07 + up, .1], sec: 90, pano: 1, lift: 5.5, size: .62
  },
  carousel: {
    parts: {
      turn(k) {
        k.cyl(1.76, 1.76, .06, WOOD, { p: [0, .17, 0], n: 32, ...K }); round(12, (a, i) => { if (i % 2) k.push([0, .205, 0], [0, a, 0]).sheet([[-.42, 1.68], [0, .3], [.42, 1.68]].reverse(), '#F3D9A8', { t: .01, r: [HALF, 0, 0], wobble: 0, ...C }).pop(); });
        k.cyl(.3, .34, 2.2, CREAM, { p: [0, 1.25, 0], n: 12, ...C }); round(6, (a, i) => k.push([0, 0, 0], [0, a, 0]).sheet(arch(.24, .8), i % 2 ? '#BFE0F5' : '#FBDDE3', { t: .03, p: [0, .7, .31], wobble: 0 }).sheet(starPts(.09), GOLD, { t: .03, p: [0, 1.75, .33], wobble: 0 }).pop()); [.5, 1.6, 2.2].forEach((y) => ringAt(k, .33, .04, GOLD, y, { n: 18 }));
        [['#FFFDF6', '#F39BB8', ROSE], ['#F3D9A8', '#A8764E', SKY], ['#FBDDE3', '#E8685C', GOLD], ['#DCEBF7', '#5E9FDB', '#F39BB8'], ['#FFF4E2', '#F2A33C', '#7CC25A'], ['#E9DDF6', '#A98BE0', GOLD]].forEach(([c, m, s], i) => { const a = i / 6 * TAU; k.push([Math.cos(a) * HORSE, .2 + (i % 2) * .14, -Math.sin(a) * HORSE], [0, a + HALF, 0]); horse(k, c, m, s); k.pop(); });
        tentTop(k, 12, 1.92, .95, 2.36, [ROSE, CREAM], .3); ringAt(k, 1.86, .04, GOLD, 2.38, { n: 36 }); round(12, (a) => k.push([0, 0, 0], [0, a + Math.PI / 12, 0]).ball(.05, SHINE, { p: [0, 2.36, 1.92], n: 7, m: 5, bucket: 'glow' }).pop());
        k.ball(.13, GOLD, { p: [0, 3.36, 0], n: 10, m: 8, ...C }).stick([0, 3.3, 0], [0, 3.8, 0], .025, OAK).sheet([[0, 0], [.4, -.12], [0, -.24]], SKY, { t: .03, p: [0, 3.78, 0], wobble: 0 });
      }
    },
    at: (t, put) => put('turn', 0, 0, 0, t * TURN), seat: (t) => { const a = t * TURN; return [Math.cos(a) * HORSE, .74 + Math.sin(t * 2.4) * .05, -Math.sin(a) * HORSE + .02]; }, sec: 12, size: .56
  },
  ferriswheel: {
    parts: {
      wheel(k) {
        [-.3, .3].forEach((z) => { k.push([0, 0, z]).ring(WHEEL, .055, ROSE, { n: 48 }).ring(WHEEL * .62, .035, '#F9A9BE', { n: 36 }); round(CABINS, (a) => k.stick([0, 0, 0], [Math.cos(a) * WHEEL, Math.sin(a) * WHEEL, 0], .035, SNOW, { n: 6 })); round(16, (a, i) => k.ball(.055, [SHINE, '#F9C6DE', '#BFE0F5'][i % 3], { p: [Math.cos(a + .2) * WHEEL, Math.sin(a + .2) * WHEEL, z > 0 ? .06 : -.06], n: 7, m: 5, bucket: 'glow' })); k.pop(); });
        round(CABINS, (a) => k.stick([Math.cos(a) * WHEEL, Math.sin(a) * WHEEL, -.32], [Math.cos(a) * WHEEL, Math.sin(a) * WHEEL, .32], .035, DEEP)); k.cyl(.3, .3, .76, GOLD, { r: [HALF, 0, 0], n: 16, ...C }).sheet(starPts(.24), SNOW, { t: .04, p: [0, 0, .4], wobble: 0 });
      },
      c0: cabin(SKY), c1: cabin(GOLD), c2: cabin('#F39BB8'), c3: cabin('#7CC25A')
    },
    at(t, put) { put('wheel', 0, AXLE, 0, 0, -t * SPIN); for (let i = 0; i < CABINS; i++) put(`c${i % 4}`, ...cabinAt(t, i), 0, 0, Math.sin(t * 1.4 + i) * .04); },
    /* 가장 아래에 온 칸에 타요 */
    pick: (t) => { let best = 0, low = 99; for (let i = 0; i < CABINS; i++) { const [, y] = cabinAt(t + .7, i); if (y < low) { low = y; best = i; } } return best; },
    seat: (t, up, i = 0) => { const [x, y] = cabinAt(t, i); return [x, y - .86, .06]; }, sec: TAU / SPIN, size: .42, view: .4
  },
  goldcone: { parts: { star: (k) => k.sheet(starPts(.13, .4), SHINE, { t: .04, bucket: 'glow', wobble: 0 }) }, at(t, put) { for (let i = 0; i < 4; i++) { const a = t * .5 + i * HALF; put('star', Math.cos(a) * .95, 1.75 + Math.sin(t * 1.3 + i * 1.7) * .45, Math.sin(a) * .95, 0, Math.sin(t + i) * .5); } } },
  trainset: {
    parts: {
      engine(k) { wheels(k); k.box(.24, .05, .13, ROSE, { p: [0, .085, 0], ...C }).cyl(.055, .055, .15, ROSE, { p: [.04, .15, 0], r: [0, 0, HALF], n: 10, ...C }).box(.09, .17, .13, SKY, { p: [-.075, .19, 0], ...C }).box(.12, .025, .16, GOLD, { p: [-.075, .285, 0] }).cyl(.03, .02, .08, INK, { p: [.075, .23, 0], n: 8 }).ball(.022, SHINE, { p: [.125, .15, 0], n: 7, m: 5, bucket: 'glow' }); },
      car(k) { wheels(k); k.box(.2, .11, .13, GOLD, { p: [0, .12, 0], ...C }); [[-.05, 0], [.05, .02], [0, -.02]].forEach(([x, z], i) => k.ball(.045, ['#EC5448', '#F9A13B', '#7CC25A'][i], { p: [x, .19, z], n: 7, m: 5 })); },
      last(k) { wheels(k); k.box(.2, .15, .13, '#7CC25A', { p: [0, .14, 0], ...C }).box(.23, .025, .16, SNOW, { p: [0, .225, 0] }); [-.05, .05].forEach((x) => k.box(.05, .06, .135, '#CFE8F6', { p: [x, .15, 0] })); }
    },
    at(t, put) { ['engine', 'car', 'last'].forEach((p, i) => put(p, ...railAt(-t * .7 + i * .34))); }
  }
};
/* 사진과 미리보기에는 움직이는 조각도 처음 자리에 같이 그려요 */
export function still(k, id) { const m = MOVE[id]; if (m) m.at(0, (part, x, y, z, ry = 0, tilt = 0, rx = 0) => { if (!m.parts[part]) return; k.push([x, y, z], [rx, ry, tilt]); m.parts[part](k); k.pop(); }); }
