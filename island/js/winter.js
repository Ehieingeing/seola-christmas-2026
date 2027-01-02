/* 겨울 놀이터: 섬 왼쪽의 눈 덮인 작은 섬. 겨울 섬 다리(data.js의 TOWN.winter)가 다 모이면 걸어서 건너가요.
   이 파일은 섬의 땅과 물건, 눈사람 만들기, 북극여우 눈송을 맡아요. 눈썰매는 sled.js, 얼음낚시는 icefish.js */
import * as THREE from 'three';
import { Kit, rect, circle, starPts, seeded, textPlane } from '../../js/paper.js';
import { PAPER, CAST } from '../../js/config.js';
import { Sticker, Snowfall } from '../../js/actors.js';
import { igloo } from '../../js/props.js';
import { spriteMaterial } from '../../js/world.js';
import { blob as ink, poly, line, fillInk, face, stickerOf } from '../../js/villagers.js';
import { lay, wall, blob, road, inside, state, DRY, Flock, westSpan, deckY } from './land.js';
import { ISLAND } from './data.js';
import { save, touch, countOf, addItem } from './save.js';
import { share, bookOf, jot, penName } from './share.js';
import { WHO } from './mail.js';
import { dayNo } from './trip.js';
import { el, btn, head, josa } from './panels.js';

const HALF = Math.PI / 2, TAU = Math.PI * 2, SNOW = '#FFFDF6', ICE = '#BFE3F5', K = { bucket: 'kraft' }, C = { bucket: 'crayon' }, S = { bucket: 'snow' };
export const WEST = { x: -67, z: 4, rx: 18, rz: 14 };
/* 놀이터 안의 자리들 */
export const SNOWY = { hill: { x: -76.4, z: -4.4 }, sled: { x: -75, z: 1.5 }, pond: { x: -59.6, z: 11.6, rx: 5, rz: 2.7 }, holes: [[-61.9, 11.4], [-58.1, 12]], fire: { x: -67.2, z: 6.6 }, fox: { x: -70.4, z: 1.4 }, yard: { x: -60.8, z: .9 }, men: [[-64.6, -2.4], [-60.8, -3.2], [-57, -2.4]], igloo: { x: -52.9, z: -1.6 }, post: { x: -51.4, z: 2.5 } };
const line_ = (grow) => Array.from({ length: 160 }, (_, i) => { const a = i / 160 * TAU, c = Math.cos(a), s = Math.sin(a), w = 1 + .03 * Math.sin(a * 3 + 1.2) + .022 * Math.sin(a * 5 + .6) + .01 * Math.sin(a * 11 + 2); return [WEST.x + Math.sign(c) * Math.pow(Math.abs(c), .84) * (WEST.rx + grow) * w, WEST.z + Math.sign(s) * Math.pow(Math.abs(s), .84) * (WEST.rz + grow) * w]; });
const FIELD = line_(-1.3), SHORE = line_(0), EDGE = line_(-.65);
/* 지도에 그릴 모양 */
export const WESTMAP = { field: FIELD, shore: SHORE };
export const inWest = (x, z) => x < -45 && inside(EDGE, x, z);
const onIce = (x, z) => { const p = SNOWY.pond; return ((x - p.x) / p.rx) ** 2 + ((z - p.z) / p.rz) ** 2 < .94; };

/* ---------- 눈사람 한 명. b 몸통, h 머리의 반지름 · hat 모자 · nose 코 · scarf 목도리 색 · arms 팔 ---------- */
export const HATS = ['실크햇', '양동이', '방울 모자', '별'], NOSES = ['당근', '솔방울', '단추'], SCARVES = ['#EC5448', '#3D8FD6', '#F5C63C', '#5DB56B', '#F58FB0', '#8E6FC9'], ARMS = ['나뭇가지', '장갑', '만세'];
export function snowmanKit(k, { b = .8, h = .55, hat = 0, nose = 0, scarf = 0, arms = 0 }) {
  const by = b * .86, hy = by + b * .78 + h * .72, top = hy + h * .86, f = h * .92, red = SCARVES[scarf] || SCARVES[0];
  k.ball(b * 1.25, SNOW, { p: [0, 0, 0], s: [1.15, .16, 1], n: 16, m: 6, ...S }).ball(b, SNOW, { p: [0, by, 0], n: 18, m: 13, ...S }).ball(h, SNOW, { p: [0, hy, 0], n: 16, m: 12, ...S });
  [-1, 1].forEach((q) => k.ball(Math.max(.05, h * .12), '#3B2A1E', { p: [q * h * .34, hy + h * .18, f], n: 8, m: 6 }).ball(h * .15, '#F9BFD1', { p: [q * h * .56, hy - h * .12, f * .84], s: [1, .6, .5], n: 8, m: 5 }));
  [-.34, -.12, .12, .34].forEach((q) => k.ball(h * .05, '#3B2A1E', { p: [q * h, hy - h * (.38 - Math.abs(q) * .36), f * .96], n: 5, m: 4 }));
  if (nose === 0) k.solid(new THREE.ConeGeometry(h * .15, h * .85, 8), PAPER.orange, { p: [0, hy, h * 1.28], r: [HALF, 0, 0] });
  else if (nose === 1) { [0, 1, 2].forEach((i) => k.cone(h * (.2 - i * .05), h * .16, i % 2 ? '#B07B4F' : '#8C5E3C', { p: [0, hy, h * (.98 + i * .1)], r: [HALF, 0, 0], n: 8, tooth: .2, fold: .9 })); }
  else k.cyl(h * .17, h * .17, h * .1, PAPER.red, { p: [0, hy, h * 1.02], r: [HALF, 0, 0], n: 14 }).ball(h * .03, SNOW, { p: [-h * .05, hy, h * 1.08], n: 5, m: 4 }).ball(h * .03, SNOW, { p: [h * .05, hy, h * 1.08], n: 5, m: 4 });
  const ny = hy - h * .78; k.ring(h * .74, h * .17, red, { p: [0, ny, 0], r: [HALF, 0, 0], n: 20, ...C }).sheet(rect(h * .36, h * .95, 0, -h * .95), red, { t: .07, p: [h * .42, ny, h * .74 + b * .1], r: [-.18, 0, .12], ...C }).sheet(rect(h * .38, h * .12, 0, -h * .9), SNOW, { t: .08, p: [h * .42, ny, h * .74 + b * .1], r: [-.18, 0, .12] });
  [.28, -.08].forEach((q) => k.ball(b * .075, [PAPER.blue, '#3B2A1E', PAPER.green][nose], { p: [0, by + b * q, b * Math.sqrt(1 - q * q) * .99], n: 8, m: 6 }));
  const up = arms === 2 ? .62 : .24; [-1, 1].forEach((q) => { const a = [q * b * .84, by + b * .3, .06], e = [q * (b * 1.55 + .12), by + b * (.3 + up * 1.6), .14]; k.stick(a, e, .045, '#8A6440', K); if (arms === 1) k.ball(.15, red, { p: e, s: [1, 1.1, .7], n: 9, m: 7, ...C }); else k.stick([e[0] - q * .2, e[1] - up * .3, .12], [e[0] - q * .08, e[1] + .24, .12], .028, '#8A6440', K); });
  if (hat === 0) k.cyl(h * 1.05, h * 1.05, .07, PAPER.navy, { p: [0, top, 0], n: 20 }).cyl(h * .62, h * .68, h * .95, PAPER.navy, { p: [0, top + h * .48, 0], n: 18 }).cyl(h * .69, h * .69, h * .2, red, { p: [0, top + h * .16, 0], n: 18 });
  else if (hat === 1) k.cyl(h * .5, h * .72, h * .9, '#8FB2DC', { p: [.03, top + h * .36, 0], r: [0, 0, -.12], n: 18, ...C }).ring(h * .73, .035, '#6F8FBB', { p: [.02, top - h * .06, 0], r: [HALF, .12, 0], n: 20 });
  else if (hat === 2) k.ball(h * .8, red, { p: [0, top - h * .1, -.02], s: [1, .82, 1], n: 16, m: 10, ...C }).ring(h * .76, h * .13, SNOW, { p: [0, top - h * .12, 0], r: [HALF, 0, 0], n: 20, ...S }).ball(h * .24, SNOW, { p: [0, top + h * .62, 0], n: 10, m: 8, ...S });
  else k.sheet(starPts(h * .58, .5), '#FFD84D', { t: .12, p: [0, top + h * .42, 0], wobble: 0, bucket: 'glow' });
  return k;
}
/* 머리와 몸통이 얼마나 잘 맞는지: 머리는 몸통의 3분의 2가 제일 예뻐요 */
export const fitOf = (b, h) => { const d = Math.abs(h / b - .66); return d < .06 ? 3 : d < .15 ? 2 : 1; };
const PRAISE = { 3: '완벽해요! 머리와 몸통이 딱 어울려요', 2: '귀여운 눈사람이에요! 조금만 더 맞추면 완벽하겠어요', 1: '개성 넘치는 눈사람이에요! 이런 눈사람도 정이 가요' };

/* ---------- 섬의 땅과 물건 ---------- */
function snowPine() {
  const k = new Kit(), g = ['#3E8E74', '#4BA183', '#62B798']; k.cyl(.16, .2, .7, PAPER.bark, { p: [0, .35, 0], n: 8, ...K });
  [[1.15, 1.35, .5, 9], [.9, 1.25, 1.2, 8], [.64, 1.2, 1.9, 7]].forEach(([r, h, y, n], i) => k.cone(r, h, g[i], { p: [0, y, 0], n, ...C }).cone(r * .74, h * .62, SNOW, { p: [0, y + h * .4, 0], n, ...S })); return k;
}
const drift = () => { const k = new Kit(); k.ball(.6, SNOW, { p: [0, 0, 0], s: [1.35, .5, .9], n: 11, m: 7, ...S }).ball(.36, '#EAF2FD', { p: [.6, 0, .14], s: [1.1, .55, .9], n: 9, m: 6, ...S }); return k; };
const stone = () => { const k = new Kit(); k.ball(.7, '#AEB9CF', { p: [0, .3, 0], s: [1.15, .8, .95], n: 8, m: 6, ...S }).ball(.56, SNOW, { p: [-.05, .66, 0], s: [1.25, .42, 1.05], n: 9, m: 6, ...S }); return k; };

function ground(k) {
  k.dry = true; const low = [line_(.35), line_(.8)];
  lay(k, FIELD, 0, '#F5F9FF', 'snow', DRY); lay(k, SHORE, -.14, '#D9E8F8', 'snow', DRY); wall(k, FIELD, 0, -.14, '#BBD0EA', 'paper'); wall(k, SHORE, -.14, -.55, '#B4CDE9', 'edge');
  lay(k, low[0], -.55, '#9DBEE2', 'crayon', DRY); wall(k, low[0], -.55, -1, '#8FB2DC', 'edge'); lay(k, low[1], -1, '#86ABD8', 'crayon', DRY); wall(k, low[1], -1, -2, '#789FCF', 'edge');
  const rnd = seeded(77); let made = 0; for (let i = 0; i < 260 && made < 22; i++) { const x = WEST.x + (rnd() - .5) * WEST.rx * 2, z = WEST.z + (rnd() - .5) * WEST.rz * 2, r = 1 + rnd() * 1.7, p = blob(x, z, r, r * .66, i + 300); if (!p.every(([a, b]) => inside(FIELD, a, b))) continue; lay(k, p, .008 + (made % 4) * .003, ['#E6EFFB', '#FFFFFF', '#DDE9F8', '#EEF4FD'][made++ % 4], 'snow', DRY); }
  /* 눈을 밟아 다져진 길 */
  [[[-48.9, 5], [-54, 5], [-60, 4.4], [-66, 4.2], [-71, 4], [-75, 2.6]], [[-63, 4.2], [-62, 6.6], [-61, 8.4]]].forEach((r, i) => { lay(k, road(r, 2.2), .024 + i * .0014, '#C5D8EE', 'snow', DRY); lay(k, road(r, 1.8), .034 + i * .0014, '#DCE8F6', 'snow', DRY); });
  /* 바느질 가장자리 */
  const hem = line_(-1.75), at = (q) => { const f = (q % 1) * 160, i = Math.floor(f), a = hem[i % 160], b = hem[(i + 1) % 160], t = f - i; return [a[0] + (b[0] - a[0]) * t, .018, a[1] + (b[1] - a[1]) * t]; }; for (let i = 0; i < 124; i++) k.stick(at(i / 124), at((i + .55) / 124), .035, '#8FB2DC', { n: 4 });
  /* 언 연못과 낚시 구멍 */
  const P = SNOWY.pond; lay(k, blob(P.x, P.z, P.rx + .42, P.rz + .36, 9, 34), .04, '#FFFFFF', 'snow', DRY); lay(k, blob(P.x, P.z, P.rx, P.rz, 9, 34), .052, ICE, 'crayon', DRY); lay(k, blob(P.x - .5, P.z - .2, P.rx * .62, P.rz * .58, 12, 30), .06, '#D3EEFA', 'crayon', DRY);
  [[-3.1, .9, .5, 1.1], [-.4, -1.5, -.3, 1.4], [2.6, -1, .4, .9], [.6, 1.5, .1, 1]].forEach(([x, z, a, w]) => k.sheet([[-w, -.02], [w, .01], [w * .9, .05], [-w * .9, .04]], '#FFFFFF', { t: .01, p: [P.x + x, .066, P.z + z], r: [-HALF, 0, a], wobble: 0 }));
  SNOWY.holes.forEach(([x, z]) => { k.cyl(.52, .56, .08, SNOW, { p: [x, .085, z], n: 18, ...S }).cyl(.4, .4, .09, '#2F5F93', { p: [x, .092, z], n: 18 }).cyl(.3, .3, .1, '#244B78', { p: [x + .03, .09, z], n: 16 }); });
}
/* 눈썰매 언덕: 종이를 층층이 쌓은 높은 눈 언덕. 꼭대기에 출발 문이 서 있어요 */
const LAYERS = 7, STEP = .5;
function hill(k) {
  const H = SNOWY.hill; k.dry = true;
  for (let i = 0; i < LAYERS; i++) { const p = blob(H.x - i * .12, H.z - i * .3, 5.6 - i * .66, 3.5 - i * .38, 21, 34), y = STEP * (i + 1); wall(k, p, y, y - STEP, i % 2 ? '#C9DCF2' : '#D6E5F7', 'snow'); lay(k, p, y, i % 2 ? '#F1F6FE' : '#FFFFFF', 'snow', DRY); }
  const top = STEP * LAYERS, x = H.x - .8, z = H.z - 1.7;
  /* 앞쪽의 나무 계단과 썰매 자국 */
  for (let i = 0; i < LAYERS; i++) { const zz = H.z + 3.35 - i * .68, y = STEP * (i + 1) - .1; k.box(1.15, .12, .62, i % 2 ? '#D9AC73' : '#E3B982', { p: [H.x - 3.1 + i * .34, y, zz - .25], ...K }); }
  for (let i = 0; i < LAYERS; i++) { const y = STEP * (LAYERS - i) + .02, zz = H.z + .2 + i * .46; [-.28, .28].forEach((q) => k.box(.09, .02, .46, '#A9C3EE', { p: [H.x + .7 + i * .26 + q, y, zz], r: [0, .5, 0] })); }
  /* 출발 문 */
  [-1.15, 1.15].forEach((q) => { k.cyl(.08, .1, 2, '#8C5E3C', { p: [x + q, top + 1, z], n: 8, ...K }).ball(.15, PAPER.yellow, { p: [x + q, top + 2.1, z], n: 9, m: 7 }); for (let i = 0; i < 4; i++) k.cyl(.106, .106, .14, PAPER.red, { p: [x + q, top + .35 + i * .44, z], n: 8 }); });
  k.box(2.9, .56, .1, '#C98A4B', { p: [x, top + 1.72, z + .05], ...K }).box(2.74, .42, .1, '#FFF8E6', { p: [x, top + 1.72, z + .09] });
  return { x, y: top + 1.72, z: z + .15 };
}
/* 출발을 기다리는 썰매 두 대와 거치대 */
export function sledKit(k, c = PAPER.red) {
  [-.3, .3].forEach((q) => k.stick([q, .07, -.66], [q, .07, .55], .035, '#8E94A8', { n: 6 }).stick([q, .07, .55], [q, .3, .78], .035, '#8E94A8', { n: 6 }).stick([q, .07, -.4], [q, .26, -.4], .03, '#8E94A8', { n: 5 }).stick([q, .07, .3], [q, .26, .3], .03, '#8E94A8', { n: 5 }));
  [-.25, 0, .25].forEach((q, i) => k.box(.22, .07, 1.3, i === 1 ? SNOW : c, { p: [q, .3, -.04], ...C })); k.stick([-.3, .3, .76], [.3, .3, .76], .035, '#8C5E3C', K).stick([-.26, .32, .74], [0, .5, .3], .018, '#F2E2BE', { n: 4 }).stick([.26, .32, .74], [0, .5, .3], .018, '#F2E2BE', { n: 4 }); return k;
}
function props(k) {
  const W = SNOWY, s = W.sled;
  k.push([s.x + 1.55, 0, s.z + .35], [0, -.5, 0]); sledKit(k, PAPER.red); k.pop(); k.push([s.x + 2.5, 0, s.z + .9], [0, -.75, 0]); sledKit(k, PAPER.blue); k.pop();
  const board = (x, z, w) => { [-w / 2 + .18, w / 2 - .18].forEach((q) => k.cyl(.06, .08, 1.25, PAPER.bark, { p: [x + q, .62, z], n: 7, ...K })); k.sheet(rect(w, .62), PAPER.kraft, { t: .08, p: [x, .82, z + .06], ...K }).sheet(rect(w - .14, .5), '#FFF8E6', { t: .05, p: [x, .88, z + .12] }).ball(.2, SNOW, { p: [x - w * .3, 1.46, z + .06], s: [1.9, .5, 1], n: 9, m: 6, ...S }).ball(.17, SNOW, { p: [x + w * .28, 1.45, z + .06], s: [1.7, .5, 1], n: 9, m: 6, ...S }); };
  board(s.x - 1.5, s.z + .4, 2.1); board(W.yard.x + 3.1, W.yard.z - .5, 2.1); board(W.pond.x + 1.4, W.pond.z - 3.35, 2.1);
  /* 다리 앞 환영 팻말 */
  const p = W.post; [-1.25, 1.25].forEach((q) => { k.cyl(.09, .11, 2, SNOW, { p: [p.x + q, 1, p.z], n: 9 }); for (let i = 0; i < 5; i++) k.cyl(.112, .112, .15, PAPER.red, { p: [p.x + q, .24 + i * .4, p.z], r: [0, 0, .16], n: 9 }); k.ball(.17, SNOW, { p: [p.x + q, 2.06, p.z], s: [1, .7, 1], n: 9, m: 6, ...S }); });
  k.sheet(rect(2.9, .8), '#3D6FB8', { t: .1, p: [p.x, 1.2, p.z + .05], ...C }).sheet(rect(2.74, .66), '#EAF4FF', { t: .05, p: [p.x, 1.27, p.z + .12] }); [-.9, -.2, .6].forEach((q, i) => k.ball(.2, SNOW, { p: [p.x + q, 2.02, p.z + .05], s: [2, .5, 1], n: 9, m: 6, ...S }));
  /* 모닥불: 돌로 두르고 통나무에 앉아요 */
  const f = W.fire; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; k.ball(.16, i % 2 ? '#9AA5BD' : '#B4BDD1', { p: [f.x + Math.cos(a) * .62, .08, f.z + Math.sin(a) * .5], n: 7, m: 5 }); }
  [.4, 1.5, 2.6].forEach((a) => k.stick([f.x - Math.cos(a) * .42, .1, f.z - Math.sin(a) * .34], [f.x + Math.cos(a) * .42, .26, f.z + Math.sin(a) * .34], .075, '#8C5E3C', K));
  /* 삼각대에 걸린 코코아 주전자 */
  [[-.72, .3], [.72, .3], [0, -.62]].forEach(([x, z]) => k.stick([f.x + x, 0, f.z + z], [f.x, 1.75, f.z], .035, '#8C5E3C', K)); k.stick([f.x, 1.72, f.z], [f.x, 1.28, f.z], .02, '#5B6478').ball(.27, '#5B6478', { p: [f.x, 1.06, f.z], s: [1, .86, 1], n: 12, m: 9 }).cyl(.1, .14, .08, '#7E8AA6', { p: [f.x, 1.3, f.z], n: 10 }).stick([f.x + .2, 1.06, f.z], [f.x + .42, 1.2, f.z], .05, '#5B6478');
  [[-1.75, .35, .35], [1.75, .35, -.35]].forEach(([x, z, a]) => { k.push([f.x + x, .26, f.z + z], [0, a, 0]).cyl(.27, .27, 1.3, '#A9764A', { r: [HALF, 0, 0], n: 12, ...K }).cyl(.24, .24, 1.33, '#EFCF9B', { r: [HALF, 0, 0], n: 12 }).cyl(.12, .12, 1.34, '#C99A62', { r: [HALF, 0, 0], n: 10 }).pop(); });
  /* 낚시터: 작은 의자와 양동이 */
  W.holes.forEach(([x, z], i) => { k.push([x, .05, z + 1.02]).box(.62, .07, .36, i ? PAPER.red : PAPER.sky, { p: [0, .38, 0], ...C }).stick([-.24, 0, -.14], [.2, .36, .14], .03, '#8E94A8', { n: 5 }).stick([.24, 0, -.14], [-.2, .36, .14], .03, '#8E94A8', { n: 5 }).pop(); k.cyl(.2, .16, .32, '#8FB2DC', { p: [x + .78, .22, z + .62], n: 12, ...C }).ring(.2, .02, '#6F8FBB', { p: [x + .78, .38, z + .62], r: [HALF, 0, 0], n: 14 }); k.stick([x - .1, .42, z + .8], [x, .95, z + .1], .025, '#C98A4B', K).stick([x, .95, z + .1], [x, .1, z], .008, SNOW, { n: 4 }); });
  /* 눈사람 마당: 굴리기 좋은 눈 더미와 울타리 */
  const y = W.yard; k.ball(.85, SNOW, { p: [y.x, 0, y.z], s: [1.3, .62, .9], n: 14, m: 8, ...S }).ball(.42, '#EAF2FD', { p: [y.x + .9, 0, y.z + .2], s: [1.1, .7, 1], n: 10, m: 7, ...S }).ball(.24, SNOW, { p: [y.x - .95, .18, y.z + .35], n: 10, m: 8, ...S }).ball(.2, SNOW, { p: [y.x - .6, .16, y.z + .62], n: 10, m: 8, ...S }).ball(.19, SNOW, { p: [y.x - .78, .42, y.z + .46], n: 10, m: 8, ...S });
  W.men.forEach(([x, z]) => lay(k, blob(x, z, 1.35, .95, 31, 24), .045, '#E3EDFA', 'snow', DRY));
}
/* 멀리 보이는 눈 덮인 산 */
function peaks(k) {
  const rnd = seeded(91);
  [[-23.5, 1.2, 1.6, '#D5E4F6', 1.2], [-29, 3.6, 3, '#BBD1EC', 3.1], [-36, 7, 4.6, '#A2BFE2', 5.3]].forEach(([z, base, amp, color, ph], n) => {
    const pts = [[-132, -7], [-44, -7]]; for (let x = -44; x >= -132; x -= 1.7) { const e = Math.min(1, (x + 132) / 16, (-44 - x) / 16), q = Math.abs(((x * .075 + ph) % 1 + 1) % 1 - .5) * 2; pts.push([x, -7 + (7 + base + amp * (q * 1.5 - .4) + Math.sin(x * .31 + ph) * .35) * Math.pow(Math.max(0, e), .55)]); }
    k.sheet(pts.map(([x, y], i) => [x, i < 2 ? y : y + .2 + rnd() * .3]), SNOW, { t: .2, p: [0, 0, z - .3], wobble: 0 }).sheet(pts, color, { t: .4, p: [0, 0, z], ...C, wobble: 0 });
  });
}

/* 북극여우 눈송: 하얀 털, 파란 털모자와 목도리 */
export function foxArt() {
  const fur = '#FDFEFF', hat = '#4F8FD0', tail = ink(322, 372, 52, 74, 3, .5);
  return stickerOf({
    parts: [{ path: tail, fill: fur }, { path: ink(168, 424, 16, 28, 2), fill: '#DCE7F5' }, { path: ink(232, 424, 16, 28, 5), fill: '#DCE7F5' }, { path: poly([[96, 232], [92, 112], [182, 176]]), fill: fur }, { path: poly([[304, 232], [308, 112], [218, 176]]), fill: fur }, { path: ink(200, 306, 124, 134, 4), fill: fur }], top: [],
    marks(g) {
      g.fillStyle = '#C9DCF2'; g.fill(ink(338, 342, 26, 30, 2, .5)); g.fillStyle = '#F9BFD1'; g.fill(poly([[112, 200], [110, 142], [152, 176]])); g.fill(poly([[288, 200], [290, 142], [248, 176]]));
      /* 털모자 */
      fillInk(g, new Path2D('M104 214 Q116 138 200 134 Q284 138 296 214Z'), hat, 6); [[150, 146], [200, 136], [250, 146]].forEach(([x, y]) => line(g, [[x, y], [x + (x - 200) * .16, 196]], 7, '#3D77B5')); fillInk(g, new Path2D('M92 204 Q200 180 308 204 L308 232 Q200 208 92 232Z'), '#FFFDF6', 6); fillInk(g, ink(200, 128, 25, 25, 4, 0, .07), '#FFFDF6', 6);
      /* 얼굴 */
      fillInk(g, ink(200, 318, 44, 30, 3), '#EEF4FC', 4); g.fillStyle = '#2E241E'; g.fill(ink(200, 304, 15, 11, 1)); face(g, 200, 276, 52, 'none'); line(g, [[184, 322], [192, 330], [200, 322], [208, 330], [216, 322]], 5);
      /* 목도리 */
      fillInk(g, new Path2D('M102 352 Q200 392 298 352 L294 382 Q200 420 106 382Z'), '#EC5448', 6); fillInk(g, poly([[250, 384], [288, 376], [296, 436], [262, 440]]), '#EC5448', 6); [[140, 372], [180, 384], [224, 384]].forEach(([x, y]) => line(g, [[x, y - 6], [x + 3, y + 16]], 6, '#FFFDF6')); line(g, [[258, 424], [294, 420]], 6, '#FFFDF6');
    }
  });
}

/* ---------- 놀이터 전체 ---------- */
export function createWinter({ scene, land, panels, audio, bits, tip, note, talk, scene_, pos, vel, cast, tween, hop, snack, touchDevice, free, onSled, onFish, onPlan, founded, confetti }) {
  const group = new THREE.Group(), k = new Kit(), far = new Kit(); ground(k); const gate = hill(k); props(k); peaks(far);
  const solid = k.build(), back = far.build({ cast: false }); [solid, back].forEach((g) => { g.traverse((o) => { o.frustumCulled = false; }); group.add(g); });
  const ig = igloo(); ig.position.set(SNOWY.igloo.x, 0, SNOWY.igloo.z); ig.traverse((o) => { o.frustumCulled = false; }); group.add(ig); scene.add(group);
  const sign = (t, w, x, y, z, o = {}) => { const m = textPlane(t, w, { w: 384, h: 110, size: 78, color: '#2F6FB0', font: '"Single Day"', ...o }); m.position.set(x, y, z); group.add(m); };
  const W = SNOWY; sign('겨울 놀이터', 2.5, W.post.x, 1.62, W.post.z + .2, { size: 84 }); sign('눈썰매 출발', 2.5, gate.x, gate.y, gate.z, { color: '#B33429', size: 72 }); sign('눈썰매 타기', 1.85, W.sled.x - 1.5, 1.14, W.sled.z + .58, { color: '#B33429' }); sign('눈사람 마당', 1.85, W.yard.x + 3.1, 1.14, W.yard.z - .32); sign('얼음낚시터', 1.85, W.pond.x + 1.4, 1.14, W.pond.z - 3.17);
  const pines = [[-83, 3.4, 1.05], [-82.4, 8.6, 1.2], [-79, 12.4, 1.1], [-74.6, 15, 1.2], [-69, 16, 1.05], [-52.4, 11.2, 1.1], [-51.6, 7.6, .9], [-68.4, -5, 1.15], [-65.6, -7.4, 1.25], [-61.4, -7.9, 1.1], [-57, -7.2, 1.25], [-53.6, -6, 1.05], [-82.6, -1.6, 1.15], [-71.4, -8, 1.2], [-76, 9.6, .9]].map(([x, z, s], i) => ({ x, z, s, ry: i * 1.7 })).filter((t) => inside(FIELD, t.x, t.z));
  const drifts = [[-79.6, 6, 1], [-72.4, 11.4, 1.1], [-70.6, -3.6, .9], [-54.4, 9.4, .8], [-66.2, 11.6, .9], [-50.6, -1.4, .7], [-78.6, 9, .7]].map(([x, z, s], i) => ({ x, z, s, ry: i })), stones = [[-80.6, 4.6, 1], [-64.6, 13.6, .9], [-55.4, 7.2, .7]].map(([x, z, s], i) => ({ x, z, s, ry: i * 2 }));
  [[snowPine(), pines], [drift(), drifts], [stone(), stones]].forEach(([q, list]) => land.flocks.push(new Flock(scene, q, list)));
  /* 부딪히는 것 */
  const H = SNOWY.hill, solids = [{ x: H.x - .3, z: H.z - .9, hx: 4.6, hz: 3.1, a: 0 }, { x: H.x + 1.6, z: H.z + 1.4, r: 2.3 }, { x: W.igloo.x, z: W.igloo.z, r: 1.75 }, { x: W.fire.x, z: W.fire.z, r: .7 }, { x: W.fire.x - 1.75, z: W.fire.z + .35, r: .5 }, { x: W.fire.x + 1.75, z: W.fire.z + .35, r: .5 }, { x: W.yard.x, z: W.yard.z, hx: .95, hz: .5, a: 0 }, { x: W.sled.x - 1.5, z: W.sled.z + .4, hx: .95, hz: .1, a: 0 }, { x: W.yard.x + 3.1, z: W.yard.z - .5, hx: .95, hz: .1, a: 0 }, { x: W.pond.x + 1.4, z: W.pond.z - 3.35, hx: .95, hz: .1, a: 0 }, { x: W.sled.x + 2, z: W.sled.z + .6, hx: .9, hz: .55, a: -.5 }, { x: W.post.x - 1.25, z: W.post.z, r: .16 }, { x: W.post.x + 1.25, z: W.post.z, r: .16 }, ...W.holes.flatMap(([x, z]) => [{ x, z, r: .46 }]), ...pines.map((t) => ({ x: t.x, z: t.z, r: .28 * t.s })), ...stones.map((t) => ({ x: t.x, z: t.z, r: .72 * t.s }))];

  /* 걷는 땅: 다리와 섬 */
  const span = westSpan(); let open = false;
  const over = (x, z) => open && Math.abs(z - span.z) < span.half - .1 && x > span.l - .3 && x < span.r + .3;
  state.west = { walkable: (x, z) => open && (over(x, z) || inside(EDGE, x, z)), groundY: (x, z) => (over(x, z) ? deckY(span, Math.min(span.r, Math.max(span.l, x))) : x < -45 ? (inside(FIELD, x, z) ? 0 : -.14) : null), get open() { return open; } };

  /* 모닥불 불꽃과 불빛 */
  const flames = [['#F9A13B', .34, .62], ['#FFD84D', .22, .44], ['#EC5448', .42, .5]].map(([c, r, h], i) => { const q = new Kit(); q.sheet([[-r, 0], [r, 0], [r * .7, h * .5], [0, h], [-r * .7, h * .45]], c, { t: .05, bucket: 'glow', wobble: 0 }); const g = q.build({ cast: false }); g.position.set(W.fire.x + [0, 0, -.06][i], .16, W.fire.z + [.06, .14, -.04][i]); group.add(g); return g; });
  const glow = new THREE.Sprite(spriteMaterial(.7)); glow.scale.setScalar(4.4); glow.position.set(W.fire.x, .8, W.fire.z + .4); scene.add(glow);
  const snow = new Snowfall(scene, touchDevice ? 150 : 260); snow.mesh.visible = false;

  /* ---------- 세워 둔 눈사람: 캐릭터마다 하나씩, 나눠 보는 공책(share.js)에 적혀요 ---------- */
  const shown = new Map();
  function men() {
    WHO.forEach((w, i) => {
      const m = bookOf(w).snow, key = m ? JSON.stringify(m) : '', old = shown.get(w); if (old && old.key === key) return; if (old && old.g) { group.remove(old.g); old.g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.userData.own) { o.material.map.dispose(); o.material.dispose(); } }); }
      if (!m) { shown.set(w, { key, g: null }); return; } const q = snowmanKit(new Kit(), m); q.cyl(.045, .055, .6, PAPER.bark, { p: [m.b + .42, .28, .62], n: 6, ...K }).sheet(rect(1.16, .42), '#FFF8E6', { t: .06, p: [m.b + .42, .44, .66], ...K }); const g = q.build(); g.traverse((o) => { o.frustumCulled = false; });
      const t = textPlane(m.t, 1.06, { w: 300, h: 100, size: 62, color: '#3B2A1E', font: 'Gaegu', weight: 700 }); t.userData.own = true; t.position.set(m.b + .42, .655, .71); g.add(t); g.position.set(W.men[i][0], .04, W.men[i][1]); group.add(g); shown.set(w, { key, g, m });
    });
  }
  /* 꾸미기 창을 그냥 닫았을 때: 그 자리에서 다시 열어요 */
  const half = { get x() { return roll && roll.body ? roll.body.position.x : 0; }, get z() { return roll && roll.body ? roll.body.position.z + .6 : 0; }, h: 2.9, r: 2.6, on: () => open && !!draft && !!roll, label: '눈사람 마저 꾸미기', run: () => { audio.paper(); panels.show('snowman'); } };
  const snowSpots = WHO.map((w, i) => ({ x: W.men[i][0], z: W.men[i][1] + .7, h: 2.6, r: 1.7, weak: true, on: () => open && !roll && !!bookOf(w).snow, get label() { return `${w === save.who ? '내' : `${penName(w)}의`} 눈사람 보기`; }, run: () => look(w) }));
  async function look(w) {
    const m = bookOf(w).snow; if (!m) return; const days = Math.max(0, dayNo() - m.d), f = fitOf(m.b, m.h); await scene_({ x: pos.x, z: pos.z - .6 }, () => talk.say(`눈사람 ${m.t}`, [`${penName(w)}님이 ${days ? `${days}일 전에` : '오늘'} 만들었어요. ${'★'.repeat(f)}${'☆'.repeat(3 - f)}`, w === save.who ? (days ? '새로 만들면 이 자리에 새 눈사람이 서요.' : '내일 이 친구가 편지를 보낼지도 몰라요.') : ['팔을 살짝 흔든 것 같은데... 기분 탓일까요?', '모자가 바람에 기울었어요. 바로 씌워 줬어요.', '눈이 마주쳤어요. 씨익 웃네요!'][dayNo() % 3]]));
  }

  /* ---------- 눈 굴리기: 몸통을 놓고, 머리를 굴려서 올려요 ---------- */
  let roll = null; const ballGeo = new Kit().ball(1, SNOW, { n: 18, m: 13, ...S }); [[.5, .6, .6], [-.7, .2, .66], [.2, -.5, .82], [-.3, .9, -.2], [.8, -.1, -.55], [-.5, -.7, -.45]].forEach(([x, y, z]) => ballGeo.ball(.2, '#DDE9F8', { p: [x * .86, y * .86, z * .86], n: 8, m: 6, ...S }));
  const ballOf = () => { const g = ballGeo.build(); g.traverse((o) => { o.frustumCulled = false; }); scene.add(g); return g; };
  const dir = { x: 0, z: 1 }, MAXR = [1.1, .95], MINR = [.45, .25];
  function begin() {
    if (roll) return; roll = { at: 0, r: .2, ball: ballOf(), body: null, b: 0, last: { x: pos.x, z: pos.z } }; audio.step(false); tip(touchDevice ? '눈덩이를 밀며 돌아다니면 점점 커져요! 몸통이 될 만큼 커지면 놓아요' : '눈덩이를 밀며 걸으면 점점 커져요! 몸통이 될 만큼 커지면 스페이스로 놓아요', 5200);
  }
  const toss = (g) => { if (g) { scene.remove(g); g.traverse((o) => o.geometry && o.geometry.dispose()); } };
  function giveUp(text) { if (!roll) return; const p = roll.ball ? roll.ball.position : pos; bits.burst([p.x, .6, p.z], 26, [SNOW, '#DDE9F8'], { speed: 2.6, up: 2 }); toss(roll.ball); toss(roll.body); roll = null; if (text) { audio.nibble(); tip(text, 4200); } }
  const nearBody = () => roll && roll.body && Math.hypot(roll.body.position.x - pos.x, roll.body.position.z - pos.z) < roll.b + 1.7;
  function put() {
    if (!roll) return; if (roll.r < MINR[roll.at]) { audio.nibble(); tip(roll.at ? '머리가 너무 작아요. 조금 더 굴려 주세요' : '아직 작아요. 조금 더 굴려 주세요'); return; }
    if (!roll.at) { const g = roll.ball, r = roll.r; Object.assign(roll, { at: 1, b: r, body: g, ball: ballOf(), r: .18 }); g.position.y = r * .86; audio.knock(); bits.burst([g.position.x, .3, g.position.z], 20, [SNOW, '#DDE9F8'], { speed: 2 }); hop(.5); tip('몸통 완성! 이제 머리를 굴려요. 몸통의 3분의 2만 하면 딱 예뻐요', 5200); return; }
    if (!nearBody()) { audio.nibble(); tip('몸통 옆으로 머리를 굴려 와 주세요'); return; }
    const { ball, body, r, b } = roll, from = ball.position.clone(), to = body.position; roll.done = true; audio.pop();
    tween(.5, (t) => { ball.position.set(from.x + (to.x - from.x) * t, from.y + (b * 1.64 + r * .72 - from.y) * t + Math.sin(t * Math.PI) * .9, from.z + (to.z - from.z) * t); }).then(() => { audio.knock(); bits.burst([to.x, b * 2 + r, to.z], 26, [SNOW, '#CFE3F8', '#FFE27A'], { speed: 2.4 }); hop(.9, true); setTimeout(() => dressUp(b, r), 350); });
  }
  /* 꾸미기 창. 그냥 닫으면 half에서 다시 열 수 있어요 */
  const spec = { hat: 0, nose: 0, scarf: 0, arms: 0 }, NAMES = ['눈송송', '포실이', '하얀콩', '동글이', '겨울이', '데굴이', '뽀득이', '눈꽃이'];
  let draft = null;
  function dressUp(b, h) { draft = { b: Math.round(b * 100) / 100, h: Math.round(h * 100) / 100, t: NAMES[Math.floor(Math.random() * NAMES.length)], fit: fitOf(b, h) }; audio[draft.fit > 2 ? 'fanfare' : 'pick'](); panels.show('snowman'); }
  function page() {
    if (!draft) { panels.close(); return; } const pick = (name, key, list) => el('div', 'sm-row', el('span', 'lbl', name), el('div', 'sm-opts', list.map((t, i) => { const o = el('button', `sm-opt${spec[key] === i ? ' on' : ''}${key === 'scarf' ? ' dot' : ''}`, key === 'scarf' ? '' : t); o.type = 'button'; if (key === 'scarf') { o.style.background = t; o.setAttribute('aria-label', `목도리 색 ${i + 1}`); } o.setAttribute('aria-pressed', String(spec[key] === i)); o.addEventListener('click', () => { spec[key] = i; audio.pop(); page(); }); return o; })));
    const c = el('canvas', 'sm-pic'); c.width = 360; c.height = 400; drawMan(c.getContext('2d'), { ...draft, ...spec }, 360, 400); const name = el('input', 'sm-name'); name.maxLength = 6; name.value = draft.t; name.setAttribute('aria-label', '눈사람 이름'); name.addEventListener('input', () => { draft.t = name.value; });
    panels.fill(...head('눈사람 꾸미기', `${'★'.repeat(draft.fit)}${'☆'.repeat(3 - draft.fit)} ${PRAISE[draft.fit]}`), el('div', 'sm', c, el('div', 'sm-side', pick('모자', 'hat', HATS), pick('코', 'nose', NOSES), pick('팔', 'arms', ARMS), pick('목도리', 'scarf', SCARVES), el('label', 'sm-row', el('span', 'lbl', '이름'), name))), el('div', 'foot', btn('완성!', 'green', finish)));
  }
  function finish() {
    if (!draft) return; const t = [...String(draft.t).replace(/\s+/g, ' ').trim()].slice(0, 6).join('') || '눈송송', m = { b: draft.b, h: draft.h, ...spec, t, d: dayNo() }, fit = draft.fit; draft = null; panels.close(); giveUp(); jot((q) => { q.snow = m; }, true); men();
    const i = WHO.indexOf(save.who), [x, z] = W.men[i], first = !save.met[`snow:${dayNo()}`]; if (first || save.met[`snow:${dayNo()}`] < fit) save.met[`snow:${dayNo()}`] = fit; Object.keys(save.met).filter((q) => q.startsWith('snow:') && +q.slice(5) < dayNo() - 14).forEach((q) => { delete save.met[q]; }); save.met.snowmen = (save.met.snowmen || 0) + 1; touch();
    audio.fanfare(); bits.burst([x, 2.4, z], 60, confetti, { speed: 3.4, life: 1.8 }); scene_({ x, z: z + 1, far: true }, async () => { await new Promise((r) => setTimeout(r, 900)); await talk.say(`눈사람 ${t}`, [fit > 2 ? '안녕! 이렇게 멋진 몸은 처음이야!' : fit > 1 ? '안녕! 나 꽤 귀엽지?' : '안녕! 좀 어지럽지만... 마음에 들어!', first ? '눈사람 마당에서 지켜보고 있을게. 내일 편지함을 꼭 열어 봐!' : '눈사람 마당에서 지켜보고 있을게!']); });
  }
  panels.add('snowman', page);

  /* ---------- 북극여우 눈송 ---------- */
  let fox = null; const FIRST = ['어, 손님이다! 안녕, 나는 눈송이야. 북극에서 온 여우지.', '이 다리, 너희가 솔방울을 모아서 놓았다며? 덕분에 겨울 놀이터가 문을 열었어!', '여기서는 눈사람도 만들고, 저 언덕에서 눈썰매도 타고, 언 연못에서 낚시도 할 수 있어. 여긴 일 년 내내 눈이 오거든!', '추우면 모닥불에서 코코아 한 잔 마셔. 그건 공짜야!'];
  const CHAT = [['북극은 지금 밤이 아주 길어. 그래서 불빛이 그리워지면 종이섬을 생각해.'], ['눈썰매는 깃발 사이로 지나가면 빨라져. 나무만 조심해!'], ['얼음낚시는 꾹 누르면 바늘이 내려가고, 떼면 올라와. 참게는 줄을 싹둑 자르니까 피해!'], ['눈사람 머리는 몸통의 3분의 2! 내 꼬리를 걸고 말하는데, 그게 제일 예뻐.'], ['내 꼬리? 잘 때 이불로 써. 빌려줄 순 없어.'], ['여름에도 눈이 오냐고? 여기 눈은 종이라서 안 녹아. 비밀이야!'], ['뒤뚱네 얼음집 봤어? 저기 이글루는 걔가 쌓은 거래. 펭귄 솜씨가 보통이 아니야.']];
  async function foxTalk() {
    fox.hop(.6); let next = ''; await scene_({ x: (W.fox.x + pos.x) / 2, z: (W.fox.z + pos.z) / 2 }, async () => {
      const first = !save.met.fox; if (first) { await talk.say('fox', FIRST); save.met.fox = 1; touch(); }
      next = await talk.say('fox', [first ? '자, 뭐부터 해 볼래?' : ['왔구나! 오늘은 눈이 딱 좋아.', '뽀득뽀득! 네 발소리는 금방 알겠더라.', '어서 와! 손 시리지 않아?'][Math.floor(Math.random() * 3)]], [['sled', '눈썰매 탈래'], ['fish', '얼음낚시 할래'], ['man', '눈사람 만드는 법'], ['chat', '얘기하자'], ['bye', '둘러볼게']]);
      if (next === 'man') await talk.say('fox', ['눈사람 마당의 눈 더미에서 눈을 뭉쳐. 밀고 걸으면 눈덩이가 커져!', '몸통을 먼저 놓고, 머리를 굴려서 몸통 옆으로 가져오면 돼. 머리는 몸통의 3분의 2쯤이 제일 예뻐.', '다 만들면 여기 그대로 서 있어. 그리고 다음 날... 눈사람이 편지를 보낸대!']); if (next === 'chat') await talk.say('fox', CHAT[Math.floor(Math.random() * CHAT.length)]);
    }); if (next === 'sled') setTimeout(onSled, 80); if (next === 'fish') setTimeout(onFish, 80);
  }
  /* 모닥불 코코아: 하루 한 번은 몸이 따뜻해져서 걸음이 빨라져요 */
  function warm() { audio.puff(); snack('t-mocha'); if (save.met.cocoa === dayNo()) return; save.met.cocoa = dayNo(); save.boost = Math.max(save.boost, Date.now() + 180e3); touch(); setTimeout(() => tip('온몸이 따끈따끈! 3분 동안 걸음이 빨라져요', 3600), 2600); }

  /* 다리가 생기기 전: 바닷가의 낡은 팻말 */
  const hint = new Kit(); hint.cyl(.07, .09, 1.35, PAPER.bark, { p: [0, .55, 0], n: 7, ...K }).sheet([[-1.05, 0], [.8, 0], [.8, .5], [-1.05, .5], [-1.35, .25]], PAPER.kraft, { t: .08, p: [0, .72, .06], ...K }).sheet([[-.98, .06], [.74, .06], [.74, .44], [-.98, .44], [-1.22, .25]], '#FFF8E6', { t: .05, p: [0, .72, .12] }); const old = hint.build(); { const t = textPlane('눈 덮인 섬', 1.5, { w: 320, h: 100, size: 66, color: '#2F6FB0' }); t.position.set(-.16, .98, .17); old.add(t); } old.traverse((o) => { o.frustumCulled = false; }); const HINT = { x: span.r + 1.1, z: span.z - 1.5 }; old.position.set(HINT.x, 0, HINT.z); scene.add(old);

  const act = { h: 2.2, r: 9, get x() { return pos.x; }, get z() { return pos.z; }, get label() { return !roll.at ? (roll.r < MINR[0] ? '눈덩이 굴리는 중' : '몸통 놓기') : nearBody() ? '머리 올리기' : roll.r < MINR[1] ? '머리 굴리는 중' : '머리를 몸통 옆으로'; }, run: put };
  const spots = [
    { ...W.sled, h: 2.2, r: 1.9, label: '눈썰매 타기', on: () => open && !roll, run: () => onSled() }, ...W.holes.map(([x, z]) => ({ x, z: z + .55, h: 1.5, r: 1.35, label: '얼음낚시 하기', on: () => open && !roll, run: () => onFish() })),
    { x: W.yard.x, z: W.yard.z + .5, h: 1.6, r: 1.7, label: '눈사람 만들기', on: () => open && !roll, run: begin }, { x: W.fire.x, z: W.fire.z + .5, h: 2.1, r: 1.7, label: '코코아 마시기', on: () => open && !roll, run: warm }, { x: W.igloo.x, z: W.igloo.z + 1.9, h: 2.2, r: 1.2, weak: true, label: '이글루 들여다보기', on: () => open && !roll, run() { audio.knock(); tip(['안이 생각보다 따뜻해요. 생선 냄새가 조금 나요', '"뒤뚱 건축사무소"라고 적힌 쪽지가 있어요', '똑똑! ...메아리가 대답했어요'][Math.floor(Math.random() * 3)]); } },
    { x: W.fox.x, z: W.fox.z, h: 2.3, r: 2.1, label: '눈송에게 말 걸기', on: () => open && !roll, run: foxTalk }, half, ...snowSpots,
    { x: HINT.x, z: HINT.z + .3, h: 1.6, r: 1.3, weak: true, label: '낡은 팻말 읽기', on: () => !founded(), run: () => scene_({ x: HINT.x, z: HINT.z }, async () => { if (await talk.say('낡은 팻말', ['“저 건너 눈 덮인 섬. 일 년 내내 눈이 내려요.”', '다리를 놓으면 건너갈 수 있을 것 같아요.'], [['plan', '다리 놓기 알아보기'], ['no', '다음에']]) === 'plan') setTimeout(onPlan, 80); }) }
  ];
  return {
    spots, men, giveUp, span, get rolling() { return !!roll && !roll.done; }, get act() { return roll && !roll.done ? act : null; }, solids: () => (open ? [...solids, ...(roll && roll.body ? [{ x: roll.body.position.x, z: roll.body.position.z, r: roll.b * .8 }] : []), { x: W.fox.x, z: W.fox.z, r: .36 }, ...WHO.flatMap((w, i) => (shown.get(w) && shown.get(w).g ? [{ x: W.men[i][0], z: W.men[i][1], r: .8 }] : []))] : []),
    icy: (x, z) => open && x < -45 && onIce(x, z), slow: () => (roll && !roll.done ? 1 - roll.r * .28 : 1), here: () => pos.x < -46 && open,
    arrive() { fox = new Sticker('fox', foxArt()); cast.push(fox); scene.add(fox.root); fox.root.position.set(W.fox.x, 0, W.fox.z); men(); },
    set(on) { if (on === open) return false; open = on; return true; }, get open() { return open; },
    /* sky: 열기구로 올라간 만큼 (0~1). 높이 올라가면 먼 산을 바다 밑으로 내려요 */
    update(dt, clock, outside, weatherSnow, sky_ = 0) {
      back.position.y = -26 * sky_;
      old.visible = !founded(); if (!outside) { snow.mesh.visible = false; if (roll && !roll.done) giveUp(); return; }
      const close = pos.x < -24 || sky_ > 0; group.visible = glow.visible = close; if (fox) fox.root.visible = close; if (!close) { snow.mesh.visible = false; if (roll) giveUp(); return; }
      flames.forEach((g, i) => { g.scale.set(1 + Math.sin(clock * 9 + i * 2) * .1, 1 + Math.sin(clock * 12 + i * 1.6) * .18, 1); }); glow.material.opacity = .55 + Math.sin(clock * 8) * .07;
      const a = Math.max(0, Math.min(1, (-43 - pos.x) / 7)); snow.mesh.visible = a > 0 && !weatherSnow; if (snow.mesh.visible) { snow.mesh.material.opacity = .9 * a; snow.update(dt, clock, pos); }
      if (fox) { const d = Math.hypot(pos.x - W.fox.x, pos.z - W.fox.z); fox.lookX = d < 3.4 ? Math.max(-1, Math.min(1, (pos.x - W.fox.x) / 2.4)) * .4 : 0; if (talk.open && document.getElementById('talkName').textContent === '눈송' && document.getElementById('talkNext').hidden) fox.talking = .12; if (Math.random() < dt * .05) fox.hop(.4); fox.update(dt, 0, 0, clock); }
      if (!roll || roll.done) return; if (!inWest(pos.x, pos.z)) { giveUp('눈덩이가 부서졌어요. 눈사람은 겨울 섬 눈밭에서 만들어요'); return; }
      const v = Math.hypot(vel.x, vel.z); if (v > .6) { const q = Math.min(1, dt * 9); dir.x += (vel.x / v - dir.x) * q; dir.z += (vel.z / v - dir.z) * q; } const dl = Math.hypot(dir.x, dir.z) || 1, dx = dir.x / dl, dz = dir.z / dl, moved = Math.hypot(pos.x - roll.last.x, pos.z - roll.last.z); roll.last.x = pos.x; roll.last.z = pos.z;
      if (moved > .001 && moved < 1.2) { if (!onIce(pos.x, pos.z)) roll.r = Math.min(MAXR[roll.at], roll.r + moved * (roll.at ? .017 : .021)); const axis = new THREE.Vector3(dz, 0, -dx); roll.ball.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(axis, moved / roll.r)); if (Math.random() < .3) bits.add([pos.x + dx * .6, .15, pos.z + dz * .6], [(Math.random() - .5) * .8, .8, (Math.random() - .5) * .8], SNOW, { life: .5, size: .6 }); }
      const off = roll.r + .42; roll.ball.position.set(pos.x + dx * off, roll.r * .92, pos.z + dz * off); roll.ball.scale.setScalar(roll.r);
      if (roll.r >= MAXR[roll.at] && !roll.full) { roll.full = 1; tip(roll.at ? '머리가 이만하면 충분해요!' : '더는 못 밀겠어요! 여기에 놓을까요?'); } if (!roll.at) roll.full = roll.r >= MAXR[0] ? 1 : 0; else if (roll.r < MAXR[1]) roll.full = 0;
    }
  };
}

/* ---------- 눈사람을 종이 그림으로 (꾸미기 창, 신문) ---------- */
/* 눈사람이 보낸 편지에 붙는 얼굴 (notebook.js의 face가 가운데를 잘라 써요) */
export function snowFace() { const c = document.createElement('canvas'); c.width = 400; c.height = 480; const g = c.getContext('2d'); g.translate(45, 105); drawMan(g, { b: .8, h: .56, hat: 1, nose: 0, scarf: 0, arms: 1, t: '' }, 310, 310); return { src: c }; }
export function drawMan(g, m, w, h) {
  const b = m.b, q = m.h, U = Math.min(w / 3.9, h / (b * 1.7 + q * 1.8 + 1.4)), X = w / 2, G = h - U * .28, by = G - b * U * .9, hy = by - (b * .8 + q * .74) * U, R = (r) => r * U, ball = (x, y, r) => { const d = g.createRadialGradient(x - r * .3, y - r * .4, r * .2, x, y, r); d.addColorStop(0, '#FFFFFF'); d.addColorStop(.7, '#F4F8FE'); d.addColorStop(1, '#CFDFF3'); g.fillStyle = d; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = '#8FA9CC'; g.lineWidth = 3; g.stroke(); }, c = SCARVES[m.scarf] || SCARVES[0];
  g.fillStyle = '#E3EDFA'; g.beginPath(); g.ellipse(X, G, R(b) * 1.5, U * .24, 0, 0, 7); g.fill(); g.lineCap = 'round'; g.lineJoin = 'round';
  const up = m.arms === 2 ? 1 : .36; [-1, 1].forEach((s) => { const x = X + s * (R(b) * 1.55 + U * .1), y = by - R(b) * (.3 + up * .9); g.strokeStyle = '#8A6440'; g.lineWidth = U * .1; g.beginPath(); g.moveTo(X + s * R(b) * .7, by - R(b) * .3); g.lineTo(x, y); g.stroke(); if (m.arms === 1) { g.fillStyle = c; g.beginPath(); g.arc(x, y, U * .17, 0, 7); g.fill(); } else { g.lineWidth = U * .06; g.beginPath(); g.moveTo(x - s * U * .2, y + U * .1); g.lineTo(x - s * U * .1, y - U * .2); g.stroke(); } });
  ball(X, by, R(b)); [-.25, .12].forEach((y) => { g.fillStyle = [PAPER.blue, '#3B2A1E', PAPER.green][m.nose]; g.beginPath(); g.arc(X, by + R(b) * y, U * .07, 0, 7); g.fill(); }); ball(X, hy, R(q));
  const r = R(q); [-1, 1].forEach((s) => { g.fillStyle = '#F9BFD1'; g.beginPath(); g.ellipse(X + s * r * .56, hy + r * .2, r * .16, r * .1, 0, 0, 7); g.fill(); g.fillStyle = '#3B2A1E'; g.beginPath(); g.arc(X + s * r * .34, hy - r * .12, r * .11, 0, 7); g.fill(); }); [-.34, -.12, .12, .34].forEach((x) => { g.beginPath(); g.arc(X + x * r, hy + r * (.5 - Math.abs(x) * .4), r * .05, 0, 7); g.fill(); });
  if (m.nose === 0) { g.fillStyle = PAPER.orange; g.beginPath(); g.moveTo(X - r * .06, hy - r * .06); g.lineTo(X + r * .72, hy + r * .12); g.lineTo(X - r * .06, hy + r * .2); g.fill(); } else { g.fillStyle = m.nose === 1 ? '#8C5E3C' : PAPER.red; g.beginPath(); g.ellipse(X, hy + r * .08, r * .15, r * (m.nose === 1 ? .2 : .15), 0, 0, 7); g.fill(); if (m.nose === 1) { g.strokeStyle = '#D9AC73'; g.lineWidth = 2; [-.06, .04, .14].forEach((y) => { g.beginPath(); g.arc(X, hy + r * y, r * .1, .3, 2.8); g.stroke(); }); } }
  g.strokeStyle = c; g.lineWidth = r * .34; g.beginPath(); g.ellipse(X, hy + r * .74, r * .7, r * .2, 0, .15, Math.PI - .15); g.stroke(); g.fillStyle = c; g.fillRect(X + r * .3, hy + r * .84, r * .34, r * .85); g.fillStyle = SNOW; g.fillRect(X + r * .3, hy + r * 1.5, r * .34, r * .1);
  const T = hy - r * .84; if (m.hat === 0) { g.fillStyle = PAPER.navy; g.fillRect(X - r * 1.02, T - r * .06, r * 2.04, r * .16); g.fillRect(X - r * .62, T - r * .95, r * 1.24, r * .95); g.fillStyle = c; g.fillRect(X - r * .62, T - r * .26, r * 1.24, r * .2); } else if (m.hat === 1) { g.fillStyle = '#8FB2DC'; g.beginPath(); g.moveTo(X - r * .74, T + r * .16); g.lineTo(X - r * .46, T - r * .8); g.lineTo(X + r * .56, T - r * .76); g.lineTo(X + r * .74, T + r * .16); g.fill(); g.strokeStyle = '#6F8FBB'; g.lineWidth = 4; g.stroke(); } else if (m.hat === 2) { g.fillStyle = c; g.beginPath(); g.arc(X, T + r * .16, r * .78, Math.PI, 0); g.fill(); g.fillStyle = '#FFFFFF'; g.strokeStyle = '#C5D4E8'; g.lineWidth = 2; g.beginPath(); g.roundRect(X - r * .86, T + r * .02, r * 1.72, r * .28, r * .14); g.fill(); g.stroke(); g.beginPath(); g.arc(X, T - r * .7, r * .22, 0, 7); g.fill(); g.stroke(); } else { g.fillStyle = '#FFD84D'; g.beginPath(); starPts(r * .62, .5).forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](X + x, T - r * .42 - y)); g.closePath(); g.fill(); g.strokeStyle = '#E0A93C'; g.lineWidth = 3; g.stroke(); }
}
