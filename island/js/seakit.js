/* 바다 나라의 종이 모형: 별주부 거북이, 용궁, 마을 집, 산호와 해초, 용왕님이 주시는 기념품. 발치가 0이고 앞은 +z예요 */
import * as THREE from 'three';
import { Kit, rect, arch, circle, starPts, seeded } from '../../js/paper.js';
import { PAPER } from '../../js/config.js';

const HALF = Math.PI / 2, TAU = Math.PI * 2, SNOW = '#FFFDF6', INK = '#3B2A1E', GOLD = '#F2C14B', GLOW = '#FFE27A', RED = '#CF4436', TEAL = '#3E9C8F', JADE = '#4FB39F';
const C = { bucket: 'crayon' }, K = { bucket: 'kraft' }, G = { bucket: 'glow' }, N = { bucket: 'snow' };
const mix = (a, b, t) => a + (b - a) * t;
export const kitOf = (f) => { const k = new Kit(); f(k); return k; };
const cone = (k, r, h, c, p, o = {}) => k.solid(new THREE.ConeGeometry(r, h, o.n || 8), c, { p: [p[0], p[1] + h / 2, p[2]], ...C, ...o });
const lathe = (k, pts, c, o = {}) => k.solid(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), o.n || 22), c, { ...C, ...o });
const disc = (k, r, t, c, p, o = {}) => k.cyl(r, r, t, c, { p, r: [HALF, 0, 0], n: 24, ...C, ...o });
/* u, v(0~1)로 정하는 굽은 종이 */
function surface(k, f, nu, nv, c, o = C) {
  const pos = [], q = (i, j) => pos.push(...f(i / nu, j / nv));
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { q(i, j); q(i + 1, j); q(i + 1, j + 1); q(i, j); q(i + 1, j + 1); q(i, j + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return k.raw(o.bucket || 'crayon', g, c, o);
}

/* ---------- 기와지붕: 네 귀가 살짝 들린 모양. w, d 는 처마까지의 반 너비 ---------- */
function tiled(k, y, { w, d, h, lift = .6, tile = '#2F7F8C', rib = '#3F98A3', gap = .46, fish = true }) {
  const top = w - d * .82, X = (v) => mix(w, top, v), Y = (u, v) => y + h * Math.pow(v, 1.4) + lift * Math.pow(Math.abs(u), 4.5) * (1 - v) ** 2;
  const front = (q) => (u, v) => { const s = u * 2 - 1; return [s * X(v), Y(s, v), q * d * (1 - v)]; }, side = (q) => (u, v) => { const s = u * 2 - 1; return [q * X(v), Y(s, v), s * d * (1 - v)]; };
  [1, -1].forEach((q) => { surface(k, front(q), 20, 7, tile); surface(k, side(q), 12, 7, tile); });
  const run = (at, n, c, r) => { for (let i = 0; i < n; i++) k.stick(at(i / n), at((i + 1) / n), r, c, { n: 5, ...C }); };
  for (let x = -Math.floor((w - .1) / gap) * gap; x < w; x += gap) { const end = Math.abs(x) <= top ? 1 : (w - Math.abs(x)) / (w - top); if (end < .06) continue; const at = (t) => { const v = t * end; return [x, Y(x / X(v), v) + .04, d * (1 - v)]; }; run(at, 4, rib, .065); k.ball(.095, rib, { p: [x, at(0)[1], d + .02], n: 7, m: 5, ...C }); }
  [1, -1].forEach((q) => { for (let z = -Math.floor((d - .1) / gap) * gap; z < d; z += gap) { const end = 1 - Math.abs(z) / d; if (end < .06) continue; const at = (t) => { const v = t * end; return [q * X(v), Y(z / (d * (1 - v) || 1), v) + .04, z]; }; run(at, 3, rib, .065); } });
  [1, -1].forEach((a) => [1, -1].forEach((b) => run((t) => [a * X(t), Y(1, t) + .08, b * d * (1 - t)], 6, SNOW, .1)));
  k.box(top * 2 + .3, .34, .26, SNOW, { p: [0, y + h + .12, 0], ...C }).box(top * 2 + .34, .1, .34, tile, { p: [0, y + h + .33, 0], ...C });
  if (fish) [-1, 1].forEach((q) => k.sheet([[0, 0], [.34, .1], [.5, .46], [.86, .86], [.46, .8], [.3, 1.1], [.08, .72], [-.16, .3]].map(([a, b]) => [a * q, b]), GOLD, { t: .16, p: [q * (top + .02), y + h + .2, 0], ...C }));
  k.box(w * 2 - .5, .16, d * 2 - .5, '#B33429', { p: [0, y - .04, 0], ...C });
}
/* 단청: 초록, 파랑, 빨강 띠와 동그란 꽃 */
function beam(k, w, y, z, h = .42) { k.box(w, h, .2, TEAL, { p: [0, y, z], ...C }).box(w, h * .24, .22, '#2F6FB0', { p: [0, y + h * .34, z] }).box(w, h * .2, .22, RED, { p: [0, y - h * .36, z] }); const n = Math.round(w / .85); for (let i = 0; i < n; i++) { const x = -w / 2 + (i + .5) * w / n; k.sheet(circle(h * .27, 10), SNOW, { t: .03, p: [x, y, z + .115], wobble: 0 }).sheet(circle(h * .15, 8), i % 2 ? GOLD : '#F58FB0', { t: .03, p: [x, y, z + .135], wobble: 0 }); } }
const pillar = (k, x, z, y, h, r = .2) => k.cyl(r, r * 1.08, h, RED, { p: [x, y + h / 2, z], n: 12, ...C }).cyl(r * 1.5, r * 1.6, .16, '#D5DDE6', { p: [x, y + .08, z], n: 12 }).cyl(r * 1.25, r * 1.25, .16, TEAL, { p: [x, y + h - .1, z], n: 12, ...C });
const lattice = (k, x, y, z, w, h) => { k.box(w, h, .08, '#2E7D6E', { p: [x, y + h / 2, z], ...C }).box(w - .14, h * .66, .09, '#FFF3D0', { p: [x, y + h * .62, z], ...G }); const n = Math.max(2, Math.round(w / .26)); for (let i = 1; i < n; i++) k.box(.035, h * .66, .11, '#2E7D6E', { p: [x - w / 2 + w * i / n, y + h * .62, z] }); [.42, .62, .82].forEach((q) => k.box(w - .14, .035, .11, '#2E7D6E', { p: [x, y + h * q, z] })); k.box(w - .16, h * .2, .1, '#3E9C8F', { p: [x, y + h * .13, z], ...C }); };
const pearl = (k, x, y, z, r, c = '#FFF7EE') => k.ball(r, c, { p: [x, y, z], n: 12, m: 9, ...G }).ball(r * .3, '#FFFFFF', { p: [x - r * .35, y + r * .4, z + r * .72], n: 6, m: 5, ...G });

/* 용궁: 돌 기단 위에 이층 기와집. 앞쪽 계단으로 올라가요 */
export function palace(k) {
  k.box(15.6, .5, 7.6, '#9DB7C6', { p: [0, .25, 0], ...C }).box(14.8, .5, 6.9, '#BFD3DC', { p: [0, .75, 0], ...C }).box(14.9, .09, 7, SNOW, { p: [0, 1.01, 0] });
  for (let i = 0; i < 11; i++) { const x = -7 + i * 1.4; if (Math.abs(x) > 1.6) k.sheet(circle(.3, 12, 0, 0, .55), '#9DB7C6', { t: .04, p: [x, .74, 3.47], wobble: 0, ...C }); }
  [0, 1, 2, 3].forEach((i) => k.box(3.3, .26, .42, i % 2 ? '#CFE0E6' : '#B5CBD6', { p: [0, .13 + i * .255, 4.95 - i * .4], ...C })); [-1.85, 1.85].forEach((x) => { k.box(.42, .36, 2.1, '#9DB7C6', { p: [x, .5, 4.35], r: [.42, 0, 0], ...C }); pearl(k, x, .62, 5.3, .3); });
  for (let x = -7; x <= 7; x += 1.4) if (Math.abs(x) > 2) { k.box(.14, .62, .14, SNOW, { p: [x, 1.36, 3.26] }); pearl(k, x, 1.74, 3.26, .12, '#CFF3F0'); } [-1, 1].forEach((q) => k.box(4.3, .08, .09, SNOW, { p: [q * 4.9, 1.52, 3.26] }).box(4.3, .07, .08, '#F58F7F', { p: [q * 4.9, 1.28, 3.26] }));
  /* 아래층 */
  k.box(11.6, 2.9, 4, '#F7E8CC', { p: [0, 2.5, -.3], ...C }); [-5.6, -3.45, -1.35, 1.35, 3.45, 5.6].forEach((x) => pillar(k, x, 2.1, 1.05, 2.7)); [-4.52, 4.52].forEach((x) => lattice(k, x, 1.1, 1.74, 1.75, 2.2)); [-2.4, 2.4].forEach((x) => lattice(k, x, 1.1, 1.74, 1.65, 2.2));
  k.box(2.3, 2.3, .1, '#2A4A68', { p: [0, 2.2, 1.72] }); [-1, 1].forEach((q) => k.push([q * 1.12, 1.06, 1.8], [0, q * -.95, 0]).box(1.05, 2.25, .09, '#2E7D6E', { p: [-q * .52, 1.12, 0], ...C }).box(.84, 1.3, .11, '#FFF3D0', { p: [-q * .52, 1.35, 0], ...G }).ball(.07, GOLD, { p: [-q * .92, 1, .07], n: 7, m: 5 }).pop());
  beam(k, 12.2, 3.86, 2.1); tiled(k, 4.1, { w: 7.7, d: 4, h: 1.75, lift: .75, fish: false });
  /* 위층 */
  k.box(7.4, 1.5, 2.6, '#F7E8CC', { p: [0, 5.8, 0], ...C }); [-3.5, -1.2, 1.2, 3.5].forEach((x) => pillar(k, x, 1.5, 5.1, 1.4, .16)); [-2.35, 2.35].forEach((x) => lattice(k, x, 5.2, 1.32, 1.7, 1.05)); beam(k, 7.7, 6.55, 1.5, .34); tiled(k, 6.75, { w: 5.3, d: 3, h: 1.7, lift: .7 });
  pearl(k, 0, 8.95, 0, .42, '#FFF0F5');
  /* 현판 자리 */
  k.box(2.6, 1.02, .12, GOLD, { p: [0, 5.72, 1.72], r: [.1, 0, 0], ...C }).box(2.36, .8, .14, '#22405E', { p: [0, 5.72, 1.74], r: [.1, 0, 0] });
  coral(k, -7.2, .1, 3.9, 1.5, '#F58F7F', '#F9B0A4'); coral(k, 7.2, .1, 3.9, 1.5, '#F9A13B', '#FFC56E'); fanCoral(k, -8, 0, 1.6, 1.7, '#E888B0'); fanCoral(k, 8, 0, 1.6, 1.6, '#B98FE8');
}

/* ---------- 산호와 해초 ---------- */
export function coral(k, x, y, z, s, c, d = c) { const twig = (a, b, t, l, r, n) => { const tx = a + Math.sin(t) * l, ty = b + Math.cos(t) * l, q = (n % 2 - .5) * .16 * s; k.stick([a, b, z], [tx, ty, z + q], r, n % 2 ? c : d, { n: 7, ...C }).ball(r * 1.2, c, { p: [tx, ty, z + q], n: 7, m: 5, ...C }); if (n < 3) { twig(tx, ty, t - .52, l * .74, r * .8, n + 1); twig(tx, ty, t + .46, l * .7, r * .8, n + 1); } }; twig(x, y, 0, .5 * s, .11 * s, 0); }
export function fanCoral(k, x, y, z, s, c) { const p = [[-.08 * s, 0], [.08 * s, 0]]; for (let i = 0; i <= 16; i++) { const a = -.2 + i / 16 * 3.54, q = .62 + (i % 2) * .1; p.push([Math.cos(a) * s * q, s * .55 + Math.sin(a) * s * q * .95]); } k.sheet(p, c, { t: .07 * s, p: [x, y, z], ...C }); [-.7, -.35, 0, .35, .7].forEach((a) => k.stick([x, y + .1 * s, z + .05 * s], [x + Math.sin(a) * .58 * s, y + (.5 + Math.cos(a) * .52) * s, z + .05 * s], .018 * s, SNOW, { n: 4 })); }
const weedPts = (h, w, ph) => { const l = [], r = []; for (let i = 0; i <= 9; i++) { const t = i / 9, c = Math.sin(t * 5.4 + ph) * w * .8, q = w * (.35 + Math.sin(Math.min(1, t * 1.15) * Math.PI) * .6) * (1 - t * .55); l.push([c - q, t * h]); r.push([c + q, t * h]); } return [...r, ...l.reverse()]; };
export const weedKit = (tones, h = 2.6) => kitOf((k) => [[-.22, 0, .8, 0], [.2, .1, 1, 2], [0, -.14, .9, 4.2], [.42, -.06, .62, 1]].forEach(([x, z, s, ph], i) => k.sheet(weedPts(h * s, .2, ph), tones[i % tones.length], { t: .04, p: [x, 0, z], r: [0, (i - 1.5) * .3, 0], ...C })));
export const coralKit = (c, d) => kitOf((k) => { k.ball(.34, '#C9D3CF', { s: [1.2, .5, 1], n: 10, m: 6, ...N }); coral(k, 0, .05, 0, 1, c, d); });
export const fanKit = (c) => kitOf((k) => { k.ball(.26, '#C9D3CF', { s: [1.2, .5, 1], n: 9, m: 6, ...N }); fanCoral(k, 0, .05, 0, 1, c); });
export const anemoneKit = (c, tip) => kitOf((k) => { k.cyl(.3, .36, .3, c, { p: [0, .15, 0], n: 12, ...C }); for (let i = 0; i < 13; i++) { const a = i * 2.4, r = Math.sqrt(i / 13) * .3; k.stick([Math.cos(a) * r, .28, Math.sin(a) * r], [Math.cos(a) * r * 1.9, .66 - r * .4, Math.sin(a) * r * 1.9], .045, c, { n: 5 }).ball(.065, tip, { p: [Math.cos(a) * r * 1.9, .68 - r * .4, Math.sin(a) * r * 1.9], n: 6, m: 5, ...G }); } });
export const rockKit = (a, b) => kitOf((k) => k.ball(.85, a, { p: [0, .36, 0], s: [1.2, .8, .95], n: 8, m: 6, ...N }).ball(.5, b, { p: [.66, .24, .34], s: [1.1, .8, 1], n: 7, m: 5, ...N }).ball(.34, '#7CCBB0', { p: [-.2, .96, .1], s: [1.5, .32, 1.1], n: 8, m: 5, ...N }));
export const tubeKit = (c, d) => kitOf((k) => [[0, 0, .24, 1.2], [.38, .1, .19, .8], [-.36, .12, .2, .95], [.08, .36, .16, .55]].forEach(([x, z, r, h]) => k.cyl(r * 1.1, r * .8, h, c, { p: [x, h / 2, z], n: 10, ...C }).ring(r * 1.04, r * .24, d, { p: [x, h, z], r: [HALF, 0, 0], n: 14, ...C }).cyl(r * .8, r * .8, .02, '#5B3A5E', { p: [x, h + .01, z], n: 10 })));
export const starKit = (c) => kitOf((k) => k.sheet(starPts(.24, .5), c, { t: .07, p: [0, .06, 0], r: [-HALF, 0, 0], ...C }));
/* 바위틈에서 물방울이 올라와요 */
export const vent = (k) => { [[0, 0, .62], [.5, .22, .34], [-.46, .2, .38], [.1, .5, .3], [-.1, -.45, .4]].forEach(([x, z, r]) => k.ball(r, '#8FA3B5', { p: [x, r * .3, z], s: [1.1, .8, 1], n: 8, m: 6, ...N })); k.cyl(.3, .4, .34, '#6F8599', { p: [0, .52, 0], n: 12, ...C }).ring(.3, .09, '#F58F7F', { p: [0, .7, 0], r: [HALF, 0, 0], n: 16, ...C }).cyl(.24, .24, .03, '#CFF3F8', { p: [0, .69, 0], n: 12, ...G }); };
/* 진주 가로등: 산호 기둥에 진주가 얹혀 있어요 */
const reefLamp = (k) => { k.cyl(.34, .4, .16, '#9DB7C6', { p: [0, .08, 0], n: 10 }).cyl(.09, .13, 2, '#F58F7F', { p: [0, 1.1, 0], n: 9, ...C }); [[.5, -.4], [-.45, -.8], [.42, -1.2]].forEach(([a, y]) => k.stick([0, 2 + y, 0], [a * .7, 2.24 + y, .05], .055, '#F58F7F', { n: 6, ...C }).ball(.085, '#F9B0A4', { p: [a * .7, 2.26 + y, .05], n: 7, m: 5 })); [-1, 1].forEach((q) => k.sheet([[0, 0], [.34, .1], [.46, .36], [.2, .3], [.08, .2]].map(([a, b]) => [a * q, b]), SNOW, { t: .06, p: [0, 2.04, 0], ...C })); pearl(k, 0, 2.42, 0, .3, '#FFF3C4'); };
export const lampKit = () => kitOf(reefLamp);
/* 바다 나라 광장: 커다란 조개와 진주 */
const shellPts = (r, n = 9) => { const p = [[-.18 * r, -.1 * r], [.18 * r, -.1 * r]]; for (let i = 0; i <= n * 4; i++) { const a = -.06 + i / (n * 4) * (Math.PI + .12); p.push([Math.cos(a) * r * (1 + .045 * Math.cos(a * n * 2)), Math.sin(a) * r * .92 * (1 + .045 * Math.cos(a * n * 2))]); } return p; };
const scallop = (k, r, c, d, o = {}) => { k.push(o.p, o.r).sheet(shellPts(r), c, { t: r * .16, ...C }); for (let i = 0; i < 9; i++) { const a = .24 + i / 8 * (Math.PI - .48); k.stick([0, .04 * r, r * .1], [Math.cos(a) * r * .88, Math.sin(a) * r * .84, r * .1], r * .035, d, { n: 5, ...C }); } k.pop(); };
export function clam(k) { k.cyl(1.9, 2.1, .3, '#9DB7C6', { p: [0, .15, 0], n: 26, ...C }).cyl(1.72, 1.72, .06, '#CFF3F0', { p: [0, .32, 0], n: 26, ...G }); k.push([0, .36, -.2]); scallop(k, 1.5, '#F9B7CF', '#F58FB0', { p: [0, .1, -.3], r: [-.42, 0, 0] }); k.ball(1.25, '#F9C9DA', { p: [0, .12, .2], s: [1.1, .36, .8], n: 20, m: 10, ...C }).ball(1.1, '#FFF1F5', { p: [0, .26, .2], s: [1.1, .3, .8], n: 20, m: 10, ...C }); pearl(k, 0, .86, .24, .5, '#FFFDF6'); k.pop(); }

/* ---------- 마을 사람들 집 ---------- */
const sign = (k, x, y, z, w = 2.1, h = .6) => k.sheet(rect(w, h), '#C97B3F', { t: .09, p: [x, y, z], ...K }).sheet(rect(w - .18, h - .16), '#FFF8E6', { t: .05, p: [x, y + .08, z + .07] });
const door = (k, x, z, w, h, c, r = [0, 0, 0]) => k.sheet(arch(w + .24, h + .12), SNOW, { t: .08, p: [x, 0, z], r, ...C }).sheet(arch(w, h), c, { t: .1, p: [x, 0, z + .03], r, ...C }).ball(.065, GOLD, { p: [x + w * .3, h * .46, z + .13], n: 7, m: 5 });
const porthole = (k, x, y, z, r, c = GOLD, a = [0, 0, 0]) => k.push([x, y, z], a).cyl(r, r, .1, GLOW, { r: [HALF, 0, 0], n: 18, ...G }).ring(r, r * .2, c, { n: 20, ...C }).box(r * 1.9, .05, .12, c).box(.05, r * 1.9, .12, c).pop();
export const HOUSES = {
  /* 먹물 글방: 커다란 옹기 */
  jar(k) {
    lathe(k, [[0, .02], [1.3, .02], [1.75, .6], [2.15, 1.6], [2.2, 2.4], [1.85, 3.3], [1.4, 3.75], [1.5, 3.95], [1.5, 4.08]], '#96604A', { n: 26 }); lathe(k, [[2.19, 1.95], [2.24, 2], [2.25, 2.2], [2.22, 2.26]], '#6E4232', { n: 26 }); k.ring(1.48, .11, '#7B4C39', { p: [0, 4.04, 0], r: [HALF, 0, 0], n: 26, ...C });
    k.cyl(1.05, 1.75, .36, '#7B4C39', { p: [0, 4.3, 0], n: 24, ...C }).cyl(.3, .42, .3, '#96604A', { p: [0, 4.6, 0], n: 14, ...C }); [-.8, -.25, .3, .85].forEach((a, i) => k.push([0, 0, 0], [0, a, 0]).sheet([[-.34, 0], [-.1, .34], [.16, .06], [.36, .4], [.3, .02], [.1, -.2], [-.12, .1]], '#C98F6E', { t: .03, p: [0, 2.72, 2.1], r: [-.28, 0, 0], ...C }).pop());
    door(k, 0, 1.95, 1.15, 1.75, '#3F3A48'); porthole(k, 1.45, 1.55, 1.62, .34, '#6E4232', [0, .72, 0]); porthole(k, -1.45, 1.55, 1.62, .34, '#6E4232', [0, -.72, 0]); sign(k, 0, 2.05, 2.16, 2.3, .66);
    k.box(.7, .2, .5, '#8C5E3C', { p: [2.3, .5, 2], ...K }).box(.5, .04, .34, SNOW, { p: [2.3, .63, 2] }).cyl(.1, .1, .14, INK, { p: [2.56, .68, 1.9], n: 8 }); [-.26, .26].forEach((x) => k.box(.08, .4, .4, '#8C5E3C', { p: [2.3 + x, .2, 2] }));
  },
  /* 소라빵 모양 빵집 */
  bakery(k) {
    k.cyl(2.15, 2.25, .2, '#E9D3A4', { p: [0, .1, 0], n: 26, ...C }); [[1.72, .62, '#D99A4E'], [1.6, 1.34, '#E8AE62'], [1.38, 2, '#D99A4E'], [1.1, 2.58, '#E8AE62'], [.8, 3.08, '#D99A4E'], [.5, 3.5, '#E8AE62'], [.24, 3.84, '#D99A4E']].forEach(([r, y, c]) => k.solid(new THREE.TorusGeometry(r, .46 * (r + 1.6) / 3.1, 10, 26), c, { p: [0, y, 0], r: [HALF, 0, 0], ...C })); k.cyl(1.7, 1.8, 2.2, '#D99A4E', { p: [0, 1.3, 0], n: 22, ...C });
    for (let i = 0; i < 20; i++) { const a = i * 2.4, r = 1.94 - i * .066, y = 1 + i * .135; k.ball(.055, '#FFF3D0', { p: [Math.sin(a) * r, y + .22, Math.cos(a) * r], s: [1, .6, 1], n: 6, m: 4 }); }
    door(k, -.72, 2.1, 1, 1.6, '#8C5A2A'); k.box(1.35, 1, .12, '#FFF8E6', { p: [.92, 1.05, 2.02], ...C }).box(1.15, .8, .14, '#FFE9B0', { p: [.92, 1.05, 2.03], ...G }); [.55, .95, 1.32].forEach((x, i) => k.ball(.17, ['#D99A4E', '#C98A3E', '#E8AE62'][i], { p: [x, .84, 2.14], s: [1.1, .8, .7], n: 9, m: 6, ...C }));
    for (let i = 0; i < 9; i++) k.sheet([[-.18, 0], [.18, 0], [.18, -.5], [0, -.62], [-.18, -.5]], i % 2 ? SNOW : '#F2913C', { t: .05, p: [-1.42 + i * .36, 1.98, 2.16], r: [-.9, 0, 0], wobble: 0, ...C }); sign(k, 0, 2.1, 2.12, 2.1, .6); k.cyl(.2, .24, 1, '#C9D3DF', { p: [1.5, 2.9, -.5], n: 10, ...C }).ring(.21, .06, '#8FA3B5', { p: [1.5, 3.42, -.5], r: [HALF, 0, 0], n: 12 });
  },
  /* 편지 담긴 유리병 우체국 (유리는 sea.js에서 덧씌워요) */
  bottle(k) {
    k.ball(2.6, '#E8D9B4', { p: [0, 0, .1], s: [1.2, .16, .8], n: 20, m: 8, ...N }); k.push([0, 1.62, 0]); [-2.1, 2.05].forEach((x) => k.ring(1.5, .09, '#A8E0D8', { p: [x, 0, 0], r: [0, HALF, 0], n: 26, ...C }));
    k.cyl(.62, .62, 2.9, '#FFF3DA', { p: [-.2, -.35, -.3], r: [0, 0, HALF], n: 18, ...C }).ring(.63, .07, PAPER.red, { p: [-.2, -.35, -.3], r: [0, HALF, 0], n: 20 }); [-1.66, 1.26].forEach((x) => k.cyl(.3, .3, .04, '#D9AC73', { p: [x, -.35, -.3], r: [0, 0, HALF], n: 14 })); [[-1.3, .75, -.3, PAPER.pink], [-.5, .9, .2, SNOW], [.4, .72, -.1, PAPER.sky], [1.2, .86, .1, PAPER.yellow]].forEach(([x, y, a, c]) => { k.push([x, y - .1, .3], [0, 0, a]).box(.56, .38, .04, c, C).stick([-.27, .18, .03], [0, -.02, .03], .014, INK, { n: 4 }).stick([.27, .18, .03], [0, -.02, .03], .014, INK, { n: 4 }).pop(); });
    k.cyl(.56, .56, .8, '#D9A066', { p: [3.5, .1, 0], r: [0, 0, HALF + .05], n: 16, ...K }); k.pop(); door(k, -.1, 1.46, 1.05, 1.65, '#3D8FD6'); sign(k, 0, 2, 1.62, 2.3, .62);
    k.push([2.5, 0, 2.05]); k.cyl(.07, .09, .8, '#7B6253', { p: [0, .4, 0], n: 7 }).box(.62, .56, .46, PAPER.red, { p: [0, 1, 0], ...C }).solid(new THREE.CylinderGeometry(.31, .31, .46, 14, 1, false, 0, Math.PI), PAPER.red, { p: [0, 1.28, 0], r: [HALF, 0, HALF], ...C }).box(.4, .06, .02, SNOW, { p: [0, 1.16, .24] }).pop();
  },
  /* 가리비 미용실 */
  salon(k) {
    scallop(k, 2.45, '#F9B7CF', '#F58FB0', { p: [0, .5, -.9], r: [-.1, 0, 0] }); k.cyl(2.2, 2.35, .22, '#FBE3EA', { p: [0, .11, .1], n: 26, ...C }); k.cyl(1.55, 1.6, 2.2, '#FFF6F0', { p: [0, 1.3, -.1], n: 22, ...C }).cyl(1.3, 1.85, .5, '#F58FB0', { p: [0, 2.6, -.1], n: 22, ...C }); pearl(k, 0, 3, -.1, .3);
    door(k, -.42, 1.46, 1, 1.65, '#F2913C', [0, 0, 0]); porthole(k, .86, 1.3, 1.34, .36, '#F58FB0', [0, .5, 0]); sign(k, 0, 1.98, 1.66, 2.1, .6);
    k.push([2.15, 0, 1.25]); k.cyl(.3, .36, .2, '#C8CCDA', { p: [0, .1, 0], n: 12 }).cyl(.2, .2, 1.5, SNOW, { p: [0, .95, 0], n: 14 }); for (let i = 0; i < 15; i++) { const a = i * .7, y = .28 + i * .09; k.ball(.07, i % 2 ? PAPER.red : '#2F6FB0', { p: [Math.sin(a) * .18, y, Math.cos(a) * .18], s: [1.2, 1, .8], n: 6, m: 5 }); } k.ball(.26, '#C8CCDA', { p: [0, 1.82, 0], n: 12, m: 8 }).pop();
  },
  /* 소라게의 집 가게 */
  shells(k) {
    const spiral = (x, z, s, c, d) => { k.push([x, 0, z], [0, x * .12, 0], s); for (let i = 0; i < 7; i++) { const r = .62 - i * .085; k.ball(r, i % 2 ? d : c, { p: [-.12 + i * .1, .5 + i * .3, 0], s: [1.1, .62, 1], n: 14, m: 8, ...C }); } k.ball(.3, '#FFF1E0', { p: [-.3, .36, .46], s: [1, .9, .5], n: 12, m: 8, ...C }).pop(); };
    spiral(-1.5, 0, 1, '#F4C6D4', '#E89AB4'); k.push([0, 0, .1]).cyl(.66, .44, .9, '#8FC4EA', { p: [0, .46, 0], n: 18, ...C }).cyl(.58, .58, .03, '#5E9FDB', { p: [0, .91, 0], n: 18 }).ring(.24, .07, '#8FC4EA', { p: [.72, .5, 0], n: 14, ...C }).sheet(starPts(.2), SNOW, { t: .03, p: [0, .42, .58], r: [-.22, 0, 0] }).pop(); k.push([1.5, 0, 0]).cyl(.6, .42, .74, '#D9764A', { p: [0, .37, 0], n: 16, ...C }).cyl(.68, .66, .2, '#E8895C', { p: [0, .82, 0], n: 16, ...C }).pop(); spiral(1.5, 0, .01, '#fff', '#fff');
    k.push([0, 0, -1.1]).cyl(.06, .08, 1.9, '#8C5E3C', { p: [-1.2, .95, 0], n: 7, ...K }).cyl(.06, .08, 1.9, '#8C5E3C', { p: [1.2, .95, 0], n: 7, ...K }); sign(k, 0, 1.3, .05, 2.9, .66); k.pop();
  },
  /* 구석의 법랑 주전자 집 */
  kettle(k) {
    lathe(k, [[0, .05], [1.5, .05], [1.95, .5], [2.1, 1.2], [1.95, 1.95], [1.5, 2.5], [1.15, 2.7]], '#5FB8A8', { n: 26 }); k.ring(1.5, .1, '#3E8F82', { p: [0, .12, 0], r: [HALF, 0, 0], n: 26, ...C }).cyl(.5, 1.25, .5, '#4FA698', { p: [0, 2.9, 0], n: 24, ...C }).ring(1.22, .08, SNOW, { p: [0, 2.68, 0], r: [HALF, 0, 0], n: 24 }).ball(.27, '#3B2A1E', { p: [0, 3.32, 0], n: 12, m: 8 });
    const sp = [[1.75, 1.05, 0], [2.4, 1.35, 0], [2.75, 1.95, 0], [3.15, 2.45, 0]]; sp.forEach((p, i) => { const r = .5 - i * .1; k.ball(r, '#5FB8A8', { p, n: 12, m: 8, ...C }); if (i) k.stick(sp[i - 1], p, r * 1.1, '#5FB8A8', { n: 12, ...C }); }); k.ring(.22, .07, SNOW, { p: [3.22, 2.55, 0], r: [HALF, .7, 0], n: 14 });
    k.solid(new THREE.TorusGeometry(1.75, .1, 8, 30, Math.PI), '#8C5E3C', { p: [0, 2.5, 0], s: [1, 1.05, 1], ...K }).solid(new THREE.TorusGeometry(1.75, .17, 8, 12, .9), '#D9A066', { p: [0, 2.5, 0], r: [0, 0, 1.12], s: [1, 1.05, 1], ...K });
    const r = seeded(9); for (let i = 0; i < 34; i++) { const a = r() * TAU, y = .5 + r() * 1.5, q = 2.03 - Math.abs(y - 1.2) * .16; k.ball(.05 + r() * .03, SNOW, { p: [Math.sin(a) * q, y, Math.cos(a) * q], s: [1, 1, .6], n: 5, m: 4 }); }
    door(k, -.35, 1.98, .95, 1.55, '#E8685C'); porthole(k, 1.05, 1.5, 1.72, .32, SNOW, [0, .55, 0]);
  },
  /* 구석의 빨간 장화 집 */
  boot(k) {
    k.cyl(1.15, 1.12, 2.9, '#E0483C', { p: [-.5, 2.15, 0], n: 24, ...C }).ring(1.17, .13, SNOW, { p: [-.5, 3.58, 0], r: [HALF, 0, 0], n: 24, ...C }).cyl(1.06, 1.06, .03, '#7E1F1A', { p: [-.5, 3.58, 0], n: 22 }).ball(1.22, '#E0483C', { p: [.85, .92, 0], s: [1.25, .78, .96], n: 22, m: 12, ...C }).box(1.6, 1.3, 2.2, '#E0483C', { p: [-.35, .95, 0], ...C });
    k.sheet([[-1.75, 0], [2.3, 0], [2.48, .18], [2.3, .36], [-1.75, .36], [-1.85, .18]], '#3B2A1E', { t: 2.4, ...C }); for (let i = 0; i < 7; i++) k.box(.22, .1, 2.44, '#5B4636', { p: [-1.4 + i * .58, .02, 0] });
    door(k, .25, 1.13, .85, 1.4, '#F2C14B'); k.push([-.55, 2.35, 1.13]); k.cyl(.36, .36, .08, GLOW, { r: [HALF, 0, 0], n: 18, ...G }).ring(.36, .07, SNOW, { n: 18 }).box(.68, .05, .1, SNOW).box(.05, .68, .1, SNOW).pop(); k.cyl(.07, .07, .9, '#8FA3B5', { p: [-.9, 4, -.3], n: 8 }); k.sheet([[0, 0], [.8, .18], [0, .4]], '#4D4470', { t: .04, p: [-.9, 4.05, -.3] }); [[1.2, 1.72, .5], [1.75, 1.45, .62]].forEach(([x, y, z]) => k.sheet(starPts(.17), SNOW, { t: .04, p: [x, y - .1, z + .2], r: [-.7, .3, 0] }));
  }
};
/* 가위바위보 점수판 */
export const scoreboard = (k) => { [-.7, .7].forEach((x) => k.cyl(.06, .07, 1.5, '#8C5E3C', { p: [x, .75, 0], n: 7, ...K })); k.sheet(rect(1.9, 1.1), '#3F5A4C', { t: .1, p: [0, .85, .08], ...C }).sheet(rect(2, .1), '#D9AC73', { t: .14, p: [0, 1.95, .08], ...K }).sheet(rect(2, .1), '#D9AC73', { t: .14, p: [0, .78, .08], ...K }); };
/* 커다란 닻 */
export function anchor(k) { const c = '#6F8599'; k.push([0, .2, 0], [0, 0, -.34]); k.cyl(.17, .17, 3.6, c, { p: [0, 1.9, 0], n: 10, ...C }).ring(.38, .11, c, { p: [0, 4.05, 0], n: 18, ...C }).box(1.9, .24, .26, '#A9764A', { p: [0, 3.2, 0], ...K }).solid(new THREE.TorusGeometry(1.5, .17, 8, 20, Math.PI), c, { p: [0, 1.5, 0], r: [0, 0, Math.PI], ...C }); [-1, 1].forEach((q) => k.sheet([[0, .5], [.42, -.25], [-.42, -.25]], c, { t: .2, p: [q * 1.5, 1.6, 0], ...C })); k.pop(); k.ball(1, '#E8D9B4', { p: [0, 0, 0], s: [1.7, .3, 1.1], n: 14, m: 7, ...N }); }
/* 바다 나라 문: 산호 기둥과 이름판 */
export function gate(k) { [-1, 1].forEach((q) => { k.cyl(.26, .34, 3.3, '#F58F7F', { p: [q * 1.9, 1.65, 0], n: 11, ...C }); [[.6, .5], [1.5, -.45], [2.4, .42]].forEach(([y, a]) => k.stick([q * 1.9, y, 0], [q * 1.9 + a, y + .45, .1], .1, '#F58F7F', { n: 7, ...C }).ball(.14, '#F9B0A4', { p: [q * 1.9 + a, y + .48, .1], n: 8, m: 6, ...C })); pearl(k, q * 1.9, 3.5, 0, .3); }); k.sheet([[-2.3, .1], [2.3, .1], [2.5, .9], [0, 1.2], [-2.5, .9]], '#C97B3F', { t: .14, p: [0, 2.6, 0], ...K }).sheet([[-2.1, .2], [2.1, .2], [2.25, .82], [0, 1.08], [-2.25, .82]], '#FFF8E6', { t: .06, p: [0, 2.6, .09] }); }

/* ---------- 별주부 거북이: 옆모습으로 서 있고, 등에 한 사람을 태워요. 앞은 +x 예요 ---------- */
export function turtle() {
  const root = new THREE.Group(), body = new THREE.Group(), skin = '#8FC77E', shell = '#4E8F6E', plate = '#6DB387'; root.add(body);
  const k = new Kit(); k.ball(1.2, shell, { p: [0, .62, 0], s: [1.16, .74, .96], n: 24, m: 14, ...C }).ball(1.16, '#F3E1AE', { p: [0, .5, 0], s: [1.1, .36, .9], n: 22, m: 10, ...C }).ring(1.22, .12, '#3E7A5C', { p: [0, .55, 0], r: [HALF, 0, 0], s: [1.14, .95, 1], n: 30, ...C });
  /* 등딱지 무늬 */
  [[0, 0], [.72, 0], [-.72, 0], [.36, .62], [-.36, .62], [.36, -.62], [-.36, -.62]].forEach(([x, z]) => { const nx = x / 1.39, nz = z / 1.15, y = .62 + .888 * Math.sqrt(Math.max(0, 1 - nx * nx - nz * nz)); k.push([x, y + .005, z], [Math.asin(nz) * .95, 0, -Math.asin(nx) * .8]).cyl(.27, .33, .07, plate, { n: 6, ...C }).pop(); });
  [-.95, -.35, .3, .9].forEach((x) => [-1, 1].forEach((q) => k.ball(.12, '#A8D6A0', { p: [x, .66, q * (1.14 * Math.sqrt(1 - (x / 1.42) ** 2) + .05)], s: [1.3, .9, .5], n: 8, m: 5, ...C }))); cone(k, .17, .5, skin, [0, 0, 0], { p: [-1.5, .52, 0], r: [0, 0, 1.75], n: 8 });
  body.add(k.build());
  /* 머리: 관리가 쓰는 까만 사모, 점잖은 수염 */
  const head = new THREE.Group(), h = new Kit(); h.stick([-.5, -.34, 0], [.05, 0, 0], .25, skin, { n: 11, ...C }).ball(.5, skin, { p: [.22, .16, 0], s: [1.06, 1, .96], n: 18, m: 12, ...C }).ball(.27, '#A8D890', { p: [.56, .04, 0], s: [1, .8, 1.1], n: 12, m: 8, ...C });
  [-1, 1].forEach((q) => { h.ball(.115, SNOW, { p: [.4, .27, q * .36], n: 10, m: 8 }).ball(.075, INK, { p: [.46, .27, q * .43], n: 9, m: 7 }).ball(.026, '#FFFFFF', { p: [.48, .3, q * .495], n: 5, m: 4, ...G }).ball(.09, '#F9A9B8', { p: [.36, .04, q * .44], s: [1, .65, .5], n: 8, m: 5 }).stick([.3, .44, q * .4], [.52, .47, q * .38], .028, INK, { n: 5 }).stick([.6, -.04, q * .2], [.66, -.34, q * .3], .022, SNOW, { n: 4 }); });
  h.ring(.16, .02, INK, { p: [.72, .04, 0], r: [0, HALF, Math.PI], arc: Math.PI, n: 9 }); h.cyl(.44, .47, .3, '#2B2530', { p: [.14, .62, 0], n: 18, ...C }).ball(.37, '#2B2530', { p: [.02, .84, 0], s: [1, .8, 1], n: 16, m: 9, ...C }); [-1, 1].forEach((q) => h.sheet([[0, -.1], [.42, -.15], [.62, 0], [.42, .15], [0, .1]], '#2B2530', { t: .04, p: [-.26, .7, q * .36], r: [0, q * -1.15, 0], ...C }));
  head.add(h.build()); head.position.set(1.6, .98, 0); body.add(head);
  /* 지느러미 발 */
  const fins = [[.92, .72, 1], [.92, -.72, 1], [-.95, .66, .72], [-.95, -.66, .72]].map(([x, z, s], i) => { const g = new THREE.Group(), f = new Kit(), q = Math.sign(z); f.push([0, 0, 0], [0, 0, 0], s).sheet([[-.2, 0], [.2, 0], [.34, .34], [.24, .8], [-.08, 1.1], [-.3, .84], [-.28, .36]], skin, { t: .14, r: [q * HALF, 0, 0], ...C }); [[0, .42], [.06, .66], [-.1, .82]].forEach(([a, b]) => f.ball(.07, '#A8D890', { p: [a, .06, q * b], s: [1, .4, 1], n: 7, m: 4, ...C })); f.pop(); g.add(f.build()); g.position.set(x, .4, z); g.rotation.order = 'YXZ'; g.userData = { q, front: i < 2, x }; body.add(g); return g; });
  const seat = new THREE.Object3D(); seat.position.set(-.16, 1.36, .12); body.add(seat); root.traverse((o) => { o.frustumCulled = false; });
  return {
    root, body, head, seat, look: 0,
    /* way: rest 쉬기 · walk 걷기 · swim 헤엄 · float 물에 떠서 쉬기 */
    update(clock, way = 'rest') {
      const float = way === 'float', swim = way === 'swim' || float, walk = way === 'walk', s = clock * (float ? 1.5 : swim ? 3.4 : walk ? 9 : 1.6);
      fins.forEach((g) => { const { q, front } = g.userData, w = Math.sin(s + (front ? 0 : 1.3) + (walk && q * (front ? 1 : -1) > 0 ? Math.PI : 0)); g.rotation.set(swim ? -q * w * .62 : q * .3, walk ? q * w * .5 : front ? -q * .25 : q * .45, 0); });
      body.position.y = swim ? Math.sin(s) * .14 : walk ? Math.abs(Math.sin(s)) * .07 : Math.sin(s) * .014; body.rotation.z = swim ? Math.sin(s * .5) * .05 : walk ? Math.sin(s) * .03 : 0;
      head.rotation.set(0, this.look + (way === 'rest' || float ? Math.sin(clock * .7) * .16 : 0), Math.sin(s * .9) * .05);
    }
  };
}

/* ---------- 떠다니는 것들 ---------- */
export const jellyKit = (c, d) => kitOf((k) => { k.solid(new THREE.SphereGeometry(.5, 16, 8, 0, TAU, 0, HALF), c, { s: [1, .95, 1], ...G }).cyl(.5, .46, .1, d, { p: [0, -.02, 0], n: 16, ...G }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; let p = [Math.cos(a) * .34, -.04, Math.sin(a) * .34]; for (let j = 1; j < 5; j++) { const q = [Math.cos(a) * (.34 - j * .03) + Math.sin(j * 1.7 + i) * .07, -.04 - j * .24, Math.sin(a) * (.34 - j * .03)]; k.stick(p, q, .03, i % 2 ? d : SNOW, { n: 4, ...G }); p = q; } } [-.16, .16].forEach((x) => k.ball(.045, INK, { p: [x, .18, .455], n: 7, m: 5 })); k.ring(.06, .016, INK, { p: [0, .13, .475], r: [0, 0, Math.PI], arc: Math.PI, n: 8 }); });
/* 멀리 지나가는 고래 */
export const whaleKit = () => kitOf((k) => { k.sheet([[-5.6, .5], [-7.4, 1.9], [-6.2, 1.8], [-5.5, 2.5], [-5, 1.2], [-2, 1.9], [1.5, 2], [4, 1.5], [5.2, .5], [5.1, -.5], [3.6, -1.3], [0, -1.5], [-3, -.7]], '#3E6F9E', { t: .3, ...C, edge: '#8FC4EA' }).sheet([[5.05, -.35], [3.6, -1.22], [0, -1.42], [-2.2, -.9], [.6, -.72], [3, -.42]], '#CFE3F0', { t: .06, p: [0, 0, .19], ...C }).sheet([[0, 0], [1, -.3], [.2, -1.9], [-.7, -1.5]], '#345F8A', { t: .1, p: [1.1, -.8, .28], ...C }).ball(.13, INK, { p: [3.7, .1, .2], n: 8, m: 6 }); [.3, 1, 1.7, 2.4].forEach((x) => k.stick([x, -.85 + x * .06, .25], [x - .5, -1.25 + x * .03, .25], .025, '#8FB0C8', { n: 4 })); });

/* 점 몇 개를 부드러운 곡선으로 이어요 (닫힌 모양) */
const sleek = (p, n = 7) => p.flatMap((b, i) => { const a = p[(i - 1 + p.length) % p.length], c = p[(i + 1) % p.length], d = p[(i + 2) % p.length]; return Array.from({ length: n }, (_, j) => { const t = j / n, f = (q) => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); return [f(0), f(1)]; }); });
/* 가까이 와서 꿀꺽 삼키는 고래. 오른쪽(+x)을 보고, 입 속과 몸이 앞뒤 두 겹이라 사이로 들어가면 안 보여요. 입 가운데는 (5, -.5).
   update(시각, 입을 벌린 정도 0~1) */
export function makeGulper() {
  const root = new THREE.Group(), part = (f, x = 0, y = 0, z = 0) => { const k = new Kit(); f(k); const g = k.build({ cast: false, receive: false }); g.position.set(x, y, z); root.add(g); return g; }, skin = '#4A7FB2', deep = '#3A6896', rim = '#A9D2F0', W0 = { wobble: 0, ...C };
  /* 입 속: 어두운 목구멍과 입천장 */
  part((k) => k.sheet(sleek([[-5.6, .2], [-4, 1.3], [-1, 2.4], [2.5, 2.8], [5.2, 2.4], [6.8, 1.2], [6.6, .1], [4, -1.8], [1, -2.1], [-3, -1.4]]), '#7B2F4A', { t: .1, p: [0, 0, -.75], edge: '#7B2F4A', ...W0 }).sheet(sleek([[1.9, .2], [4.4, .7], [6.9, .7], [6.4, 1.5], [3, 1.6]]), '#E8788E', { t: .06, p: [0, 0, -.66], ...W0 }));
  part((k) => {
    k.sheet([...sleek([[1.5, -2.3], [-1.5, -2.05], [-4, -1.1], [-5.9, -.35], [-5.9, .5], [-4, 1.55], [-1, 2.6], [2.5, 3.05], [5.2, 2.75], [7, 1.75], [7.45, .75]]).slice(0, -7), [7.42, .6], [7.1, .42], [6, .3], [4.8, .12], [3.6, -.02], [2.7, -.2], [2.2, -.55], [1.9, -1.2], [1.7, -1.9]], skin, { t: .34, p: [0, 0, .6], edge: rim, ...W0 }); for (let i = 0; i < 10; i++) k.sheet([[-.19, .1], [.19, .1], [.15, -.42], [0, -.52], [-.15, -.42]], i % 2 ? '#F7E6C8' : '#FFF6E6', { t: .05, p: [2.9 + i * .43, .06 + i * .045, .36], ...W0 });
    k.ball(.24, INK, { p: [4, 1.35, .8], s: [1, 1.25, .5], n: 16, m: 12 }).ball(.085, '#FFFFFF', { p: [4.08, 1.48, .92], n: 9, m: 7, ...G }).ball(.34, '#F7A3B8', { p: [3.1, .72, .78], s: [1.25, .7, .2], n: 14, m: 9, ...C }); for (let i = 0; i < 6; i++) { const a = .7 + i * .3, b = a + .3; k.stick([4 + Math.cos(a) * .42, 1.62 + Math.sin(a) * .34, .8], [4 + Math.cos(b) * .42, 1.62 + Math.sin(b) * .34, .8], .045, INK, { n: 6 }); }
    [[1, 2.2, .3], [.2, 1.7, .2], [-1, 2, .24], [-2.2, 1.3, .18], [0, .9, .16], [1.7, 1.5, .15], [-3.3, .9, .13]].forEach(([x, y, r]) => k.sheet(circle(r, 18, 0, 0, .7), '#6C9CCB', { t: .03, p: [x, y, .79], ...W0 }));
  });
  /* 아래턱: 혀와 배 주름 */
  const jaw = part((k) => { k.sheet(sleek([[-.9, .02], [1, .14], [3, .36], [4.75, .5], [4.95, -.1], [4.2, -1.1], [2.8, -1.8], [1, -2.12], [-.8, -2.1], [-1.25, -1]]), '#DCEBF5', { t: .3, p: [0, 0, .56], edge: '#FFFFFF', ...W0 }).sheet(sleek([[.1, .2], [2, .55], [4.2, .56], [3.8, -.5], [.3, -1.2]]), '#EE6C82', { t: .08, p: [0, 0, -.6], ...W0 }); for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const y = (q) => -.42 - i * .33 + (.11 - i * .012) * q - (q - 2.2) * (q - 2.2) * -.03, x = (q) => -.55 + q * (.98 - i * .13) + i * .1; k.stick([x(j), y(j), .74], [x(j + 1), y(j + 1), .74], .03, '#A3C2DA', { n: 5 }); } }, 2.4, -.35);
  const tail = part((k) => k.sheet(sleek([[.5, .55], [-1.1, .8], [-2.3, 2.3], [-3.5, 2.95], [-3, 1.1], [-3.1, .5], [-3.75, -.85], [-2.5, -.85], [-1.1, -.25], [.5, -.4]]), skin, { t: .3, p: [0, 0, .5], edge: rim, ...W0 }), -5.5), fin = part((k) => k.sheet(sleek([[-.6, .25], [.7, .1], [.5, -1.1], [-.5, -2.5], [-1.2, -1.9]]), deep, { t: .12, edge: rim, ...W0 }), 0, -1, .95);
  return { root, update(clock, open) { jaw.rotation.z = -open * .66; root.rotation.z = open * .1 + Math.sin(clock * 1.6) * .03; tail.rotation.z = Math.sin(clock * 3.2) * .22; tail.scale.x = .9 + Math.cos(clock * 3.2) * .1; fin.rotation.z = Math.sin(clock * 2.2) * .35; } };
}
/* 고래 정류장: 팻말과 커다란 소라 나팔 */
export function whaleStop(k) {
  k.cyl(.42, .5, .2, '#9FB3C4', { p: [-1.1, .1, 0], n: 16, ...C }).stick([-1.1, .1, 0], [-1.1, 2.9, 0], .07, '#E8F2F6', { n: 9, ...C }); disc(k, .62, .1, '#FFFDF6', [-1.1, 3, .02]); disc(k, .54, .12, '#3D8FD6', [-1.1, 3, .02]); k.sheet([[-.34, -.04], [-.3, .12], [-.06, .2], [.2, .14], [.3, .2], [.42, .28], [.38, .12], [.43, -.04], [.3, .02], [.16, -.14], [-.16, -.18]], SNOW, { t: .04, p: [-1.12, 2.94, .1] }).stick([-1.28, 3.2, .1], [-1.28, 3.32, .1], .025, SNOW, { n: 5 }); sign(k, -1.1, 1.62, .06, 1.9, .56);
  for (let i = 0; i < 4; i++) k.ball(.3 - i * .03, ['#F58F7F', '#F9B0A4'][i % 2], { p: [.75 + Math.cos(i * 1.6) * .22, .14 + i * .2, Math.sin(i * 1.6) * .2], n: 10, m: 7, ...C });
  /* 소라 나팔: 작은 쪽을 불면 넓은 쪽에서 소리가 나요 */
  k.push([.8, 1.25, .1], [.1, -.35, .5]); for (let i = 0; i < 7; i++) { const r = .46 * (1 - i * .125); k.ball(r, i % 2 ? '#F7C9A0' : '#FFE9CF', { p: [-i * .25, 0, 0], s: [.62, 1, 1], n: 16, m: 10, ...C }); } k.solid(new THREE.CylinderGeometry(.62, .3, .5, 20, 1, true), '#FFF3E0', { p: [.36, 0, 0], r: [0, 0, -HALF], ...C }).cyl(.5, .28, .06, '#F58FA5', { p: [.34, 0, 0], r: [0, 0, -HALF], n: 20, ...C }).ring(.62, .06, '#F9B7A8', { p: [.61, 0, 0], r: [0, HALF, 0], n: 22, ...C }).cyl(.07, .1, .2, GOLD, { p: [-1.68, 0, 0], r: [0, 0, HALF], n: 10, ...C }); k.pop();
}

/* ---------- 용궁 대전의 살림 ---------- */
/* 일월오봉도: 해와 달, 다섯 봉우리, 물결이 그려진 병풍 */
export function screen(k, w = 7, h = 3.6) {
  k.box(w + .3, h + .24, .16, '#7B2F26', { p: [0, h / 2 + .1, 0], ...C }).box(w, h, .18, '#2F5F8C', { p: [0, h / 2 + .1, .01], ...C }); const at = { t: .04, wobble: 0, ...C }, s = w / 7;
  k.sheet(circle(.36, 22), '#E8483C', { ...at, p: [2.2 * s, h * .82, .12] }).sheet(circle(.36, 22), SNOW, { ...at, p: [-2.2 * s, h * .82, .12] }); const peak = (x, b, t, c) => k.sheet([[-b, 0], [b, 0], [b * .62, t * .5], [b * .34, t * .62], [b * .2, t * .94], [0, t], [-b * .22, t * .92], [-b * .36, t * .6], [-b * .64, t * .46]], c, { ...at, p: [x * s, .45, .13 + t * .004] });
  peak(-2.5, .95, h * .5, '#3E9C6F'); peak(2.5, .95, h * .5, '#3E9C6F'); peak(-1.35, 1, h * .6, '#4FB38A'); peak(1.35, 1, h * .6, '#4FB38A'); peak(0, 1.15, h * .72, '#2F8A78'); [-3, 3].forEach((x) => { k.cyl(.06, .08, 1.3, '#8C4A2E', { p: [x * s, 1, .2], n: 7 }); [[0, 1.75, .42], [-.18, 1.45, .32], [.2, 1.4, .3]].forEach(([a, y, r]) => k.ball(r, '#2F7F5C', { p: [x * s + a, y, .2], s: [1, .55, .3], n: 10, m: 6, ...C })); });
  for (let j = 0; j < 3; j++) { const p = [[-w / 2, 0], [w / 2, 0]], n = 40; for (let i = 0; i <= n; i++) p.push([w / 2 - w * i / n, .5 - j * .13 + Math.abs(Math.sin(i * .62 + j)) * .13]); k.sheet(p, ['#5FB3E4', '#8FD0F0', '#E4F6FC'][j], { ...at, p: [0, .12, .2 + j * .05] }); }
}
export function throne(k) { k.box(2.3, .2, 1.5, GOLD, { p: [0, .1, 0], ...C }).box(2, .5, 1.3, RED, { p: [0, .45, 0], ...C }).box(2.1, .12, 1.4, GOLD, { p: [0, .72, 0], ...C }); k.sheet([[-1.05, 0], [1.05, 0], [1.15, 1.5], [.7, 1.7], [.38, 2.15], [0, 1.85], [-.38, 2.15], [-.7, 1.7], [-1.15, 1.5]], GOLD, { t: .16, p: [0, .74, -.6], ...C }).sheet([[-.86, .1], [.86, .1], [.94, 1.36], [.5, 1.52], [0, 1.66], [-.5, 1.52], [-.94, 1.36]], RED, { t: .06, p: [0, .78, -.5], ...C }); pearl(k, 0, 2.28, -.48, .2); [-1, 1].forEach((q) => { k.box(.2, .5, 1.1, GOLD, { p: [q * 1.02, 1, -.05], ...C }).ball(.18, '#63BE95', { p: [q * 1.02, 1.32, .5], n: 11, m: 8, ...C }).stick([q * 1.02, 1.44, .46], [q * 1.14, 1.72, .36], .035, GOLD, { n: 5 }).stick([q * 1.02, 1.44, .46], [q * .92, 1.72, .36], .035, GOLD, { n: 5 }); coral(k, q * 1.35, .1, -.55, .9, '#F58F7F', '#F9B0A4'); }); }
/* 수라상 */
export function feast(k) { k.cyl(.95, .95, .1, '#8C3B2E', { p: [0, .62, 0], n: 12, ...C }).ring(.95, .05, '#5B2A20', { p: [0, .66, 0], r: [HALF, 0, 0], n: 12 }); [0, 1, 2, 3].forEach((i) => { const a = i * HALF + .78; k.stick([Math.cos(a) * .72, .6, Math.sin(a) * .72], [Math.cos(a) * .82, 0, Math.sin(a) * .82], .07, '#8C3B2E', { n: 6, ...C }); }); [[0, 0, .27, '#F2913C'], [.52, .2, .17, '#5DB56B'], [-.5, .22, .18, '#E8485A'], [.34, -.46, .17, '#F2D27A'], [-.36, -.44, .18, '#8C5A3A'], [0, .6, .15, '#FFFDF6']].forEach(([x, z, r, c]) => k.cyl(r, r * .7, .15, '#E4EEF2', { p: [x, .74, z], n: 12 }).ball(r * .8, c, { p: [x, .8, z], s: [1, .5, 1], n: 9, m: 5, ...C })); }
/* 진주 등롱 */
export const lantern = (k, x, y, z, c = '#FFE9B0') => { k.cyl(.1, .3, .16, RED, { p: [x, y + .42, z], n: 8, ...C }).cyl(.34, .34, .56, c, { p: [x, y + .06, z], n: 8, ...G }).cyl(.3, .1, .14, RED, { p: [x, y - .28, z], n: 8, ...C }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.box(.03, .58, .03, RED, { p: [x + Math.cos(a) * .35, y + .06, z + Math.sin(a) * .35] }); } k.stick([x, y - .34, z], [x, y - .86, z], .03, '#F2913C', { n: 5 }); };
export { pillar, beam, lattice, pearl, sign };

/* ---------- 바다 나라 기념품 (이름은 goods.js). 집이나 마을에 꾸며요 ---------- */
export const SEA = {
  corallamp(k) { reefLamp(k); },
  seaweedpot(k) {
    k.cyl(.36, .27, .5, '#F9B7CF', { p: [0, .25, 0], n: 18, ...C }).cyl(.4, .4, .1, '#F58FB0', { p: [0, .5, 0], n: 18, ...C }).cyl(.34, .34, .03, '#E8D9B4', { p: [0, .56, 0], n: 16 }); [-.13, .13].forEach((x) => k.ball(.04, INK, { p: [x, .3, .31], n: 7, m: 5 })); k.ring(.06, .016, INK, { p: [0, .25, .315], r: [0, 0, Math.PI], arc: Math.PI, n: 8 });
    [[-.16, 1.15, 0, '#4FB38A'], [.14, 1.4, 2, '#7CCB8A'], [0, 1, 4.2, '#3E9C7A'], [.02, 1.6, 1.1, '#5FBF8F'], [-.05, 1.3, 3.1, '#8FD89A']].forEach(([x, h, ph, c], i) => k.sheet(weedPts(h, .13, ph), c, { t: .03, p: [x, .54, (i % 3 - 1) * .1], r: [0, (i - 2) * .35, 0], ...C })); pearl(k, .2, .62, .18, .08); k.sheet(starPts(.11, .5), '#F9885C', { t: .04, p: [-.2, .62, .2], r: [-1.1, 0, 0] });
  },
  turtlecushion(k) {
    k.ball(.72, '#4E8F6E', { p: [0, .34, 0], s: [1.05, .56, 1], n: 24, m: 12, ...C }).ring(.74, .09, '#F3E1AE', { p: [0, .24, 0], r: [HALF, 0, 0], s: [1.02, .98, 1], n: 26, ...C }); [[0, 0], [.4, 0], [-.4, 0], [.2, .36], [-.2, .36], [.2, -.36], [-.2, -.36]].forEach(([x, z]) => { const nx = x / .756, nz = z / .72; k.push([x, .34 + .4 * Math.sqrt(1 - nx * nx - nz * nz), z], [Math.asin(nz) * .8, 0, -Math.asin(nx) * .7]).cyl(.16, .19, .04, '#6DB387', { n: 6, ...C }).pop(); });
    k.ball(.32, '#8FC77E', { p: [0, .36, .86], s: [1, .9, 1], n: 16, m: 11, ...C }); [-.13, .13].forEach((x) => k.ball(.045, INK, { p: [x, .42, 1.14], n: 8, m: 6 }).ball(.05, '#F9A9B8', { p: [x * 1.75, .32, 1.1], s: [1, .7, .5], n: 7, m: 5 })); k.ring(.06, .016, INK, { p: [0, .33, 1.17], r: [0, 0, Math.PI], arc: Math.PI, n: 8 }).cyl(.22, .24, .14, '#2B2530', { p: [0, .68, .82], n: 16, ...C }).ball(.18, '#2B2530', { p: [0, .78, .76], n: 12, m: 7, ...C }); [-1, 1].forEach((q) => k.sheet([[0, -.05], [.22, -.08], [.32, 0], [.22, .08], [0, .05]].map(([a, b]) => [a * q, b]), '#2B2530', { t: .03, p: [q * .16, .72, .64] }).ball(.2, '#8FC77E', { p: [q * .68, .14, .46], s: [1.25, .5, .9], n: 10, m: 6, ...C }).ball(.17, '#8FC77E', { p: [q * .62, .13, -.5], s: [1.2, .5, .9], n: 10, m: 6, ...C }));
  },
  palacemini(k) { k.push([0, 0, -.06], [0, 0, 0], .155); palace(k); k.pop(); k.sheet(rect(.3, .09), SNOW, { t: .02, p: [0, .85, .29], wobble: 0 }); k.box(2.7, .08, 1.9, '#C98A4B', { p: [0, .01, .04], ...K }); },
  dragonthrone(k) { throne(k); },
  kettlehouse(k) { k.push([-.1, 0, 0], [0, 0, 0], .42); HOUSES.kettle(k); k.pop(); }
};
