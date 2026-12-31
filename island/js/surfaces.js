/* 벽지와 바닥의 무늬 (목록은 goods.js의 PAPERS, FLOORS). 종이를 오려 붙인 것처럼 얇은 조각으로 그려요 */
import * as THREE from 'three';
import { rect, circle, starPts, arch, seeded } from '../../js/paper.js';
import { heart } from './furniture.js';

const HALF = Math.PI / 2;
const dim = (c, q) => `#${new THREE.Color(c).multiplyScalar(q).getHexString()}`;
const blend = (a, b) => `#${new THREE.Color(a).lerp(new THREE.Color(b), .5).getHexString()}`;
const blob = (r) => [[-r, 0], [r, 0], [r * 1.05, r * .3], [r * .72, r * .52], [r * .38, r * .82], [-.1 * r, r * .9], [-r * .5, r * .66], [-r * .98, r * .42]];
const petals = (k, x, y, r, c, mid, lay) => { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + .3; lay(circle(r * .5, 7, x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62), c, 0); } lay(circle(r * .4, 7, x, y), mid, 1); };
/* 촘촘히 엇갈려 놓을 자리 */
const spots = (w, h, step, y0 = .5) => { const out = [], n = Math.max(1, Math.round(w / step)), m = Math.max(1, Math.round((h - y0) / step)); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const x = -w / 2 + (i + (j % 2 ? .75 : .25)) * w / n; out.push([x, y0 + (j + .5) * (h - y0) / m, i, j]); } return out; };

/* 벽 한 면: 바닥 가운데가 원점이고 +z 쪽으로 붙여요. front는 정면 벽 */
export function paperArt(k, p, w, h, front = true) {
  const lay = (pts, c, up = 0, o = {}) => k.sheet(pts, c, { t: .02, p: [0, 0, .014 + up * .012], bucket: 'crayon', wobble: 0, ...o }), e = p.e, f = p.f || e;
  const pick = {
    dots: () => spots(w, h, .62).forEach(([x, y, i]) => lay(circle(.1, 12, x, y), i % 3 ? e : f)),
    gingham: () => { const n = Math.round(w / .5), m = Math.round(h / .5); for (let i = 0; i < n; i += 2) k.box(w / n, h, .012, blend(p.c, e), { p: [-w / 2 + (i + .5) * w / n, h / 2, .008], bucket: 'crayon' }); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) if (i % 2 === 0 && j % 2 === 0) k.box(w / n, h / m, .014, e, { p: [-w / 2 + (i + .5) * w / n, (j + .5) * h / m, .012], bucket: 'crayon' }); else if (j % 2 === 0) k.box(w / n, h / m, .012, blend(p.c, e), { p: [-w / 2 + (i + .5) * w / n, (j + .5) * h / m, .01], bucket: 'crayon' }); },
    brick: () => { const m = Math.round(h / .26), n = Math.round(w / .56), s = w / n, q = seeded(3); for (let j = 0; j < m; j++) for (let i = 0; i <= n; i++) { const off = j % 2 ? 0 : s / 2, l = Math.max(-w / 2, -w / 2 + i * s - off), r = Math.min(w / 2, -w / 2 + (i + 1) * s - off); if (r - l > .08) k.box(r - l - .035, h / m - .035, .03, q() < .5 ? e : f, { p: [(l + r) / 2, (j + .5) * h / m, .015], bucket: 'crayon' }); } },
    heart: () => spots(w, h, .7).forEach(([x, y, i, j]) => lay(heart(.12).map(([a, b]) => [a + x, b + y]), (i + j) % 3 ? e : f)),
    night: () => { const q = seeded(Math.round(w * 10) + 7); spots(w, h, .52, .35).forEach(([x, y], i) => { const r = i % 4 ? .035 + q() * .03 : .11, u = Math.max(-w / 2 + .12, Math.min(w / 2 - .12, x + (q() - .5) * .25)), v = y + (q() - .5) * .25; lay((i % 4 ? circle(r, 6) : starPts(r)).map(([a, b]) => [a + u, b + v]), i % 3 ? f : e, 0, { bucket: 'glow' }); }); },
    cloud: () => spots(w, h, 1.15, .7).forEach(([x, y, i, j]) => lay(blob(.32 + ((i * 3 + j) % 3) * .06).map(([a, b]) => [Math.max(-w / 2 + .02, Math.min(w / 2 - .02, a + x)), b + y]), e)),
    flower: () => spots(w, h, .78).forEach(([x, y, i, j]) => { k.stick([x, y - .22, .02], [x, y, .02], .011, '#5DB56B', { n: 4 }); petals(k, x, y, .13, (i + j) % 2 ? e : f, '#FFE27A', lay); }),
    log: () => { const m = Math.round(h / .34); for (let j = 0; j < m; j++) k.cyl(h / m / 2, h / m / 2, w, [p.c, e, f][j % 3], { p: [0, (j + .5) * h / m, -.09], r: [0, 0, HALF], n: 12, bucket: 'kraft' }); },
    lemon: () => spots(w, h, .8).forEach(([x, y, i, j]) => { const a = (i + j) % 2 ? .5 : -.4, t = (pts) => pts.map(([u, v]) => [u * Math.cos(a) - v * Math.sin(a) + x, u * Math.sin(a) + v * Math.cos(a) + y]); lay(t([[-.2, 0], [-.13, -.09], [0, -.12], [.13, -.09], [.2, 0], [.13, .09], [0, .12], [-.13, .09]]), e); lay(t([[.12, .08], [.27, .12], [.22, .24], [.12, .18]]), f, 1); }),
    sea: () => { [[.62, e, 0], [.4, f, 3]].forEach(([y, c, q], n) => { const pts = [[-w / 2, 0], [w / 2, 0]]; for (let x = w / 2; x >= -w / 2 - .01; x -= .14) pts.push([Math.max(-w / 2, x), y + Math.sin(x * 4 + q) * .08]); lay(pts, c, n); }); spots(w, h, 1.1, .85).forEach(([x, y, i, j]) => { const s = (i + j) % 2 ? 1 : -1; if ((i + j) % 3 === 2) { lay(circle(.07, 10, x, y), '#FFFDF6'); lay(circle(.045, 9, x + .1, y + .16), '#FFFDF6'); } else lay([[-.2, 0], [-.05, .1], [.09, .02], [.2, .1], [.17, 0], [.2, -.1], [.09, -.02], [-.05, -.1]].map(([a, b]) => [a * s + x, b + y]), ['#F7894A', '#FFCF33', '#F58FB0'][(i * 2 + j) % 3]); }); },
    forest: () => { const n = Math.round(w / .72); for (let row = 0; row < 2; row++) for (let i = 0; i < n + row; i++) { const x = Math.max(-w / 2 + .3, Math.min(w / 2 - .3, -w / 2 + (i + (row ? 0 : .5)) * w / n)), s = (row ? .85 : 1.25) + ((i * 7) % 3) * .13, y = row ? .1 : .3; k.box(.07, .3, .02, '#A9764A', { p: [x, y + .1, .012 + row * .012] }); [0, .3, .56].forEach((q, t) => lay([[-.3 + t * .06, q * s], [.3 - t * .06, q * s], [0, (q + .52) * s]].map(([a, b]) => [a + x, b + y + .16]), row ? f : e, row + t * .4)); } spots(w, h, 1.3, 2).forEach(([x, y, i]) => lay(i % 2 ? circle(.05, 8, x, y) : [[-.1, .05], [0, 0], [.1, .05], [0, .025]].map(([a, b]) => [a + x, b + y]), i % 2 ? '#FFE27A' : '#8C5E3C')); },
    snow: () => spots(w, h, .72).forEach(([x, y, i, j]) => { const r = (i + j) % 2 ? .15 : .1; for (let q = 0; q < 3; q++) k.box(r * 2, .024, .014, e, { p: [x, y, .014], r: [0, 0, q * 1.047] }); lay(circle(r * .28, 6, x, y), e, .4); }),
    hanji: () => { const n = Math.max(1, Math.round(w / 1.35)), s = w / n; for (let i = 0; i < n; i++) { const x = -w / 2 + (i + .5) * s; [-1, 1].forEach((q) => k.box(.07, h - .5, .05, e, { p: [x + q * (s / 2 - .05), (h - .3) / 2 + .3, .025], bucket: 'kraft' })); [.36, h - .16].forEach((y) => k.box(s - .06, .08, .05, e, { p: [x, y, .025], bucket: 'kraft' })); [-.22, 0, .22].forEach((q) => k.box(.028, h - .6, .025, e, { p: [x + q * s, h / 2 + .1, .014] })); for (let y = .72; y < h - .3; y += .4) k.box(s - .16, .028, .025, e, { p: [x, y, .014] }); } },
    tile: () => { const n = Math.round(w / .42), m = Math.round(h * .62 / .42), H = h * .62; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) k.box(w / n - .03, H / m - .03, .025, (i + j) % 5 ? e : f, { p: [-w / 2 + (i + .5) * w / n, (j + .5) * H / m, .012] }); k.box(w, .09, .05, '#7FC8B4', { p: [0, H + .04, .025], bucket: 'crayon' }); },
    candy: () => { const n = Math.round(w / .36); for (let i = 0; i < n; i++) if (i % 2 === 0) k.box(w / n, h, .016, i % 4 ? f : e, { p: [-w / 2 + (i + .5) * w / n, h / 2, .01], bucket: 'crayon' }); }
  }[p.pat];
  if (pick) pick(); else if (front) for (let i = 0, m = Math.max(1, Math.round(w / .9)); i < m; i++) k.box(.3, h - .3, .02, dim(p.c, .95), { p: [-w / 2 + (i + .5) * w / m, h / 2 + .1, .02], bucket: 'crayon' });
}

/* 바닥: 가운데가 원점, 윗면이 y=0 */
export function floorArt(k, p, w, d) {
  const f = p.f || p.e, base = (c = p.c) => k.box(w, .06, d, c, { p: [0, -.036, 0], bucket: 'crayon' });
  const grid = (s, fn) => { const n = Math.round(w / s), m = Math.round(d / s); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) fn(-w / 2 + (i + .5) * w / n, -d / 2 + (j + .5) * d / m, i, j, w / n, d / m); };
  const lay = (pts, c, x, z, up = 0, o = {}) => k.sheet(pts, c, { t: .01, p: [x, -.003 + up * .004, z], r: [-HALF, 0, 0], wobble: 0, bucket: 'crayon', ...o });
  const pick = {
    check: () => grid(.72, (x, z, i, j, a, b) => k.box(a - .02, .06, b - .02, (i + j) % 2 ? p.e : p.c, { p: [x, -.03, z], bucket: 'crayon' })),
    parquet: () => grid(.8, (x, z, i, j, a, b) => { for (let q = 0; q < 4; q++) k.box((i + j) % 2 ? a / 4 - .015 : a - .015, .06, (i + j) % 2 ? b - .015 : b / 4 - .015, q % 2 ? p.c : p.e, { p: [(i + j) % 2 ? x + (q - 1.5) * a / 4 : x, -.03, (i + j) % 2 ? z : z + (q - 1.5) * b / 4], bucket: 'crayon' }); }),
    brick: () => { base(); const m = Math.round(d / .3), n = Math.round(w / .62), s = w / n, q = seeded(12); for (let j = 0; j < m; j++) for (let i = 0; i <= n; i++) { const off = j % 2 ? 0 : s / 2, l = Math.max(-w / 2, -w / 2 + i * s - off), r = Math.min(w / 2, -w / 2 + (i + 1) * s - off); if (r - l > .08) k.box(r - l - .03, .02, d / m - .03, q() < .5 ? p.e : f, { p: [(l + r) / 2, -.006, -d / 2 + (j + .5) * d / m], bucket: 'crayon' }); } },
    mat: () => { base(); const n = Math.round(w / 1.6); for (let i = 1; i < n; i++) k.box(.03, .01, d, p.e, { p: [-w / 2 + i * w / n, -.003, 0] }); grid(.8, (x, z, i, j) => { if ((i + j) % 2) lay(circle(.07, 8), p.e, x, z); else k.box(.2, .008, .02, p.e, { p: [x, -.003, z] }); }); },
    flower: () => { grid(.78, (x, z, i, j, a, b) => { k.box(a - .02, .06, b - .02, p.c, { p: [x, -.033, z], bucket: 'crayon' }); for (let q = 0; q < 4; q++) { const t = q * HALF + HALF / 2; lay([[0, 0], [.1, .09], [.05, .27], [0, .3], [-.05, .27], [-.1, .09]].map(([u, v]) => [u * Math.cos(t) - v * Math.sin(t), u * Math.sin(t) + v * Math.cos(t)]), p.e, x, z); } lay(circle(.08, 8), f, x, z, 1); }); },
    grass: () => { base(); const q = seeded(5); for (let i = 0, n = Math.round(w * d * (p.q || 1.5)); i < n; i++) { const x = (q() - .5) * (w - .3), z = (q() - .5) * (d - .3); [-.35, 0, .35].forEach((a) => k.sheet([[-.018, 0], [.018, 0], [0, .1]], i % 2 ? p.e : '#8ACB68', { t: .012, p: [x, 0, z], r: [0, 0, a], wobble: 0 })); if (i % 6 === 0) lay(circle(.05, 7), i % 12 ? f : '#FFE27A', x + .15, z, 1); } },
    sand: () => { base(); const q = seeded(9); for (let i = 0, n = Math.round(w * d * .5); i < n; i++) { const x = (q() - .5) * (w - 1), z = (q() - .5) * (d - .4), l = .4 + q() * .4; lay([[-l / 2, 0], [-l / 5, .045], [l / 5, -.01], [l / 2, .035], [l / 5, -.05], [-l / 5, .005]].reverse(), p.e, x, z); if (i % 5 === 0) lay([[0, -.07], [.09, .03], [.05, .09], [-.05, .09], [-.09, .03]], i % 10 ? '#FFFDF6' : f, x, z + .16, 1); } },
    stone: () => { base(); const q = seeded(4); grid(.86, (x, z, i, j) => { const r = .27 + q() * .1; k.cyl(r, r, .02, q() < .5 ? p.e : f, { p: [x + (q() - .5) * .12, -.004, z + (q() - .5) * .12], s: [1, 1, .85 + q() * .2], n: 9 }); }); },
    carpet: () => { base(); [[.22, f, 0], [.32, p.c, 1], [.42, p.e, 2]].forEach(([m, c, u]) => lay(rect(w - m * 2, d - m * 2, 0, -(d / 2 - m)), c, 0, 0, u)); grid(.95, (x, z, i, j) => { if (Math.abs(x) < w / 2 - .7 && Math.abs(z) < d / 2 - .7) lay([[-.13, 0], [0, -.13], [.13, 0], [0, .13]], (i + j) % 2 ? f : p.c, x, z, 3); }); },
    tile: () => { base(); grid(.5, (x, z, i, j, a, b) => k.box(a - .03, .02, b - .03, (i * 3 + j * 5) % 7 < 2 ? f : p.e, { p: [x, -.006, z], bucket: 'crayon' })); },
    cloud: () => { base(); grid(1.3, (x, z, i, j) => { const u = x + (j % 2 ? .25 : -.2); lay(blob(.4 + ((i + j * 2) % 3) * .07).map(([a, b]) => [Math.max(-w / 2 - u, Math.min(w / 2 - u, a)), b]), p.e, u, z + .2); }); },
    night: () => { base(); const q = seeded(6); grid(.6, (x, z, i, j) => { const big = (i * 3 + j) % 5 === 0; lay(big ? starPts(.13) : circle(.03 + q() * .025, 6), big ? p.e : f, x + (q() - .5) * .3, z + (q() - .5) * .3, 0, { bucket: 'glow' }); }); }
  }[p.pat];
  if (pick) pick(); else for (let i = 0, n = Math.round(w / .8); i < n; i++) k.box(w / n - .025, .06, d, i % 2 ? p.c : dim(p.c, .95), { p: [-w / 2 + (i + .5) * w / n, -.03, 0], bucket: 'crayon' });
}
