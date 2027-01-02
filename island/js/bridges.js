/* 다리 놓기 사업으로 놓는 다리들의 모양: 통나무, 돌 아치, 빨간 구름다리, 무지개. 공사 중에는 모인 만큼 강 위로 뻗어 나가요.
   가운데가 0이고 다리는 가로(x)로 놓여요. len: 다리 길이 · rise: 가운데가 솟은 높이(land.js의 걷는 높이와 같아야 해요) */
import { Kit, rect, circle, starPts } from '../../js/paper.js';
import { PAPER } from '../../js/config.js';
import { BRIDGES } from './data.js';

const HALF = Math.PI / 2, SNOW = '#FFFDF6', K = { bucket: 'kraft' }, C = { bucket: 'crayon' };
/* 바닥 판을 휘어지게 깔아요. to: 0~1 가운데 어디까지 놓였는지 */
function deck(k, len, rise, n, to, put) {
  const y = (t) => .02 + Math.sin(t * Math.PI) * rise;
  for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; if (b > to + .001) break; const w = Math.hypot(len / n, y(b) - y(a)); k.push([-len / 2 + len * (a + b) / 2, (y(a) + y(b)) / 2, 0], [0, 0, Math.atan2(y(b) - y(a), len / n)]); put(k, w, i, (a + b) / 2); k.pop(); }
}
/* 난간처럼 다리를 따라 이어지는 줄 */
function along(k, len, rise, n, to, z, dy, fn) { let prev = null; for (let i = 0; i <= n; i++) { const t = i / n; if (t > to + .001) break; const p = [-len / 2 + len * t, .02 + Math.sin(t * Math.PI) * rise + dy, z]; fn(p, prev, i, t); prev = p; } }
const piles = (k, len, to, c, r = .11) => [.28, .5, .72].forEach((t, i) => { if (to < i * .28 + .06) return; [-.85, .85].forEach((z) => k.cyl(r, r * 1.2, 1.5, c, { p: [-len / 2 + len * t, -.45, z], n: 8, ...K })); });

const SHAPE = {
  log(k, len, to) {
    const R = BRIDGES.log.rise; piles(k, len, to, '#8C5E3C', .13); deck(k, len, R, 19, to, (q, w, i) => { const c = ['#B98A55', '#A9764A', '#C99A62'][i % 3]; q.cyl(w * .54, w * .54, 2.46, c, { p: [0, 0, 0], r: [HALF, 0, 0], n: 9, ...K }).cyl(w * .4, w * .4, .03, '#EFCF9B', { p: [0, 0, 1.24], r: [HALF, 0, 0], n: 9 }).cyl(w * .2, w * .2, .035, '#C99A62', { p: [0, 0, 1.24], r: [HALF, 0, 0], n: 7 }); });
    [-1.14, 1.14].forEach((z) => { along(k, len, R, 6, to, z, .4, (p, prev, i) => { k.cyl(.08, .1, .86, '#8C5E3C', { p, n: 7, ...K }).cyl(.085, .085, .03, '#EFCF9B', { p: [p[0], p[1] + .44, p[2]], n: 7 }); if (prev) { const y = .24, mid = [(p[0] + prev[0]) / 2, (p[1] + prev[1]) / 2 + y - .12, z]; k.stick([prev[0], prev[1] + y, z], mid, .035, '#F2E2BE', { n: 5 }).stick(mid, [p[0], p[1] + y, z], .035, '#F2E2BE', { n: 5 }); } if (i % 6 === 0) k.ball(.1, '#E8685C', { p: [p[0], p[1] + .5, p[2]], s: [1.5, .9, 1.5], n: 9, m: 6 }).ball(.03, SNOW, { p: [p[0] + .06, p[1] + .57, p[2] + .08], n: 5, m: 4 }).ball(.025, SNOW, { p: [p[0] - .06, p[1] + .58, p[2] + .05], n: 5, m: 4 }); }); });
  },
  stone(k, len, to) {
    const R = BRIDGES.stone.rise, c = ['#C8CCDA', '#B8BDCD', '#D5D8E2']; deck(k, len, R, 13, to, (q, w, i) => { q.box(w * .96, .2, 1.18, c[i % 3], { p: [0, -.04, -.61], ...C }).box(w * .96, .2, 1.18, c[(i + 1) % 3], { p: [0, -.04, .61], ...C }); });
    /* 옆면: 돌을 둥글게 쌓은 무지개 문 */
    [-1, 1].forEach((q) => { const n = 15, r = len * .3; for (let i = 0; i < n; i++) { const t = i / (n - 1); if (t > to + .02) break; const a = Math.PI * (1 - t); k.push([Math.cos(a) * r, -.62 + Math.sin(a) * (R + .42), q * 1.12], [0, 0, a - HALF]).box(.38, .34, .3, i === 7 ? '#F2CF8B' : c[(i * 2) % 3], C).pop(); }
      along(k, len, R, 8, to, q * 1.14, .3, (p, prev, i) => { k.box(.3, .56, .24, c[i % 3], { p, ...C }).box(.38, .1, .32, '#E3E6EE', { p: [p[0], p[1] + .32, p[2]], ...C }); if (prev) k.stick([prev[0], prev[1] + .18, p[2]], [p[0], p[1] + .18, p[2]], .075, '#D5D8E2', { n: 6 }); if (i === 0 || i === 8) k.box(.24, .3, .24, SNOW, { p: [p[0], p[1] + .53, p[2]] }).box(.17, .2, .26, '#FFE27A', { p: [p[0], p[1] + .53, p[2]], bucket: 'glow' }).cyl(.05, .25, .17, '#8E94A8', { p: [p[0], p[1] + .76, p[2]], r: [0, Math.PI / 4, 0], n: 4 }).ball(.05, '#7E8598', { p: [p[0], p[1] + .87, p[2]], n: 7, m: 5 }); }); });
    if (to > .5) [[-len * .34, '#7CCB6A'], [len * .31, '#62BC62']].forEach(([x, g]) => [0, 1, 2].forEach((i) => k.ball(.11 - i * .02, g, { p: [x + i * .13, .1 + i * .05, 1.27], s: [1, .8, .6], n: 7, m: 5 })));
  },
  cloud(k, len, to) {
    const R = BRIDGES.cloud.rise; piles(k, len, to, '#B33429', .12); deck(k, len, R, 17, to, (q, w, i) => { q.box(w * .93, .11, 2.3, i % 2 ? '#E3B982' : '#D9AC73', K).box(w * 1.02, .13, .13, '#B33429', { p: [0, -.09, -1.05] }).box(w * 1.02, .13, .13, '#B33429', { p: [0, -.09, 1.05] }); });
    [-1.14, 1.14].forEach((z) => along(k, len, R, 6, to, z, .44, (p, prev, i) => {
      k.cyl(.085, .085, .96, '#D8453A', { p, n: 10 }).cyl(.115, .115, .06, '#F2C552', { p: [p[0], p[1] + .48, z], n: 10 }).ball(.115, '#F2C552', { p: [p[0], p[1] + .6, z], s: [1, 1.15, 1], n: 10, m: 7 }).cone(.04, .12, '#F2C552', { p: [p[0], p[1] + .7, z], n: 6, fold: 1 });
      if (!prev) return; [[.33, .06], [.02, .045]].forEach(([y, r]) => k.stick([prev[0], prev[1] + y, z], [p[0], p[1] + y, z], r, '#D8453A', { n: 7 })); [.33, .67].forEach((q) => { const x = prev[0] + (p[0] - prev[0]) * q, y = prev[1] + (p[1] - prev[1]) * q; k.box(.05, .32, .05, '#E8685C', { p: [x, y + .17, z] }); });
      if (i === 3) { const x = (p[0] + prev[0]) / 2; k.sheet(circle(.1, 12), '#F2C552', { t: .03, p: [x, (p[1] + prev[1]) / 2 + .17, z + .05], wobble: 0 }); }
    }));
    /* 양 끝의 청사초롱 */
    [-1, 1].forEach((q) => { if (q > 0 && to < 1) return; const x = q * (len / 2 + .02); [-1.14, 1.14].forEach((z) => k.stick([x, .9, z], [x + q * .02, 1.75, z], .045, '#8C5E3C', { n: 7 }).stick([x, 1.72, z], [x - q * .32, 1.72, z], .035, '#8C5E3C', { n: 6 }).cyl(.13, .13, .17, '#D8453A', { p: [x - q * .3, 1.5, z], n: 12, bucket: 'glow' }).cyl(.13, .13, .15, '#3D6FB8', { p: [x - q * .3, 1.34, z], n: 12, bucket: 'glow' }).cyl(.07, .07, .05, '#F2C552', { p: [x - q * .3, 1.61, z], n: 10 }).cyl(.07, .07, .05, '#F2C552', { p: [x - q * .3, 1.24, z], n: 10 })); });
  },
  /* 겨울 섬 다리 (data.js의 TOWN.winter): 하얀 판자, 밧줄 난간, 눈 덮인 기둥과 등불 */
  winter(k, len, to) {
    const R = .9; [.16, .33, .5, .67, .84].forEach((t, i) => { if (to < i * .2 + .04) return; [-.95, .95].forEach((z) => k.cyl(.12, .15, 1.7, '#7E8AA6', { p: [-len / 2 + len * t, -.5, z], n: 8, ...K }).ball(.17, SNOW, { p: [-len / 2 + len * t, .3, z * 1.16], s: [1.2, .5, .8], n: 8, m: 5 })); });
    deck(k, len, R, 27, to, (q, w, i) => { q.box(w * .92, .12, 2.34, ['#EAF2FB', '#D3E2F3', '#F7FAFF'][i % 3], C).box(w * .5, .03, .5, SNOW, { p: [0, .07, i % 2 ? .93 : -.93], bucket: 'snow' }); });
    [-1.16, 1.16].forEach((z) => along(k, len, R, 9, to, z, .42, (p, prev, i) => {
      k.cyl(.075, .09, .94, '#4F8FD0', { p, n: 9, ...C }).ball(.13, SNOW, { p: [p[0], p[1] + .5, z], s: [1.25, .7, 1.25], n: 9, m: 6, bucket: 'snow' });
      if (prev) [.34, .06].forEach((y) => { const m = [(p[0] + prev[0]) / 2, (p[1] + prev[1]) / 2 + y - .11, z]; k.stick([prev[0], prev[1] + y, z], m, .032, '#F2E2BE', { n: 5 }).stick(m, [p[0], p[1] + y, z], .032, '#F2E2BE', { n: 5 }); });
      if (i % 3 === 0) k.box(.2, .26, .2, '#FFE27A', { p: [p[0], p[1] + .74, z], bucket: 'glow' }).cyl(.03, .19, .14, '#3D5A94', { p: [p[0], p[1] + .94, z], r: [0, Math.PI / 4, 0], n: 4 });
    }));
  },
  rainbow(k, len, to) {
    const R = BRIDGES.rainbow.rise, band = ['#F26B5E', '#F9A13B', '#FFD84D', '#7CCB6A', '#5FB3E4', '#6F7FD0', '#A98BE0']; piles(k, len, to, '#BFD9F2', .12);
    deck(k, len, R, 16, to, (q, w) => { q.box(w * 1.01, .08, 2.42, SNOW, { p: [0, -.05, 0] }); band.forEach((c, j) => q.box(w * 1.02, .07, .29, c, { p: [0, .01, -.93 + j * .31], ...C })); });
    [-1.2, 1.2].forEach((z) => along(k, len, R, 8, to, z, .3, (p, prev, i) => { k.cyl(.055, .065, .66, SNOW, { p, n: 8 }).sheet(starPts(.13, .5), i % 2 ? '#FFD84D' : '#F9A9C4', { t: .06, p: [p[0], p[1] + .42, z], wobble: 0, bucket: 'glow' }); if (prev) k.stick([prev[0], prev[1] + .2, z], [p[0], p[1] + .2, z], .045, SNOW, { n: 6 }); }));
    /* 뒤쪽에 걸린 커다란 무지개와 구름 */
    const n = 30, r = len / 2 + .1; band.forEach((c, j) => { for (let i = 0; i < n; i++) { const t = (i + .5) / n; if (t > to) break; const a = Math.PI * (1 - t), rr = r - j * .15; k.push([Math.cos(a) * rr, Math.sin(a) * rr * .92, -1.42], [0, 0, a - HALF]).box(rr * Math.PI / n * 1.06, .155, .12, c, C).pop(); } });
    [-1, 1].forEach((q) => { if (q > 0 && to < 1) return; [[0, .22, .42], [.42, .14, .3], [-.42, .15, .32], [.12, .5, .28]].forEach(([x, y, s]) => k.ball(s, SNOW, { p: [q * (r - .45) + x, y, -1.38], s: [1, .8, .7], n: 11, m: 8 })); });
  }
};
/* 양쪽 땅에 닿는 짧은 발판 */
const mat = (k, len, c, dip) => [-1, 1].forEach((q, i) => k.sheet(rect(.9, 2.2, 0, -1.1), c, { t: .03, p: [q * (len / 2 + .3), .025 + dip[i], 0], r: [-HALF, 0, 0], ...C }));

/* 다 놓은 다리 */
export function bridgeKit(f, len, dip = [0, 0], m = 1) { const k = new Kit(); mat(k, len, '#E9D2A0', dip); SHAPE[f](k, len, 1); const x = m * (-len / 2 - .55); k.cyl(.055, .07, 1.1, PAPER.bark, { p: [x, .35, 1.32], n: 7, ...K }).sheet(rect(1.16, .5), PAPER.kraft, { t: .07, p: [x, .62, 1.38], ...K }).sheet(rect(1.04, .39), '#FFF8E6', { t: .04, p: [x, .675, 1.43], wobble: 0 }); return k; }
/* 공사 중인 다리: q는 모인 정도(0~1) · m: 팻말을 세우는 쪽 (1 왼쪽, -1 오른쪽) */
export function workKit(f, len, q, dip = [0, 0], m = 1) {
  const k = new Kit(), x = -len / 2 - .42, to = Math.floor(q * .86 * 20) / 20; mat(k, len, '#E9D2A0', dip); if (to > .04) SHAPE[f](k, len, to); else piles(k, len, .1, '#B98A55');
  /* 막아 둔 울짱 */
  [-1, 1].forEach((s) => { const a = s < 0 ? x + .1 : len / 2 + .32; [-1.05, 1.05].forEach((z) => k.cyl(.07, .09, 1.05, PAPER.bark, { p: [a, .32, z], n: 7, ...K })); k.box(.08, .28, 2.3, '#FFCF33', { p: [a, .62, 0] }); [-.8, -.27, .27, .8].forEach((z) => k.push([a + .045, .62, z], [0, HALF, 0]).sheet([[-.13, -.13], [.03, -.13], [.13, .13], [-.03, .13]], '#3B2A1E', { t: .02, wobble: 0 }).pop()); });
  /* 팻말, 쌓아 둔 나무, 고깔 */
  [-1.1, 1.1].forEach((d) => k.cyl(.06, .08, 1.9, PAPER.bark, { p: [m * (x - .1) + d, .75, -1.4], n: 7, ...K })); k.sheet(rect(2.75, 1.05), PAPER.kraft, { t: .08, p: [m * (x - .1), 1.02, -1.34], ...K }).sheet(rect(2.6, .9), '#FFF8E6', { t: .05, p: [m * (x - .1), 1.09, -1.28] });
  [0, 1, 2].forEach((i) => k.box(1.3, .12, .26, i % 2 ? '#D9AC73' : '#E3B982', { p: [m * (len / 2 + .75), .08 + i * .12, 1.05], r: [0, .14 * i, 0], ...K })); [[x - .35, 1.25], [len / 2 + .8, -1.1]].forEach(([a, z]) => k.cone(.2, .5, PAPER.orange, { p: [m * a, 0, z], n: 8, fold: .97 }));
  return { k, sign: [m * (x - .1), -1.22] };
}
