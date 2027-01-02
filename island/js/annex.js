/* 이층집 다음에 하나씩 늘리는 방: 지하 비밀방(b), 옥상 정원(r), 유리 온실(g). 이름과 값은 data.js의 HOME.rooms.
   옥상과 온실에서는 바깥의 진짜 날씨와 밤낮이 보여요 (weather.js의 skyNow) */
import * as THREE from 'three';
import { Kit, rect, circle, starPts, arch, seeded, SNOW as PILE } from '../../js/paper.js';
import { PAPER } from '../../js/config.js';
import { bulbLine } from '../../js/world.js';
import { Snowfall } from '../../js/actors.js';
import { HOME } from './data.js';
import { meteors } from './weather.js';
import { floorArt } from './surfaces.js';
import { flowerKit } from './furniture5.js';

const HALF = Math.PI / 2, TAU = Math.PI * 2, SNOW = '#FFFDF6', GLOW = '#FFE27A', few = matchMedia('(pointer: coarse)').matches, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mix = (a, b, q) => `#${new THREE.Color(a).lerp(new THREE.Color(b), q).getHexString()}`;
/* 지하 비밀방의 문, 옥상 사다리, 온실 문 앞은 비워 둬요: [벽(-1 왼쪽, 1 계단 옆), 가운데 z, 폭, 앞으로 비우는 거리] */
export const GATES = { b: { z: -2.35, w: 1.1, on: '' }, g: { z: 1.35, w: 1.6, on: '' }, r: { z: .35, w: .9, on: '2' } };
/* 이 층에 있는 문들: [방, 문 가운데 x, z] */
export function gatesOf(data, part, room, stairW) { return Object.keys(GATES).filter((p) => data[p] && GATES[p].on === part).map((p) => ({ part: p, side: p === 'b' ? 1 : -1, x: p === 'b' ? room.w / 2 - stairW : -room.w / 2, ...GATES[p] })); }
export const blocked = (gates, x, z) => gates.some((g) => Math.abs(z - g.z) < g.w / 2 + .05 && (g.side > 0 ? x > g.x - .95 : x < g.x + .95));

/* ---------- 문 ---------- */
export function drawGate(k, g) {
  if (g.part === 'b') {
    /* 계단 밑의 작은 비밀 문 */
    k.push([g.x - .0, 0, g.z], [0, -HALF, 0]); k.sheet(arch(1.16, 1.72, 18), '#6B4A32', { t: .07, p: [0, 0, .01], bucket: 'kraft' }).sheet(arch(.94, 1.56, 18), '#8E6BD0', { t: .07, p: [0, .03, .05], bucket: 'crayon' }); [-.24, 0, .24].forEach((x) => k.box(.02, x ? 1.26 : 1.44, .02, '#7453B8', { p: [x, x ? .68 : .77, .1] })); [.42, 1.08].forEach((y) => k.box(.78, .07, .03, '#F2C552', { p: [0, y, .11] }));
    k.sheet(starPts(.15), GLOW, { t: .04, p: [0, 1.24, .11], bucket: 'glow', wobble: 0 }).ball(.055, '#F2C552', { p: [.32, .76, .13], n: 9, m: 7 }); k.cyl(.06, .08, .16, '#F2A33C', { p: [-.74, 1.3, .1], n: 9, bucket: 'glow' }).box(.05, .05, .16, '#5B4636', { p: [-.74, 1.42, .04] }); k.sheet(rect(1, .44, 0, -.22), '#8E6BD0', { t: .03, p: [0, .02, .36], r: [-HALF, 0, 0], wobble: 0 }); k.pop();
  } else if (g.part === 'g') {
    /* 온실로 가는 유리 문: 초록빛이 비쳐요 */
    k.push([g.x + .0, 0, g.z], [0, HALF, 0]); k.sheet(arch(1.72, 2.5, 22), SNOW, { t: .09, p: [0, 0, .01] }).sheet(arch(1.48, 2.36, 22), '#BFEBCB', { t: .07, p: [0, .02, .04], bucket: 'glow', wobble: 0 }); [[-.5, .9, '#6FBF6A'], [-.16, .62, '#8FD27A'], [.2, 1.02, '#5DB56B'], [.52, .72, '#8FD27A']].forEach(([x, h, c]) => k.sheet([[-.13, 0], [.13, 0], [.2, h * .5], [0, h], [-.2, h * .5]], c, { t: .02, p: [x, .04, .1], bucket: 'glow', wobble: 0 }));
    k.box(.08, 2.3, .05, SNOW, { p: [0, 1.16, .14] }); [.72, 1.5].forEach((y) => k.box(1.46, .06, .05, SNOW, { p: [0, y, .14] })); [-1, 1].forEach((q) => k.ball(.05, '#F2C552', { p: [q * .12, 1.08, .2], n: 8, m: 6 })); k.sheet(rect(1.5, .5, 0, -.25), '#7CCB6A', { t: .03, p: [0, .02, .4], r: [-HALF, 0, 0], wobble: 0 }).sheet(rect(1.32, .36, 0, -.18), '#A5D67A', { t: .03, p: [0, .03, .4], r: [-HALF, 0, 0], wobble: 0 });
    [[-.95, 2.05], [.95, 2.05]].forEach(([x, y], i) => { for (let j = 0; j < 5; j++) k.ball(.1 - j * .009, j % 2 ? '#6FBF6A' : '#5DB56B', { p: [x + Math.sin(j * 1.4 + i) * .06, y - j * .2, .1], n: 7, m: 5 }); k.ball(.07, PAPER.pink, { p: [x + .03, y - .3, .17], n: 7, m: 5 }); }); k.pop();
  } else {
    /* 옥상으로 올라가는 사다리와 하늘이 보이는 구멍 */
    k.push([g.x + .0, 0, g.z], [0, HALF, 0]); k.sheet(rect(1.1, .74), '#A9764A', { t: .07, p: [0, 2.62, .01], bucket: 'kraft' }).sheet(rect(.92, .56), '#A9D8F2', { t: .05, p: [0, 2.71, .05], bucket: 'glow', wobble: 0 }).sheet(circle(.11, 14), SNOW, { t: .02, p: [-.16, 2.96, .09], bucket: 'glow' }).sheet(circle(.15, 14), SNOW, { t: .02, p: [0, 2.98, .09], bucket: 'glow' }).sheet(circle(.1, 14), SNOW, { t: .02, p: [.16, 2.95, .09], bucket: 'glow' });
    [-1, 1].forEach((q) => k.stick([q * .27, 0, .82], [q * .27, 3.02, .12], .045, '#D9AC73', { n: 7 })); for (let i = 0; i < 8; i++) { const y = .3 + i * .35, z = .82 - y / 3.02 * .7; k.stick([-.3, y, z], [.3, y, z], .035, '#C98A4B', { n: 6 }); } k.pop();
  }
}

/* ---------- 바깥 풍경 ---------- */
/* air: skyNow()에 pile(쌓인 눈)을 더한 것 · high: 옥상이라 마을이 내려다보여요 */
function outside(k, air, back, high) {
  const wet = air.sky !== 'sunny', snow = air.sky === 'snow' || air.pile > .5, n = air.night, z = back - 5.4, W = 50, rnd = seeded(7), G = { bucket: 'glow', wobble: 0, t: .03 };
  const sky = n ? (wet ? ['#39426F', '#6A6F9C'] : ['#1E2A60', '#56609F']) : air.sky === 'snow' ? ['#B5CDE2', '#E6EEF4'] : air.sky === 'rain' ? ['#8FA6BC', '#CCD7DD'] : wet ? ['#A6C3D8', '#DCE7EC'] : ['#7FC4EE', '#DDF1FA'];
  const tone = (c, green) => { let q = c; if (snow && green) q = mix(q, '#F2F7FB', .72); if (n) q = mix(q, '#25305F', .62); else if (wet) q = mix(q, '#B9C6CF', .32); return q; }, lay = (pts, c, dz, o) => k.sheet(pts, c, { ...G, p: [0, 0, z + dz], edge: c, ...o });
  const wave = (y, a, f, q, low = -9) => { const pts = [[-W / 2, low], [W / 2, low]]; for (let x = W / 2; x >= -W / 2 - .01; x -= W / 60) pts.push([x, y + Math.sin(x * f + q) * a + Math.sin(x * f * 2.3 + q * 2) * a * .4]); return pts; };
  lay(rect(W, 24, 0, -9), sky[0], 0); [[4.9, .25], [4, .5], [3.1, .75], [2.3, 1]].forEach(([y, q], i) => lay(wave(y + (high ? 0 : .5), .16, .32, i * 2.1), mix(sky[0], sky[1], q), .06 + i * .05));
  if (!wet) { const x = n ? 5.2 : -5.4, y = high ? 4.9 : 5.3; if (n) { const c = []; for (let i = 0; i <= 26; i++) { const a = -2.35 + i / 26 * 4.2; c.push([Math.cos(a) * .74, Math.sin(a) * .74]); } for (let i = 26; i >= 0; i--) { const a = -2.0 + i / 26 * 3.5; c.push([Math.cos(a) * .6 - .26, Math.sin(a) * .6 + .12]); } k.sheet(c, '#FFEFB0', { ...G, p: [x, y, z + .32] }); } else { for (let i = 0; i < 12; i++) k.sheet([[-.13, .84], [.13, .84], [0, 1.2]], '#FFE08A', { ...G, p: [x, y, z + .3], r: [0, 0, i / 12 * TAU] }); k.sheet(circle(.74, 30), '#FFD45E', { ...G, p: [x, y, z + .34] }); } }
  if (air.rainbow) ['#F0746A', '#F9A95C', '#FFDD6B', '#8FD27A', '#6FBCEB', '#B08BE0'].forEach((c, i) => { const r = 7.4 - i * .3, pts = []; for (let j = 0; j <= 30; j++) { const a = j / 30 * Math.PI; pts.push([Math.cos(a) * r, Math.sin(a) * r * .72]); } for (let j = 30; j >= 0; j--) { const a = j / 30 * Math.PI; pts.push([Math.cos(a) * (r - .3), Math.sin(a) * (r - .3) * .72]); } lay(pts, c, .34 + i * .01); });
  const H = high ? 0 : .95; lay(wave(1.62 + H, .02, .6, 0), tone('#6FB7E0'), .42); lay(wave(1.34 + H, .05, 1.5, 1), tone('#8CCBEC'), .47); [[-9, 1.05], [3.5, .8], [10.5, 1.2]].forEach(([x, s]) => k.sheet([[-1.5 * s, 0], [1.5 * s, 0], [.8 * s, .5 * s], [.1 * s, .78 * s], [-.7 * s, .42 * s]], tone('#7FB49A', 1), { ...G, p: [x, 1.52 + H, z + .45] }));
  const tree = (x, y, s, dz, c, pine) => { k.sheet(rect(.14 * s, .4 * s), tone('#8C5E3C'), { ...G, p: [x, y - .3 * s, z + dz] }); if (pine) [0, .42, .8].forEach((h, i) => k.sheet([[-.5 + i * .1, 0], [.5 - i * .1, 0], [0, .72]].map(([a, b]) => [a * s, b * s]), tone(c, 1), { ...G, p: [x, y + h * s, z + dz + .02 + i * .01] })); else [[-.28, .2, .34], [.28, .2, .34], [0, .46, .42]].forEach(([a, b, r]) => k.sheet(circle(r * s, 16), tone(c, 1), { ...G, p: [x + a * s, y + b * s, z + dz + .02] })); };
  lay(wave(.95 + H * .9, .22, .38, 2.2), tone('#8FCF9A', 1), .55); for (let i = 0; i < 16; i++) tree(-13 + i * 1.72 + rnd() * .7, .98 + H * .9 + rnd() * .22, .62 + rnd() * .3, .62, ['#5FAE74', '#6FBF6A', '#4F9E6C'][i % 3], i % 3 === 0);
  if (high) {
    /* 내려다보이는 마을: 지붕과 창문 불빛, 나무 꼭대기 */
    lay(wave(.3, .16, .5, .6), tone('#7CC387', 1), .8); const roofs = ['#E8685C', '#5E9FDB', '#F2A33C', '#4FB38A', '#A98BE0', '#F39BB8', '#F7D25C'];
    for (let i = 0; i < 8; i++) { const x = -11.6 + i * 3.3 + rnd() * .9, y = -.1 + rnd() * .34, s = .9 + rnd() * .35; k.sheet(rect(1.1 * s, .7 * s), tone('#FFF4E2'), { ...G, p: [x, y, z + 1] }).sheet([[-.76 * s, 0], [.76 * s, 0], [.46 * s, .5 * s], [-.46 * s, .5 * s]], tone(snow ? mix(roofs[i % 7], '#FFFFFF', .6) : roofs[i % 7]), { ...G, p: [x, y + .66 * s, z + 1.05] }).sheet(rect(.24 * s, .26 * s), n ? '#FFE08A' : tone('#8CC7E8'), { ...G, p: [x - .22 * s, y + .28 * s, z + 1.06] }).sheet(rect(.24 * s, .26 * s), n ? '#FFD36B' : tone('#8CC7E8'), { ...G, p: [x + .24 * s, y + .28 * s, z + 1.06] }); }
    lay(wave(-.35, .2, .7, 3), tone('#62B06C', 1), 1.5); for (let i = 0; i < 13; i++) tree(-12 + i * 2 + rnd() * .8, -.3 + rnd() * .3, .95 + rnd() * .4, 1.6, ['#4FA062', '#5DB56B', '#7CC25A'][i % 3], i % 4 === 1);
    lay(rect(W, 8, 0, -9), tone('#57A463', 1), 2.2);
  } else {
    /* 온실 밖 뒤뜰: 풀밭, 나무 울타리, 키 큰 나무 */
    const g = tone('#8FCB72', 1); k.sheet(rect(W, 5.2, 0, 0), g, { ...G, p: [0, -.08, back - .1], r: [-HALF, 0, 0], edge: g }); lay(wave(.72, .14, .5, 1.4), tone('#7CC387', 1), 1.2); for (let i = 0; i < 9; i++) tree(-11.5 + i * 2.9 + rnd(), .55 + rnd() * .1, 1.7 + rnd() * .7, 2.2, ['#5DB56B', '#4FA062', '#7CC25A'][i % 3], i % 3 === 2);
    const w = tone('#F3E3C8'); for (let i = 0; i < 46; i++) k.sheet([[-.13, 0], [.13, 0], [.13, .62], [0, .78], [-.13, .62]], w, { ...G, p: [-13 + i * .58, 0, back - 2.1] }); [.2, .5].forEach((y) => k.box(28, .07, .03, w, { p: [0, y, back - 2.14], bucket: 'glow' }));
    for (let i = 0; i < 22; i++) { const x = -10 + i * .95 + rnd() * .5, c = tone([PAPER.pink, PAPER.yellow, '#FFFDF6', '#A98BE0'][i % 4]); if (!snow) k.sheet(circle(.1, 8), c, { ...G, p: [x, .3 + rnd() * .1, back - 1.9 + rnd() * .5] }).sheet(rect(.03, .3), tone('#5DB56B'), { ...G, p: [x, 0, back - 1.94] }); }
  }
  return sky;
}
const CLOUD = [[-.62, 0, .4], [-.12, .2, .56], [.44, .06, .44], [.9, -.05, .28]];
/* 떠가는 구름 (rooms.js의 movers가 움직여요) */
function clouds(air, back, high) {
  const wet = air.sky !== 'sunny', c = air.night ? (wet ? '#7C83AE' : '#4B5793') : wet ? '#EDF1F4' : SNOW, list = (wet ? [[0, 4.7, 1.5], [7, 4.2, 1.2], [14, 5, 1.7], [20, 4.4, 1.3], [26, 4.8, 1.5]] : [[3, 4.5, 1], [13, 4.9, .8], [23, 4.2, 1.1]]);
  const parts = Object.fromEntries(list.map(([, , s], i) => [`c${i}`, (k) => CLOUD.forEach(([x, y, r]) => k.sheet(circle(r * s, 20), c, { t: .05, p: [x * s, y * s, 0], bucket: 'glow', edge: c, wobble: 0 }))]));
  return { parts, at: (t, put) => list.forEach(([x, y], i) => put(`c${i}`, ((x + t * .16 * (1 + i * .12)) % 30) - 15, y + (high ? 0 : .5), back - 4.9 + i * .03)) };
}
/* 바깥빛: [하늘빛, 세기, 햇빛, 세기] */
const LIGHT = { day: ['#FFFFFF', 2.15, '#FFF1D2', 1.85], cloudy: ['#EEF3F8', 2, '#F2EFE8', 1.1], rain: ['#D5E0EA', 1.75, '#DCE6EE', .8], snow: ['#F2F7FF', 2.1, '#FFF9EE', 1.15], night: ['#A9ACEC', 1.45, '#FFD9B0', .95], dark: ['#989FCC', 1.3, '#EFD3B8', .7] };
export const lightOf = (air, glass) => { const l = LIGHT[air.night ? (air.sky === 'sunny' ? 'night' : 'dark') : air.sky === 'sunny' ? 'day' : air.sky] || LIGHT.day; return air.night && glass ? ['#D8CDE8', 1.5, '#FFD9A0', 1.05] : l; };

/* 온실에 철마다 피는 꽃 */
const BEDS = { spring: ['tulip', 'yellowtulip', 'pinkdaisy', 'stripetulip', 'purpletulip', 'daisy'], summer: ['daisy', 'bluedaisy', 'orangecosmos', 'sunsetcosmos', 'bluetulip', 'yellowtulip'], autumn: ['cosmos', 'orangecosmos', 'violetdaisy', 'sunsetcosmos', 'purpletulip', 'pinkdaisy'], winter: ['tulip', 'daisy', 'stripetulip', 'pinkdaisy', 'bluedaisy', 'yellowtulip'] };

/* ---------- 세 방 ---------- */
export function buildAnnex(part, { k, c, room, moving, glass, air, plan, hung }) {
  const w = room.w, d = room.d, back = -d / 2, floor = HOME.floor[plan.floor];
  if (part === 'b') {
    /* 천장을 지나가는 물길과 매단 등, 풀잎이 보이는 낮은 창 */
    k.stick([-w / 2, 3.12, back + .22], [w / 2 - 1.4, 3.12, back + .22], .085, '#9AA3B8', { n: 10 }); [-3.4, -.6, 2.2].forEach((x) => k.cyl(.13, .13, .12, '#7C86A0', { p: [x, 3.12, back + .22], r: [0, 0, HALF], n: 10 })); k.stick([-w / 2 + .22, 3.12, back + .2], [-w / 2 + .22, 0, back + .2], .085, '#9AA3B8', { n: 10 }).ring(.15, .035, '#E8685C', { p: [-w / 2 + .22, 1.5, back + .32], n: 14 });
    [[-2.3], [1.3]].filter(([x]) => !hung.some((q) => Math.abs(q[1] - x) < 1.3)).forEach(([x], j) => { k.sheet(rect(1.24, .56), '#A9764A', { t: .08, p: [x, 2.34, back + .02], bucket: 'kraft' }).sheet(rect(1.08, .42), air.night ? '#2F3B78' : '#BFE3F5', { t: .05, p: [x, 2.41, back + .07], bucket: 'glow', wobble: 0 }); for (let i = 0; i < 8; i++) k.sheet([[-.035, 0], [.035, 0], [(i % 3 - 1) * .04, .15 + (i * 5 % 4) * .035]], air.night ? '#3F7A62' : '#6FBF6A', { t: .02, p: [x - .46 + i * .13, 2.42, back + .12], bucket: 'glow', wobble: 0 }); k.box(.04, .42, .04, '#A9764A', { p: [x, 2.62, back + .14] }); if (j) k.sheet(circle(.06, 10), PAPER.red, { t: .02, p: [x + .28, 2.6, back + .13], bucket: 'glow' }); });
    /* 비밀 스위치: 계단 옆면에 달린 커다란 지렛대 */
    const sx = w / 2 - 1.3; k.push([sx - .01, 1.02, -1.75], [0, -HALF, 0]); k.box(.44, .62, .07, '#5B6070', { bucket: 'crayon' }).sheet(rect(.36, .18), '#FFF3B8', { t: .02, p: [0, .33, .04], wobble: 0 }).sheet(starPts(.07), '#F2A33C', { t: .03, p: [0, .42, .06], wobble: 0 }).box(.08, .34, .05, '#3B3F52', { p: [0, -.06, .05] }).stick([0, -.06, .06], [0, room.dark ? -.28 : .16, .26], .03, '#D5D9E3', { n: 7 }).ball(.07, PAPER.red, { p: [0, room.dark ? -.28 : .16, .28], n: 10, m: 8 }); k.pop();
    room.spots.push({ glow: true, x: sx - .45, z: -1.75, h: 1.7, r: 1.15, label: room.dark ? '불 켜기' : '비밀 스위치 내리기' });
    if (room.dark) {
      /* 불을 끄면 보이는 야광 그림들 */
      const rnd = seeded(19), G = { t: .012, bucket: 'glow', wobble: 0 }, C = ['#C9FFB0', '#A8FFE0', '#FFF6A0', '#FFC9F0'], z = back + .13; for (let i = 0; i < 50; i++) { const r = .035 + rnd() * .07, x = (rnd() - .5) * (w - .5), y = .5 + rnd() * 2.5; if (y > 2.15 && [-2.3, 1.3].some((q) => Math.abs(q - x) < .8)) continue; k.sheet(i % 3 ? starPts(r * 1.5) : circle(r * .6, 8), C[i % 4], { ...G, p: [x, y, z], r: [0, 0, rnd()] }); } [-1, 1].forEach((q) => { for (let i = 0; i < 16; i++) k.sheet(starPts(.05 + rnd() * .09), C[i % 4], { ...G, p: [q * (w / 2 - .07), .6 + rnd() * 2.3, (rnd() - .5) * (d - .8)], r: [0, -q * HALF, 0] }); });
      k.push([-.4, 1.75, z + .02]); k.sheet(circle(.4, 26), '#FFF6A0', G).sheet(circle(.1, 12), '#D9D070', { ...G, p: [-.12, .12, .02] }).sheet(circle(.07, 12), '#D9D070', { ...G, p: [.14, -.1, .02] }); k.ring(.62, .022, '#A8FFE0', { s: [1, .3, 1], r: [0, 0, .3], n: 30, bucket: 'glow' }); k.pop(); k.push([-3.1, 1.55, z + .02], [0, 0, -.5]); k.sheet([[-.16, -.3], [.16, -.3], [.18, .2], [0, .56], [-.18, .2]], '#A8FFE0', G).sheet([[-.16, -.3], [-.34, -.48], [-.17, .02]], '#FFC9F0', G).sheet([[.16, -.3], [.34, -.48], [.17, .02]], '#FFC9F0', G).sheet(circle(.08, 14), '#FFF6A0', { ...G, p: [0, .12, .02] }).sheet([[-.1, -.32], [.1, -.32], [0, -.66]], '#FFD36B', G); k.pop();
      [[1.5, 1.5], [1.86, 1.72], [2.28, 1.6], [2.66, 1.85], [3.06, 1.7]].forEach(([x, y], i, a) => { k.sheet(starPts(.11), '#FFF6A0', { ...G, p: [x, y, z + .02] }); if (i) k.stick([...a[i - 1], z + .01], [x, y, z + .01], .012, '#A8FFE0', { n: 4, bucket: 'glow' }); }); for (let i = 0; i < 7; i++) k.sheet(circle(.1, 12).map(([a, b]) => [a * .75, b * 1.25]), C[i % 4], { ...G, p: [-3.4 + i * .95, .02, 1.5 + (i % 2) * .34], r: [-HALF, 0, .35] });
    }
    return;
  }
  const sky = outside(k, air, back, part === 'r'); room.scene.background.set(part === 'r' ? mix(air.night ? '#1F3550' : '#57A463', sky[1], .12) : mix('#8FCB72', air.night ? '#25305F' : sky[1], air.night ? .7 : .2)); moving.push({ m: clouds(air, back, part === 'r'), x: 0, z: 0, ry: 0 }); const snow = air.sky === 'snow' || air.pile > .5;
  if (part === 'g') {
    k.box(w + .5, .5, d + .5, '#C99A62', { p: [0, -.32, 0], bucket: 'kraft' }); floorArt(k, floor, w, d); const F = '#FFFDF6', top = 3.35, post = (x, z, h = top) => k.box(.1, h, .1, F, { p: [x, h / 2, z] }), T = { bucket: 'crayon' };
    /* 벽돌 아랫단과 하얀 창살, 유리. 지붕은 둥근 박공 */
    k.box(w + .2, .46, .2, '#D98A74', { p: [0, .23, back - .04], ...T }); [-1, 1].forEach((q) => k.box(.2, .46, d, '#D07F6A', { p: [q * (w / 2 + .04), .23, 0], ...T })); for (let i = 0; i < Math.round(w / .6); i++) k.box(.5, .03, .03, '#E9B6A2', { p: [-w / 2 + .3 + i * .6, .16 + (i % 2) * .15, back + .07] });
    const n = Math.round(w / 1.25); for (let i = 0; i <= n; i++) post(-w / 2 + i * w / n, back); [.5, 1.95, top].forEach((y) => k.box(w + .1, .09, .11, F, { p: [0, y, back] })); const gable = []; for (let i = 0; i <= 18; i++) { const a = i / 18 * Math.PI; gable.push([-Math.cos(a) * w / 2, top + Math.sin(a) * 1.25]); } gable.forEach((p, i) => { if (i) k.stick([...gable[i - 1], back], [...p, back], .05, F, { n: 6 }); }); [3, 6, 9, 12, 15].forEach((i) => k.stick([gable[i][0], top, back], [...gable[i], back], .035, F, { n: 5 }));
    [-1, 1].forEach((q) => { const m = 5; for (let i = 1; i <= m; i++) post(q * (w / 2 + .03), back + i * d / m); [.5, 1.95, top].forEach((y) => k.box(.11, .09, d, F, { p: [q * (w / 2 + .03), y, 0] })); for (let i = 1; i < 3; i++) { const z = back + i * .8, a = Math.PI * .2, e = [-Math.cos(a) * w / 2 * -q, top + Math.sin(a) * 1.25]; k.stick([q * w / 2, top, z], [e[0], e[1], back + i * .25], .03, F, { n: 5 }); } });
    for (let i = 0; i < n; i++) { const x = -w / 2 + (i + .5) * w / n; glass.push([w / n - .1, 1.38, x, 1.22, back + .02, 0, 0, 0], [w / n - .1, 1.3, x, 2.65, back + .02, 0, 0, 0], ...(i % 2 ? [] : [[.16, 1.1, x - .2, 1.25, back + .05, 0, 0, 1]])); } [-1, 1].forEach((q) => { for (let i = 0; i < 5; i++) glass.push([d / 5 - .1, 2.75, q * (w / 2 + .03), 1.9, back + (i + .5) * d / 5, 0, HALF, 0]); });
    /* 뒤쪽 화단: 철마다 다른 꽃 */
    const bed = { spring: [PAPER.pink, '#FFFDF6', '#F7D25C'], summer: ['#F2A33C', '#E8685C', '#F7D25C'], autumn: ['#C98BE0', '#F2913C', '#F9C6DE'], winter: ['#E8485A', '#FFFDF6', '#F9C6DE'] }[air.season] || [PAPER.pink, '#FFFDF6', '#F7D25C'], rnd = seeded(31), bz = back + .5, kinds = BEDS[air.season] || BEDS.spring;
    /* 꽃송이와 덩굴. 벽과 지붕의 꽃은 가구를 가리거나 걸리지 않게 유리에 바짝 붙여요 */
    const posy = (x, y, z, r, c, o) => { k.push([x, y, z], [0, o || 0, 0]); for (let j = 0; j < 5; j++) { const a = j / 5 * TAU + x; k.sheet(circle(r * .55, 7, Math.cos(a) * r * .62, Math.sin(a) * r * .62), c, { t: .03, wobble: 0 }); } k.ball(r * .34, GLOW, { p: [0, 0, .02], n: 6, m: 4 }); k.pop(); }, leafy = (x, y, z, s, j) => k.ball(s, j % 2 ? '#6FBF6A' : '#5DB56B', { p: [x, y, z], s: [1.25, .8, .6], n: 7, m: 5 });
    /* 뒷줄: 한 단 높은 꽃밭 */
    k.box(w - .5, .62, .3, '#A96A3F', { p: [0, .31, back + .22], bucket: 'kraft' }); for (let i = 0; i < 24; i++) { k.push([-w / 2 + .5 + i * (w - 1) / 23, .6, back + .24 + (i % 2) * .08], [0, (rnd() - .5) * .5, 0]); flowerKit(k, kinds[(i * 5 + (i >> 2)) % kinds.length], .95 + rnd() * .4, .42 + rnd() * .2); k.pop(); }
    /* 앞줄 끝에서 흘러내리는 작은 꽃 */
    for (let i = 0; i < 30; i++) { const x = -w / 2 + .42 + i * (w - .84) / 29, y = .3 - (i * 7 % 4) * .055; leafy(x, y + .03, bz + .34, .06, i); if (i % 2) posy(x + .04, y, bz + .385, .06, bed[i % 3]); }
    /* 지붕의 둥근 꽃 아치 */
    for (let i = 0; i <= 44; i++) { const a = i / 44 * Math.PI, x = -Math.cos(a) * (w / 2 - .06), y = top + Math.sin(a) * 1.19; leafy(x, y, back + .09, .11 + rnd() * .04, i); if (i % 2) posy(x, y - .02, back + .17, .1 + rnd() * .035, bed[(i >> 1) % 3]); }
    /* 옆 유리를 타고 늘어진 꽃 덩굴. 벽 앞의 가구 위쪽에만 있어요 */
    [-1, 1].forEach((q) => { for (let i = 0; i < 9; i++) { const z = back + .75 + i * (d - 1.5) / 8, n = 3 + (i * 5 % 4); for (let j = 0; j < n; j++) { const y = top - .08 - j * .2, zz = z + Math.sin(j * 1.3 + i) * .06; leafy(q * (w / 2 - .06), y, zz, .085, j + i); if ((j + i) % 2 === 0) posy(q * (w / 2 - .12), y - .05, zz + .03, .085, bed[(i + j) % 3], -q * .8); } } }); k.box(w - .5, .34, .66, '#B97A4B', { p: [0, .17, bz], bucket: 'kraft' }).box(w - .66, .06, .5, '#6B4630', { p: [0, .35, bz] }); c.box(0, bz, w / 2 - .2, .36);
    for (let i = 0; i < 26; i++) { const x = -w / 2 + .55 + i * (w - 1.1) / 25, h = .28 + rnd() * .34, z = bz + (rnd() - .5) * .3, col = bed[i % 3]; k.stick([x, .36, z], [x + (rnd() - .5) * .08, .36 + h, z], .014, '#5DB56B', { n: 4 }); [-.7, .7].forEach((a) => k.sheet([[-.05, 0], [.05, 0], [0, .24]], i % 2 ? '#6FBF6A' : '#5DB56B', { t: .03, p: [x, .38, z], r: [0, 0, a], wobble: 0 })); for (let j = 0; j < 5; j++) { const a = j / 5 * TAU; k.ball(.055, col, { p: [x + Math.cos(a) * .07, .38 + h + Math.sin(a) * .07, z + .03], n: 6, m: 5 }); } k.ball(.045, '#FFE27A', { p: [x, .38 + h, z + .07], n: 6, m: 5 }); }
    /* 매달린 화분과 알전구 */
    [-3.4, 0, 3.4].forEach((x, i) => { for (let j = 0; j < 9; j++) { const a = j / 9 * TAU; posy(x + Math.cos(a) * .22, 2.9 + (j % 3) * .07, back + .37 + Math.sin(a) * .16, .085, bed[(i + j) % 3]); if (j % 3 === 0) posy(x + Math.cos(a) * .24, 2.6 - (j % 2) * .12, back + .42 + Math.sin(a) * .18, .07, bed[(i + j + 1) % 3]); } k.stick([x, top, back + .35], [x, 2.84, back + .35], .012, '#B98A55', { n: 4 }).cyl(.24, .15, .22, ['#E8A070', '#8FC4EE', '#F7D25C'][i], { p: [x, 2.72, back + .35], n: 12 }); for (let j = 0; j < 9; j++) { const a = j / 9 * TAU; k.sheet([[-.05, 0], [.05, 0], [.06, -.3], [0, -.5], [-.06, -.3]], j % 2 ? '#6FBF6A' : '#8FD27A', { t: .02, p: [x + Math.cos(a) * .22, 2.84, back + .35 + Math.sin(a) * .2], r: [0, 0, Math.cos(a) * .4], wobble: 0 }); } });
    bulbLine(k, [-w / 2, top - .05, back + .2], [0, top - .05, back + .2], 10, .28); bulbLine(k, [0, top - .05, back + .2], [w / 2, top - .05, back + .2], 10, .28);
    room.spots.push({ bloom: true, x: 1.1, z: back + .95, h: 1.2, r: 1.7, label: '꽃 꺾기' });
    /* 살랑살랑 떨어지는 꽃잎과 나비 두 마리 */
    if (!still) moving.push({ x: 0, z: 0, ry: 0, m: { parts: { a: (q) => q.sheet([[0, -.07], [.055, 0], [0, .08], [-.055, 0]], bed[0], { t: .012, wobble: 0 }), b: (q) => q.sheet([[0, -.06], [.05, 0], [0, .07], [-.05, 0]], bed[2], { t: .012, wobble: 0 }), wing: (q) => q.sheet([[0, -.04], [.1, -.1], [.15, 0], [.14, .12], [.05, .1], [0, .04]], '#8FC7F2', { t: .012, wobble: 0 }).sheet(circle(.025, 7, .09, .04), SNOW, { t: .018, wobble: 0 }), wing2: (q) => q.sheet([[0, -.04], [.1, -.1], [.15, 0], [.14, .12], [.05, .1], [0, .04]], '#FFD65C', { t: .012, wobble: 0 }).sheet(circle(.025, 7, .09, .04), SNOW, { t: .018, wobble: 0 }) }, at(t, put) {
      for (let i = 0; i < 9; i++) { const u = (t * .07 + i / 9) % 1, x = -w / 2 + .7 + (i * 3.7 % (w - 1.4)); put(i % 2 ? 'a' : 'b', x + Math.sin(t * .8 + i) * .35, 3.5 - u * 3.4, back + .5 + (i * 1.9 % 1.6), t * .9 + i, Math.sin(t * 1.3 + i) * .9); }
      [['wing', 0, 1.9], ['wing2', 2.6, 1.5]].forEach(([p, o, y]) => { const x = Math.sin(t * .31 + o) * (w / 2 - 1.2), yy = y + Math.sin(t * .9 + o) * .35, z = back + 1 + Math.sin(t * .47 + o) * .5, f = .35 + Math.abs(Math.sin(t * 9 + o)) * .95; put(p, x, yy, z, -f); put(p, x, yy, z, Math.PI + f); });
    } } });
    k.sheet(rect(1.7, .8, 0, -.4), '#4F9E6C', { t: .03, p: [0, .02, d / 2 - .5], r: [-HALF, 0, 0] }).sheet(rect(1.5, .6, 0, -.3), '#7CCB6A', { t: .03, p: [0, .035, d / 2 - .5], r: [-HALF, 0, 0] }).sheet([[-.25, .06], [.25, .06], [0, -.2]], SNOW, { t: .02, p: [0, .06, d / 2 - .46], r: [-HALF, 0, 0], wobble: 0 });
    return;
  }
  /* 옥상: 나무 바닥, 하얀 난간, 알전구를 건 기둥, 굴뚝 */
  k.box(w + .7, .6, d + .7, '#C98A6B', { p: [0, -.37, 0], bucket: 'crayon' }).box(w + .9, .12, d + .9, '#E3B48C', { p: [0, -.07, 0], bucket: 'kraft' }); floorArt(k, floor, w, d); const rail = '#FFFDF6', e = .12;
  const fence = (len, at, ry) => { k.push(at, [0, ry, 0]); const n = Math.round(len / .42); for (let i = 0; i <= n; i++) k.sheet([[-.07, 0], [.07, 0], [.07, .66], [0, .76], [-.07, .66]], rail, { t: .05, p: [-len / 2 + i * len / n, 0, 0], wobble: 0 }); [.2, .54].forEach((y) => k.box(len, .07, .05, '#F3E6D2', { p: [0, y, -.04] })); k.pop(); }; fence(w + .2, [0, 0, back - e], 0); [-1, 1].forEach((q) => fence(d, [q * (w / 2 + e), 0, 0], HALF));
  const P = [[-w / 2 - e, back - e], [0, back - e], [w / 2 + e, back - e]]; P.forEach(([x, z]) => k.cyl(.06, .07, 2.7, '#D9AC73', { p: [x, 1.35, z], n: 9, bucket: 'kraft' }).ball(.11, '#F2C552', { p: [x, 2.76, z], n: 10, m: 8 })); [-1, 1].forEach((q) => k.cyl(.06, .07, 2.7, '#D9AC73', { p: [q * (w / 2 + e), 1.35, d / 2 - .3], n: 9, bucket: 'kraft' }).ball(.11, '#F2C552', { p: [q * (w / 2 + e), 2.76, d / 2 - .3], n: 10, m: 8 }));
  bulbLine(k, [P[0][0], 2.66, P[0][1]], [P[1][0], 2.66, P[1][1]], 11, .42); bulbLine(k, [P[1][0], 2.66, P[1][1]], [P[2][0], 2.66, P[2][1]], 11, .42); [-1, 1].forEach((q) => bulbLine(k, [q * (w / 2 + e), 2.66, back - e], [q * (w / 2 + e), 2.66, d / 2 - .3], 11, .42));
  /* 난간에 건 꽃 상자 */
  const rnd = seeded(5); [-4, -1.9, 2].forEach((x, i) => { k.box(1.3, .22, .24, ['#E8A070', '#8FC4EE', '#F7D25C'][i], { p: [x, .5, back + .04], bucket: 'crayon' }); for (let j = 0; j < 7; j++) { const px = x - .54 + j * .18, h = .12 + rnd() * .12; k.sheet([[-.05, 0], [.05, 0], [0, .2]], '#6FBF6A', { t: .03, p: [px, .58, back + .05], r: [0, 0, (rnd() - .5) * 1.2], wobble: 0 }).ball(.075, [PAPER.pink, '#FFFDF6', PAPER.yellow, '#A98BE0'][(i + j) % 4], { p: [px, .64 + h, back + .08], n: 7, m: 6 }); } });
  k.box(.9, 1.5, .8, '#C9705C', { p: [-w / 2 - 1.1, .5, back - .9], bucket: 'crayon' }).box(1.1, .16, 1, '#A9553F', { p: [-w / 2 - 1.1, 1.3, back - .9], bucket: 'crayon' }); if (snow) k.box(1.14, .1, 1.04, SNOW, { p: [-w / 2 - 1.1, 1.42, back - .9], bucket: 'snow' });
  const puffs = { parts: { puff: (q) => [[0, 0, .3], [.24, .1, .22], [-.2, .12, .2]].forEach(([x, y, r]) => q.sheet(circle(r, 16), air.night ? '#8A90B8' : '#FFFFFF', { t: .04, p: [x, y, 0], bucket: 'glow', wobble: 0 })) }, at: (t, put) => { for (let i = 0; i < 3; i++) { const q = ((t * .16 + i / 3) % 1); put('puff', -w / 2 - 1.1 + Math.sin(q * 5 + i) * .25 + q * .7, 1.6 + q * 2.4, back - .9); } } }; moving.push({ m: puffs, x: 0, z: 0, ry: 0 });
}

/* ---------- 날씨: 비, 눈, 반짝이는 별, 별똥별 ---------- */
export function createAir(scene, part, w, d) {
  const back = -d / 2, high = part === 'r', group = new THREE.Group(), o = new THREE.Object3D(); scene.add(group); const flat = (m) => { m.defines = { NO_BEND: '' }; return m; };
  const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = HALF + i * Math.PI / 5, r = i % 2 ? .46 : 1; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const geo = new THREE.ShapeGeometry(s), N = 54;
  const stars = new THREE.InstancedMesh(geo, flat(new THREE.MeshBasicMaterial({ color: '#FFFFFF', fog: false })), N), at = Array.from({ length: N }, (_, i) => ({ x: (Math.random() - .5) * 30, y: (high ? 2.5 : 3.2) + Math.random() * 4.6, s: .045 + Math.random() * .06 + (i % 9 ? 0 : .05), p: Math.random() * TAU })); stars.frustumCulled = false; at.forEach((_, i) => stars.setColorAt(i, new THREE.Color(i % 4 ? '#FFFDF6' : '#FFE27A'))); group.add(stars);
  /* 별똥별 한 줄기 */
  const tail = new THREE.PlaneGeometry(2.4, .12, 8, 1); { const p = tail.attributes.position, c = new Float32Array(p.count * 4); for (let i = 0; i < p.count; i++) { const q = p.getX(i) / 2.4 + .5; p.setY(i, p.getY(i) * q); c.set([1, .94, .7, q ** 1.6], i * 4); } tail.setAttribute('color', new THREE.BufferAttribute(c, 4)); } const shot = new THREE.Group(), line = new THREE.Mesh(tail, flat(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide }))), head = new THREE.Mesh(geo, flat(new THREE.MeshBasicMaterial({ color: '#FFF3C4', fog: false }))); line.position.x = -1.2; head.scale.setScalar(.17); shot.add(line, head); shot.visible = false; group.add(shot); let wait = 4, run = 0, from = [0, 0];
  /* 비: 옥상에서는 방 전체에, 온실에서는 유리 밖에만 */
  const box = high ? [w + 8, 6.4, d + 5, 0] : [w + 12, 6, 2.6, back - 1.7], R = Math.round((high ? 230 : 90) * (few ? .6 : 1)), strip = new THREE.PlaneGeometry(.035, .5); strip.rotateZ(-.09); const rain = new THREE.InstancedMesh(strip, flat(new THREE.MeshBasicMaterial({ color: '#CFE7F8', transparent: true, opacity: .75, depthWrite: false, side: THREE.DoubleSide, fog: false })), R), drops = Array.from({ length: R }, () => [(Math.random() - .5) * box[0], Math.random() * box[1], (Math.random() - .5) * box[2] + box[3], .8 + Math.random() * .4]); rain.frustumCulled = false; group.add(rain);
  const rings = new THREE.InstancedMesh(new THREE.RingGeometry(.1, .15, 14).rotateX(-HALF), new THREE.MeshBasicMaterial({ color: '#E4F2FB', transparent: true, opacity: .7, depthWrite: false }), 18), plop = Array.from({ length: 18 }, (_, i) => ({ x: 0, z: 0, t: i / 18 })); rings.frustumCulled = false; group.add(rings); let snow = null;
  return (dt, clock, air) => {
    const clear = air.night && air.sky === 'sunny'; stars.visible = clear; if (clear) { at.forEach((q, i) => { o.position.set(q.x, q.y, back - 4.95); o.rotation.set(0, 0, q.p); o.scale.setScalar(q.s * (1 + Math.sin(clock * 1.7 + q.p * 3) * .35)); o.updateMatrix(); stars.setMatrixAt(i, o.matrix); }); stars.instanceMatrix.needsUpdate = true; }
    if (clear && !still) { wait -= dt; if (wait < 0 && !run) { run = .001; from = [-3 + Math.random() * 9, (high ? 5.6 : 6.2) + Math.random() * .5]; } if (run) { run += dt * .8; const q = Math.min(1, run); shot.visible = q < 1; shot.position.set(from[0] - q * 7, from[1] - q * 2.6, back - 4.7); shot.rotation.z = Math.PI + .35; line.material.opacity = Math.sin(q * Math.PI); if (q >= 1) { run = 0; wait = meteors() ? 1 + Math.random() * 2.5 : 14 + Math.random() * 16; } } } else shot.visible = false;
    rain.visible = air.sky === 'rain'; rings.visible = rain.visible && high;
    if (rain.visible) { const fast = still ? 4 : 13; drops.forEach((q, i) => { q[1] -= q[3] * fast * dt; if (q[1] < 0) { q[1] += box[1]; q[0] = (Math.random() - .5) * box[0]; } o.position.set(q[0], q[1] + .2, q[2]); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrix(); rain.setMatrixAt(i, o.matrix); }); rain.instanceMatrix.needsUpdate = true; if (high) { plop.forEach((p, i) => { p.t += dt * 2; if (p.t >= 1) { p.t = 0; p.x = (Math.random() - .5) * w; p.z = (Math.random() - .5) * d; } const q = (.4 + p.t * 1.1) * (1 - p.t * p.t); o.position.set(p.x, .09, p.z); o.scale.set(q, 1, q); o.updateMatrix(); rings.setMatrixAt(i, o.matrix); }); rings.instanceMatrix.needsUpdate = true; } }
    if (air.sky === 'snow' && !snow) { snow = new Snowfall(group, Math.round((high ? 260 : 120) * (few ? .7 : 1))); snow.box = [box[0], box[1], box[2]]; snow.mesh.position.z = high ? 0 : box[3]; snow.mesh.material.size = .18; const a = snow.geo.attributes.position; for (let i = 0; i < a.count; i++) a.setXYZ(i, (Math.random() - .5) * box[0], Math.random() * box[1], (Math.random() - .5) * box[2]); } if (snow) { snow.mesh.visible = air.sky === 'snow'; if (snow.mesh.visible) snow.update(dt, clock, { x: 0, z: 0 }); }
    PILE.x = high ? air.pile : 0;      /* 옥상에 놓은 물건에도 눈이 쌓여요 */
  };
}

/* ---------- 메뉴에 쓰는 작은 모형 ---------- */
export function annexShape(k, p) {
  const C = { bucket: 'crayon' };
  if (p === 'b') {
    k.box(2.6, .14, 1.5, '#8C93A8', { p: [0, .07, 0], ...C }); k.sheet(rect(2.6, 2.1), '#A4ABC0', { t: .14, p: [0, .1, -.68], ...C }); [0, 1, 2, 3].forEach((y) => [-.95, -.32, .32, .95].forEach((x) => k.box(.54, .03, .02, '#8089A2', { p: [x + (y % 2) * .2 - .1, .5 + y * .42, -.52] })));
    k.sheet(arch(1.24, 1.74, 18), '#6B4A32', { t: .08, p: [0, .14, -.48], bucket: 'kraft' }).sheet(arch(1, 1.58, 18), '#8E6BD0', { t: .1, p: [0, .14, -.42], ...C }).sheet(starPts(.26), GLOW, { t: .06, p: [0, 1.12, -.3], bucket: 'glow', wobble: 0 }).ball(.07, '#F2C552', { p: [.33, .74, -.28], n: 9, m: 7 }); [[-.96, 1.5], [.96, 1.5]].forEach(([x, y]) => k.cyl(.1, .13, .26, '#F2A33C', { p: [x, y, -.42], n: 10, bucket: 'glow' })); [[-.9, .3, .2], [.95, .26, .34]].forEach(([x, r, z]) => k.box(r * 1.5, r * 1.5, r * 1.5, '#D9AC73', { p: [x, .14 + r * .75, z], r: [0, .3, 0], bucket: 'kraft' }));
  } else if (p === 'g') {
    k.box(2.7, .16, 1.9, '#7CCB6A', { p: [0, .08, 0], ...C }).box(2.3, .34, 1.5, '#D98A74', { p: [0, .3, 0], ...C }).box(2.16, 1.02, 1.36, '#CFEFF2', { p: [0, .96, 0], bucket: 'glow' }); const roof = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI; roof.push([-Math.cos(a) * 1.12, Math.sin(a) * .62]); } k.sheet(roof, '#DDF5F5', { t: 1.4, p: [0, 1.46, -.7], bucket: 'glow', wobble: 0 });
    [-1.1, -.37, .37, 1.1].forEach((x) => k.box(.07, 1.1, .07, SNOW, { p: [x, .98, .72] })); [.5, 1, 1.48].forEach((y) => k.box(2.3, .07, .07, SNOW, { p: [0, y, .72] })); roof.forEach((q, i) => { if (i) k.stick([roof[i - 1][0], 1.46 + roof[i - 1][1], .74], [q[0], 1.46 + q[1], .74], .035, SNOW, { n: 5 }); }); [[-.75, PAPER.pink], [0, '#F7D25C'], [.75, '#E8685C']].forEach(([x, c]) => { k.sheet([[-.09, 0], [.09, 0], [.16, .3], [0, .5], [-.16, .3]], '#5DB56B', { t: .05, p: [x, .5, .78], wobble: 0 }); for (let j = 0; j < 5; j++) { const a = j / 5 * TAU; k.ball(.09, c, { p: [x + Math.cos(a) * .11, 1.08 + Math.sin(a) * .11, .8], n: 7, m: 6 }); } k.ball(.07, '#FFE27A', { p: [x, 1.08, .88], n: 7, m: 6 }); });
  } else {
    k.box(2.7, .7, 1.9, '#FFF1DC', { p: [0, .35, 0], ...C }).box(2.9, .14, 2.1, '#D9AC73', { p: [0, .77, 0], bucket: 'kraft' }); [-.7, .7].forEach((x) => k.sheet(rect(.46, .36), '#9AD2EE', { t: .06, p: [x, .22, .97], bucket: 'glow', wobble: 0 })); for (let i = 0; i < 9; i++) k.box(.14, .46, .05, SNOW, { p: [-1.28 + i * .32, 1.07, -.9] }); k.box(2.7, .06, .07, SNOW, { p: [0, 1.16, -.88] });
    [-1.3, 1.3].forEach((x) => k.stick([x, .84, -.86], [x, 2.25, -.86], .045, '#D9AC73', { n: 7 })); bulbLine(k, [-1.3, 2.2, -.86], [1.3, 2.2, -.86], 7, .3); k.sheet(circle(.3, 22), '#FFEFB0', { t: .05, p: [.5, 2.35, -1], bucket: 'glow' }); k.cyl(.24, .17, .26, '#E8A070', { p: [-.85, .97, .2], n: 11 }).ball(.34, '#6FBF6A', { p: [-.85, 1.34, .2], n: 10, m: 8 }).ball(.08, PAPER.pink, { p: [-.72, 1.42, .48], n: 7, m: 6 }).ball(.08, PAPER.yellow, { p: [-.98, 1.3, .5], n: 7, m: 6 }); k.box(.8, .1, .36, '#E8685C', { p: [.55, 1.08, .25], ...C }); [.24, .86].forEach((x) => k.box(.08, .24, .3, '#B93C36', { p: [x, .94, .25] })); k.box(.8, .34, .07, '#E8685C', { p: [.55, 1.28, .07], r: [-.12, 0, 0], ...C });
  }
}
