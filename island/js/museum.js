/* 박물관 안: 로비와 여섯 전시실. 목록은 relics.js, 그림은 relicart.js, 방 껍데기와 이름표는 rooms.js */
import * as THREE from 'three';
import { rect, circle, starPts, arch, seeded } from '../../js/paper.js';
import { PAPER } from '../../js/config.js';
import { ITEMS, WINGS, DINOS, wingItems, SPRINKLE } from './data.js';
import { PAINTINGS, WINGS_OF, sizeOfPic } from './paintings.js';
import { framed } from './artpic.js';
import { world, growth } from './net.js';
import { save } from './save.js';
import { HISTORY, ERAS, erasOf } from './history.js';
import { SCENES } from './scenes.js';
import { fullHall } from './honor.js';

const HALF = Math.PI / 2, SNOW = '#FFFDF6', KRAFT = '#D9AC73', TAU = Math.PI * 2;
/* 방 크기와 벽지, 바닥 (rooms.js의 SPEC에 들어가요) */
export const HALLS = {
  museum: { w: 27.6, d: 9, tall: 4.6, paper: '#E6E2F0', floor: '#C9BCA8', plain: true },
  'museum:fossil': { w: 34, d: 13.4, tall: 5.4, paper: '#F3DDB3', floor: '#D9BE8C', plain: true, out: '#5A4632' },
  'museum:nature': { w: 33.4, d: 11.6, tall: 5.4, paper: '#A9D2EC', floor: '#B9A98E', plain: true, out: '#33485A' },
  'museum:korea': { w: 44, d: 10.2, tall: 4.6, paper: '#F6EAD2', floor: '#C99A66', plain: true, out: '#4A3428', matX: -19.6 },
  'museum:relic': { w: 41, d: 14.6, tall: 4.6, paper: '#EFE6D8', floor: '#B98A55', plain: true, out: '#43363A' },
  'museum:modern': { w: 50, d: 10.2, tall: 4.6, paper: '#E3E0D6', floor: '#AEB2B0', plain: true, out: '#3A3F48', matX: -21.15 },
  'museum:plant': { w: 33, d: 15, tall: 5.4, paper: { c: '#A9DDF5', flat: true }, floor: { c: '#A5D67F', e: '#7FC46A', f: '#FFFDF6', pat: 'grass', q: .45 }, plain: true, out: '#6FB7D8' },
  'museum:art': { w: 48, d: 10.6, tall: 5, paper: '#F2E8D6', floor: '#B98A55', plain: true, out: '#3E3440' },
  'museum:food': { w: 26, d: 17, tall: 4.4, paper: '#FFF1DC', floor: { c: '#F6F1E6', e: '#CFE3DA', f: '#CFE3DA', pat: 'check' }, plain: true, out: '#3F5A58' }
};
export const wingOf = (id) => (id.startsWith('museum:') ? id.slice(7) : null);
export const hallKey = (id) => { const w = wingOf(id); return !w || w === 'relic' || WINGS[w].study ? Object.keys(save.study.done).sort() : w === 'plant' ? wingItems('plant').filter((i) => world.museum[i]).map((i) => { const g = growth(i); return [i, g.stage, g.dry]; }) : null; };

/* ---------- 공룡 뼈대: 옆모습으로 세워요. 왼쪽이 머리 ---------- */
const BONE = '#F6EACF', OLD = '#DCC79C', HOLE = '#5B4636';
const curve = (pts, n) => new THREE.CatmullRomCurve3(pts.map(([x, y, z = 0]) => new THREE.Vector3(x, y, z))).getPoints(n).map((p) => [p.x, p.y, p.z]);
function backbone(k, pts, n, r0, r1, rMid = r0) {
  const c = curve(pts, n); c.forEach((p, i) => { const t = i / n, r = t < .5 ? r0 + (rMid - r0) * t * 2 : rMid + (r1 - rMid) * (t - .5) * 2; k.ball(r, i % 2 ? BONE : OLD, { p, s: [.8, 1, 1], n: 7, m: 5 }); if (r > .07) k.sheet([[-r * .5, 0], [r * .5, 0], [r * .2, r * 1.6]], BONE, { t: .05, p: [p[0], p[1] + r * .6, p[2]], wobble: 0 }); }); return c;
}
const ribs = (k, line, from, to, len, wide) => { for (let i = from; i <= to; i++) { const [x, y] = line[i], q = Math.sin((i - from + 1) / (to - from + 2) * Math.PI), h = len * (.55 + q * .45), w = wide * (.6 + q * .4); [-1, 1].forEach((s) => { k.stick([x, y, 0], [x + .04, y - h * .25, s * w], .045, BONE, { n: 5 }).stick([x + .04, y - h * .25, s * w], [x + .02, y - h * .75, s * w * .95], .045, BONE, { n: 5 }).stick([x + .02, y - h * .75, s * w * .95], [x - .1, y - h, s * w * .35], .04, OLD, { n: 5 }); }); } };
/* 다리: 엉덩이 → 무릎 → 발목 → 발 */
const limb = (k, pts, z, r = .1) => [-1, 1].forEach((s) => { pts.slice(1).forEach((p, i) => { const a = pts[i], zz = s * z; k.stick([a[0], a[1], zz], [p[0] + (s > 0 ? 0 : .18), p[1], zz], r * (1 - i * .16), i % 2 ? OLD : BONE, { n: 7 }).ball(r * 1.35, OLD, { p: [a[0], a[1], zz], n: 7, m: 5 }); }); const f = pts[pts.length - 1]; k.sheet([[-.34, 0], [.16, 0], [.1, .14], [-.14, .17]], BONE, { t: .26, p: [f[0] + (s > 0 ? 0 : .18), .02, s * z], wobble: 0 }); });
const head = (k, x, y, s, top, jaw, holes, teeth) => { k.push([x, y, 0], undefined, s); k.sheet(jaw, OLD, { t: .3, wobble: 0 }).sheet(top, BONE, { t: .38, wobble: 0 }); [-1, 1].forEach((q) => holes.forEach(([a, b, r]) => k.ball(r, HOLE, { p: [a, b, q * .2], s: [1, 1, .25], n: 9, m: 6 }))); (teeth || []).forEach(([a, b, h]) => k.cone(.045, h, SNOW, { p: [a, b, .12], r: [Math.PI, 0, 0], n: 5 })); k.pop(); };
const row = (x0, x1, y, n, h) => Array.from({ length: n }, (_, i) => [x0 + (x1 - x0) * i / (n - 1), y, h]);
export const BONES3D = {
  trex(k) {
    const s = backbone(k, [[-1.5, 2.75], [-1.05, 2.55], [-.5, 2.35], [.35, 2.2], [1.2, 2.1], [2.1, 1.85], [3, 1.45]], 24, .15, .05, .16); ribs(k, s, 7, 12, 1.05, .4); limb(k, [[.45, 2.1], [-.05, 1.35], [.45, .62], [.15, .08]], .38, .13); [-1, 1].forEach((q) => k.stick([-.75, 2, q * .32], [-1, 1.72, q * .36], .045, BONE).stick([-1, 1.72, q * .36], [-1.18, 1.82, q * .36], .035, OLD));
    head(k, -1.5, 2.75, 1.25, [[.25, .5], [-.1, .56], [-.45, .4], [-.95, .34], [-1.06, .12], [-1, .02], [-.15, -.02], [.25, .06]], [[.2, .02], [-.95, -.12], [-1, -.24], [-.6, -.32], [.12, -.22]], [[-.02, .33, .1], [-.38, .24, .08], [-.86, .22, .045]], row(-.95, -.3, .02, 7, .15));
  },
  tricera(k) {
    const s = backbone(k, [[-1.1, 1.7], [-.5, 1.9], [.3, 1.95], [1.1, 1.75], [1.8, 1.3], [2.4, .85]], 20, .14, .05, .16); ribs(k, s, 5, 11, 1.05, .52); limb(k, [[-.7, 1.55], [-.85, .85], [-.72, .08]], .5, .13); limb(k, [[.85, 1.65], [.6, .95], [.85, .5], [.7, .08]], .46, .14);
    k.push([-1.2, 1.6, 0]); k.sheet(circle(.92, 20, .35, .45), OLD, { t: .12, r: [0, -.25, 0], wobble: 0 }); for (let i = 0; i < 9; i++) { const a = -.6 + i / 8 * 3.4; k.cone(.08, .18, BONE, { p: [.35 + Math.cos(a) * .92, .45 + Math.sin(a) * .92, 0], r: [0, 0, a - HALF], n: 5 }); } k.pop();
    head(k, -1.35, 1.45, 1.1, [[.2, .45], [-.3, .42], [-.75, .12], [-1.05, -.2], [-.98, -.42], [-.8, -.2], [-.1, -.18], [.25, .02]], [[.2, -.12], [-.72, -.28], [-.66, -.42], [.1, -.4]], [[-.22, .2, .1], [-.62, -.02, .06]]); [-1, 1].forEach((q) => k.stick([-1.55, 1.9, q * .2], [-2.35, 2.55, q * .32], .07, SNOW).cone(.07, .4, SNOW, { p: [-2.35, 2.55, q * .32], r: [0, 0, .9], n: 6 })); k.cone(.09, .36, SNOW, { p: [-2.2, 1.55, 0], r: [0, 0, .5], n: 6 });
  },
  brachio(k) {
    const s = backbone(k, [[-2.6, 4.25], [-2.2, 3.7], [-1.75, 3.05], [-1.2, 2.5], [-.5, 2.25], [.5, 2], [1.3, 1.7], [2.2, 1.35], [3.1, .8]], 32, .08, .04, .17); ribs(k, s, 13, 20, 1.15, .52); limb(k, [[-.85, 2.15], [-1.02, 1.2], [-.88, .08]], .5, .15); limb(k, [[.95, 1.75], [.72, 1], [.95, .5], [.8, .08]], .46, .15);
    head(k, -2.6, 4.25, .82, [[.2, .3], [.05, .5], [-.25, .52], [-.4, .3], [-.85, .16], [-.95, 0], [-.1, -.04], [.2, .04]], [[.15, 0], [-.88, -.06], [-.85, -.18], [.08, -.18]], [[-.02, .2, .09], [-.24, .36, .06]]);
  },
  stego(k) {
    const s = backbone(k, [[-1.9, .95], [-1.35, 1.35], [-.6, 1.9], [.25, 2.1], [1.1, 1.75], [1.9, 1.3], [2.7, 1.15]], 22, .09, .05, .15); ribs(k, s, 7, 13, 1.05, .48); limb(k, [[-.75, 1.55], [-.92, .9], [-.8, .08]], .44, .11); limb(k, [[.8, 1.75], [.55, 1.02], [.8, .55], [.65, .08]], .42, .13);
    [4, 6, 8, 10, 12, 14, 16].forEach((i, j) => { const [x, y] = s[i], h = [.4, .62, .84, .95, .84, .62, .42][j]; k.sheet([[-h * .32, 0], [h * .32, 0], [h * .5, h * .5], [0, h * 1.05], [-h * .5, h * .5]], j % 2 ? '#E9C98B' : '#F0A98A', { t: .07, p: [x, y + .1, j % 2 ? .12 : -.12], wobble: 0 }); });
    [-1, 1].forEach((q) => [.2, .5].forEach((o) => k.stick([2.7 - o, 1.18 + o * .1, 0], [2.95 - o, 1.72 + o * .1, q * .4], .045, SNOW))); head(k, -1.95, .95, .72, [[.2, .28], [-.3, .3], [-.8, .1], [-.86, -.04], [.2, -.02]], [[.15, -.04], [-.8, -.08], [-.75, -.2], [.1, -.2]], [[-.08, .14, .08]]);
  },
  raptor(k) {
    const s = backbone(k, [[-1.15, 1.6], [-.85, 1.35], [-.4, 1.15], [.2, 1.12], [.9, 1.15], [1.7, 1.25]], 20, .08, .03, .09); ribs(k, s, 6, 10, .55, .22); limb(k, [[.15, 1.05], [-.12, .68], [.18, .34], [0, .05]], .2, .065); [-1, 1].forEach((q) => { k.stick([-.5, 1, q * .18], [-.7, .72, q * .22], .032, BONE).stick([-.7, .72, q * .22], [-.95, .85, q * .22], .028, OLD); k.sheet([[0, 0], [-.18, .1], [-.24, .3], [-.1, .16]], PAPER.red, { t: .05, p: [-.12, .06, q * .3], wobble: 0 }); });
    head(k, -1.15, 1.62, .66, [[.2, .36], [-.12, .42], [-.4, .24], [-.95, .16], [-1, .02], [.2, -.02]], [[.15, -.02], [-.95, -.06], [-.9, -.16], [.08, -.18]], [[.0, .22, .09], [-.42, .12, .05]], row(-.9, -.3, .01, 6, .1));
  },
  koreacera(k) {
    const s = backbone(k, [[-.75, 1.25], [-.35, 1.15], [.15, 1.12], [.7, 1.02], [1.3, .85], [1.8, .6]], 18, .09, .04, .1); ribs(k, s, 4, 9, .62, .28); limb(k, [[.4, 1], [.15, .62], [.42, .32], [.25, .05]], .24, .08); limb(k, [[-.3, .98], [-.48, .55], [-.38, .05]], .24, .06); for (let i = 9; i < 17; i++) k.sheet([[-.05, 0], [.05, 0], [.03, .3 - Math.abs(i - 12.5) * .035], [-.03, .3 - Math.abs(i - 12.5) * .035]], '#F39BB8', { t: .04, p: [s[i][0], s[i][1] + .08, 0], wobble: 0 });
    k.sheet(circle(.34, 14, -.62, 1.62), OLD, { t: .09, wobble: 0 }); head(k, -.8, 1.3, .68, [[.2, .4], [-.3, .4], [-.7, .16], [-.98, -.18], [-.75, -.12], [.2, -.04]], [[.15, -.08], [-.65, -.18], [-.6, -.32], [.08, -.28]], [[-.16, .2, .11], [-.58, .06, .05]]);
  },
  /* 익룡은 매달아서 날아가는 모습으로 */
  ptera(k) {
    const y = 2.75; [-1, 1].forEach((q) => k.stick([.1, y + .3, q * .9], [.1, 5, q * .5], .014, SNOW, { n: 4 })); const s = backbone(k, [[-.75, y + .2], [-.4, y + .05], [0, y], [.45, y - .08]], 9, .07, .05, .09); ribs(k, s, 4, 7, .4, .2);
    [-1, 1].forEach((q) => { const a = [-.15, y + .05, q * .15], b = [-.3, y + .42, q * .95], c = [.15, y + .28, q * 1.35], d = [1, y - .15, q * 2.3]; k.stick(a, b, .055, BONE).stick(b, c, .045, OLD).stick(c, d, .035, BONE); const g = new THREE.BufferGeometry(), v = [a, b, c, d, [.5, y - .1, q * .15]], tri = [0, 1, 2, 0, 2, 4, 2, 3, 4]; g.setAttribute('position', new THREE.Float32BufferAttribute(tri.concat(tri.slice().reverse()).flatMap((i) => v[i]), 3)); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(36).fill(0), 2)); k.raw('paper', g, '#F2DDA0'); k.stick([.45, y - .08, q * .06], [.95, y - .35, q * .14], .03, BONE); });
    head(k, -.8, y + .28, .8, [[.9, .62], [.1, .28], [-.4, .14], [-1.4, .02], [-.1, -.04], [.15, .06]], [[.1, -.02], [-1.3, -.04], [-.1, -.16]], [[-.08, .12, .06]]);
  },
  plesio(k) {
    const y = .95, s = backbone(k, [[-2, 2.05], [-1.65, 1.95], [-1.25, 1.55], [-.7, 1.15], [0, y + .1], [.8, y], [1.5, y - .12], [2, y - .2]], 26, .06, .04, .12); ribs(k, s, 12, 18, .6, .42); k.cyl(.05, .07, .5, '#8C5E3C', { p: [.05, .3, 0], n: 8 }).cyl(.05, .07, .5, '#8C5E3C', { p: [.9, .3, 0], n: 8 });
    [[-.35, 1], [1.15, .82]].forEach(([x, l]) => [-1, 1].forEach((q) => k.sheet([[-.16, 0], [.16, 0], [.3, l * .6], [.34, l], [.12, l * .8], [-.12, l * .4]], BONE, { t: .07, p: [x, y - .12, q * .32], r: [q * 1.85, 0, 0], wobble: 0 }))); head(k, -2, 2.05, .56, [[.2, .26], [-.3, .28], [-.85, .1], [-.9, 0], [.2, -.02]], [[.15, -.02], [-.85, -.06], [-.8, -.18], [.1, -.2]], [[-.1, .13, .08]], row(-.8, -.25, .01, 5, .12));
  }
};
/* 놓는 자리: x, z, 받침 크기 */
const DINO_AT = { trex: [-4.7, -4.1, 6.4, 2.3], brachio: [5.3, -4.1, 6.8, 2.3], tricera: [-12.6, -4, 5.6, 2.3], stego: [12.7, -4, 5.8, 2.3], raptor: [-11.6, 3.5, 3.8, 1.6], koreacera: [-5.6, 3.5, 3.6, 1.6], ptera: [.1, -5.2, 2.7, 1.4], plesio: [7.4, 3.5, 4.8, 1.7] };

/* ---------- 식물: grow 0 새싹 · 1 반쯤 · 2 활짝 ---------- */
const GREEN = '#5DB56B', DEEP = '#3C8F5A';
const blade = (k, x, z, h, a, c = GREEN, w = .09) => k.sheet([[-w, 0], [w, 0], [w * 1.3, h * .5], [0, h], [-w * 1.3, h * .5]], c, { t: .03, p: [x, 0, z], r: [0, 0, a], wobble: 0 });
const bloom = (k, x, y, z, n, r, l, w, c, mid, s = 1, tilt = -.35) => { k.push([x, y, z], [tilt, 0, 0], s); for (let i = 0; i < n; i++) { const a = i / n * TAU + .3; k.sheet(circle(l, 9, 0, 0, w / l), c, { t: .03, p: [Math.cos(a) * r, Math.sin(a) * r, (i % 2) * .015], r: [0, 0, a], wobble: 0 }); } if (mid) k.ball(.075, mid, { p: [0, 0, .04], s: [1, 1, .6], n: 8, m: 6 }); k.pop(); };
const stemmed = (k, x, z, h, c = GREEN) => { k.stick([x, 0, z], [x, h, z], .028, c); k.sheet([[0, 0], [.16, .06], [.26, .2], [.08, .16]], c, { t: .025, p: [x, h * .3, z], wobble: 0 }).sheet([[0, 0], [-.16, .06], [-.26, .2], [-.08, .16]], c, { t: .025, p: [x, h * .45, z], wobble: 0 }); };
const trio = (h, f) => (k) => [[-.3, .08, .92], [.3, .1, 1.04], [0, -.12, 1.18]].forEach(([x, z, s]) => { stemmed(k, x, z, h * s); f(k, x, h * s, z); });
const shrub = (c, f, n = 9) => (k) => { k.ball(.44, DEEP, { p: [0, .46, 0], s: [1.25, .95, .85], n: 10, m: 7, bucket: 'crayon' }).ball(.3, GREEN, { p: [-.3, .72, .05], n: 9, m: 6, bucket: 'crayon' }).ball(.3, GREEN, { p: [.3, .68, .05], n: 9, m: 6, bucket: 'crayon' }); const r = seeded(n); for (let i = 0; i < n; i++) { const a = i / n * TAU * 1.6, q = .2 + r() * .3; f(k, Math.cos(a) * q * 1.3, .62 + Math.sin(a) * q * .8, .4 + r() * .06, c); } };
const FLOWER = {
  tulip: trio(.78, (k, x, y, z) => { k.ball(.13, '#F0697F', { p: [x, y + .08, z], s: [1, 1.25, 1], n: 9, m: 7 }); [-.08, .08, 0].forEach((q) => k.cone(.06, .14, '#F58A9A', { p: [x + q, y + .16, z], n: 5 })); }),
  daisy: trio(.62, (k, x, y, z) => bloom(k, x, y, z, 9, .13, .09, .045, SNOW, '#FFCF33')), cosmos: trio(.82, (k, x, y, z) => bloom(k, x, y, z, 7, .14, .11, .07, '#D79AE8', '#FFE27A')),
  mugunghwa: shrub('#F3B9DC', (k, x, y, z, c) => { bloom(k, x, y, z, 5, .1, .1, .085, c, '#FFE27A', 1, -.1); bloom(k, x, y, z + .02, 5, .04, .045, .02, '#C22F62', null, 1, -.1); }, 7),
  gaenari: (k) => { for (let i = 0; i < 9; i++) { const a = -1.1 + i * .275, x = Math.sin(a) * .85, y = .55 + Math.cos(a) * .5; k.stick([0, .05, 0], [x * .6, y * .95, (i % 3 - 1) * .12], .025, '#A9764A').stick([x * .6, y * .95, (i % 3 - 1) * .12], [x, y, (i % 3 - 1) * .2], .02, '#A9764A'); [.35, .6, .85, 1].forEach((t) => bloom(k, x * t * (t < .7 ? .75 : 1), y * (t < .7 ? t * 1.4 : 1 - (t - .85) * .3), .1 + (i % 3 - 1) * .15, 4, .06, .065, .035, '#FFD84D', null, 1.1, 0)); } },
  jindallae: shrub('#F07FB4', (k, x, y, z, c) => bloom(k, x, y, z, 5, .08, .085, .07, c, '#FBD0E0', 1, -.1), 12), dandelion: trio(.42, (k, x, y, z) => { bloom(k, x, y, z, 12, .1, .08, .035, '#FFCF33', '#F2A33C'); }),
  sunflower: trio(1.25, (k, x, y, z) => { bloom(k, x, y, z, 13, .2, .12, .06, '#FFC83D', null); k.sheet(circle(.16, 14), '#8C5230', { t: .07, p: [x, y, z + .05], r: [-.35, 0, 0], wobble: 0 }); }), rose: trio(.72, (k, x, y, z) => { k.ball(.15, '#E8485A', { p: [x, y + .06, z], n: 9, m: 7 }); bloom(k, x, y + .06, z + .06, 5, .09, .1, .08, '#F06A78', '#D9304A', .9); }),
  hydrangea: trio(.6, (k, x, y, z) => { const c = x < -.1 ? '#8FB0EC' : x > .1 ? '#C3ABEA' : '#A9D0F2'; k.ball(.24, c, { p: [x, y + .1, z], s: [1.1, .85, 1], n: 10, m: 7, bucket: 'snow' }); }),
  lotus: (k) => { k.sheet(circle(.72, 22), '#6FB9E8', { t: .02, p: [0, .02, 0], r: [-HALF, 0, 0], wobble: 0 }); [[-.35, .2, .26], [.38, .12, .3], [0, -.3, .22]].forEach(([x, z, r]) => k.sheet(circle(r, 16), '#5DB58A', { t: .03, p: [x, .05, z], r: [-HALF, 0, 0], wobble: 0 })); [[-.05, .12, 1], [.34, -.12, .7]].forEach(([x, z, s]) => { [0, 1].forEach((j) => { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + j * .45; k.sheet([[-.07, 0], [.07, 0], [.1, .18], [0, .38], [-.1, .18]].map(([p, q]) => [p * s, q * s]), j ? '#FBD0E0' : '#F7A9C8', { t: .03, p: [x + Math.cos(a) * .07 * s, .1, z + Math.sin(a) * .07 * s], r: [0, HALF - a, 0], wobble: 0 }); } }); k.ball(.08 * s, '#FFE27A', { p: [x, .24 * s + .04, z], n: 8, m: 6 }); }); },
  lily: trio(.85, (k, x, y, z) => { bloom(k, x, y, z, 6, .15, .15, .055, '#FFFDF8', '#F2913C'); }), lavender: (k) => { for (let i = 0; i < 9; i++) { const x = -.5 + (i % 5) * .25 + (i > 4 ? .12 : 0), z = i > 4 ? -.12 : .12, h = .6 + (i * 7 % 4) * .06, a = x * .3; k.stick([x * .7, 0, z], [x, h, z], .018, '#7FA86A'); for (let j = 0; j < 5; j++) k.ball(.062 - j * .006, j % 2 ? '#A98BE0' : '#C3ABEA', { p: [x + a * j * .05, h + j * .08, z], n: 6, m: 5 }); } },
  camellia: shrub('#D9304A', (k, x, y, z, c) => bloom(k, x, y, z, 6, .08, .085, .07, c, '#FFE27A', 1, -.1), 8), snowdrop: (k) => { for (let i = 0; i < 6; i++) blade(k, -.45 + i * .18, -.05, .75, (-.45 + i * .18) * .5, i % 2 ? GREEN : DEEP, .11); [-.3, .1, .45].forEach((x, i) => { k.stick([x - .1, 0, .12], [x, .55, .12], .018, '#8FCB6B').stick([x, .55, .12], [x + .2, .62, .12], .015, '#8FCB6B'); [0, .09, .18].forEach((q) => k.cone(.05, .09, SNOW, { p: [x + q, .46 + q * .3, .14], n: 7 })); }); }
};
const crown = (k, list, bucket = 'crayon') => list.forEach(([x, y, z, r, c]) => k.ball(r, c, { p: [x, y, z], s: [1.15, .9, .9], n: 11, m: 8, bucket }));
export const TREE = {
  ginkgo(k) { k.cyl(.1, .16, 1.5, '#A9764A', { p: [0, .75, 0], n: 9 }); crown(k, [[0, 2, 0, .72, '#FFCF33'], [-.5, 1.75, .1, .5, '#FFDC5E'], [.5, 1.8, .1, .5, '#F9C02A'], [0, 2.65, 0, .45, '#FFE27A']]); [[-.6, .4], [.5, .5], [.1, .6], [-.2, .35]].forEach(([x, z]) => k.sheet(circle(.09, 7), '#FFCF33', { t: .02, p: [x, .03, z], r: [-HALF, 0, 0], wobble: 0 })); },
  maple(k) { k.cyl(.09, .15, 1.4, '#8C5E3C', { p: [0, .7, 0], n: 9 }); crown(k, [[0, 1.95, 0, .68, '#E8583C'], [-.52, 1.7, .1, .48, '#F2784A'], [.52, 1.72, .1, .5, '#D9443A'], [.1, 2.5, 0, .42, '#F98A4E']]); [[-.2, 1.9, .62], [.35, 2.1, .55], [-.5, 1.8, .52], [.1, 2.5, .4]].forEach(([x, y, z], i) => k.sheet(starPts(.17, .5), ['#FFB25E', '#F98A4E'][i % 2], { t: .04, p: [x, y, z], r: [0, 0, i], wobble: 0 })); },
  redpine(k) { k.stick([0, 0, 0], [-.12, 1, 0], .13, '#C9705C', { n: 9 }).stick([-.12, 1, 0], [.12, 2.1, 0], .1, '#C9705C', { n: 9 }).stick([-.05, 1.35, 0], [-.7, 1.85, .1], .06, '#C9705C').stick([.02, 1.6, 0], [.68, 2, .05], .055, '#C9705C'); [[-.72, 1.98, .1, .46], [.7, 2.12, .05, .44], [.12, 2.55, 0, .62]].forEach(([x, y, z, r]) => k.ball(r, DEEP, { p: [x, y, z], s: [1.3, .5, .9], n: 11, m: 7, bucket: 'crayon' }).ball(r * .7, '#4FA36A', { p: [x, y + r * .28, z], s: [1.2, .5, .9], n: 10, m: 6, bucket: 'crayon' })); },
  plumtree(k) { const b = [[[0, 0], [.1, .8]], [[.1, .8], [-.5, 1.6]], [[.1, .8], [.55, 1.45]], [[-.5, 1.6], [-.35, 2.3]], [[-.5, 1.6], [-1, 1.95]], [[.55, 1.45], [1, 1.75]], [[.55, 1.45], [.4, 2.2]]]; b.forEach(([a, c], i) => k.stick([a[0], a[1], 0], [c[0], c[1], (i % 3 - 1) * .12], [.13, .08, .08, .05, .05, .05, .05][i], '#7A5540', { n: 7 })); b.slice(1).forEach(([a, c], i) => [.25, .55, .85, 1].forEach((t, j) => bloom(k, a[0] + (c[0] - a[0]) * t + (j % 2 ? .07 : -.07), a[1] + (c[1] - a[1]) * t + .05, .12, 5, .065, .068, .055, (i + j) % 3 ? '#FFFDF8' : '#F9C0D4', '#E8685C', .95, 0))); },
  bamboo(k) { [[-.5, .1, 2.5], [-.18, -.2, 3], [.18, .12, 2.75], [.5, -.1, 2.3]].forEach(([x, z, h], i) => { const n = Math.round(h / .42); for (let j = 0; j < n; j++) k.cyl(.075, .08, .39, j % 2 ? '#8FCB5A' : '#7CBB4C', { p: [x, .2 + j * .42, z], n: 9 }).cyl(.092, .092, .04, '#5D9A3A', { p: [x, .41 + j * .42, z], n: 9 }); [.55, .72, .9].forEach((t, j) => [-1, 1].forEach((q) => k.sheet([[0, 0], [.22, .07], [.46, -.03], [.22, -.05]].map(([a, b]) => [a * q, b]), GREEN, { t: .02, p: [x, h * t, z + .06], r: [0, 0, q * (.2 - j * .15 + i * .05)], wobble: 0 }))); }); },
  willow(k) { k.cyl(.12, .2, 1.7, '#A9764A', { p: [0, .85, 0], n: 9 }); crown(k, [[0, 2.35, 0, .75, '#8FCF6A'], [-.5, 2.15, 0, .5, '#7CC25A'], [.5, 2.15, 0, .5, '#7CC25A']]); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, x = Math.cos(a) * 1.02, z = Math.sin(a) * .62, h = 1.15 + (i % 3) * .16; k.sheet([[-.05, 0], [.05, 0], [.075, -h * .5], [0, -h], [-.075, -h * .5]], i % 2 ? '#8FCF6A' : '#6FB04A', { t: .03, p: [x, 2.3, z], wobble: 0 }); } },
  palmtree(k) { [0, 1, 2, 3, 4, 5].forEach((i) => k.cyl(.11 - i * .008, .14 - i * .008, .37, i % 2 ? '#C99A62' : '#B98654', { p: [Math.sin(i * .2) * .22, .18 + i * .36, 0], n: 9 })); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.push([.2, 2.25, 0], [0, a, 0]); k.sheet([[0, 0], [.4, .24], [.85, .16], [1.15, -.28], [.75, -.02], [.35, .02]], i % 2 ? '#4FAE55' : '#5DC060', { t: .05, wobble: 0 }); k.pop(); } [[.08, .1], [.32, .08], [.2, -.12]].forEach(([x, z]) => k.ball(.12, '#8C5A3A', { p: [x, 2.1, z], n: 8, m: 6 })); },
  saguaro(k) { const rib = (x, y, r, h) => { k.cyl(r, r, h, GREEN, { p: [x, y + h / 2, 0], n: 10, bucket: 'crayon' }).ball(r, GREEN, { p: [x, y + h, 0], n: 10, m: 7, bucket: 'crayon' }); [-.55, 0, .55].forEach((a) => { for (let j = 0; j < h / .3; j++) k.cone(.02, .07, SNOW, { p: [x + Math.sin(a) * r, y + .15 + j * .3, Math.cos(a) * r], r: [HALF, 0, 0], n: 4 }); }); }; rib(0, 0, .24, 1.8); [[-1, .75, .6], [1, 1, .5]].forEach(([q, y, h]) => { k.stick([q * .2, y, 0], [q * .56, y, 0], .13, GREEN, { n: 9, bucket: 'crayon' }); rib(q * .56, y - .05, .14, h); }); bloom(k, 0, 2.08, .05, 6, .08, .09, .06, '#F58FB0', '#FFE27A', 1.1); },
  baobab(k) { k.cyl(.36, .56, 1.7, '#C99A72', { p: [0, .85, 0], n: 12, bucket: 'crayon' }); [[-.95, 2.35], [-.45, 2.6], [.15, 2.7], [.62, 2.55], [1.02, 2.25]].forEach(([x, y], i) => { k.stick([x * .25, 1.6, 0], [x, y, (i % 2 - .5) * .3], .08, '#C99A72', { n: 7 }); k.ball(.32, i % 2 ? '#6FB04A' : '#7CC25A', { p: [x, y + .12, (i % 2 - .5) * .3], s: [1.25, .6, 1], n: 10, m: 6, bucket: 'crayon' }); }); }
};
function sprig(k, tree) { k.stick([0, 0, 0], [0, .22, 0], .03, '#8FCB6B'); [-1, 1].forEach((q) => k.sheet([[0, 0], [q * .12, .02], [q * .24, .14], [q * .08, .13]], '#8FCB6B', { t: .03, p: [0, .2, 0], wobble: 0 })); if (tree) k.stick([.24, 0, 0], [.24, .7, 0], .025, KRAFT); }

/* ---------- 진열대 ---------- */
function stand(q, item, x, z, look = {}) {
  const { k, c, names, icons, room } = q, m = world.museum[item], it = ITEMS[item], base = look.base || 1.15, h = look.h || .72;
  if (look.table) { k.cyl(base * .52, base * .52, .07, m ? SNOW : '#E9DFD0', { p: [x, h, z], n: 18 }).cyl(base * .56, base * .6, h * .55, m ? look.color : '#D3C8B8', { p: [x, h - h * .275 - .03, z], n: 18, bucket: 'crayon' }).cyl(.08, .26, h * .5, '#8C5E3C', { p: [x, h * .24, z], n: 9 }); c.round(x, z, base * .5); }
  else { k.box(base, h - .04, base * .74, m ? look.color || SNOW : look.off || '#D8D3E4', { p: [x, (h - .04) / 2, z], bucket: 'crayon' }).box(base + .12, .08, base * .74 + .12, m ? look.top || '#D9A15E' : '#B9B3C9', { p: [x, h, z] }); c.box(x, z, base / 2, base * .37); }
  if (m && look.cloth) k.box(base * .78, .03, base * .5, look.cloth, { p: [x, h + .055, z] });
  const front = look.table ? base * .6 + .03 : base * .37 + .03; k.box(base * .98, .3, .04, m ? '#FFF8E6' : '#ECE7F2', { p: [x, h * .42, z + front] });
  names.push([m ? it.name : '???', base * .96, x, h * .42, z + front + .035, { size: Math.min(84, 450 / [...it.name].length), color: m ? '#3B2A1E' : '#8C86A0' }]);
  if (m) icons.push([item, x, h + .08, z, look.s || 1.05]);
  room.spots.push({ item, x, z: z + .5, h: h + 1.35, r: 1.15, label: m ? `${it.name} 보기` : '빈 자리 보기' });
}
/* 세로로 채우면서 왼쪽에서 오른쪽으로: 역사 순서를 따라 걸을 수 있게 */
function grid(q, ids, look, { rows = [-4.55, -1.6, 1.35], dx = 2.5, cx = 0 } = {}) {
  const n = Math.ceil(ids.length / rows.length), at = (i) => [cx + (Math.floor(i / rows.length) - (n - 1) / 2) * dx, rows[i % rows.length]];
  ids.forEach((id, i) => { const [x, z] = at(i); stand(q, id, x, z, typeof look === 'function' ? look(id, i) : look); }); return at;
}
/* 들어오는 문 옆 안내판: 전시실 전체를 한눈에 보고 한꺼번에 기증해요 */
function guide(q, wing, x, z) {
  const { k, c, names, icons, room } = q, learn = WINGS[wing].study;
  k.cyl(.07, .1, 1, PAPER.bark, { p: [x, .5, z], n: 8 }).box(1.7, .95, .1, '#C97B3F', { p: [x, 1.35, z], r: [-.18, 0, 0] }).box(1.54, .8, .06, '#FFF8E6', { p: [x, 1.36, z + .06], r: [-.18, 0, 0] }); c.round(x, z, .35);
  names.push([WINGS[wing].name, 1.25, x, 1.52, z + .075, { size: 66, font: '"Single Day"', weight: 400, color: '#B33429' }, -.18], [tally(wing), 1.2, x, 1.2, z + .13, { size: 60, color: '#2F6FB0' }, -.18]);
  room.spots.push({ wing, x, z: z + .4, h: 2.35, r: 1.35, label: learn ? '한눈에 보는 연표' : '전시 목록 보기' });
}
const label = (q, text, x, y, z, w, c = '#5B4636', size = 60) => q.names.push([text, w, x, y, z, { size, font: '"Single Day"', weight: 400, color: c }]);
const cloud = (k, x, y, z, s) => k.sheet([[-1, 0], [1, 0], [1.1, .25], [.7, .5], [.35, .72], [-.15, .6], [-.5, .75], [-.95, .5], [-1.15, .2]].map(([a, b]) => [a * s, b * s]), SNOW, { t: .06, p: [x, y, z] });

/* ---------- 방마다 ---------- */
/* 전시실로 들어가는 아치문. count: 문 위에 적는 숫자 */
function gate(q, wing, x, z, color, count) {
  const { k, icons, names, room } = q, v = WINGS[wing], h = HALLS[`museum:${wing}`], id = `museum:${wing}`;
  k.sheet(arch(2.3, 2.85), SNOW, { t: .16, p: [x, 0, z] }).sheet(arch(1.94, 2.62), color, { t: .14, p: [x, 0, z + .07], bucket: 'crayon' }).sheet(arch(1.6, 2.4), INKY, { t: .06, p: [x, 0, z + .13], wobble: 0 });
  /* 문 안으로 보이는 전시실 불빛 */
  k.sheet(arch(1.42, 2.28), h.paper.c || h.paper, { t: .04, p: [x, 0, z + .17], wobble: 0, bucket: 'glow' }).sheet(rect(1.42, .42), h.floor.c || h.floor, { t: .04, p: [x, 0, z + .2], wobble: 0 });
  k.sheet(rect(2.6, .56), '#C97B3F', { t: .1, p: [x, 3.0, z + .05] }).sheet(rect(2.44, .42), '#FFF8E6', { t: .06, p: [x, 3.07, z + .12], wobble: 0 }); label(q, v.name, x, 3.28, z + .17, 2.1, color, Math.min(68, 420 / [...v.name].length)); if (count) names.push([count, 1.75, x, .085, z + .82, { size: 72, color: SNOW }, -HALF]);
  /* 다 채운 전시관은 이름판 옆에 금메달 */
  if (!v.study && fullHall(wing)) { [[-.06, .3], [.06, -.3]].forEach(([a, t]) => k.sheet([[-.07, 0], [.07, 0], [.08, -.34], [0, -.26], [-.08, -.34]], '#C2453A', { t: .03, p: [x + 1.2 + a, 3.24, z + .2], r: [0, 0, t], wobble: 0 })); k.ball(.19, '#F0CB5E', { p: [x + 1.2, 3.34, z + .26], s: [1, 1, .4], n: 16, m: 10, bucket: 'crayon' }).ring(.19, .035, '#C9982F', { p: [x + 1.2, 3.34, z + .26], n: 20 }).sheet(starPts(.12), '#FFF6D2', { t: .03, p: [x + 1.2, 3.34, z + .33], wobble: 0 }); }
  icons.push([v.sign, x, .5, z + .42, 1.35]); k.box(1.9, .06, .9, color, { p: [x, .03, z + .75], bucket: 'crayon' });
  const s = { to: id, x, z: z + 1, h: 3.4, r: 1.35, label: `${v.name} 들어가기` }; room.spots.push(s); (room.doors = room.doors || {})[id] = { x, z: s.z + .2 };
}
const COLOR = { fossil: '#D99A4E', nature: '#4B8FBF', korea: '#B5523A', relic: '#C79A2E', modern: '#6A7288', plant: '#4FA36A', food: '#E8857A', art: '#8E5F9E' };
const tally = (w) => (WINGS[w].study ? `도장 ${erasOf(w).filter((e) => save.study.done[e]).length} / ${erasOf(w).length}` : `${wingItems(w).filter((i) => world.museum[i]).length} / ${wingItems(w).length}`);

/* ---------- 역사관의 벽 ---------- */
/* 한옥: 기둥과 서까래, 단청, 문살. x0에서 x1까지 */
function hanok(q, x0, x1, zb, panes = true, posts) {
  const { k } = q, w = x1 - x0, n = posts ? posts.length - 1 : Math.round(w / 3.1), s = w / n;
  for (let i = 0; i <= n; i++) { const x = posts ? posts[i] : x0 + i * s; k.cyl(.17, .19, 4, '#A5462F', { p: [x, 2, zb + .16], n: 12 }).cyl(.24, .28, .2, '#B9B3A6', { p: [x, .1, zb + .16], n: 12 }).box(.42, .34, .3, '#3F8A74', { p: [x, 3.9, zb + .2] }); if (panes && i < n) { k.push([x + s / 2, 1.15, zb + .04], undefined, 1); k.sheet(rect(s - .6, 2.15), '#C98A5E', { t: .05, wobble: 0 }).sheet(rect(s - .76, 2), '#FFFBF0', { t: .05, p: [0, .075, .02], wobble: 0 }); [-.33, -.165, 0, .165, .33].forEach((a) => k.box(.035, 2, .03, '#A8764E', { p: [a * (s - .76), 1.07, .06] })); [.5, .95, 1.4, 1.85].forEach((b) => k.box(s - .76, .035, .03, '#A8764E', { p: [0, b, .06] })); k.pop(); } }
  k.box(w, .34, .2, '#3F8A74', { p: [(x0 + x1) / 2, 3.86, zb + .12], bucket: 'crayon' }); const m = Math.round(w / .64); for (let i = 0; i <= m; i++) { const x = x0 + i * w / m; k.box(.3, .12, .05, ['#E8685C', '#F2CF5B', '#5E9FDB', SNOW][i % 4], { p: [x, 3.86, zb + .25] }).cyl(.075, .075, .5, '#C98A5E', { p: [x, 4.22, zb + .25], r: [HALF, 0, 0], n: 8 }); }
}
/* 옛 거리: 벽돌집과 전깃줄, 필름 띠 */
function street(q, x0, x1, zb, houses = true, posts) {
  const { k } = q, w = x1 - x0, n = Math.round(w / 2.85), C = ['#C9705C', '#8FA0A8', '#D9B07A', '#A9886A', '#7E90A8', '#C98A6A', '#8E9AB4'];
  if (houses) for (let i = 0; i < n; i++) { const x = x0 + (i + .5) * w / n, h = 2.1 + (i * 5 % 4) * .28, bw = 2.35; k.sheet(rect(bw, h), C[i % 7], { t: .06, p: [x, 0, zb], bucket: 'crayon' }).box(bw + .16, .12, .12, SNOW, { p: [x, h, zb + .05] }); for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) if (1.3 + b * .75 < h - .3) k.sheet(rect(.4, .48), (a + b + i) % 3 ? '#FFF1B8' : '#D6ECF8', { t: .04, p: [x - .7 + a * .7, 1.25 + b * .75, zb + .06], wobble: 0 }); }
  const m = posts ? posts.length - 1 : Math.max(1, Math.round(w / 9)); for (let j = 0; j <= m; j++) { const a = posts ? posts[j] : x0 + j * w / m, l = posts ? posts[j + 1] - a : w / m; k.cyl(.06, .08, 3.6, '#7A5540', { p: [a, 1.8, zb + .2], n: 8 }).box(.9, .08, .08, '#7A5540', { p: [a, 3.4, zb + .2] }); if (j < m) for (let i = 0; i < 12; i++) { const y = (t) => 3.4 - Math.sin(t * Math.PI) * .35, t0 = i / 12, t1 = (i + 1) / 12; k.stick([a + l * t0, y(t0), zb + .2], [a + l * t1, y(t1), zb + .2], .014, '#4A4448', { n: 4 }); } }
  k.box(w - .1, .5, .06, '#4A4448', { p: [(x0 + x1) / 2, 4.05, zb + .1] }); const f = Math.round(w / .4); for (let i = 0; i < f; i++) [-.18, .18].forEach((y) => k.box(.16, .08, .04, SNOW, { p: [x0 + (i + .5) * w / f, 4.05 + y, zb + .13] }));
}

/* ---------- 걸으며 배우는 역사관: 바닥의 시간 길을 따라 시대가 이어져요 ---------- */
const STEP = 5, PLAT = { w: 4.3, d: 1.75 };
function study(q, wing, tools) {
  const { k, c, names, icons, room } = q, H = HALLS[`museum:${wing}`], eras_ = erasOf(wing), old = wing === 'korea', zb = -H.d / 2 + .08, X0 = -H.w / 2 + (old ? 3.4 : 6.4), xOf = (i) => X0 + i * STEP, zp = zb + 1, end = xOf(eras_.length - 1) + PLAT.w / 2;
  (old ? hanok : street)(q, -H.w / 2 + .3, H.w / 2 - .3, zb, false, [...(old ? [-H.w / 2 + .3] : [-H.w / 2 + .3, X0 - STEP / 2 - 3.7]), ...eras_.map((e, i) => xOf(i) - (i ? STEP / 2 : 2.75)), end + .55, ...(old ? [end + 3.8] : []), H.w / 2 - .3]); const top = '#FFF8E6';
  eras_.forEach((e, i) => {
    const h = HISTORY[e], x = xOf(i), done = save.study.done[e];
    /* 벽에 펼친 큰 그림책과 종이 모형 */
    k.sheet(rect(4.5, 2.62), '#C97B3F', { t: .08, p: [x, .3, zb + .12] }).sheet(rect(4.3, 2.44), h.color, { t: .06, p: [x, .39, zb + .18], wobble: 0, bucket: 'crayon' }).sheet(rect(4.2, 2.34), '#DCEBF2', { t: .05, p: [x, .44, zb + .21], wobble: 0 });
    k.sheet(rect(3.7, .72), h.color, { t: .1, p: [x, 2.96, zb + .24], bucket: 'crayon' }).sheet(rect(3.54, .58), top, { t: .06, p: [x, 3.03, zb + .31], wobble: 0 });
    names.push([`${ERAS.indexOf(e) + 1}. ${h.name}`, 2.5, x, 3.42, zb + .36, { w: 560, h: 84, size: Math.min(70, 800 / ([...h.name].length + 4)), font: '"Single Day"', weight: 400, color: h.color }], [h.when, 2.5, x, 3.16, zb + .36, { w: 560, h: 60, size: 40, color: '#7A6650' }]);
    k.box(PLAT.w, .26, PLAT.d, '#C98A5E', { p: [x, .13, zp + .1], bucket: 'kraft' }).box(PLAT.w - .14, .06, PLAT.d - .14, old ? '#DCC79C' : '#C9CCC4', { p: [x, .27, zp + .1], bucket: 'crayon' }); c.box(x, zp + .1, PLAT.w / 2, PLAT.d / 2);
    k.push([x, .3, zp + .1]); SCENES[e](k); k.pop();
    /* 펼친 책 받침대: 여기서 배워요 */
    const zl = zp + 1.55; k.cyl(.07, .13, .72, '#8C5E3C', { p: [x, .36, zl], n: 9 }).box(.98, .07, .68, '#9A6B42', { p: [x, .8, zl], r: [.5, 0, 0] }); [-1, 1].forEach((s) => k.box(.43, .05, .58, top, { p: [x + s * .22, .87, zl + .01], r: [.5, 0, s * .07] })); for (let j = 0; j < 4; j++) [-1, 1].forEach((s) => k.box(.28, .012, .03, '#B9A88E', { p: [x + s * .22, .985 - j * .06, zl - .13 + j * .11], r: [.5, 0, 0] })); c.round(x, zl, .28);
    if (done) { k.push([x + .62, .92, zl + .12], [-.35, 0, .2]); k.sheet(circle(.21, 18), '#D9443A', { t: .03, wobble: 0 }).sheet(circle(.17, 18), top, { t: .02, p: [0, .04, .02], wobble: 0 }).sheet(starPts(.13), '#D9443A', { t: .02, p: [0, .08, .04], wobble: 0 }); k.pop(); }
    room.spots.push({ lesson: e, x, z: zl + .5, h: 1.75, r: 1.5, label: done ? `${h.name} 다시 보기` : `${h.name} 배우기` }); (room.at_ = room.at_ || {})[e] = { x, z: zl + .75 };
    /* 바닥의 시간 길: 시대마다 색이 바뀌고, 다음 시대로 화살표가 이어져요 */
    const zr = zl + 1.75; k.box(STEP + .02, .02, 1.05, h.color, { p: [x, .012, zr], bucket: 'crayon' }).box(STEP + .02, .02, .06, top, { p: [x, .02, zr - .44] }).box(STEP + .02, .02, .06, top, { p: [x, .02, zr + .44] }); [-1.9, 1.9].forEach((a) => k.sheet([[-.2, -.16], [.08, -.16], [.28, 0], [.08, .16], [-.2, .16], [-.02, 0]], top, { t: .015, p: [x + a, .03, zr], r: [-HALF, 0, 0], wobble: 0 }));
    k.sheet(circle(.36, 20), top, { t: .02, p: [x, .03, zr], r: [-HALF, 0, 0], wobble: 0 }); names.push([String(ERAS.indexOf(e) + 1), .55, x, .1, zr, { w: 96, h: 96, size: 74, font: '"Single Day"', weight: 400, color: '#4A372B' }, -HALF]);
    /* 왜 다음 시대로 이어졌는지 적은 이정표 */
    const last = i === eras_.length - 1, xs = x + STEP / 2, zs = zl + .2; k.cyl(.045, .06, 1.02, WOODY, { p: [xs, .51, zs], n: 8 }).sheet([[-1.14, 0], [.9, 0], [1.2, .25], [.9, .5], [-1.14, .5]], h.color, { t: .07, p: [xs, .78, zs + .03], bucket: 'crayon' }).sheet([[-1.06, .05], [.87, .05], [1.1, .25], [.87, .45], [-1.06, .45]], top, { t: .03, p: [xs, .78, zs + .09], wobble: 0 }); names.push([h.so[0], 1.94, xs - .07, 1.03, zs + .125, { size: Math.min(62, 460 / [...h.so[0]].length), color: '#4A372B' }]); c.round(xs, zs, .2); void last;
  });
  /* 이어지는 문: 한국사관 ↔ 수집품관 ↔ 근현대사관 */
  const zg = zb + .02; if (old) { gate(q, 'modern', end + 2.3, zg, COLOR.modern, tally('modern')); gate(q, 'relic', end + 5.3, zg, COLOR.relic, tally('relic')); } else { gate(q, 'korea', X0 - PLAT.w / 2 - 2.3, zg, COLOR.korea, tally('korea')); gate(q, 'relic', end + 2.3, zg, COLOR.relic, tally('relic')); }
  room.outX = old ? -H.w / 2 + 2.4 : X0 - PLAT.w / 2 - .4; const zf = H.d / 2 - 1.2;
  /* 연표 안내판과 퀴즈 책상, 앉아 쉬는 의자 */
  guide(q, wing, room.outX + 2.6, zf - .2); const xe = old ? end + 3.8 : end - .6; tools.counter(k, xe, zf - .5, 1.9, '#E8857A', SNOW); c.box(xe, zf - .5, 1, .4); k.cyl(.12, .16, .1, '#D9A15E', { p: [xe + .6, 1.06, zf - .4], n: 10 }).ball(.1, PAPER.yellow, { p: [xe + .6, 1.15, zf - .4], n: 8, m: 6 }).cyl(.05, .06, 1.5, WOODY, { p: [xe - .82, 1.2, zf - .75], n: 8 }).cyl(.05, .06, 1.5, WOODY, { p: [xe + .82, 1.2, zf - .75], n: 8 }).sheet(rect(2, .5), '#E8857A', { t: .08, p: [xe, 1.72, zf - .74] }).sheet(rect(1.86, .38), top, { t: .04, p: [xe, 1.78, zf - .68], wobble: 0 }); label(q, '역사 퀴즈', xe, 1.97, zf - .64, 1.5, '#C2453A', 76);
  room.spots.push({ exam: true, x: xe, z: zf + .15, h: 2.4, r: 1.4, label: '역사 퀴즈 풀기' }); [xOf(1.5), xOf(4)].forEach((x) => { k.push([x, 0, zf]); tools.bench(k); k.pop(); c.box(x, zf, .95, .35); c.seat('bench', x, zf); });
}

const PAINT = {
  lobby(q, tools) {
    const { k, c, names, icons, room } = q, z = -4.42; room.doors = {};
    [['fossil', -11.8], ['nature', -8.65], ['korea', -5.2], ['relic', -1.75], ['modern', 1.7], ['plant', 5.15], ['food', 8.45], ['art', 11.75]].forEach(([w, x]) => gate(q, w, x, z, COLOR[w], tally(w)));
    /* 세 역사관은 한 줄로 이어져 있어요 */
    k.sheet(rect(9.4, .44), '#8E5FA0', { t: .08, p: [-1.75, 3.78, z + .04], bucket: 'crayon' }).sheet(rect(9.24, .32), '#FFF8E6', { t: .05, p: [-1.75, 3.84, z + .1], wobble: 0 }); names.push(['서로 이어진 세 역사관', 2.9, -1.75, 4, z + .14, { w: 620, h: 72, size: 58, font: '"Single Day"', weight: 400, color: '#7E5FA0' }]);
    [-13.4, -10.22, -6.93, -3.48, -.03, 3.42, 6.8, 10.1, 13.35].forEach((x) => k.cyl(.16, .19, 4.3, SNOW, { p: [x, 2.15, z + .12], n: 12 }).box(.46, .16, .46, '#E8EBF2', { p: [x, .08, z + .12] }).box(.46, .16, .46, '#E8EBF2', { p: [x, 4.3, z + .12] }));
    /* 안내대와 붉은 카펫, 앉아 쉬는 의자, 지구본 */
    tools.counter(k, 3.6, .4, 2.3, '#7E8FC4'); c.box(3.6, .4, 1.2, .4); k.cyl(.12, .16, .1, '#D9A15E', { p: [4.45, 1.06, .5], n: 10 }).ball(.1, PAPER.yellow, { p: [4.45, 1.15, .5], n: 8, m: 6 }); room.at = [1.75, .55];
    k.sheet(rect(1.5, .48), '#C97B3F', { t: .06, p: [3.4, 1.05, .3] }).sheet(rect(1.38, .36), '#FFF8E6', { t: .04, p: [3.4, 1.11, .35], wobble: 0 }); label(q, '안내', 3.4, 1.29, .39, 1, '#4F5F9A', 78);
    k.sheet(rect(1.7, 6.6, 0, -3.3), '#8E3F4E', { t: .02, p: [0, .012, .9], r: [-HALF, 0, 0] }).sheet(rect(1.46, 6.6, 0, -3.3), '#C65B66', { t: .02, p: [0, .022, .9], r: [-HALF, 0, 0] });
    [-8, 8.6].forEach((x) => { k.push([x, 0, 1.4]); tools.bench(k); k.pop(); c.box(x, 1.4, .95, .35); c.seat('bench', x, 1.4); });
    const gx = -3.6, gz = .8; k.cyl(.34, .42, .5, '#D8DCE6', { p: [gx, .25, gz], n: 14 }).cyl(.05, .05, .5, KRAFT, { p: [gx, .7, gz], n: 8 }).ball(.48, '#6FB7E8', { p: [gx, 1.35, gz], n: 18, m: 12, bucket: 'crayon' }).ring(.56, .035, KRAFT, { p: [gx, 1.35, gz], r: [0, 0, .4] }); [[-.2, 1.5, .42, .2], [.18, 1.25, .45, .15], [.05, 1.62, .36, .12], [-.12, 1.12, .43, .1]].forEach(([a, b, d, r]) => k.ball(r, '#7CCB6A', { p: [gx + a, b, gz + d - .07], s: [1.2, 1, .4], n: 9, m: 6, bucket: 'crayon' })); c.round(gx, gz, .45);
    tools.plant(k, -13, 3.4, 1.4); tools.plant(k, 13, 3.4, 1.4); c.round(-13, 3.4, .35); c.round(13, 3.4, .35);
  },
  fossil(q) {
    const { k, c, names, room } = q, zb = -6.62;
    /* 벽에는 옛날 숲과 화산 */
    k.sheet([[-17, 0], [17, 0], [17, 1.5], [13, 2.1], [9, 1.5], [5.4, 2], [1.4, 1.5], [-3, 2.1], [-7, 1.6], [-11, 2.2], [-17, 1.4]], '#D9C48C', { t: .05, p: [0, 0, zb] }).sheet([[-3, 0], [3, 0], [.8, 3.1], [.3, 2.9], [-.3, 3.1], [-.8, 2.95]], '#B98A6A', { t: .06, p: [.2, .2, zb + .02], bucket: 'crayon' }).sheet([[-.75, 0], [.75, 0], [.4, -.7], [.1, -.35], [-.2, -.9], [-.45, -.4]], '#E8685C', { t: .05, p: [.2, 3.22, zb + .07], bucket: 'crayon' }); [[-1.9, 4.5, .7], [2.2, 4.75, .55]].forEach(([x, y, s]) => cloud(k, x, y, zb + .04, s));
    [-15.6, -8.8, 9.4, 15.8, -9.6, 1.9].forEach((x, i) => { const h = 2.2 + (i % 3) * .5; k.sheet([[-.11, 0], [.11, 0], [.07, h], [-.07, h]], '#A8855A', { t: .05, p: [x, 0, zb + .06] }); for (let j = 0; j < 7; j++) k.sheet([[0, 0], [.5, .2], [1, -.12], [.5, .02]], j % 2 ? '#8FA860' : '#7A9A54', { t: .04, p: [x, h, zb + .08 + j * .004], r: [0, 0, j / 7 * TAU] }); });
    const FOSSIL = wingItems('fossil').filter((i) => ITEMS[i].kind === 'fossil');
    Object.entries(DINO_AT).forEach(([id, [x, z, w, d]]) => {
      const m = world.museum[id], o = DINOS[id];
      k.box(w, .22, d, m ? '#B98654' : '#CDB994', { p: [x, .11, z], bucket: 'kraft' }).box(w - .24, .1, d - .24, m ? '#EBD3A0' : '#DCCBA6', { p: [x, .24, z], bucket: 'crayon' }); c.box(x, z, w / 2, d / 2);
      if (m) { k.push([x, .29, z], [0, id === 'ptera' ? 1.12 : z > 0 ? .12 : 0, 0]); BONES3D[id](k); k.pop(); }
      else { /* 빈 받침에는 말뚝과 줄, 물음표 */ const r = seeded(id.length); for (let i = 0; i < 6; i++) k.ball(.08 + r() * .07, '#C4AE80', { p: [x + (r() - .5) * (w - .8), .3, z + (r() - .5) * (d - .6)], s: [1.3, .6, 1], n: 7, m: 5 }); q.icons.push([`bone-${id}-${o.parts[2][0]}`, x, .34, z - .1, .95]); }
      [[-1, 1], [1, 1]].forEach(([a, b]) => k.cyl(.045, .06, .55, '#8C5E3C', { p: [x + a * (w / 2 - .12), .5, z + b * (d / 2 - .1)], n: 7 }).ball(.07, o.color, { p: [x + a * (w / 2 - .12), .8, z + b * (d / 2 - .1)], n: 7, m: 5 })); k.stick([x - w / 2 + .12, .68, z + d / 2 - .1], [x + w / 2 - .12, .68, z + d / 2 - .1], .02, o.color);
      k.box(1.9, .34, .05, m ? '#FFF8E6' : '#F1E6CE', { p: [x, .3, z + d / 2 + .04] }); names.push([m ? o.name : `${o.name} ?`, 1.7, x, .3, z + d / 2 + .08, { size: 50, color: m ? '#3B2A1E' : '#A08A66' }]);
      const spots = w > 5 ? [-1.5, 1.5] : [0]; spots.forEach((dx) => room.spots.push({ dino: id, x: x + dx, z: z + d / 2 + .35, h: m ? 1.9 : 1.6, r: 1.55, label: m ? `${o.name} 보기` : `${o.name} 뼈 맞추기` }));
    });
    FOSSIL.forEach((id, i) => stand(q, id, (i - (FOSSIL.length - 1) / 2) * 2.55, -.35, { color: '#FFF3D6', off: '#DCCDAA', base: 1.1 })); guide(q, 'fossil', -2.5, 5.5);
  },
  nature(q) {
    const { k } = q, zb = -5.72; grid(q, wingItems('nature'), (id) => ({ color: { rock: '#D9D3E6', beach: '#CDE8F2', forest: '#D3E3B8', bug: '#F6E3B0' }[ITEMS[id].kind], off: '#C9CFD6' }), { dx: 2.6 });
    k.push([0, 0, 0], [0, 0, 0], [1.2, 1, 1]).sheet([[-14, 0], [14, 0], [14, 1.1], [9, 1.9], [4, 1.2], [-2, 2], [-8, 1.2], [-14, 1.8]], '#A9CBB0', { t: .05, p: [0, 0, zb] }).sheet([[-14, 0], [14, 0], [14, .7], [8, 1], [1, .6], [-6, 1.1], [-14, .7]], '#8FB894', { t: .05, p: [0, 0, zb + .05] }).pop(); [[-10, 3.4, .9], [-5.5, 4.1, .6], [6, 3.9, .8], [11.4, 3.3, .7]].forEach(([x, y, s]) => cloud(k, x, y, zb + .02, s));
    /* 천장에 매단 대왕고래 */
    k.push([0, 4.15, -2.6], [0, -.12, .05]); k.ball(1, '#5E86B8', { p: [0, 0, 0], s: [3.1, .72, .72], n: 26, m: 14, bucket: 'crayon' }).ball(.97, '#DCE8F2', { p: [-.35, -.16, 0], s: [2.6, .62, .68], n: 24, m: 12, bucket: 'crayon' }); [-1, 1].forEach((s) => { k.sheet([[0, 0], [.75, -.12], [1.3, -.6], [.5, -.42]], '#4F76A8', { t: .08, p: [-1.2, -.25, s * .55], r: [s * -.7, 0, 0] }); k.sheet([[0, 0], [.5, .1], [.95, .55], [.35, .42]], '#5E86B8', { t: .08, p: [2.75, .05, s * .06], r: [s * 1.15, 0, 0] }); k.ball(.09, '#33404F', { p: [-2.05, -.02, s * .52], n: 8, m: 6 }); for (let i = 0; i < 4; i++) k.stick([-2.7 + i * .12, -.34 - i * .05, s * .22 + s * i * .05], [-.9, -.62, s * .16 + s * i * .1], .018, '#A9BFD6', { n: 4 }); }); [-1.7, 1.5].forEach((x) => k.stick([x, .5, 0], [x, 1.35, 0], .015, SNOW, { n: 4 })); k.pop();
    guide(q, 'nature', -2.5, 4.55);
  },
  korea(q, tools) { study(q, 'korea', tools); },
  modern(q, tools) { study(q, 'modern', tools); },
  /* 수집품관: 왼쪽은 한국사, 오른쪽은 근현대사. 양쪽 문이 역사관으로 이어져요 */
  relic(q) {
    const H = HALLS['museum:relic'], zb = -H.d / 2 + .08, all = wingItems('relic'), A = all.filter((i) => ITEMS[i].kind === 'relic'), B = all.filter((i) => ITEMS[i].kind === 'modern'), rows = [-5.35, -2.6, .15, 2.9];
    hanok(q, -17.4, 1.95, zb); street(q, 2.15, 17.4, zb); gate(q, 'korea', -19, zb + .02, COLOR.korea, tally('korea')); gate(q, 'modern', 19, zb + .02, COLOR.modern, tally('modern'));
    const a = grid(q, A, { color: '#FBEBD0', off: '#D9CBB4', top: '#A5462F', cloth: '#B33A3A' }, { rows, cx: -6.9 }), b = grid(q, B, { color: '#F1EEE4', off: '#CFCFCB', top: '#5B6070' }, { rows, cx: 9.8 }); eras(q, A, a, zb + .3, 3.42, '#A5462F', 0, 4); eras(q, B, b, zb + .24, 3.06, '#3F4660', 1, 4); guide(q, 'relic', 2.15, 5.5);
  },
  /* 농장: 앞에 팻말을 꽂고 그 뒤 밭이랑에 심어요. 나무는 뒤쪽 과수원에 */
  plant(q, tools) {
    const { k, c, names, icons, room } = q, H = HALLS['museum:plant'], w = H.w, zb = -H.d / 2 + .08, ids = wingItems('plant'), trees = ids.filter((i) => ITEMS[i].kind === 'arbor'), flowers = ids.filter((i) => ITEMS[i].kind !== 'arbor');
    /* 하늘과 언덕, 빨간 헛간, 풍차, 울타리 */
    k.sheet([[-w / 2, 0], [w / 2, 0], [w / 2, 1.5], [12, 2.3], [7, 1.5], [1, 2.4], [-5, 1.6], [-11, 2.5], [-w / 2, 1.7]], '#A9D58A', { t: .05, p: [0, 0, zb] }).sheet([[-w / 2, 0], [w / 2, 0], [w / 2, .9], [9, 1.3], [2, .8], [-6, 1.3], [-w / 2, .9]], '#8CC46E', { t: .05, p: [0, 0, zb + .06] }); [[-12.4, 4.1, .9], [-4.6, 4.5, .7], [4.4, 4.2, .85], [12.8, 4.5, .7]].forEach(([x, y, s]) => cloud(k, x, y, zb + .03, s)); k.sheet(circle(.55, 24), '#FFD84D', { t: .05, p: [-8.6, 3.7, zb + .02], bucket: 'glow' });
    k.push([14.2, 0, zb + 1]); k.box(3, 1.7, 1.4, '#C8503F', { p: [0, .85, 0], bucket: 'crayon' }).sheet([[-1.7, 0], [1.7, 0], [1.1, .85], [0, 1.25], [-1.1, .85]], '#8E3F36', { edge: '#8E3F36', t: 1.6, p: [0, 1.7, 0], bucket: 'crayon', wobble: 0 }).sheet(rect(1.2, 1.2), SNOW, { t: .04, p: [0, 0, .72], wobble: 0 }).sheet(rect(1.04, 1.06), '#A8402F', { t: .04, p: [0, .06, .75], wobble: 0 }).stick([-.5, .1, .79], [.5, 1.08, .79], .035, SNOW).stick([.5, .1, .79], [-.5, 1.08, .79], .035, SNOW).sheet(circle(.24, 16), SNOW, { t: .04, p: [0, 1.98, .82], wobble: 0 }).sheet(circle(.17, 16), INKY, { t: .04, p: [0, 2.05, .85], wobble: 0 }); k.pop(); c.box(14.2, zb + 1, 1.6, .8);
    k.push([-14.6, 0, zb + .8]); k.cyl(.38, .66, 2.3, SNOW, { p: [0, 1.15, 0], n: 12, bucket: 'crayon' }).cyl(.02, .52, .55, '#C97B3F', { p: [0, 2.56, 0], n: 12 }); for (let i = 0; i < 4; i++) { k.push([0, 2.15, .5], [0, 0, i * HALF + .4]); k.sheet([[-.05, 0], [.05, 0], [.22, 1.25], [-.05, 1.25]], '#F2E2C2', { t: .04, wobble: 0 }); k.pop(); } k.ball(.1, KRAFT, { p: [0, 2.15, .54], n: 8, m: 6 }); k.pop(); c.round(-14.6, zb + .8, .7);
    for (let x = -w / 2 + .3; x < w / 2; x += 1.05) { if (Math.abs(x - 14.2) > 1.9 && Math.abs(x + 14.6) > .9) k.box(.13, .85, .09, SNOW, { p: [x, .42, zb + .34] }); } [.28, .6].forEach((y) => [[-13.7, 12.4]].forEach(([a, b]) => k.box(b - a, .09, .05, SNOW, { p: [(a + b) / 2, y, zb + .32] })));
    [-1, 1].forEach((s) => { for (let z = zb + 1.2; z < H.d / 2 - .6; z += 1.05) k.box(.09, .85, .13, SNOW, { p: [s * (w / 2 - .25), .42, z] }); [.28, .6].forEach((y) => k.box(.05, .09, H.d - 1.6, SNOW, { p: [s * (w / 2 - .24), y, .3] })); });
    /* 흙길 */
    k.sheet(rect(1.7, 12, 0, -6), '#E4CF9E', { t: .02, p: [0, .012, .9], r: [-HALF, 0, 0] }); [.75, 4.65].forEach((z) => k.box(w - 3, .02, .95, '#E4CF9E', { p: [0, .012, z] })); k.box(w - 3, .02, .8, '#E4CF9E', { p: [0, .012, -3.2] });
    /* 밭 한 줄: 두둑과 고랑 */
    const bed = (x0, x1, z, d) => { const l = x1 - x0, x = (x0 + x1) / 2, n = Math.round(d / .42); k.box(l, .1, d, '#8A5E3E', { p: [x, .05, z], bucket: 'crayon' }); for (let i = 0; i < n; i++) k.sheet([[-l / 2 + .08, 0], [l / 2 - .08, 0], [l / 2 - .16, .11], [-l / 2 + .16, .11]], i % 2 ? '#A5744C' : '#9A6A44', { edge: i % 2 ? '#94663F' : '#8A5E3C', t: .3, p: [x, .09, z - d / 2 + (i + .5) * d / n], bucket: 'crayon', wobble: 0 }); };
    const sign = (id, x, z, m) => { const it = ITEMS[id]; k.box(.08, .72, .06, WOODY, { p: [x, .36, z] }).box(1.24, .4, .06, m ? '#C98A4B' : '#BBA684', { p: [x, .66, z + .03], r: [-.12, 0, 0], bucket: 'kraft' }).box(1.12, .3, .04, m ? '#FFF8E6' : '#EFE6D0', { p: [x, .66, z + .06], r: [-.12, 0, 0] }); names.push([m ? it.name : '빈 밭', 1.06, x, .663, z + .092, { size: Math.min(74, 400 / Math.max(5, [...it.name].length)), color: m ? '#2F6B45' : '#A3916E' }, -.12]); };
    const spot = (id, x, z, m, g, h) => { const it = ITEMS[id], wait = m && g.stage < 2; if (wait && g.dry) icons.push(['can', x + .78, .08, z + .02, .55]); room.spots.push({ item: id, plant: true, x, z: z + .55, h, r: 1.25, label: !m ? '빈 밭 보기' : wait && g.dry ? `${it.name}에 물 주기` : `${it.name} 보기` }); };
    const crop = (id, x, z) => {
      const m = world.museum[id], g = m ? growth(id) : null, wet = m && !g.dry, pond = id === 'lotus', bush = ['mugunghwa', 'jindallae', 'camellia', 'gaenari'].includes(id); if (wet) k.box(2.5, .02, 1.3, '#7A5236', { p: [x, .205, z] });
      if (!m) for (let i = 0; i < 5; i++) k.ball(.1, '#7A5236', { p: [x - 1 + i * .5, .2, z + (i % 2 ? .25 : -.25)], s: [1.2, .35, 1], n: 8, m: 5 });
      else if (!g.stage) for (let i = 0; i < 6; i++) { k.push([x - 1 + (i % 3) * 1, .19, z + (i > 2 ? .32 : -.28)]); sprig(k, false); k.pop(); }
      else { const s = g.stage === 1 ? .55 : 1; (pond ? [[0, 0, 1.25]] : bush ? [[-.62, -.05, .95], [.62, .05, 1]] : [[-.85, -.12, .92], [.02, .14, 1], [.88, -.1, .94]]).forEach(([a, b, e]) => { k.push([x + a, .18, z + b], [0, a * .3, 0], s * e); FLOWER[id](k); k.pop(); }); }
      sign(id, x, z + 1.12, m); c.box(x, z + .1, 1.28, .78); spot(id, x, z + 1.12, m, g, 1.7);
    };
    const line = (list, z) => { const h = Math.ceil(list.length / 2), at = (i) => (i < h ? -1.35 - (h - i - .5) * 2.95 : 1.35 + (i - h + .5) * 2.95); bed(at(0) - 1.42, at(h - 1) + 1.42, z, 1.75); bed(at(h) - 1.42, at(list.length - 1) + 1.42, z, 1.75); list.forEach((id, i) => crop(id, at(i), z)); return at; };
    line(flowers.slice(0, 8), -1.3); const at = line(flowers.slice(8), 2.6);
    trees.forEach((id, i) => {
      const x = (i - (trees.length - 1) / 2) * 3 + (i < 4 ? -.35 : i > 4 ? .35 : 0), z = -5.15, m = world.museum[id], g = m ? growth(id) : null; if (i === 8 || i === 0) { /* 헛간과 풍차 앞은 조금 앞으로 */ }
      k.ball(1, m ? (g.dry ? '#9A6A44' : '#7A5236') : '#B08A5E', { p: [x, .02, z], s: [1.05, .16, .72], n: 18, m: 8, bucket: 'crayon' }); for (let j = 0; j < 9; j++) { const a = j / 9 * TAU; k.ball(.1, STONEY, { p: [x + Math.cos(a) * 1.08, .05, z + Math.sin(a) * .74], s: [1.2, .8, 1], n: 7, m: 5 }); }
      if (m) { k.push([x, .16, z]); if (!g.stage) sprig(k, true); else { k.push([0, 0, 0], undefined, g.stage === 1 ? .55 : 1); TREE[id](k); k.pop(); if (g.stage === 1) k.stick([.4, 0, .1], [.4, 1.3, .1], .03, KRAFT); } k.pop(); } else k.stick([x, .1, z], [x, .75, z], .025, KRAFT).sheet([[0, 0], [.34, .08], [0, .18]], '#F2A33C', { t: .02, p: [x, .55, z], wobble: 0 });
      sign(id, x, z + .95, m); c.box(x, z, .72, .55); c.round(x, z + .95, .3); spot(id, x, z + .95, m, g, m && g.stage === 2 ? 2 : 1.6);
    });
    /* 허수아비, 건초 더미, 수레 */
    const sx = at(6) + 2.6; k.push([sx, 0, 2.5]); k.stick([0, 0, 0], [0, 1.5, 0], .045, WOODY).stick([-.6, 1.1, 0], [.6, 1.1, 0], .04, WOODY).sheet([[-.3, 0], [.3, 0], [.24, .62], [-.24, .62]], '#5E9FDB', { t: .2, p: [0, .58, 0], bucket: 'crayon' }).ball(.22, '#F2E2C2', { p: [0, 1.46, 0], n: 11, m: 8 }).cyl(.36, .36, .03, '#E0B45A', { p: [0, 1.6, 0], n: 16 }).cone(.2, .28, '#E0B45A', { p: [0, 1.74, 0], n: 12 }); [-.08, .08].forEach((a) => k.ball(.03, INKY, { p: [a, 1.5, .2], n: 6, m: 5 })); [-.6, .6].forEach((a) => k.cone(.09, .2, '#E0B45A', { p: [a, 1.08, 0], r: [0, 0, a > 0 ? HALF : -HALF], n: 7 })); k.pop(); c.round(sx, 2.5, .3);
    [[-14.6, 5.4], [-13.6, 5.9], [14.4, 5.5]].forEach(([x, z]) => { k.cyl(.45, .45, .8, '#E6BE62', { p: [x, .45, z], r: [0, .3, HALF], n: 16, bucket: 'crayon' }).cyl(.3, .3, .82, '#D4A648', { p: [x, .45, z], r: [0, .3, HALF], n: 14 }); c.round(x, z, .5); }); k.push([13, 0, 5.9], [0, -.4, 0]); tools.bench(k); k.pop(); c.box(13, 5.9, .8, .4); c.seat('bench', 13, 5.9, -.4); guide(q, 'plant', -2.2, 6);
  },
  /* 식품 코너: 유리 진열장마다 종류가 달라요. 왼쪽 안쪽은 부엌 */
  /* 미술관: 왼쪽 벽은 우리 옛 그림, 오른쪽 벽은 세계의 명화. 빈 액자에는 그림 장수에게서 찾은 진짜만 걸려요 */
  art(q, tools) {
    const { k, c, names, room } = q, H = HALLS['museum:art'], zb = -H.d / 2 + .08, all = wingItems('art'), cy = 2.42, top = '#FFF8E6', box = { area: 2.9, w: 2.5, h: 2.15 };
    WINGS_OF.forEach((g, s) => {
      const ids = all.filter((id) => PAINTINGS[ITEMS[id].art].wing === g), w = ids.map((id) => sizeOfPic(ITEMS[id].art, box.area, box.w, box.h)), x0 = s ? 1.5 : -H.w / 2 + .3, x1 = s ? H.w / 2 - .3 : -1.5, cell = w.map(([a]) => Math.max(a, 1.7)), gap = (x1 - x0 - cell.reduce((t, a) => t + a, 0)) / ids.length, posts = [x0]; let x = x0 + gap / 2; const at = cell.map((a) => { const m = x + a / 2; x += a + gap; posts.push(x - gap / 2); return m; });
      if (!s) hanok(q, x0, x1, zb, false, posts); else {
        k.box(x1 - x0, 3.1, .05, '#4E7466', { p: [(x0 + x1) / 2, 2.5, zb + .01], bucket: 'crayon' }).box(x1 - x0, .95, .08, '#F3E6CC', { p: [(x0 + x1) / 2, .48, zb + .02] }).box(x1 - x0, .1, .14, '#D9A83E', { p: [(x0 + x1) / 2, .98, zb + .05] }).box(x1 - x0, .16, .2, '#F3E6CC', { p: [(x0 + x1) / 2, 4.1, zb + .07] }).box(x1 - x0, .06, .24, '#D9A83E', { p: [(x0 + x1) / 2, 4.0, zb + .08] });
        posts.forEach((p) => { k.box(.34, 3.05, .1, '#F3E6CC', { p: [p, 2.5, zb + .07] }).box(.44, .16, .16, '#D9A83E', { p: [p, 3.93, zb + .1] }).box(.44, .14, .16, '#D9A83E', { p: [p, 1.05, zb + .1] }); }); w.forEach((_, i) => k.sheet(rect(posts[i + 1] - posts[i] - .7, .62), '#E8D6B2', { t: .03, p: [at[i], .17, zb + .08], wobble: 0 }));
      }
      ids.forEach((id, i) => {
        const m = world.museum[id], v = PAINTINGS[ITEMS[id].art], [a, b] = w[i], X = at[i], yn = cy - b / 2 - .5; k.push([X, 0, zb + (s ? .06 : .02)]);
        if (m) framed(k, id, cy, box); else {      /* 아직 빈 액자: 점선 테두리와 종이 */
          k.sheet(rect(a + .2, b + .2, 0, cy - b / 2 - .1), s ? '#C9B98F' : '#B08A64', { t: .05, p: [0, 0, .04] }).sheet(rect(a, b, 0, cy - b / 2), s ? '#DCE3D2' : '#E6DAC2', { t: .03, p: [0, 0, .07], wobble: 0 }); const n = Math.round(a / .24), n2 = Math.round(b / .24); for (let j = 0; j < n; j++) [-1, 1].forEach((e) => k.box(.12, .025, .02, '#A08D70', { p: [(j + .5) * a * .86 / n - a * .43, cy + e * b * .42, .095] })); for (let j = 0; j < n2; j++) [-1, 1].forEach((e) => k.box(.025, .12, .02, '#A08D70', { p: [e * a * .43, (j + .5) * b * .84 / n2 + cy - b * .42, .095] }));
        }
        /* 그림을 비추는 작은 놋쇠 등 */
        if (m) k.stick([0, cy + b / 2 + .18, .08], [0, cy + b / 2 + .34, .4], .022, '#C9962E').cyl(.05, .05, Math.min(.9, a * .6), '#C9962E', { p: [0, cy + b / 2 + .34, .42], r: [0, 0, HALF], n: 10 }).box(Math.min(.86, a * .56), .02, .05, '#FFF1B8', { p: [0, cy + b / 2 + .285, .42], bucket: 'glow' });
        k.sheet(rect(1.56, .5, 0, yn - .25), m ? '#C97B3F' : '#CFC5B2', { t: .05, p: [0, 0, .09] }).sheet(rect(1.46, .4, 0, yn - .2), m ? top : '#EFE9DC', { t: .03, p: [0, 0, .125], wobble: 0 }); k.pop();
        names.push([m ? v.name : '???', 1.36, X, yn + (m ? .07 : 0), zb + .21, { size: Math.min(70, 540 / Math.max(5, [...v.name].length)), color: m ? '#3B2A1E' : '#8C86A0' }]); if (m) names.push([`${m.n} 기증`, 1.2, X, yn - .12, zb + .21, { size: 42, color: '#8A6A4A' }]);
        room.spots.push({ frame: id, x: X, z: zb + 1.95, h: 3.95, r: 1.3, label: m ? `「${v.name}」 감상하기` : '빈 액자 보기' });
      });
      /* 전시 이름과 줄 난간 */
      const C2 = s ? '#35594C' : '#A5462F', mid = (x0 + x1) / 2; k.sheet(rect(3.6, .56), C2, { t: .1, p: [mid, 4.28, zb + .22], bucket: 'crayon' }).sheet(rect(3.44, .42), top, { t: .05, p: [mid, 4.35, zb + .29], wobble: 0 }); label(q, g, mid, 4.56, zb + .34, 2.9, C2, 78);
      const zr = zb + 1.05, n = ids.length; for (let i = 0; i <= n; i++) { const p = Math.max(x0 + .3, Math.min(x1 - .3, posts[i])), e = i < n ? Math.max(x0 + .3, Math.min(x1 - .3, posts[i + 1])) : 0; k.cyl(.11, .13, .05, '#C9962E', { p: [p, .03, zr], n: 12 }).cyl(.025, .025, .68, '#D9A83E', { p: [p, .38, zr], n: 8 }).ball(.05, '#F2CF77', { p: [p, .74, zr], n: 8, m: 6 }); if (i < n) for (let j = 0; j < 8; j++) { const y = (t) => .68 - Math.sin(t * Math.PI) * .2, t0 = j / 8, t1 = (j + 1) / 8; k.stick([p + (e - p) * t0, y(t0), zr], [p + (e - p) * t1, y(t1), zr], .024, '#B33A48', { n: 5 }); } } c.box(mid, zr - .35, (x1 - x0) / 2, .5);
    });
    /* 가운데: 달항아리 */
    k.box(1.15, .14, .95, '#E8E0D0', { p: [0, .07, zb + .8] }).box(.86, .92, .7, SNOW, { p: [0, .6, zb + .8] }).box(.98, .08, .82, '#E8E0D0', { p: [0, 1.1, zb + .8] }).ball(.44, '#FBF8F0', { p: [0, 1.56, zb + .8], s: [1, .94, 1], n: 22, m: 16 }).cyl(.2, .17, .1, '#F3EFE4', { p: [0, 1.99, zb + .8], n: 18 }).cyl(.16, .2, .07, '#F3EFE4', { p: [0, 1.16, zb + .8], n: 18 }); c.box(0, zb + .8, .6, .52);
    k.sheet(rect(2.1, .5), '#8E5F9E', { t: .08, p: [0, 2.92, zb + .06], bucket: 'crayon' }).sheet(rect(1.96, .37), top, { t: .04, p: [0, 2.985, zb + .12], wobble: 0 }); label(q, '진짜만 걸어요', 0, 3.17, zb + .16, 1.6, '#7E4F90', 74);
    /* 앉아서 보는 의자와, 그리다 만 이젤 */
    const zf = .9; [-16.5, -8.2, 8.2, 16.5].forEach((x) => { k.push([x, 0, zf], [0, Math.PI, 0]); tools.bench(k); k.pop(); c.box(x, zf, .95, .35); c.seat('bench', x, zf, Math.PI, '앉아서 그림 보기'); });
    [[-12.4, '#B5523A'], [12.4, '#35594C']].forEach(([x, col]) => k.sheet(rect(17, 3.2, 0, -1.6), col, { t: .02, p: [x, .012, 1.1], r: [-HALF, 0, 0] }).sheet(rect(16.7, 2.9, 0, -1.45), x < 0 ? '#D9806A' : '#6F9A86', { t: .02, p: [x, .022, 1.1], r: [-HALF, 0, 0] }));
    const ex = -4.6, ez = H.d / 2 - 1.7; [-1, 1].forEach((e) => k.stick([ex + e * .48, 0, ez + .2], [ex + e * .14, 1.9, ez - .16], .035, WOODY)); k.stick([ex, 0, ez - .5], [ex, 1.85, ez - .16], .035, WOODY).box(1, .07, .16, KRAFT, { p: [ex, .66, ez + .1] }); k.push([ex, .7, ez + .08], [-.18, 0, 0]); k.sheet(rect(1.1, .86), SNOW, { t: .05, wobble: 0 }).sheet(circle(.16, 14, -.26, .58), '#F5C63C', { t: .02, p: [0, 0, .04], wobble: 0 }).sheet([[-.5, .06], [.5, .06], [.5, .3], [.2, .44], [-.1, .28], [-.5, .36]], '#8CBF6E', { t: .02, p: [0, 0, .04], wobble: 0 }); k.pop(); c.round(ex, ez, .5); k.cyl(.24, .24, .5, '#C98A5E', { p: [ex + 1, .25, ez + .05], n: 12 }).cyl(.27, .27, .07, '#E3B982', { p: [ex + 1, .52, ez + .05], n: 12 }); [['#E8685C', -.1, .02], ['#5E9FDB', .08, .08], ['#F5C63C', .04, -.1]].forEach(([p, a, b]) => k.cyl(.055, .05, .1, p, { p: [ex + 1 + a, .6, ez + .05 + b], n: 9 })); c.round(ex + 1, ez, .26);
    guide(q, 'art', 2.5, H.d / 2 - 1.3); tools.plant(k, -H.w / 2 + .9, 3.9, 1.4); tools.plant(k, H.w / 2 - .9, 3.9, 1.4); c.round(-H.w / 2 + .9, 3.9, .35); c.round(H.w / 2 - .9, 3.9, .35);
  },
  food(q, tools) {
    const { k, c, room } = q, H = HALLS['museum:food'], w = H.w, zb = -H.d / 2 + .08, zk = zb + 1;
    for (let i = 0; i < w; i++) for (let j = 0; j < 3; j++) k.sheet(rect(.94, .5), (i + j) % 2 ? '#DCEFE9' : SNOW, { t: .04, p: [-w / 2 + .5 + i, j * .53, zb], wobble: 0 }); k.box(w, .1, .1, '#4FA08C', { p: [0, 1.64, zb + .04] });
    /* 줄무늬 차양과 간판 */
    const n = Math.round((w - 6) / .7); for (let i = 0; i < n; i++) k.sheet([[-.34, 0], [.34, 0], [.34, .62], [-.34, .62]], i % 2 ? '#E8685C' : SNOW, { t: .05, p: [-w / 2 + 6 + (i + .5) * (w - 6.2) / n, 2.72, zb + .52], r: [.75, 0, 0], wobble: 0 }).sheet(circle(.34, 12, 0, 0, .5), i % 2 ? '#E8685C' : SNOW, { t: .05, p: [-w / 2 + 6 + (i + .5) * (w - 6.2) / n, 2.72, zb + .54], wobble: 0 });
    k.sheet(rect(4.4, .7), '#C97B3F', { t: .1, p: [2.6, 3.4, zb + .1] }).sheet(rect(4.2, .54), '#FFF8E6', { t: .05, p: [2.6, 3.48, zb + .17], wobble: 0 }); q.names.push(['종이섬 식품 코너', 3.4, 2.6, 3.75, zb + .22, { w: 640, h: 90, size: 76, font: '"Single Day"', weight: 400, color: '#C2453A' }]);
    const kx = -w / 2 + 3; tools.counter(k, kx, zk, 4.2, '#7FB8A4', SNOW); c.box(kx, zk, 2.15, .42); k.box(1.3, .05, .6, '#4A4448', { p: [kx - 1.2, 1.03, zk] }); [-1.5, -.9].forEach((a, i) => { k.cyl(.24, .24, .03, '#8E8798', { p: [kx + a, 1.07, zk], n: 14 }); if (i) k.cyl(.23, .2, .26, '#E8685C', { p: [kx + a, 1.21, zk], n: 14 }).cyl(.25, .25, .04, SNOW, { p: [kx + a, 1.35, zk], n: 14 }).ball(.05, INKY, { p: [kx + a, 1.41, zk], n: 7, m: 5 }); else k.cyl(.25, .19, .08, '#5B5560', { p: [kx + a, 1.12, zk], n: 14 }).box(.42, .05, .07, '#8C5E3C', { p: [kx + a - .4, 1.14, zk] }); });
    k.box(.7, .05, .45, '#D9A15E', { p: [kx + .1, 1.04, zk + .1] }).stick([kx - .1, 1.1, zk + .15], [kx + .3, 1.1, zk + .03], .05, '#F2913C'); tools.shelf(k, kx + 1.35, zk - .55, 1.6, () => {}); [[-.4, 'egg'], [.05, 'milk'], [.5, 'rice']].forEach(([a, id]) => q.icons.push([id, kx + 1.35 + a, 1.38, zk - .2, .5])); [[-.4, 'cabbage'], [.05, 'flour'], [.5, 'pepper']].forEach(([a, id]) => q.icons.push([id, kx + 1.35 + a, 1.04, zk + .03, .5])); k.box(1.9, .5, 1, '#C3C8D6', { p: [kx - 1.2, 2.9, zb + .5], bucket: 'crayon' }).box(.7, .9, .6, '#D8DCE6', { p: [kx - 1.2, 3.55, zb + .35], bucket: 'crayon' });
    room.spots.push({ cook: true, x: kx - 1, z: zk + .75, h: 2.1, r: 1.35, label: '부엌에서 요리하기' }, { aisle: 'grocery', x: kx + 1.4, z: zk + .75, h: 2.3, r: 1.25, label: '재료 사기' });
    const rowZ = [zb + 1.25, -2.85, .75, 4.35]; CASES.forEach(([name, color, ids, row, x]) => deli(q, name, color, ids, x, rowZ[row])); guide(q, 'food', -1.75, H.d / 2 - 1.15);
  }
};
const CASES = [['밥과 한 그릇', '#E0A23C', ['gimbap', 'bibimbap', 'curryrice', 'tteokguk', 'pumpkinsoup'], 0, -1.7], ['국과 찌개', '#D0604A', ['miyeokguk', 'kimchistew', 'maeuntang', 'yeonpo', 'ramyeon'], 0, 7.6], ['바다 반찬', '#4B8FBF', ['grill', 'jangeo', 'gejang', 'sashimi', 'saewoo', 'tunabowl'], 1, -6.1], ['떡과 부침', '#A6785A', ['pajeon', 'pumpkinjeon', 'hwajeon', 'songpyeon', 'bungeo', 'pizza'], 1, 6.1], ['오늘의 반찬', '#5BA56B', ['kimchi', 'muchim', 'pinegrill', 'tomatoegg', 'salad', 'jelly'], 2, -6.1], ['달콤한 후식', '#D97FA5', ['strawcake', 'applepie', 'tanghulu', 'patbingsu', 'hwachae', 'juice'], 2, 6.1], ['밭에서 온 반찬', '#7FA23F', ['kkakdugi', 'spinachnamul', 'gamjajeon', 'cornbutter', 'gungoguma'], 3, -6.1], ['목장과 간식', '#E0A23C', ['peasoup', 'subakhwachae', 'peanutcandy', 'omelet', 'custard'], 3, 6.1]];
/* 유리 진열장 하나: 아래는 색칠한 몸통, 위는 불 켜진 유리 상자. 음식마다 하얀 쟁반과 이름표 */
function deli(q, title, color, ids, x, z) {
  const { k, c, names, icons, room, glass } = q, s = 1.62, l = ids.length * s + .2, d = 1.15, y0 = .56, y1 = 1.62, zf = z + d / 2, zn = z - d / 2;
  k.box(l, y0 - .08, d, color, { p: [x, (y0 - .08) / 2 + .06, z], bucket: 'crayon' }).box(l - .1, .08, d - .1, INKY, { p: [x, .04, z] }).box(l + .08, .07, d + .1, SNOW, { p: [x, y0, z] }).box(l - .1, .05, d - .16, '#EAF4F6', { p: [x, y0 + .06, z] }); c.box(x, z, l / 2, d / 2);
  /* 뒤판과 기둥, 뚜껑 테두리, 안쪽 불빛 */
  k.box(l, y1 - y0, .05, '#F3FAFA', { p: [x, (y0 + y1) / 2, zn + .03], bucket: 'glow' }); [-1, 1].forEach((a) => [zf - .03, zn + .03].forEach((b) => k.box(.06, y1 - y0, .06, '#B9C3CC', { p: [x + a * l / 2, (y0 + y1) / 2, b] }))); [zf - .03, zn + .05].forEach((b) => k.box(l + .06, .06, .07, '#B9C3CC', { p: [x, y1, b] })); [-1, 1].forEach((a) => k.box(.06, .06, d, '#B9C3CC', { p: [x + a * l / 2, y1, z] })); k.box(l - .2, .035, .1, '#FFF6CF', { p: [x, y1 - .05, zf - .12], bucket: 'glow' });
  glass.push([l, y1 - y0, x, (y0 + y1) / 2, zf, 0, 0], [l, d, x, y1 + .02, z, -HALF, 0]); [-1, 1].forEach((a) => glass.push([d, y1 - y0, x + a * l / 2, (y0 + y1) / 2, z, 0, HALF])); [-.34, -.27, .2].forEach((a, i) => glass.push([i === 1 ? .05 : .15, 1.18, x + a * l, (y0 + y1) / 2, zf + .012, 0, 0, 1]));
  /* 코너 이름은 진열장 뒤쪽 위에 */
  const tw = Math.min(l - .6, 2.5); [-1, 1].forEach((a) => k.cyl(.03, .03, .3, '#B9C3CC', { p: [x + a * tw * .4, y1 + .14, zn + .06], n: 7 })); k.sheet(rect(tw, .46), color, { t: .07, p: [x, y1 + .26, zn + .04], bucket: 'crayon' }).sheet(rect(tw - .14, .34), '#FFF8E6', { t: .04, p: [x, y1 + .32, zn + .09], wobble: 0 }); label(q, title, x, y1 + .49, zn + .125, tw - .4, color, 66);
  ids.forEach((id, i) => {
    const m = world.museum[id], it = ITEMS[id], a = x + (i - (ids.length - 1) / 2) * s; k.cyl(.56, .5, .05, m ? SNOW : '#D5DEE2', { p: [a, y0 + .12, z + .02], s: [1, 1, .72], n: 20 }).cyl(.45, .45, .02, m ? '#F2E6D2' : '#C6D1D6', { p: [a, y0 + .15, z + .02], s: [1, 1, .7], n: 20 }); if (m) icons.push([id, a, y0 + .13, z + .06, 1.02]); if (i) k.box(.03, .5, d - .3, '#D3DEE4', { p: [a - s / 2, y0 + .3, z] });
    k.box(s - .22, .29, .04, m ? '#FFF8E6' : '#E4E8EA', { p: [a, .32, zf + .04], r: [-.06, 0, 0] }).box(s - .22, .045, .05, m ? '#F2B33C' : '#B9C3CC', { p: [a, .485, zf + .045] }); names.push([m ? it.name : '준비 중', s - .32, a, .322, zf + .072, { size: Math.min(74, 440 / Math.max(4, [...it.name].length)), color: m ? '#3B2A1E' : '#8C98A0' }]);
    room.spots.push({ item: id, x: a, z: zf + .5, h: 2.05, r: 1.15, label: m ? `${it.name} 보기` : '빈 쟁반 보기' });
  });
}
const INKY = '#4A372B', WOODY = '#8C5E3C', STONEY = '#C9C3B4';
/* 벽에 시대 이름을 적어요: 그 시대가 시작되는 줄 위에 */
function eras(q, ids, at, z, y, c, years, rows) {
  const list = []; ids.forEach((id, i) => { if (i % rows) return; const e = ITEMS[id].era, x = at(i)[0]; if (years || !list.some((l) => l[0] === e)) list.push([e, x]); });
  list.forEach(([e, x]) => { q.k.sheet(rect(1.7, .46), c, { t: .06, p: [x, y - .23, z] }).sheet(rect(1.56, .34), '#FFF8E6', { t: .05, p: [x, y - .17, z + .04], wobble: 0 }); label(q, e, x, y, z + .085, 1.25, c, 68); });
}
/* q: { k, c, names, icons, glass, room } · tools: rooms.js의 가구 */
export function buildMuseum(id, q, tools) { const w = wingOf(id); q.room.outX = 0; PAINT[w || 'lobby'](q, tools); if (w) q.room.back = { to: 'museum', label: '로비로 돌아가기' }; }
/* 물을 더 줄 수 있을 때까지 남은 분 */
export const minutes = (s) => (s >= 5400 ? `${Math.round(s / 3600)}시간` : `${Math.max(1, Math.ceil(s / 60))}분`);
export { SPRINKLE };
