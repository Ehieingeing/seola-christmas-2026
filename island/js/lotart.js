/* 특별 리미티드의 모양과 움직임 1: 눈꽃 무도회, 과자 나라, 우주 여행, 숲속 요정, 옛날 궁궐 (이름과 값은 lots.js).
   쓰는 법은 lux.js의 LUX, MOVE 와 같아요. 발치가 0이고 앞은 +z */
import * as THREE from 'three';
import { rect, arch, circle, starPts } from '../../js/paper.js';

export const HALF = Math.PI / 2, TAU = Math.PI * 2, SNOW = '#FFFDF6', INK = '#3B2A1E', GOLD = '#F9C93C', DEEP = '#E3A21F', SHINE = '#FFE27A';
export const C = { bucket: 'crayon' }, K = { bucket: 'kraft' }, S = { bucket: 'snow' }, L = { bucket: 'glow' }, LAY = { r: [-HALF, 0, 0], wobble: 0 };
export const round = (n, fn) => { for (let i = 0; i < n; i++) fn(i / n * TAU, i); };
export const ringAt = (k, r, t, c, y, o = {}) => k.ring(r, t, c, { p: [0, y, 0], r: [HALF, 0, 0], n: 32, ...o });
export const star = (k, x, y, z, r, c, o = {}) => k.sheet(starPts(r), c, { t: .03, p: [x, y, z], wobble: 0, ...L, ...o });
/* 색종이 조각을 이어 붙인 지붕: n조각, 반지름 R, 높이 H, 처마가 y. bulge 를 주면 배가 부른 지붕이 돼요 */
export function roof(k, n, R, H, y, colors, { drop = 0, bulge = 0 } = {}) {
  const w = Math.sin(Math.PI / n), c = Math.cos(Math.PI / n), mid = .55 + bulge, steps = bulge ? [[R, 0], [R * mid, H * .5], [0, H]] : [[R, 0], [0, H]];
  round(n, (a, i) => {
    k.push([0, y, 0], [0, a, 0]);
    for (let j = 0; j < steps.length - 1; j++) { const [r0, h0] = steps[j], [r1, h1] = steps[j + 1], d = (r0 - r1) * c, l = Math.hypot(d, h1 - h0); k.sheet(r1 ? [[-r0 * w, 0], [r0 * w, 0], [r1 * w, l], [-r1 * w, l]] : [[-r0 * w, 0], [r0 * w, 0], [0, l]], colors[i % colors.length], { t: .05, p: [0, h0, r0 * c], r: [-Math.atan2(d, h1 - h0), 0, 0], wobble: 0, ...C }); }
    if (drop) k.sheet([[-R * w, -drop * .45], [0, -drop], [R * w, -drop * .45], [R * w, .04], [-R * w, .04]], colors[(i + 1) % colors.length], { t: .05, p: [0, 0, R * c + .02], wobble: 0, ...C }); k.pop();
  });
}
/* 가지 여섯 개짜리 눈꽃 (앞을 봐요) */
export const flake = (k, r, c, o = {}) => round(6, (a) => { k.push([0, 0, 0], [0, 0, a]).box(r * .13, r, r * .12, c, { p: [0, r * .5, 0], ...L, ...o }); [-1, 1].forEach((q) => k.box(r * .1, r * .4, r * .1, c, { p: [q * r * .13, r * .68, 0], r: [0, 0, -q * .8], ...L, ...o })); k.pop(); });
const ICE = '#A9DBFA', PALE = '#DDF2FF', FROST = '#C4E7FC', BLUE = '#7FB6EC', DEEPBLUE = '#4F7FC0';

/* ---------- 과자 ---------- */
export const macaron = (k, r, c, cream) => { [-1, 1].forEach((q) => { k.solid(new THREE.SphereGeometry(r, 24, 8, 0, TAU, 0, HALF), c, { p: [0, q * r * .24, 0], r: [q < 0 ? Math.PI : 0, 0, 0], s: [1, .4, 1], ...S }); round(18, (a) => k.ball(r * .12, c, { p: [Math.cos(a) * r * .95, q * r * .24, Math.sin(a) * r * .95], n: 7, m: 5, ...S })); }); k.cyl(r * .94, r * .94, r * .36, cream, { n: 24, ...S }); };
/* 빨갛고 하얀 줄무늬 지팡이 사탕 */
const cane = (k, h, r = .06) => { const n = Math.round(h / .13); for (let i = 0; i < n; i++) k.cyl(r, r, h / n, i % 2 ? SNOW : '#E8485A', { p: [0, h * (i + .5) / n, 0], n: 9, ...C }); for (let i = 0; i < 6; i++) { const a = Math.PI - (i + .5) / 6 * Math.PI * 1.15; k.ball(r * 1.1, i % 2 ? SNOW : '#E8485A', { p: [.14 + Math.cos(a) * .14, h + Math.sin(a) * .14, 0], n: 8, m: 6, ...C }); } };
export const lolly = (k, h, r, c1, c2) => { k.stick([0, 0, 0], [0, h, 0], .03, SNOW, { n: 7 }).cyl(r, r, .08, c1, { p: [0, h + r * .8, 0], r: [HALF, 0, 0], n: 22, ...C }); for (let i = 0; i < 20; i++) { const a = i * .55, q = r * (.08 + i / 20 * .8); k.ball(r * .1, c2, { p: [Math.cos(a) * q, h + r * .8 + Math.sin(a) * q, .045], s: [1, 1, .5], n: 6, m: 5 }); } };
const drop = (k, x, y, z, r, c) => k.ball(r, c, { p: [x, y, z], s: [1, 1.05, 1], n: 10, m: 8, ...C }).ball(r * .25, SNOW, { p: [x - r * .35, y + r * .6, z + r * .5], n: 6, m: 5 });

/* ---------- 태양계: [도는 반지름, 크기, 색, 빠르기] ---------- */
const PLANETS = [[.26, .035, '#B9A99A', 1.9], [.35, .055, '#F2C98A', 1.4], [.46, .06, '#5EA8E0', 1.1], [.56, .045, '#E0705A', .9], [.69, .125, '#E8B98A', .55], [.82, .1, '#F3D58C', .42], [.92, .075, '#9FDDE8', .3], [1, .072, '#4F74D0', .24]];
const SUN = 1.36;

/* ---------- 학과 구름 (자개) ---------- */
const NACRE = ['#CFF1EC', '#F6D8EC', '#D9E2FF', '#FBF3D0', '#D6F5D8'];
export const crane = (k, x, y, s, flip = 1) => { k.push([x, y, 0], [0, 0, 0], [s * flip, s, 1]); const on = (pts, c, z = 0) => k.sheet(pts, c, { t: .012, p: [0, 0, z], wobble: 0, ...L, edge: '#BFE8E2' }); on([[-.16, 0], [.08, -.05], [.14, .01], [.04, .06]], NACRE[0]); on([[.1, .02], [.2, .13], [.26, .14], [.25, .17], [.18, .17], [.07, .05]], NACRE[3]); on([[-.04, .03], [-.2, .26], [-.02, .2], [.07, .04]], NACRE[1], .006); on([[-.02, .03], [.02, .3], [.13, .18], [.09, .04]], NACRE[2], .004); k.stick([-.14, 0, 0], [-.32, -.07, 0], .008, NACRE[3], { n: 4, ...L }); k.ball(.018, '#E8485A', { p: [.215, .18, .01], n: 6, m: 5 }); k.pop(); };
const cloudy = (k, x, y, s, c) => [[0, 0, .06], [.07, .02, .05], [-.07, .01, .045], [.13, -.01, .03]].forEach(([dx, dy, r]) => k.cyl(r * s, r * s, .012, c, { p: [x + dx * s, y + dy * s, 0], r: [HALF, 0, 0], n: 14, ...L }));
export const blossom = (k, x, y, z, r, c, mid = SHINE, o = {}) => { round(5, (a) => k.cyl(r * .5, r * .5, .02, c, { p: [x + Math.cos(a + .3) * r * .6, y + Math.sin(a + .3) * r * .6, z], r: [HALF, 0, 0], n: 10, ...C, ...o })); k.ball(r * .32, mid, { p: [x, y, z + .012], s: [1, 1, .5], n: 7, m: 5 }); };

/* ---------- 꽃가마가 흐르는 길 ---------- */
const drift = (t, up) => [Math.sin(t * .5) * (.1 + up * .5), .3 + Math.sin(t * 1.3) * .05 + up, Math.sin(t * .37) * (.05 + up * .25), Math.sin(t * .5) * .1, Math.sin(t * 1.1) * .03];

export const LOT_SHAPE = {
  /* ===== 눈꽃 무도회 ===== */
  frostharp(k) {
    k.box(1.1, .1, .62, BLUE, { p: [0, .05, 0], ...C }).box(.94, .08, .48, PALE, { p: [0, .14, 0], ...S });
    /* 기둥, 울림통, 물결치는 목 */
    k.cyl(.065, .085, 1.5, ICE, { p: [-.38, .92, 0], n: 8, ...C }); [.24, .62, 1.3, 1.64].forEach((y) => k.ball(.1, GOLD, { p: [-.38, y, 0], s: [1, .45, 1], n: 12, m: 7, ...C }));
    k.stick([.36, .2, 0], [.44, 1.18, 0], .15, ICE, { n: 10, ...C }).ball(.16, PALE, { p: [.36, .24, 0], n: 11, m: 8, ...C }).ball(.16, PALE, { p: [.44, 1.16, 0], n: 11, m: 8, ...C });
    const neck = [[-.38, 1.7], [-.26, 1.86], [-.08, 1.82], [.08, 1.6], [.24, 1.4], [.38, 1.28], [.5, 1.24]]; neck.slice(1).forEach(([x, y], i) => k.stick([neck[i][0], neck[i][1], 0], [x, y, 0], .08, BLUE, { n: 9, ...C }).ball(.08, BLUE, { p: [x, y, 0], n: 9, m: 7, ...C }));
    for (let i = 0; i < 9; i++) { const u = i / 8, x = -.27 + u * .56, top = u < .3 ? 1.78 : 1.78 - (u - .3) * .62; k.stick([x, top, 0], [.35 + u * .07 - (1 - u) * .05, .34 + u * .72, 0], .008, i % 3 ? '#FFFFFF' : SHINE, { n: 4, ...L }); }
    k.push([-.38, 1.96, 0]); flake(k, .2, '#FFFFFF'); k.pop(); k.ball(.05, SHINE, { p: [-.38, 1.96, .03], n: 9, m: 7, ...L });
    [[-.2, .22], [.14, .24], [-.5, -.16], [.52, .2]].forEach(([x, z], i) => k.ball(.09 + (i % 2) * .03, SNOW, { p: [x, .2, z], s: [1.3, .6, 1], n: 9, m: 6, ...S })); [[-.55, .1, .3], [.56, .02, .24], [-.52, .24, .18]].forEach(([x, z, h]) => k.solid(new THREE.ConeGeometry(.06, h, 6), '#BFE3F8', { p: [x, .18 + h / 2, z], ...C }));
  },
  icehearth(k) {
    /* 얼음 벽돌 난로: 가운데가 뚫려 있고 그 안에서 푸른 불이 타요 */
    k.box(1.86, .12, .86, PALE, { p: [0, .06, 0], ...S }).box(1.7, .08, .72, ICE, { p: [0, .15, 0], ...C }).box(1.5, 1.2, .1, DEEPBLUE, { p: [0, .78, -.3], ...C }).box(1, .05, .6, '#3E5F9E', { p: [0, .2, .02], ...C });
    [-1, 1].forEach((q) => { for (let y = 0; y < 5; y++) for (let x = 0; x < 2; x++) k.box(.2, .21, .6, [ICE, FROST, '#BBDFF8'][(x + y * 2 + (q > 0 ? 1 : 0)) % 3], { p: [q * (.56 + x * .215), .31 + y * .222, 0], ...C }); k.cyl(.07, .09, 1.06, SNOW, { p: [q * .82, .74, .34], n: 12, ...S }).ball(.1, PALE, { p: [q * .82, 1.3, .34], s: [1.1, .6, 1.1], n: 10, m: 7, ...C }); });
    k.sheet([[-.5, 0], [-.44, .2], [-.26, .34], [0, .4], [.26, .34], [.44, .2], [.5, 0], [.5, .5], [-.5, .5]], FROST, { t: .6, p: [0, .84, 0], wobble: 0, edge: PALE, ...C }); k.box(2, .12, .9, PALE, { p: [0, 1.42, 0], ...C }).box(1.9, .07, .84, SNOW, { p: [0, 1.51, 0], ...S });
    for (let i = 0; i < 15; i++) k.solid(new THREE.ConeGeometry(.035, .16 + (i * 5 % 4) * .05, 6), i % 2 ? '#FFFFFF' : '#CFEBFC', { p: [-.91 + i * .13, 1.3 - (i * 5 % 4) * .022, .42], r: [Math.PI, 0, 0], ...C });
    /* 위로 좁아지는 굴뚝 벽과 커다란 눈꽃 거울 */
    for (let i = 0; i < 5; i++) k.box(1.3 - i * .075, .17, .4 - i * .02, i % 2 ? FROST : ICE, { p: [0, 1.62 + i * .17, -.14], ...C }); k.box(1.14, .1, .46, PALE, { p: [0, 2.43, -.14], ...C }).box(1.06, .05, .42, SNOW, { p: [0, 2.5, -.14], ...S }).cyl(.36, .36, .06, GOLD, { p: [0, 1.98, .06], r: [HALF, 0, 0], n: 28, ...C }).cyl(.31, .31, .07, '#E8F7FF', { p: [0, 1.98, .065], r: [HALF, 0, 0], n: 28, ...L }); k.push([0, 1.98, .12]); flake(k, .25, '#5E9FDB'); k.pop();
    /* 선반 위: 촛대, 스노볼, 눈사람 */
    [[-.78, .3], [-.62, .2], [.44, .2]].forEach(([x, h]) => k.cyl(.07, .09, .05, GOLD, { p: [x, 1.57, .2], n: 12, ...C }).cyl(.035, .035, h, SNOW, { p: [x, 1.59 + h / 2, .2], n: 9 }).solid(new THREE.ConeGeometry(.032, .1, 8), '#9FE3FF', { p: [x, 1.65 + h, .2], ...L }));
    k.cyl(.13, .15, .08, '#8E6BD0', { p: [.74, 1.58, .18], n: 16, ...C }).ball(.15, '#DDF6FF', { p: [.74, 1.74, .18], n: 16, m: 12, ...L }).solid(new THREE.ConeGeometry(.07, .15, 8), '#4FA070', { p: [.74, 1.73, .3], ...C }); k.ball(.08, SNOW, { p: [.2, 1.62, .24], n: 10, m: 8, ...S }).ball(.055, SNOW, { p: [.2, 1.74, .24], n: 10, m: 8, ...S }).cone(.014, .05, '#F2913C', { p: [.2, 1.74, .3], r: [HALF, 0, 0], n: 6 });
    /* 수정 장작과 앞에 놓인 부지깽이 통 */
    [[-.2, .28, .1, .25], [.18, .28, .12, -.3], [0, .36, .02, 0]].forEach(([x, y, z, r]) => k.stick([x - .2, y, z - r * .4], [x + .2, y + .02, z + r * .4], .06, '#7FB6EC', { n: 6, ...C })); k.ball(.3, '#5E9FF0', { p: [0, .3, .02], s: [1.3, .3, .7], n: 12, m: 7, ...L });
  },
  /* ===== 과자 나라 ===== */
  macaronsofa(k) {
    k.box(1.9, .16, .96, '#F6E0B8', { p: [0, .14, 0], ...K }); [[-.82, -.36], [.82, -.36], [-.82, .36], [.82, .36]].forEach(([x, z], i) => drop(k, x, .08, z, .1, ['#F58FB0', '#8FD6C4', '#FFE27A', '#B9A5F0'][i]));
    k.box(1.78, .22, .8, SNOW, { p: [0, .33, .04], ...S }); for (let i = 0; i < 9; i++) k.ball(.13, '#FFF1F4', { p: [-.84 + i * .21, .42, .42], n: 9, m: 7, ...S }); k.box(1.7, .1, .72, '#F9BFD1', { p: [0, .46, .06], ...C });
    /* 등받이 마카롱 둘, 팔걸이 마카롱 둘 */
    [[-.44, '#F58FB0', '#FFF1F4'], [.44, '#8FD6C4', '#FFF8DC']].forEach(([x, c, m]) => { k.push([x, .9, -.28], [HALF - .5, 0, 0]); macaron(k, .46, c, m); k.pop(); }); [[-1.04, '#FFD97A'], [1.04, '#B9A5F0']].forEach(([x, c]) => { k.push([x, .48, .08], [0, 0, HALF]); macaron(k, .3, c, SNOW); k.pop(); });
    k.push([0, 1.27, -.32]).ball(.1, '#E8485A', { n: 11, m: 8, ...C }).stick([0, .08, 0], [.07, .24, 0], .014, '#6FA84A', { n: 5 }).sheet([[0, 0], [.14, .05], [.16, -.02]], '#7CC25A', { t: .02, p: [.06, .2, 0], wobble: 0 }).pop(); for (let i = 0; i < 12; i++) k.box(.07, .02, .02, ['#5E9FDB', '#FFCF33', '#E8485A', '#7CC25A'][i % 4], { p: [-.72 + (i * .41) % 1.46, .52, -.08 + (i * .17) % .4], r: [0, i * 1.1, 0] });
  },
  chocofountain(k) {
    /* 둥근 식탁과 물결치는 식탁보 */
    k.cyl(.3, .44, .5, '#C98A5E', { p: [0, .25, 0], n: 18, ...K }).cyl(.95, .95, .08, '#FFF4F7', { p: [0, .68, 0], n: 36, ...C }); round(20, (a, i) => k.push([0, .7, 0], [0, a, 0]).sheet([[-.155, 0], [.155, 0], [.15, -.22], [.08, -.3], [0, -.33], [-.08, -.3], [-.15, -.22]], i % 2 ? '#F9BFD1' : '#FFF4F7', { t: .03, p: [0, 0, .94], r: [-.1, 0, 0], wobble: 0, ...C }).pop()); ringAt(k, .94, .025, GOLD, .73);
    /* 삼단 초콜릿 분수 */
    const CHOCO = '#7A4630', MILK = '#94583C'; k.cyl(.44, .36, .14, GOLD, { p: [0, .79, 0], n: 26, ...C }).cyl(.4, .4, .03, CHOCO, { p: [0, .865, 0], n: 26, ...C }).cyl(.07, .1, 1, '#F2C14B', { p: [0, 1.35, 0], n: 12, ...C });
    [[1.16, .34], [1.48, .25], [1.76, .16]].forEach(([y, r]) => { k.cyl(r, r * .45, .1, GOLD, { p: [0, y, 0], n: 24, ...C }).solid(new THREE.SphereGeometry(r * 1.02, 22, 7, 0, TAU, 0, HALF), CHOCO, { p: [0, y + .03, 0], s: [1, .32, 1], ...C }); const n = Math.round(r * 40); round(n, (a, i) => { const h = .06 + (i * 7 % 4) * .035; k.stick([Math.cos(a) * r, y + .05, Math.sin(a) * r], [Math.cos(a) * r * 1.04, y - h, Math.sin(a) * r * 1.04], .028, i % 3 ? CHOCO : MILK, { n: 6, ...C }).ball(.034, i % 3 ? CHOCO : MILK, { p: [Math.cos(a) * r * 1.04, y - h, Math.sin(a) * r * 1.04], n: 7, m: 6, ...C }); }); });
    k.ball(.1, CHOCO, { p: [0, 1.88, 0], n: 12, m: 9, ...C }); k.push([0, 1.95, 0]); drop(k, 0, .05, 0, .08, '#E8485A'); k.stick([0, .12, 0], [.05, .24, 0], .012, '#6CBF5A', { n: 5 }).pop();
    /* 찍어 먹을 것들: 딸기, 마시멜로 꼬치, 마카롱, 막대 사탕 */
    const at = (i, r = .7) => [Math.cos(i / 8 * TAU + .2) * r, Math.sin(i / 8 * TAU + .2) * r]; for (let i = 0; i < 8; i++) { const [x, z] = at(i); k.cyl(.17, .13, .03, i % 2 ? '#CFE8F6' : '#FFF8DC', { p: [x, .74, z], n: 18, ...C });
      if (i % 4 === 0) [[-.06, 0], [.06, .03], [0, -.07]].forEach(([a, b]) => k.cone(.05, .11, '#E8485A', { p: [x + a, .81, z + b], r: [Math.PI, 0, 0], n: 9, ...C }).cyl(.045, .03, .02, '#6CBF5A', { p: [x + a, .87, z + b], n: 7 }));
      if (i % 4 === 1) { k.push([x, .8, z]); macaron(k, .085, '#F58FB0', SNOW); k.pop().push([x + .02, .88, z + .01]); macaron(k, .08, '#8FD6C4', SNOW); k.pop(); }
      if (i % 4 === 2) [-.06, .06].forEach((a, j) => { k.stick([x + a, .76, z], [x + a * 1.6, 1.08, z], .01, '#D9AC73', { n: 5 }); [0, 1, 2].forEach((q) => k.cyl(.042, .042, .06, [SNOW, '#F9BFD1', '#CFE8F6'][(q + j) % 3], { p: [x + a * (1.15 + q * .15), .86 + q * .075, z], n: 10, ...S })); });
      if (i % 4 === 3) { k.cyl(.1, .1, .06, '#E3B26E', { p: [x, .78, z], n: 14, ...K }).ball(.09, SNOW, { p: [x, .83, z], s: [1, .6, 1], n: 10, m: 7, ...S }).ball(.035, '#E8485A', { p: [x, .9, z], n: 8, m: 6, ...C }); } }
    [[-.84, .44], [.86, .4]].forEach(([x, z], i) => { k.push([x, 0, z]); k.cyl(.1, .12, .1, GOLD, { p: [0, .05, 0], n: 14, ...C }); cane(k, .5, .04); k.pop(); });
  },
  /* ===== 우주 여행 ===== */
  orrery(k) {
    k.cyl(.62, .72, .12, '#3B3F92', { p: [0, .06, 0], n: 26, ...C }).cyl(.46, .58, .1, '#2E3A78', { p: [0, .17, 0], n: 24, ...C }); ringAt(k, .66, .035, GOLD, .12); ringAt(k, .5, .025, GOLD, .22); round(8, (a, i) => star(k, Math.cos(a) * .58, .135, Math.sin(a) * .58, .05, i % 2 ? SHINE : SNOW, LAY));
    k.cyl(.05, .1, .95, GOLD, { p: [0, .68, 0], n: 12, ...C }).ball(.11, DEEP, { p: [0, .42, 0], s: [1, .6, 1], n: 12, m: 7, ...C }).ball(.09, DEEP, { p: [0, .88, 0], s: [1, .6, 1], n: 12, m: 7, ...C }); k.ball(.19, '#FFB84A', { p: [0, SUN, 0], n: 18, m: 13, ...L }).ball(.07, '#FFF3C4', { p: [-.06, SUN + .07, .13], n: 9, m: 7, ...L }); round(10, (a, i) => k.push([0, SUN, 0], [0, 0, a]).sheet([[-.035, .19], [.035, .19], [0, i % 2 ? .29 : .26]], SHINE, { t: .02, wobble: 0, ...L }).pop());
    PLANETS.forEach(([r]) => ringAt(k, r, .005, '#C9BDF0', SUN - .12, { n: 44 }));
  },
  rocketship(k) {
    k.cyl(1.16, 1.24, .14, '#8C93A8', { p: [0, .07, 0], n: 30 }).cyl(1, 1, .04, '#F3EFE4', { p: [0, .16, 0], n: 28, ...C }); ringAt(k, 1.16, .035, '#E8685C', .14, { n: 36 }); k.sheet(circle(.62, 26), '#FFCF33', { t: .02, p: [0, .185, 0], ...LAY, ...C }).sheet(circle(.5, 26), '#F3EFE4', { t: .02, p: [0, .19, 0], ...LAY, ...C }); round(12, (a, i) => k.ball(.045, i % 2 ? '#E8685C' : SHINE, { p: [Math.cos(a) * 1.06, .18, Math.sin(a) * 1.06], n: 7, m: 5, ...L }));
    /* 발사대 탑 */
    [[-.98, -.5], [-.98, -.86], [-.66, -.86], [-.66, -.5]].forEach(([x, z]) => k.stick([x, .14, z], [x, 2.9, z], .03, '#E8685C', { n: 6, ...C })); for (let i = 0; i < 6; i++) { const y = .3 + i * .5; k.stick([-.98, y, -.5], [-.66, y + .42, -.5], .018, SNOW, { n: 5 }).stick([-.98, y + .42, -.86], [-.98, y, -.5], .018, SNOW, { n: 5 }).box(.38, .035, .42, '#F3A08A', { p: [-.82, y, -.68] }); } k.box(.5, .08, .5, '#8C93A8', { p: [-.82, 2.94, -.68] }).ball(.07, SHINE, { p: [-.82, 3.05, -.68], n: 9, m: 7, ...L });
    k.box(.5, .1, .28, '#D9AC73', { p: [0, .05, 1.26], ...K }); [[.84, .62], [1, .44]].forEach(([x, z], i) => k.cyl(.11, .11, .3, i ? '#5E9FDB' : '#7CC25A', { p: [x, .32, z], n: 12, ...C }).ball(.11, SNOW, { p: [x, .47, z], s: [1, .5, 1], n: 10, m: 6 }));
  },
  /* ===== 숲속 요정 ===== */
  mushbed(k) {
    k.box(1.7, .26, 2.06, '#8C5E3C', { p: [0, .22, .04], ...K }); [-.86, .86].forEach((x) => { for (let i = 0; i < 7; i++) k.ball(.11, i % 2 ? '#7CC25A' : '#5DB56B', { p: [x, .3, -.86 + i * .3], n: 8, m: 6, ...S }); }); for (let i = 0; i < 6; i++) k.ball(.1, i % 2 ? '#7CC25A' : '#5DB56B', { p: [-.75 + i * .3, .28, 1.06], n: 8, m: 6, ...S });
    k.box(1.56, .24, 1.94, SNOW, { p: [0, .46, .04], ...S }).box(1.66, .14, 1.28, '#8FCF8A', { p: [0, .59, .38], ...C }).box(1.68, .15, .22, '#FFF8DC', { p: [0, .595, -.24], ...C }); [[-.5, .2], [.1, .5], [.56, .1], [-.3, .78], [.45, .82], [0, .06]].forEach(([x, z], i) => round(5, (a) => k.cyl(.045, .045, .012, i % 2 ? SNOW : '#F9BFD1', { p: [x + Math.cos(a) * .06, .667, z + Math.sin(a) * .06], n: 8 })) || k.cyl(.035, .035, .016, SHINE, { p: [x, .67, z], n: 8 }));
    [-.38, .38].forEach((x) => k.ball(.24, '#FFF1F4', { p: [x, .68, -.62], s: [1.35, .55, .85], n: 11, m: 8, ...C }));
    /* 머리맡의 커다란 버섯 */
    k.cyl(.26, .34, 1.6, '#FFF4E2', { p: [0, .9, -1.04], n: 16, ...C }); round(9, (a) => k.ball(.09, '#FBE3CC', { p: [Math.cos(a) * .3, 1.5, -1.04 + Math.sin(a) * .26], n: 7, m: 5, ...C })); k.push([0, 1.58, -.72], [.16, 0, 0]).solid(new THREE.SphereGeometry(1.02, 26, 10, 0, TAU, 0, HALF), '#E0524C', { s: [1, .66, .82], ...C }).cyl(.99, .8, .1, '#FBE3CC', { p: [0, -.04, 0], s: [1, 1, .82], n: 26, ...C });
    [[0, .35, .22], [-.5, .25, .17], [.52, .3, .15], [-.15, .74, .13], [.3, .7, .16], [-.72, -.1, .13], [.76, -.12, .14], [-.45, -.45, .14], [.3, -.5, .17]].forEach(([x, z, r]) => { const y = .67 * Math.sqrt(Math.max(0, 1 - x * x / 1.04 - z * z / .7)); k.ball(r, SNOW, { p: [x, y - .02, z * .98], s: [1, .4, 1], n: 11, m: 7, ...C }); }); k.pop();
    [[-.5, 1.46, -.2], [.5, 1.46, -.2]].forEach(([x, y, z], i) => k.stick([x, y + .12, z], [x, y - .1, z], .008, INK, { n: 4 }).ball(.08, i ? '#BFF0C8' : SHINE, { p: [x, y - .16, z], n: 11, m: 8, ...L })); [[-.84, 1.02, .2], [.86, .98, .16]].forEach(([x, z, h]) => k.cyl(.04, .055, h, '#FFF4E2', { p: [x, h / 2, z], n: 8 }).solid(new THREE.SphereGeometry(.12, 12, 6, 0, TAU, 0, HALF), '#F2A33C', { p: [x, h - .02, z], ...C }));
  },
  fairyswing(k) {
    const BARK = '#A8764E', VINE = '#6CBF5A'; k.cyl(1, 1.06, .1, '#8CCF6B', { p: [0, .05, 0], n: 32, s: [1.16, 1, .68], ...C }); round(16, (a, i) => k.ball(.1 + (i % 3) * .025, i % 2 ? '#7CC25A' : '#A5DB84', { p: [Math.cos(a) * 1.1, .09, Math.sin(a) * .64], s: [1.2, .7, 1], n: 8, m: 6, ...S }));
    /* 휘어 오른 두 나무가 머리 위에서 만나요 */
    const P = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * i / 14; P.push([Math.cos(a) * 1.02 * (1 + Math.sin(a) * .04), .1 + Math.pow(Math.sin(a), .62) * 2.35, -.06]); } for (let i = 0; i < 14; i++) { k.stick(P[i], P[i + 1], .1 - Math.sin(i / 14 * Math.PI) * .03, BARK, { n: 9, ...C }).ball(.09, BARK, { p: P[i + 1], n: 8, m: 6, ...C }); }
    [-1, 1].forEach((q) => { [[.2, .24], [-.22, .2], [.02, -.3]].forEach(([x, z]) => k.stick([q * 1, .34, -.06], [q * 1 + x, .08, z], .07, BARK, { n: 7, ...C })); for (let i = 0; i < 9; i++) { const a = i * 1.3, y = .3 + i * .2, x = q * (1.02 - Math.max(0, y - 1.3) * .3); k.ball(.055, VINE, { p: [x + Math.cos(a) * .1, y, -.06 + Math.sin(a) * .1], s: [1.3, .7, 1], n: 7, m: 5, ...S }); } });
    /* 지붕처럼 덮인 잎과 꽃 */
    for (let i = 2; i < 13; i++) { const [x, y] = P[i]; k.ball(.2 + (i % 3) * .035, ['#6CBF6A', '#8FD67C', '#7CCB6A'][i % 3], { p: [x, y + .08, -.08 + (i % 2) * .08], s: [1.1, .85, 1], n: 11, m: 8, ...S }); k.push([0, 0, 0]); blossom(k, x + (i % 2 ? .06 : -.06), y + .1, .2, .1 + (i % 3) * .015, ['#F9BFD1', SNOW, '#C9B3F7'][i % 3]); k.pop(); }
    [-.76, -.56, .56, .76].forEach((x, i) => { const y = 2.06 + (i % 3 ? .18 : 0), h = .3 + (i % 2) * .14; k.stick([x, y, .06], [x, y - h, .06], .01, VINE, { n: 4 }); for (let j = 0; j < 3; j++) k.ball(.045, j === 2 ? '#F58FB0' : VINE, { p: [x, y - h * (j + 1) / 3, .06], n: 7, m: 5, ...C }); });
    /* 꽃줄에 매단 잎사귀 의자 */
    [-.46, .46].forEach((x) => { k.stick([x * .92, 2.3, 0], [x, .62, .1], .018, '#D9AC73', { n: 6 }); for (let j = 0; j < 7; j++) { const u = (j + .6) / 7; blossom(k, x * (.92 + .08 * u), 2.24 - u * 1.56, .035 + .1 * u, .055, j % 2 ? '#FFF8DC' : '#F9A9C6', SHINE); } });
    k.box(1, .08, .5, '#D9AC73', { p: [0, .52, .1], ...K }).box(.94, .07, .44, '#F9C6DE', { p: [0, .585, .1], ...C }); k.sheet([[-.5, 0], [.5, 0], [.56, .24], [.34, .44], [0, .54], [-.34, .44], [-.56, .24]], '#8FD67C', { t: .05, p: [0, .56, -.14], r: [-.14, 0, 0], wobble: 0, ...C }).stick([0, .6, -.11], [0, 1.04, -.17], .012, '#5DB56B', { n: 5 }); [-1, 1].forEach((q) => k.ball(.12, q > 0 ? '#FFF8DC' : '#C9B3F7', { p: [q * .38, .7, 0], s: [1.1, .9, .6], n: 10, m: 8, ...S }));
    [[-.72, .4, .26, '#E0524C'], [-.9, .24, .17, '#F2A33C'], [.76, .42, .22, '#B9A5F0'], [.94, .2, .15, '#E0524C']].forEach(([x, z, h, c]) => k.cyl(h * .18, h * .26, h, '#FFF4E2', { p: [x, .1 + h / 2, z], n: 9 }).solid(new THREE.SphereGeometry(h * .62, 14, 7, 0, TAU, 0, HALF), c, { p: [x, .08 + h, z], ...C }).ball(h * .12, SNOW, { p: [x, .08 + h * 1.58, z + h * .12], n: 6, m: 5 }));
  },
  /* ===== 옛날 궁궐 ===== */
  nacrecabinet(k) {
    const LACQ = '#33262E', W = 1.66, D = .62, F = D / 2; [[-.72, -.2], [.72, -.2], [-.72, .2], [.72, .2]].forEach(([x, z]) => k.box(.14, .2, .14, LACQ, { p: [x, .1, z], ...C }).box(.15, .05, .15, GOLD, { p: [x, .03, z], ...C })); k.sheet([[-.62, 0], [-.4, .1], [.4, .1], [.62, 0], [.62, .14], [-.62, .14]], LACQ, { t: .05, p: [0, .1, F - .05], wobble: 0, ...C });
    /* 아래 농과 위 농 */
    [[.24, .78], [1.06, .78]].forEach(([y, h]) => { k.box(W, h, D, LACQ, { p: [0, y + h / 2, 0], ...C }); k.box(W + .02, .025, D + .02, '#8E6A3A', { p: [0, y + .012, 0], ...C }).box(W + .02, .025, D + .02, '#8E6A3A', { p: [0, y + h - .012, 0], ...C }); }); k.box(W + .16, .09, D + .12, LACQ, { p: [0, 1.89, 0], ...C }).box(W + .18, .025, D + .14, GOLD, { p: [0, 1.945, 0], ...C });
    k.push([0, 0, F + .012]);
    [[.24, 0], [1.06, 1]].forEach(([y, up]) => {
      [-.415, .415].forEach((x) => { k.sheet(rect(.72, .64, 0, 0), '#443340', { t: .015, p: [x, y + .07, 0], wobble: 0, ...C }); [[0, .025, .7, .012], [0, .615, .7, .012]].forEach(([dx, dy, w, h]) => k.box(w, h, .012, NACRE[0], { p: [x + dx, y + .07 + dy, .012], ...L })); [-.345, .345].forEach((dx) => k.box(.012, .6, .012, NACRE[2], { p: [x + dx, y + .39, .012], ...L })); });
      k.push([0, 0, .016]); if (up) { crane(k, -.52, y + .42, 1.15, 1); crane(k, .5, y + .46, 1.15, -1); crane(k, -.28, y + .2, .8, 1); crane(k, .26, y + .22, .8, -1); [[-.66, .6, .8, 0], [-.16, .58, .8, 2], [.66, .24, .9, 1], [.14, .62, .7, 4]].forEach(([x, dy, s, c]) => cloudy(k, x, y + dy, s, NACRE[c])); } else {
        /* 아래: 산과 소나무, 모란 */
        [-1, 1].forEach((q) => { k.sheet([[-.3, 0], [-.16, .24], [-.06, .12], [.08, .32], [.3, 0]], NACRE[2], { t: .01, p: [q * .415, y + .1, 0], wobble: 0, ...L }).sheet([[-.3, 0], [-.2, .1], [-.02, .05], [.16, .14], [.3, 0]], NACRE[0], { t: .01, p: [q * .415, y + .1, .006], wobble: 0, ...L }); k.stick([q * .62, y + .12, .01], [q * .56, y + .44, .01], .013, NACRE[3], { n: 5, ...L }); [[.56, .48, .09], [.64, .4, .07], [.5, .38, .06]].forEach(([x, dy, r]) => k.cyl(r, r, .012, NACRE[4], { p: [q * x, y + dy, .008], r: [HALF, 0, 0], n: 12, ...L })); blossom(k, q * .24, y + .5, .006, .075, NACRE[1], NACRE[3], L); blossom(k, q * .17, y + .36, .006, .05, NACRE[3], NACRE[1], L); }); k.cyl(.07, .07, .012, NACRE[3], { p: [-.5, y + .6, 0], r: [HALF, 0, 0], n: 16, ...L });
      } k.pop();
      /* 나비 경첩과 자물쇠 */
      k.cyl(.1, .1, .025, GOLD, { p: [0, y + .39, .015], r: [HALF, 0, 0], n: 20, ...C }).box(.15, .05, .05, DEEP, { p: [0, y + .37, .04], ...C }); [-.055, .055].forEach((x) => k.ring(.035, .008, DEEP, { p: [x, y + .31, .04], n: 12 })); [-.8, .8].forEach((x) => [.2, .58].forEach((dy) => { [-1, 1].forEach((q) => k.cyl(.035, .035, .015, GOLD, { p: [x + q * .03, y + dy + .02, .01], r: [HALF, 0, 0], n: 9, ...C }).cyl(.025, .025, .015, GOLD, { p: [x + q * .025, y + dy - .025, .01], r: [HALF, 0, 0], n: 9, ...C })); }));
    }); k.pop();
    /* 위에 올린 달항아리와 비단 보따리 */
    k.ball(.15, SNOW, { p: [-.46, 2.06, 0], s: [1, .92, 1], n: 16, m: 11, ...C }).cyl(.07, .08, .05, SNOW, { p: [-.46, 2.2, 0], n: 14, ...C }); k.box(.34, .16, .26, '#E8485A', { p: [.42, 2.03, 0], ...C }).box(.36, .03, .28, '#F9C93C', { p: [.42, 2.03, 0], ...C }); [-1, 1].forEach((q) => k.ball(.06, '#5E9FDB', { p: [.42 + q * .06, 2.14, 0], s: [1.3, .7, .8], n: 9, m: 6, ...C }));
  },
  flowerpalan(k) {
    k.box(2.5, .08, 1.7, '#D5D9E3', { p: [0, .04, 0] }); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) k.box(.46, .04, .5, (i + j) % 2 ? '#EDEFF5' : '#DDE2EC', { p: [-.98 + i * .49, .09, -.54 + j * .54] }); k.sheet(rect(1.5, 1.2, 0, -.6), '#C9464F', { t: .015, p: [0, .118, 0], ...LAY, ...C }).sheet(rect(1.34, 1.04, 0, -.52), '#E0605C', { t: .015, p: [0, .124, 0], ...LAY, ...C });
    /* 청사초롱 */
    [-1.3, 1.3].forEach((x) => { k.cyl(.1, .13, .1, '#B9BDCB', { p: [x, .1, .72], n: 10 }).stick([x, .1, .72], [x, 1.62, .72], .026, '#6F4A2E', { n: 7 }).stick([x, 1.58, .72], [x - Math.sign(x) * .26, 1.62, .72], .02, '#6F4A2E', { n: 6 }); const lx = x - Math.sign(x) * .25; k.stick([lx, 1.62, .72], [lx, 1.5, .72], .008, INK, { n: 4 }).cyl(.11, .11, .17, '#E0524C', { p: [lx, 1.4, .72], n: 12, ...L }).cyl(.11, .11, .17, '#4F7FC0', { p: [lx, 1.23, .72], n: 12, ...L }); [1.49, 1.14].forEach((y) => k.cyl(.12, .12, .025, GOLD, { p: [lx, y, .72], n: 12, ...C })); k.stick([lx, 1.13, .72], [lx, .98, .72], .016, SHINE, { n: 5 }); });
  }
};

export const cloudPuff = (k) => { k.ball(.2, SNOW, { n: 11, m: 8, ...S }).ball(.14, SNOW, { p: [.17, -.03, .02], n: 9, m: 7, ...S }).ball(.14, '#EDF4FD', { p: [-.17, -.03, 0], n: 9, m: 7, ...S }); };
const ship = (t, up) => [Math.sin(t * .8) * up * .05, .42 + Math.sin(t * 1.2) * .025 + up, Math.cos(t * .7) * up * .04];
export const LOT_MOVE = {
  frostharp: { parts: { flake: (k) => flake(k, .075, '#FFFFFF') }, at(t, put) { for (let i = 0; i < 6; i++) { const u = (t * .13 + i / 6) % 1, a = i * 2.3; put('flake', -.1 + Math.sin(a + t * .5) * .42, 1.75 - u * 1.45, .18 + Math.cos(a) * .14, t * .7 + i, t + i); } } },
  icehearth: {
    parts: { fire: (k) => k.sheet([[-.13, 0], [.13, 0], [.17, .16], [.1, .32], [.02, .5], [-.03, .3], [-.11, .36], [-.17, .15]], '#5EA8FF', { t: .05, wobble: 0, ...L }).sheet([[-.07, .01], [.07, .01], [.08, .13], [0, .3], [-.08, .12]], '#DDF6FF', { t: .06, wobble: 0, ...L }), flake: (k) => flake(k, .06, '#FFFFFF'), dot: (k) => k.ball(.022, '#9FE3FF', { n: 6, m: 5, ...L }) },
    at(t, put) { for (let i = 0; i < 4; i++) put('fire', -.27 + i * .18, .3 + Math.sin(t * 5 + i * 2) * .035 - (i % 3 ? 0 : .07), .1 - (i % 2) * .1, Math.sin(t * 3 + i) * .3, Math.sin(t * 6 + i * 1.7) * .13); for (let i = 0; i < 8; i++) { const u = (t * .16 + i / 8) % 1; put(i % 2 ? 'flake' : 'dot', Math.sin(i * 2.4) * (.3 + u * .6), .6 + u * 2.1, .46 + Math.cos(i * 1.7) * .08, t * .6 + i, t * .8 + i); } }
  },
  chocofountain: {
    parts: { drip: (k) => k.ball(.035, '#94583C', { s: [1, 1.5, 1], n: 8, m: 6, ...C }), heart: (k) => k.ball(.03, '#F58FB0', { p: [-.02, .01, 0], n: 7, m: 5, ...C }).ball(.03, '#F58FB0', { p: [.02, .01, 0], n: 7, m: 5, ...C }).solid(new THREE.ConeGeometry(.045, .06, 9), '#F58FB0', { p: [0, -.025, 0], r: [Math.PI, 0, 0], ...C }) },
    at(t, put) { [[1.72, .17, 1.5, 6], [1.44, .26, 1.18, 8], [1.12, .36, .9, 10]].forEach(([a, r, b, n], j) => { for (let i = 0; i < n; i++) { const u = (t * .9 + i * .37 + j * .2) % 1, q = (i + .5) / n * TAU; put('drip', Math.cos(q) * r, a - (a - b) * u * u, Math.sin(q) * r); } }); for (let i = 0; i < 4; i++) { const u = (t * .2 + i / 4) % 1, a = i * 1.9; put('heart', Math.cos(a) * .3, 2 + u * .7, Math.sin(a) * .3, 0, Math.sin(t * 2 + i) * .3); } }
  },
  orrery: {
    parts: Object.fromEntries(PLANETS.map(([r, s, c], i) => [`p${i}`, (k) => { k.stick([0, -.24 - i * .012, 0], [r, -.24 - i * .012, 0], .009, GOLD, { n: 5 }).stick([r, -.24 - i * .012, 0], [r, -s * .8, 0], .009, GOLD, { n: 5 }).ball(s, c, { p: [r, 0, 0], n: 13, m: 10, ...C }); if (i === 2) k.ball(s * .55, '#7CC25A', { p: [r + s * .35, s * .25, s * .5], s: [1, .8, .7], n: 8, m: 6, ...C }).ball(.018, SNOW, { p: [r + .1, .05, 0], n: 7, m: 5 }); if (i === 4) { [-.3, .2].forEach((y) => k.ring(s * .95, .012, '#C98A5E', { p: [r, y * s, 0], r: [HALF, 0, 0], n: 20 })); k.ball(.03, '#D9604C', { p: [r + .03, -.03, s * .92], s: [1.4, .8, .5], n: 7, m: 5 }); } if (i === 5) k.ring(s * 1.6, .018, '#F8E8BE', { p: [r, 0, 0], r: [HALF - .35, 0, 0], s: [1, 1, .4], n: 26, ...C }); }])),
    at(t, put) { PLANETS.forEach(([, , , v], i) => put(`p${i}`, 0, SUN, 0, t * v * .6 + i * 2.1)); }
  },
  rocketship: {
    parts: {
      ship(k) {
        k.cyl(.44, .36, .5, SNOW, { p: [0, .35, 0], n: 20, ...C }).cyl(.44, .44, .9, SNOW, { p: [0, 1.05, 0], n: 20, ...C }).cyl(.3, .44, .5, SNOW, { p: [0, 1.75, 0], n: 20, ...C }).solid(new THREE.ConeGeometry(.3, .6, 20), '#E8685C', { p: [0, 2.3, 0], ...C }).ball(.07, GOLD, { p: [0, 2.62, 0], n: 9, m: 7, ...C }); ringAt(k, .31, .03, GOLD, 2, { n: 24 }); ringAt(k, .445, .03, '#E8685C', 1.48, { n: 26 }); k.cyl(.45, .45, .12, '#5E9FDB', { p: [0, .66, 0], n: 20, ...C }).cyl(.26, .34, .16, '#5B6070', { p: [0, .05, 0], n: 16 });
        k.cyl(.19, .19, .06, '#BFE3F8', { p: [0, 1.76, .36], r: [HALF - .28, 0, 0], n: 20, ...L }).ring(.19, .035, GOLD, { p: [0, 1.76, .38], r: [-.28, 0, 0], n: 22, ...C }); round(4, (a) => k.push([0, 0, 0], [0, a + Math.PI / 4, 0]).sheet([[.36, .18], [.86, -.26], [.9, .18], [.44, .86]], '#E8685C', { t: .09, wobble: 0, edge: '#F7A08A', ...C }).pop()); star(k, 0, 2.02, .31, .07, SHINE, { r: [-.28, 0, 0] });
        /* 앞에 매단 빨간 의자 */
        k.box(.5, .08, .36, '#C9464F', { p: [0, .86, .6], ...C }).box(.5, .4, .07, '#E0605C', { p: [0, 1.08, .47], ...C }); [-.24, .24].forEach((x) => k.stick([x, .86, .44], [x, .6, .4], .025, GOLD, { n: 6 }).box(.05, .05, .34, GOLD, { p: [x, 1.04, .6], ...C }));
      },
      fire(k) { k.cone(.2, .62, '#F9A13B', { p: [0, 0, 0], r: [Math.PI, 0, 0], n: 9, ...L }).cone(.11, .4, SHINE, { p: [0, 0, .1], r: [Math.PI, 0, 0], n: 7, ...L }); }, puff: cloudPuff, star: (k) => k.sheet(starPts(.08), SHINE, { t: .03, wobble: 0, ...L })
    },
    at(t, put, up = 0) { const [x, y, z] = ship(t, up); put('ship', x, y, z, 0, Math.sin(t * .8) * .02); if (up > .02) { put('fire', x, y, z, t * 7, Math.sin(t * 23) * .06); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, u = (t * .5 + i / 7) % 1; put('puff', Math.cos(a) * (.3 + u * .9), .3 + u * .25, Math.sin(a) * (.3 + u * .9), a); } } for (let i = 0; i < 5; i++) { const a = t * .4 + i * TAU / 5; put('star', Math.cos(a) * .95, 2.4 + up * .9 + Math.sin(t + i * 2) * .5, Math.sin(a) * .95, 0, t + i); } },
    seat: (t, up) => { const [x, y, z] = ship(t, up); return [x, y + .92, z + .62]; }, sec: 15, lift: 7, size: .5, view: .85
  },
  mushbed: { parts: { bug: (k) => k.ball(.035, '#E9FFB0', { n: 8, m: 6, ...L }) }, at(t, put) { for (let i = 0; i < 7; i++) { const a = t * .3 + i * .9; put('bug', Math.cos(a) * (.5 + (i % 3) * .2), 1.15 + Math.sin(t * .9 + i * 1.7) * .28, .1 + Math.sin(a * 1.3) * .8); } } },
  fairyswing: {
    parts: { fairy(k) { k.ball(.055, '#FFF6C0', { n: 9, m: 7, ...L }).ball(.04, '#FBDDC8', { p: [0, .08, 0], n: 8, m: 6 }).ball(.042, '#F2A33C', { p: [0, .1, -.015], n: 8, m: 6 }); [-1, 1].forEach((q) => k.sheet([[0, 0], [q * .16, .1], [q * .17, .01], [q * .02, -.03]], '#D6F0FF', { t: .012, p: [0, .03, -.04], r: [0, q * .5, 0], wobble: 0, ...L }).sheet([[0, 0], [q * .1, -.03], [q * .08, -.11]], '#F6D8EC', { t: .012, p: [0, .02, -.04], r: [0, q * .5, 0], wobble: 0, ...L })); }, dust: (k) => k.sheet(starPts(.035), SHINE, { t: .015, wobble: 0, ...L }) },
    at(t, put) { for (let i = 0; i < 4; i++) { const a = t * (.45 + i * .06) + i * 1.57, r = 1.02 + (i % 2) * .22, y = 1.15 + i * .42 + Math.sin(t * 1.5 + i * 2) * .18; put('fairy', Math.cos(a) * r, y, -Math.sin(a) * r, 0, Math.sin(t * 6 + i) * .12); for (let j = 1; j < 4; j++) { const b = a - j * .13; put('dust', Math.cos(b) * r, y - j * .05 + Math.sin(t * 5 + j) * .02, -Math.sin(b) * r, 0, t * 2 + j); } } }
  },
  flowerpalan: {
    parts: {
      gama(k) {
        const RED = '#D9434F'; [-.62, .62].forEach((z) => k.stick([-1.42, .16, z * .62], [1.42, .16, z * .62], .04, '#8C5E3C', { n: 8, ...K }).ball(.06, GOLD, { p: [-1.44, .16, z * .62], n: 8, m: 6, ...C }).ball(.06, GOLD, { p: [1.44, .16, z * .62], n: 8, m: 6, ...C })); k.box(1.16, .12, .96, '#6F4A2E', { p: [0, .22, 0], ...K }).box(.98, .1, .72, '#F9C6DE', { p: [0, .32, -.04], ...C });
        k.box(1.1, .96, .07, RED, { p: [0, .76, -.44], ...C }); [-.53, .53].forEach((x) => { k.box(.07, .96, .88, RED, { p: [x, .76, 0], ...C }).box(.09, .46, .5, '#FFF4D6', { p: [x, .84, 0], ...L }); for (let i = 0; i < 4; i++) k.box(.1, .46, .02, '#6F4A2E', { p: [x, .84, -.19 + i * .127] }); [.7, .84, .98].forEach((y) => k.box(.1, .02, .5, '#6F4A2E', { p: [x, y, 0] })); blossom(k, x * .9, .46, .46, .07, '#F9BFD1'); }); k.box(1.1, .16, .07, RED, { p: [0, 1.17, .44], ...C }); [[-.38, 0], [0, 1], [.38, 2]].forEach(([x, i]) => blossom(k, x, 1.17, .49, .07, ['#FFF8DC', '#F9BFD1', '#CFE8F6'][i]));
        /* 걷어 올린 발과 기와지붕 */
        [-1, 1].forEach((q) => k.sheet([[0, 0], [q * .3, 0], [q * .07, -.42], [0, -.7]], '#5E9FDB', { t: .03, p: [-q * .48, 1.1, .46], wobble: 0, ...C }).ball(.045, GOLD, { p: [-q * .44, .7, .48], n: 8, m: 6, ...C }));
        k.box(1.5, .07, 1.28, '#3FA887', { p: [0, 1.29, 0], ...C }); k.push([0, 1.32, 0]); roof(k, 4, 1.08, .46, 0, ['#35507E', '#3F5F94'], { bulge: -.1 }); k.pop(); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => { k.stick([x * .72, 1.36, z * .72], [x * .9, 1.5, z * .9], .04, '#35507E', { n: 7, ...C }).ball(.055, GOLD, { p: [x * .9, 1.52, z * .9], n: 8, m: 6, ...C }).stick([x * .74, 1.26, z * .64], [x * .74, 1.04, z * .64], .014, '#F9C93C', { n: 5 }); k.cyl(.02, .045, .15, '#E8485A', { p: [x * .74, .97, z * .64], n: 8, ...C }); });
        k.ball(.12, GOLD, { p: [0, 1.84, 0], n: 12, m: 9, ...C }); round(7, (a, i) => blossom(k, Math.cos(a) * .2, 1.72 + Math.abs(Math.cos(a)) * .03, Math.sin(a) * .2 + .04, .075, i % 2 ? '#F58FB0' : '#FFF8DC'));
      }, puff: cloudPuff, petal: (k) => k.sheet([[0, -.05], [.04, 0], [0, .06], [-.04, 0]], '#F9BFD1', { t: .012, wobble: 0, ...C })
    },
    at(t, put, up = 0) {
      const [x, y, z, ry, tilt] = drift(t, up), c = Math.cos(ry), s = Math.sin(ry); put('gama', x, y, z, ry, tilt); [[-1.22, .36], [1.22, .36], [-1.22, -.36], [1.22, -.36]].forEach(([a, b], i) => put('puff', x + a * c + b * s, y - .02 + Math.sin(t * 1.6 + i * 1.7) * .035, z - a * s + b * c, i)); for (let i = 0; i < 8; i++) { const u = (t * .16 + i / 8) % 1, a = i * 2.4 + t * .3; put('petal', x + Math.cos(a) * (.7 + (i % 3) * .2), y + 2 - u * 1.9, z + Math.sin(a) * .7, t + i, t * 1.4 + i); }
    },
    seat: (t, up) => { const [x, y, z] = drift(t, up); return [x, y + .38, z + .14]; }, sec: 16, lift: 4.6, size: .5, view: .85
  }
};
