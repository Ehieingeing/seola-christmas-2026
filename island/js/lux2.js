/* 리미티드 명품: 온 섬에 하나씩만 있는 물건의 모양과 움직임 (이름과 값은 goods.js의 limited, 사는 법은 limited.js).
   쓰는 법은 lux.js의 LUX, MOVE 와 같아요. 발치가 0이고 앞은 +z */
import * as THREE from 'three';
import { starPts } from '../../js/paper.js';

const HALF = Math.PI / 2, TAU = Math.PI * 2, SNOW = '#FFFDF6', INK = '#3B2A1E', GOLD = '#F9C93C', DEEP = '#E3A21F', SHINE = '#FFE27A', NIGHT = '#2E3A78', DUSK = '#4B4FA0', LILAC = '#B9A5F0', PINK = '#F5B5DC', AQUA = '#9FE3F5', STONE = '#D5D9E3', JADE = '#4FB59A', RUBY = '#E0524C';
const C = { bucket: 'crayon' }, G = { bucket: 'glow' }, flat = { r: [-HALF, 0, 0], wobble: 0 };
const round = (n, fn) => { for (let i = 0; i < n; i++) fn(i / n * TAU, i); };
const ringAt = (k, r, t, c, y, o = {}) => k.ring(r, t, c, { p: [0, y, 0], r: [HALF, 0, 0], n: 32, ...o });
const star = (k, x, y, z, r, c, o = {}) => k.sheet(starPts(r), c, { t: .03, p: [x, y, z], wobble: 0, ...G, ...o });
/* 육각 수정 한 자루: 길이 h, 굵기 r */
const gem = (k, p, r, h, c, rot = [0, 0, 0]) => k.push(p, rot).cyl(r, r * .8, h * .62, c, { p: [0, h * .31, 0], n: 6, ...C }).solid(new THREE.ConeGeometry(r, h * .38, 6), c, { p: [0, h * .81, 0], ...C }).pop();

/* ---------- 황금 용: 여의주 둘레를 헤엄치듯 돌아요. 타면 점점 크게 돌며 하늘로 올라가요 ---------- */
const SPEED = .78, STEP = .165, SEGS = 21, RIDER = 4;
const coil = (t, i, up) => { const a = t * SPEED - 1.2 - i * STEP / (1 + up * .16), r = 1.2 + up * .34, y = 1.95 + Math.sin(a * 2 + t * .2) * .34 + up; return [Math.cos(a) * r, y, -Math.sin(a) * r, a + HALF, Math.atan2(Math.cos(a * 2 + t * .2) * .68, r)]; };
const scale = (r, leg) => (k) => {
  k.ball(r, GOLD, { s: [1.15, 1, 1], n: 11, m: 8, ...C }).ball(r * .86, '#FFF0C2', { p: [0, -r * .3, 0], s: [1.2, .85, .8], n: 9, m: 7, ...C });
  k.sheet([[-r * .8, 0], [r * .5, 0], [-r * .75, r * .95]], RUBY, { t: .05, p: [0, r * .78, 0], wobble: 0, edge: '#F7A08A', ...C });
  [-1, 1].forEach((q) => k.ring(r * .62, .018, DEEP, { p: [0, r * .1, q * r * .72], n: 12, arc: Math.PI }));
  if (leg) [-1, 1].forEach((q) => { k.stick([0, -r * .4, q * r * .6], [.1, -r * 1.35, q * r * 1.15], .05, GOLD, { n: 7, ...C }).ball(.075, SHINE, { p: [.12, -r * 1.4, q * r * 1.18], n: 8, m: 6, ...C }); [-.05, 0, .05].forEach((z) => k.stick([.13, -r * 1.42, q * r * 1.18 + z], [.22, -r * 1.58, q * r * 1.18 + z * 1.6], .018, SNOW, { n: 5 })); });
};
const dragon = {
  parts: {
    head(k) {
      k.ball(.34, GOLD, { s: [1.05, .95, .95], n: 14, m: 10, ...C }).ball(.24, '#FFE9A8', { p: [.3, -.07, 0], s: [1.15, .78, 1], n: 12, m: 9, ...C }).ball(.05, DEEP, { p: [.55, .04, .09], n: 7, m: 6 }).ball(.05, DEEP, { p: [.55, .04, -.09], n: 7, m: 6 }).box(.3, .012, .3, '#B5552F', { p: [.38, -.15, 0] });
      [-1, 1].forEach((q) => {
        k.ball(.1, SNOW, { p: [.2, .17, q * .22], n: 10, m: 8 }).ball(.06, INK, { p: [.255, .18, q * .265], n: 8, m: 7 }).ball(.02, SNOW, { p: [.3, .21, q * .285], n: 6, m: 5 }).ball(.05, '#F5A0A0', { p: [.27, -.02, q * .26], s: [1, .7, .6], n: 7, m: 5 });
        k.stick([-.02, .27, q * .14], [-.16, .58, q * .24], .035, SNOW, { n: 7, ...C }).stick([-.1, .45, q * .2], [.04, .6, q * .3], .026, SNOW, { n: 6, ...C }).stick([-.16, .58, q * .24], [-.3, .7, q * .24], .026, SNOW, { n: 6, ...C });
        k.stick([.48, -.03, q * .16], [.66, -.12, q * .42], .016, RUBY, { n: 5 }).stick([.66, -.12, q * .42], [.52, -.02, q * .66], .014, RUBY, { n: 5 }); k.sheet([[0, 0], [-.3, .16], [-.22, -.06]], GOLD, { t: .05, p: [-.1, .1, q * .32], r: [0, q * .5, 0], wobble: 0, ...C });
      });
      [[-.2, .24, 0], [-.28, .08, .18], [-.28, .08, -.18], [-.3, -.1, .12], [-.3, -.1, -.12], [-.32, .1, 0]].forEach(([x, y, z], i) => k.ball(.13, i % 2 ? RUBY : '#F2803F', { p: [x, y, z], s: [1.3, .9, .9], n: 8, m: 6, ...C })); [0, .05, -.05].forEach((z) => k.stick([.3, -.24, z], [.2, -.46, z * 2.4], .022, '#F2803F', { n: 5 }));
    },
    neck: scale(.2), body: scale(.235), legs: scale(.235, 1), slim: scale(.17), thin: scale(.12),
    tail(k) { k.ball(.09, GOLD, { n: 8, m: 6, ...C }); [[-.45, .18], [-.58, 0], [-.45, -.18]].forEach(([x, y], i) => k.sheet([[0, .07], [x, y + .06], [x - .06, y - .05], [0, -.07]], i % 2 ? '#F2803F' : RUBY, { t: .05, wobble: 0, ...C })); },
    pearl(k) { k.ball(.3, AQUA, { n: 16, m: 12, ...G }).ball(.1, '#FFFFFF', { p: [-.1, .14, .2], n: 9, m: 7, ...G }); [0, 1, 2].forEach((i) => k.push([0, 0, 0], [0, i * TAU / 3, 0]).sheet([[-.1, 0], [.1, 0], [.02, .34]], '#FFD45E', { t: .03, p: [0, .24, .06], wobble: 0, ...G }).pop()); },
    spark: (k) => k.sheet(starPts(.09, .4), SHINE, { t: .03, wobble: 0, ...G })
  },
  at(t, put, up = 0) {
    for (let i = 0; i < SEGS; i++) { const [x, y, z, ry, tilt] = coil(t, i, up); put(i === 0 ? 'head' : i < 3 ? 'neck' : i === 6 || i === 13 ? 'legs' : i < 14 ? 'body' : i < 17 ? 'slim' : i < 20 ? 'thin' : 'tail', x, y + (i ? 0 : .1), z, ry, tilt); }
    put('pearl', 0, 2.05 + Math.sin(t * 1.6) * .06, 0, t * .6); for (let i = 0; i < 5; i++) { const a = -t * .5 + i * TAU / 5; put('spark', Math.cos(a) * .62, 2.05 + Math.sin(t * 1.3 + i * 2) * .35, Math.sin(a) * .62, 0, t + i); }
  },
  seat: (t, up) => { const [x, y, z] = coil(t, RIDER, up); return [x, y + .2, z]; }, sec: 18, lift: 6, size: .55, view: .8
};

/* ---------- 밤하늘 고래: 몸에 별자리가 반짝이는 고래. 타면 크게 돌며 구름 위로 헤엄쳐요 ---------- */
const swim = (t, up) => { const a = t * .42 + 2.1, r = .3 + up * .52; return [Math.cos(a) * r, 2.35 + Math.sin(t * .9) * .1 + up, -Math.sin(a) * r, a + HALF, Math.sin(t * .9 + .6) * .07]; };
const SKYSTARS = [[.55, .36, .42, .07], [.2, .52, .46, .05], [-.12, .36, .56, .06], [-.45, .5, .36, .05], [-.62, .26, .42, .06], [.38, .1, .68, .045], [.02, .14, .7, .05]];
const whale = {
  parts: {
    body(k) {
      k.ball(.78, NIGHT, { p: [.12, 0, 0], s: [1.34, .86, .94], n: 20, m: 14, ...C }).ball(.72, '#F1EEFF', { p: [.2, -.14, 0], s: [1.3, .72, .88], n: 18, m: 12, ...C }).ball(.46, NIGHT, { p: [-.78, .1, 0], s: [1.35, .74, .7], n: 14, m: 10, ...C }).ball(.27, NIGHT, { p: [-1.28, .24, 0], s: [1.35, .72, .62], n: 11, m: 8, ...C });
      for (let i = 0; i < 4; i++) [-1, 1].forEach((q) => k.stick([.98 - i * .07, -.42 - i * .035, q * (.1 + i * .11)], [.1, -.66 + i * .03, q * (.1 + i * .13)], .014, '#C9C2EE', { n: 5 }));
      [-1, 1].forEach((q) => { k.ball(.1, SNOW, { p: [.86, .06, q * .5], n: 10, m: 8 }).ball(.066, INK, { p: [.91, .06, q * .55], n: 9, m: 7 }).ball(.024, SNOW, { p: [.95, .1, q * .58], n: 6, m: 5 }).ball(.08, PINK, { p: [.9, -.14, q * .5], s: [1, .6, .6], n: 8, m: 6 }); SKYSTARS.forEach(([x, y, z, r], i) => star(k, x, y, q * z, r, i % 2 ? SHINE : SNOW, { r: [-.5 * q + (q < 0 ? Math.PI : 0), 0, 0] })); SKYSTARS.slice(1, 5).forEach(([x, y, z], i) => { const [a, b, c] = SKYSTARS[i]; k.stick([a, b, q * c], [x, y, q * z], .012, '#CFE0FF', { n: 4, ...G }); }); });
      k.ring(.3, .05, GOLD, { p: [-.05, .62, 0], r: [HALF, 0, 0], n: 20, ...C }).ball(.3, '#F39BB8', { p: [-.05, .6, 0], s: [1, .3, 1], n: 12, m: 7, ...C }); k.cyl(.07, .09, .06, DUSK, { p: [.52, .62, 0], n: 10, ...C });
    },
    fin: (k) => k.sheet([[0, .1], [-.18, .08], [-.5, -.34], [-.34, -.42], [.05, -.12]], DUSK, { t: .07, wobble: 0, edge: LILAC, ...C }),
    tail: (k) => k.push([0, 0, 0], [HALF, 0, 0]).sheet([[.1, 0], [-.12, .16], [-.46, .58], [-.62, .5], [-.44, .08], [-.44, -.08], [-.62, -.5], [-.46, -.58], [-.12, -.16]], DUSK, { t: .09, wobble: 0, edge: LILAC, ...C }).pop(),
    drop: (k) => k.sheet(starPts(.1), SHINE, { t: .03, wobble: 0, ...G }), puff: (k) => k.ball(.2, SNOW, { n: 9, m: 7, bucket: 'snow' })
  },
  at(t, put, up = 0) {
    const [x, y, z, ry, tilt] = swim(t, up), c = Math.cos(ry), s = Math.sin(ry), on = (a, b, d) => [x + a * c + d * s, y + b, z - a * s + d * c]; put('body', x, y, z, ry, tilt);
    const flap = Math.sin(t * 1.8); put('tail', ...on(-1.55, .32 + flap * .05, 0), ry, flap * .32); [-1, 1].forEach((q) => put('fin', ...on(.32, -.3, q * .62), ry, 0, q * (.7 + flap * .22)));
    for (let i = 0; i < 6; i++) { const u = (t * .55 + i / 6) % 1, a = i * 2.4; put('drop', ...on(.52 + Math.cos(a) * u * .42, .72 + 3 * u * (1 - u) * .95, Math.sin(a) * u * .42), 0, t * 2 + i); }
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + t * .12; put('puff', Math.cos(a) * 1.15, .48 + Math.sin(t + i * 2) * .05, Math.sin(a) * 1.15, a); }
  },
  seat: (t, up) => { const [x, y, z, ry] = swim(t, up); return [x - .05 * Math.cos(ry), y + .64, z + .05 * Math.sin(ry)]; }, sec: 18, lift: 6.2, size: .55, view: .8
};

/* ---------- 은하수 피아노: 건반을 누르면 별이 떠올라요 ---------- */
const BODY = [[-.82, -.52], [.82, -.52], [.82, .16], [.6, .46], [.18, .62], [-.08, .94], [-.42, 1.1], [-.82, 1.02]], KEYS = ['#FF9AAE', '#FFC27A', '#FFE58A', '#A8E6A0', '#8FD8F5', '#A9B4FF', '#DDA8F5'];
const swirl = (k, put) => { for (let i = 0; i < 34; i++) { const a = i * .42, r = .05 + i * .0125; put(Math.cos(a) * r * 1.25, Math.sin(a) * r, i); put(-Math.cos(a) * r * 1.25, -Math.sin(a) * r, i + 1); } };

export const LIMITED_SHAPE = {
  golddragon(k) {
    k.cyl(1.42, 1.48, .2, STONE, { p: [0, .1, 0], n: 32 }).cyl(1.24, 1.28, .16, SNOW, { p: [0, .28, 0], n: 32 }); ringAt(k, 1.44, .05, GOLD, .2, { n: 40 }); ringAt(k, 1.25, .035, GOLD, .36, { n: 36 });
    round(8, (a, i) => k.push([0, 0, 0], [0, a, 0]).ball(.2, i % 2 ? SNOW : '#DCEBFA', { p: [0, .42, 1], s: [1.5, .8, .9], n: 10, m: 7, bucket: 'snow' }).ball(.14, SNOW, { p: [.24, .4, 1.02], n: 9, m: 7, bucket: 'snow' }).pop());
    k.cyl(.3, .44, .5, JADE, { p: [0, .6, 0], n: 16, ...C }).cyl(.2, .26, .62, '#63C9AC', { p: [0, 1.1, 0], n: 14, ...C }).cyl(.4, .2, .2, GOLD, { p: [0, 1.48, 0], n: 18, ...C }); [.86, 1.38].forEach((y, i) => ringAt(k, i ? .23 : .31, .035, GOLD, y, { n: 20 }));
    round(6, (a) => k.push([0, 1.56, 0], [0, a, 0]).sheet([[-.13, 0], [.13, 0], [0, .26]], SHINE, { t: .04, p: [0, 0, .32], r: [.5, 0, 0], wobble: 0, ...C }).pop());
    k.box(.86, .3, .05, DEEP, { p: [0, .2, 1.46], ...C }).box(.76, .21, .06, '#FFF3C4', { p: [0, .2, 1.47] }); star(k, 0, .2, 1.51, .08, RUBY, { bucket: 'paper' }); [-.24, .24].forEach((x) => k.box(.18, .03, .02, DEEP, { p: [x, .2, 1.505] }));
  },
  skywhale(k) {
    k.cyl(1.4, 1.46, .16, NIGHT, { p: [0, .08, 0], n: 36, ...C }).cyl(1.26, 1.26, .03, DUSK, { p: [0, .17, 0], n: 36, ...C }); ringAt(k, 1.4, .045, GOLD, .16, { n: 40 }); ringAt(k, .86, .014, '#CFE0FF', .19, { n: 36, ...G });
    for (let i = 0; i < 22; i++) { const a = i * 2.4, r = .22 + (i % 7) * .145; k.sheet(starPts(.04 + (i % 3) * .018), i % 3 ? SHINE : SNOW, { t: .012, p: [Math.cos(a) * r, .192, Math.sin(a) * r], ...flat, ...G }); }
    round(5, (a, i) => k.push([0, 0, 0], [0, a + .3, 0]).cyl(.03, .035, .42, GOLD, { p: [0, .38, 1.28], n: 8, ...C }).ball(.09, [SHINE, AQUA, PINK][i % 3], { p: [0, .64, 1.28], n: 10, m: 8, ...G }).pop()); k.box(.7, .09, .3, '#D9AC73', { p: [0, .045, 1.5], bucket: 'kraft' });
  },
  crystaltree(k) {
    k.cyl(1.1, 1.18, .34, '#EDE7FA', { p: [0, .17, 0], n: 30, ...C }).cyl(1, 1, .05, '#8E7CC9', { p: [0, .34, 0], n: 28, ...C }); ringAt(k, 1.12, .05, GOLD, .34, { n: 36 }); ringAt(k, 1.19, .035, GOLD, .03, { n: 36 });
    round(9, (a, i) => gem(k, [Math.cos(a) * .78, .34, Math.sin(a) * .78], .07 + (i % 3) * .02, .32 + (i % 4) * .12, [LILAC, AQUA, PINK][i % 3], [Math.sin(a) * .3, 0, -Math.cos(a) * .3]));
    k.stick([0, .3, 0], [.05, 1.2, 0], .17, '#C6B6F2', { n: 7, ...C }).stick([.05, 1.15, 0], [-.04, 2, .02], .12, '#CFC1F5', { n: 7, ...C }).stick([-.04, 1.95, .02], [0, 2.6, 0], .075, '#DAD0F8', { n: 6, ...C });
    /* 가지마다 수정 잎이 층층이 달려요 */
    const tone = [PINK, LILAC, AQUA, '#FFE3A3', '#B8F0D2']; [[1.25, 1, 7, .5], [1.7, .88, 7, .46], [2.12, .66, 6, .4], [2.5, .4, 5, .34]].forEach(([y, r, n, h], j) => round(n, (a_, i) => { const a = a_ + j * .45, x = Math.cos(a) * r, z = Math.sin(a) * r, t = y + .28 + (i % 2) * .1; k.stick([0, y, 0], [x * .9, t, z * .9], .038, '#CFC1F5', { n: 5, ...C }); [0, 1, 2].forEach((q) => { const u = .58 + q * .24, c = tone[(i + j + q) % 5]; gem(k, [x * u, y + (t - y) * u, z * u], .085, h * (.62 + q * .2), c, [Math.sin(a) * (.35 + q * .25), 0, -Math.cos(a) * (.35 + q * .25)]); }); k.solid(new THREE.OctahedronGeometry(.08), tone[(i + j) % 5], { p: [x * .96, t - .26, z * .96], s: [.8, 1.5, .8], ...G }).stick([x * .96, t, z * .96], [x * .96, t - .16, z * .96], .008, GOLD, { n: 4 }); }));
    gem(k, [0, 2.55, 0], .14, .8, '#FFF0C2'); star(k, 0, 3.42, 0, .2, SHINE);
  },
  galaxypiano(k) {
    const lay = (pts, c, y, t, o = {}) => k.sheet(pts, c, { t, p: [0, y, -.12], ...flat, ...C, ...o }), small = (q) => BODY.map(([x, y]) => [x * q, (y - .25) * q + .25]);
    lay(BODY, NIGHT, .86, .3, { edge: '#39468C' }); lay(small(.95), GOLD, 1.012, .02); lay(small(.91), '#1F2859', 1.022, .02); for (let i = 0; i < 9; i++) k.box(.01, .01, .5 + Math.max(0, .42 - i * .06), [AQUA, PINK, SHINE][i % 3], { p: [-.62 + i * .13, 1.045, -.42 - Math.max(0, .21 - i * .03)], ...G });
    /* 뚜껑 안쪽에 은하수가 소용돌이쳐요 */
    k.push([-.82, 1.04, -.12], [0, 0, .7]).sheet(BODY.map(([x, y]) => [x + .82, y]), NIGHT, { t: .05, p: [0, .02, 0], edge: GOLD, ...flat, ...C }).push([0, -.018, 0], [HALF, 0, 0]); k.sheet(BODY.map(([x, y]) => [(x + .82) * .93 + .05, -((y - .25) * .93 + .25)]).reverse(), '#3B3F92', { t: .012, wobble: 0, ...C }); swirl(k, (x, y, i) => k.ball(.018 + (i % 4) * .007, [SNOW, PINK, AQUA, SHINE][i % 4], { p: [.74 + x, -.2 - y, .02], s: [1, 1, .5], n: 6, m: 4, ...G })); k.pop().pop(); k.stick([.56, 1.02, -.3], [.28, 1.9, -.34], .022, GOLD, C);
    k.box(1.64, .12, .36, NIGHT, { p: [0, .8, .54], ...C }).box(1.68, .03, .4, GOLD, { p: [0, .73, .54], ...C }); for (let i = 0; i < 14; i++) k.box(.096, .05, .24, KEYS[i % 7], { p: [-.663 + i * .102, .88, .56], ...G }); [0, 1, 3, 4, 5, 7, 8, 10, 11, 12].forEach((i) => k.box(.05, .045, .14, '#1F2859', { p: [-.612 + i * .102, .925, .51] })); [-.77, .77].forEach((x) => k.box(.1, .2, .38, NIGHT, { p: [x, .88, .54], ...C }));
    k.sheet([[-.36, 0], [.36, 0], [.36, .3], [0, .42], [-.36, .3]], GOLD, { t: .03, p: [0, 1.02, .28], r: [-.2, 0, 0], wobble: 0, ...C }).sheet([[-.26, .04], [.26, .04], [.26, .3], [-.26, .3]], SNOW, { t: .02, p: [0, 1.03, .315], r: [-.2, 0, 0], wobble: 0 }); [[-.13, 1.18], [.02, 1.25], [.14, 1.16]].forEach(([x, y], i) => star(k, x, y, .31, .05, [RUBY, DUSK, JADE][i], { bucket: 'paper' }));
    for (let i = 0; i < 12; i++) star(k, -.76 + (i * .137) % 1.52, .76 + (i * .071) % .2, .38 - .0 + (i % 2) * .001, .03, SHINE); [[-.66, .34], [.66, .34], [-.5, -.98]].forEach(([x, z]) => k.cyl(.085, .05, .7, GOLD, { p: [x, .37, z], n: 10, ...C }).ball(.065, SHINE, { p: [x, .06, z], n: 8, m: 6, ...C })); k.stick([0, .74, .1], [0, .16, .16], .03, GOLD).box(.24, .03, .16, GOLD, { p: [0, .12, .22] });
    /* 토성 의자 */
    k.ball(.27, '#F5A36B', { p: [0, .3, 1.02], s: [1.1, .8, 1.1], n: 16, m: 11, ...C }).ring(.4, .035, GOLD, { p: [0, .3, 1.02], r: [HALF - .18, 0, 0], n: 28, ...C }).cyl(.24, .24, .06, RUBY, { p: [0, .49, 1.02], n: 18, ...C }).cyl(.14, .2, .08, NIGHT, { p: [0, .04, 1.02], n: 14, ...C });
  },
  moonbed(k) {
    /* 머리맡의 커다란 초승달 */
    const moon = []; for (let i = 0; i <= 26; i++) { const a = -2.35 + i / 26 * 4.7; moon.push([Math.sin(a) * 1.12, 1.22 - Math.cos(a) * 1.12]); } for (let i = 26; i >= 0; i--) { const a = -2.2 + i / 26 * 4.4; moon.push([Math.sin(a) * .93, 1.48 - Math.cos(a) * .98]); }
    k.sheet(moon, '#FFE08A', { t: .26, p: [0, .12, -.98], wobble: 0, edge: GOLD, ...C }).ball(.09, '#F7B9A0', { p: [-.42, .62, -.84], s: [1.3, .8, .4], n: 9, m: 6 }).ball(.09, '#F7B9A0', { p: [.42, .62, -.84], s: [1.3, .8, .4], n: 9, m: 6 });
    /* 구름 침대 */
    round(11, (a, i) => k.ball(.3 + (i % 3) * .045, i % 2 ? SNOW : '#E6EEFB', { p: [Math.sin(a) * .82, .26, Math.cos(a) * .92 + .06], s: [1, .82, 1], n: 11, m: 8, bucket: 'snow' })); k.box(1.56, .3, 1.84, '#E6EEFB', { p: [0, .3, .04], bucket: 'snow' }).box(1.5, .2, 1.8, SNOW, { p: [0, .5, .04], bucket: 'snow' }).box(1.6, .15, 1.16, NIGHT, { p: [0, .6, .42], ...C }).box(1.62, .16, .2, SHINE, { p: [0, .605, -.16], ...C });
    for (let i = 0; i < 11; i++) k.sheet(starPts(.05 + (i % 3) * .025), i % 2 ? SHINE : AQUA, { t: .012, p: [-.64 + (i * .31) % 1.28, .682, .08 + (i * .23) % .86], ...flat, ...G }); [-.36, .36].forEach((x) => k.ball(.25, '#F3ECFF', { p: [x, .68, -.6], s: [1.3, .55, .8], n: 11, m: 8, ...C }));
    /* 달 끝에 매단 별 등불 */
    [[-.72, 2.02, .5], [.72, 2.02, .4]].forEach(([x, y, l], i) => { k.stick([x, y, -.9], [x, y - l, -.78], .01, GOLD, { n: 4 }); star(k, x, y - l - .12, -.77, .14, i ? AQUA : SHINE, { t: .06 }); });
  }
};
export const LIMITED_MOVE = {
  golddragon: dragon, skywhale: whale,
  crystaltree: { parts: { leaf: (k) => k.solid(new THREE.OctahedronGeometry(.07), '#F7D6EE', { s: [.7, 1.4, .35], ...G }), glint: (k) => k.sheet(starPts(.09, .35), '#FFFFFF', { t: .02, wobble: 0, ...G }) }, at(t, put) { for (let i = 0; i < 9; i++) { const u = (t * .11 + i / 9) % 1, a = i * 2.4 + u * 2.2, r = .45 + (i % 4) * .22 + u * .2; put('leaf', Math.cos(a) * r, 2.5 - u * 2.05, Math.sin(a) * r, t + i, Math.sin(t * 1.4 + i) * .8); } for (let i = 0; i < 5; i++) { const a = i * 1.26 + t * .15; put('glint', Math.cos(a) * 1.12, 1.5 + (i * .37) % 1.3, Math.sin(a) * 1.12, 0, t * (i % 2 ? 1 : -1)); } } },
  galaxypiano: { parts: { star: (k) => k.sheet(starPts(.075), SHINE, { t: .03, wobble: 0, ...G }), note(k) { k.ball(.055, AQUA, { s: [1.25, 1, .6], n: 9, m: 7, ...G }).box(.018, .2, .018, AQUA, { p: [.055, .1, 0], ...G }).sheet([[0, 0], [.1, -.05], [.08, -.12], [0, -.05]], AQUA, { t: .02, p: [.055, .2, 0], wobble: 0, ...G }); }, planet: (k) => k.ball(.1, PINK, { n: 11, m: 8, ...G }).ring(.16, .015, GOLD, { r: [HALF - .3, 0, 0], n: 18 }) }, at(t, put) { for (let i = 0; i < 6; i++) { const u = (t * .16 + i / 6) % 1, a = i * 1.9; put(i % 2 ? 'note' : 'star', -.5 + (i * .43) % 1.1 + Math.sin(t + a) * .1, 1.15 + u * .95, .1 - u * .3, 0, Math.sin(t * 1.3 + a) * .4); } put('planet', Math.cos(t * .5) * 1.02, 1.5 + Math.sin(t * .8) * .1, -.1 + Math.sin(t * .5) * .7, t); } },
  moonbed: { parts: { star: (k) => k.sheet(starPts(.08, .42), SHINE, { t: .03, wobble: 0, ...G }), tiny: (k) => k.ball(.03, '#FFFFFF', { n: 7, m: 5, ...G }) }, at(t, put) { for (let i = 0; i < 5; i++) { const a = t * .35 + i * TAU / 5; put('star', Math.cos(a) * .62, 1.72 + Math.sin(t * 1.1 + i * 2) * .1, -.62 + Math.sin(a) * .28, 0, Math.sin(t + i) * .5); } for (let i = 0; i < 6; i++) { const a = -t * .25 + i * TAU / 6; put('tiny', Math.cos(a) * .9, 1.35 + Math.sin(t * .9 + i * 1.7) * .32, -.5 + Math.sin(a) * .35); } } }
};
