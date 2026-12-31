/* 집 모양: 종이집과 이층집에 입히는 디자인(벽돌집, 통나무집, 버섯집, 등대집, 한옥, 과자집, 동화 성), 지붕 무늬, 바깥 장식.
   발치가 0이고 앞은 +z예요. 이름과 값은 data.js의 HOME.style · HOME.tile · HOME.ex 순서와 같아요.
   모양마다 장식을 달 자리를 돌려줘요: { f 앞벽 z, door [x, 폭, 높이, z], win [[x, y, 폭, 높이, z, 돌린 각]], eave [y, z, 반 폭], top [x, y, z], side [왼쪽 끝 x, 높이] } */
import * as THREE from 'three';
import { rect, arch, circle, starPts, seeded } from '../../js/paper.js';
import { PAPER } from '../../js/config.js';
import { body, windowPane, bulbLine } from '../../js/world.js';
import { ROOF_SNOW } from './season.js';
import { heart } from './furniture.js';

const HALF = Math.PI / 2, TAU = Math.PI * 2, SNOW = '#FFFDF6', STONE = '#C8CCDA', OAK = '#C98A4B', WOOD = '#D9AC73', INK = '#3B2A1E';
const C = { bucket: 'crayon' }, K = { bucket: 'kraft' };
const mix = (a, b, q) => `#${new THREE.Color(a).lerp(new THREE.Color(b), q).getHexString()}`;
const dim = (c, q) => `#${new THREE.Color(c).multiplyScalar(q).getHexString()}`;

/* ---------- 지붕 무늬: 지붕 한 면을 가로 x, 용마루에서 처마까지 0 → -len 으로 봐요 ---------- */
const spread = (W, len, dx, dy, fn) => { for (let j = 0, y = -dy * .62; y > -len + .16; j++, y -= dy) for (let x = -W / 2 + .26 + (j % 2) * dx / 2; x < W / 2 - .16; x += dx) fn(x, y, j); };
const TILE = [
  null,
  (k, W, len, c) => spread(W, len, .5, .4, (x, y) => k.sheet(circle(.1, 12), mix(c, SNOW, .85), { t: .03, p: [x, y, .095], wobble: 0 })),
  (k, W, len, c) => { const n = Math.round(W / .52); for (let i = 0; i < n; i++) k.sheet(rect(.22, len - .04, 0, -len + .02), mix(c, SNOW, .75), { t: .03, p: [-W / 2 + (i + .5) * W / n, 0, .085], wobble: 0 }); },
  (k, W, len, c) => { const n = Math.round(W / .36), r = W / n / 2, half = [[r, .2], [-r, .2], ...Array.from({ length: 9 }, (_, i) => [-Math.cos(i / 8 * Math.PI) * r, -Math.sin(i / 8 * Math.PI) * r])]; for (let j = 0, y = -len + r + .02; y < -.12; j++, y += .26) for (let i = 0; i < n - (j % 2); i++) k.sheet(half, [mix(c, SNOW, .2), dim(c, .9)][j % 2], { t: .03, p: [-W / 2 + r + i * r * 2 + (j % 2) * r, y, .1 + j * .012], wobble: 0 }); },
  (k, W, len) => spread(W, len, .62, .48, (x, y, j) => k.sheet(starPts(.16), j % 2 ? SNOW : '#FFE27A', { t: .03, p: [x, y, .095], wobble: 0 })),
  (k, W, len) => spread(W, len, .58, .46, (x, y, j) => k.sheet(heart(.15), j % 2 ? SNOW : '#F9A8C0', { t: .03, p: [x, y, .095], wobble: 0 })),
  (k, W, len, c) => { const a = mix(c, SNOW, .45), b = mix(c, SNOW, .85), n = Math.round(W / .5), m = Math.round(len / .5), xs = Array.from({ length: n }, (_, i) => -W / 2 + (i + .5) * W / n), ys = Array.from({ length: m }, (_, j) => -(j + .5) * len / m); xs.forEach((x) => k.sheet(rect(.24, len - .04, 0, -len + .02), a, { t: .02, p: [x, 0, .085], wobble: 0 })); ys.forEach((y) => { k.sheet(rect(W - .04, .22, 0, -.11), a, { t: .02, p: [0, y, .087], wobble: 0 }); xs.forEach((x) => k.sheet(rect(.24, .22, 0, -.11), b, { t: .02, p: [x, y, .1], wobble: 0 })); }); }
];
/* 박공지붕 집 한 채. 처마 끝 자리를 돌려줘요 */
function gable(k, c, o) {
  const { w, d, h, rh, over = .3 } = o, a = Math.atan2(rh, d / 2), len = Math.hypot(rh, d / 2) + over, W = w + over * 1.6;
  body(k, { wall: c.wall, side: c.side, roof: c.roof, snow: ROOF_SNOW, over, tapes: false, ...o });
  if (TILE[c.tile]) [0, Math.PI].forEach((turn) => { k.push([0, h + rh + .1, 0], [0, turn, 0]).push([0, 0, 0], [a - HALF, 0, 0]); TILE[c.tile](k, W, len, o.roof || c.roof); k.pop().pop(); });
  return [h + rh + .1 - Math.sin(a) * len, Math.cos(a) * len, W / 2];
}
const knob = (k, x, y, z) => k.ball(.05, PAPER.yellow, { p: [x, y, z], n: 6, m: 5 });
/* 이층집 발코니 */
function balcony(k, y2, f, roof, door, wood = WOOD) {
  k.sheet(arch(.72, 1.08), '#BFE3F7', { t: .08, p: [0, y2 + .1, f] }).box(.05, .96, .04, door, { p: [0, y2 + .6, f + .06] });
  k.box(1.7, .1, .56, wood, { p: [0, y2 + .06, f + .3], ...K }).box(1.74, .07, .07, SNOW, { p: [0, y2 + .56, f + .54] });
  [-1, 1].forEach((q) => k.box(.07, .07, .5, SNOW, { p: [q * .84, y2 + .56, f + .3] })); for (let i = 0; i < 7; i++) k.box(.06, .46, .05, SNOW, { p: [-.81 + i * .27, y2 + .32, f + .54] });
  for (let i = 0; i < 6; i++) k.sheet([[-.13, 0], [.13, 0], [.13, -.18], [0, -.29], [-.13, -.18]], i % 2 ? SNOW : roof, { t: .05, p: [-.65 + i * .26, y2 + .01, f + .58], wobble: 0 });
}
const chimney = (k, x, y, z, s, c = '#C97B6B') => k.box(.42 * s, .75 * s, .42 * s, c, { p: [x, y, z], ...C }).box(.5 * s, .1, .5 * s, SNOW, { p: [x, y + .4 * s, z] });

/* ---------- 0 종이집 ---------- */
function paper(k, c, lv) {
  if (lv === 1) {
    const eave = gable(k, c, { w: 3.3, d: 2.3, h: 1.75, rh: 1.2, over: .28, tapes: true });
    k.sheet(arch(.85, 1.3), c.door, { p: [-.6, .02, 1.17] }); knob(k, -.33, .62, 1.25); windowPane(k, .85, .7, [.8, .95, 1.17], { bar: c.door }); chimney(k, 1, 2.65, -.3, 1);
    return { f: 1.17, door: [-.6, .85, 1.3], win: [[.8, .95, .85, .7]], eave, top: [-1, 3.1, 0], side: [-1.65, 1.6] };
  }
  /* 이층집: 텐트나 종이집보다 훨씬 넓고 높아요. 2층에는 문이 달린 발코니가 있어요 */
  const f = 1.37, y2 = 1.72, eave = gable(k, c, { w: 4, d: 2.7, h: 3.2, rh: 1.4, tapes: true });
  k.box(4.16, .15, 2.86, c.door, { p: [0, y2, 0], ...C });
  k.sheet(arch(.95, 1.36), c.door, { p: [0, .02, f] }); knob(k, .3, .66, f + .08);
  [-1.3, 1.3].forEach((x) => { windowPane(k, .82, .72, [x, .95, f], { bar: c.door }); windowPane(k, .74, .72, [x, 2.5, f], { bar: c.door }); });
  balcony(k, y2, f, c.roof, c.door); windowPane(k, .5, .5, [0, 3.62, f - .02], { round: true, bar: c.door }); chimney(k, 1.3, 4.35, -.4, 1.2);
  return { f, door: [0, .95, 1.36], win: [[-1.3, .95, .82, .72], [1.3, .95, .82, .72], [-1.3, 2.5, .74, .72], [1.3, 2.5, .74, .72]], eave, top: [-1.2, 4.75, 0], side: [-2, 3] };
}

/* ---------- 1 벽돌집: 벽 색이 벽돌에 은은하게 섞여요 ---------- */
function brick(k, c, lv) {
  const S = lv === 1 ? { w: 3.3, d: 2.3, h: 1.75, rh: 1.2 } : { w: 4, d: 2.7, h: 3.2, rh: 1.4 }, base = mix(c.wall, '#B5523C', .7), tones = [mix(base, SNOW, .16), dim(base, .8), mix(base, '#F2A33C', .16)], { w, d, h, rh } = S, f = d / 2 + .04, rnd = seeded(9 + lv);
  const eave = gable(k, c, { ...S, over: .3, wall: base, side: dim(base, .92) }), door = lv === 1 ? -.6 : 0, wins = lv === 1 ? [[.8, .98, .8, .72]] : [[-1.3, .98, .78, .74], [1.3, .98, .78, .74], [-1.3, 2.5, .7, .74], [1.3, 2.5, .7, .74]];
  for (let j = 0, y = .13; y < h - .06; j++, y += .19) for (let x = -w / 2 + .2 + (j % 2) * .19; x < w / 2 - .12; x += .38) { if (rnd() < .62) k.box(.33, .145, .04, tones[Math.floor(rnd() * 3)], { p: [x, y, d / 2 + .012], ...C }); if (rnd() < .3) k.box(.33, .145, .04, tones[Math.floor(rnd() * 3)], { p: [-x, y, -d / 2 - .012], ...C }); }
  [-1, 1].forEach((q) => { for (let j = 0, y = .13; y < h - .06; j++, y += .19) for (let z = -d / 2 + .2 + (j % 2) * .19; z < d / 2 - .1; z += .38) if (rnd() < .55) k.box(.04, .145, .33, tones[Math.floor(rnd() * 3)], { p: [q * (w / 2 + .012), y, z], ...C }); });
  /* 모서리 돌, 돌로 두른 문, 덧창 */
  [-1, 1].forEach((q) => { for (let y = .14, i = 0; y < h; y += .3, i++) k.box(i % 2 ? .2 : .3, .25, .1, '#EFE6D6', { p: [q * (w / 2 - (i % 2 ? .06 : .1)), y, d / 2 + .03] }); });
  k.sheet(arch(1.16, 1.5), '#EFE6D6', { t: .1, p: [door, 0, f] }).sheet(arch(.86, 1.3), c.door, { p: [door, .02, f + .07] }); knob(k, door + .27, .62, f + .15); k.box(1.2, .12, .4, '#EFE6D6', { p: [door, .06, f + .24] });
  wins.forEach(([x, y, a, b]) => { windowPane(k, a, b, [x, y, f + .02], { bar: SNOW }); [-1, 1].forEach((q) => { k.sheet(rect(.26, b + .16, 0, -b / 2 - .08), c.door, { t: .06, p: [x + q * (a / 2 + .24), y, f + .03], ...C }); [-.2, 0, .2].forEach((e) => k.box(.18, .03, .03, dim(c.door, .8), { p: [x + q * (a / 2 + .24), y + e, f + .07] })); }); });
  if (lv === 2) { k.box(w + .14, .14, d + .14, '#EFE6D6', { p: [0, 1.74, 0] }); balcony(k, 1.74, f, c.roof, c.door, '#EFE6D6'); windowPane(k, .5, .5, [0, 3.66, d / 2], { round: true, bar: SNOW }); }
  chimney(k, w / 2 - .62, h + rh - .25, -.3, 1.25, base); [-.2, .05].forEach((e) => k.box(.56, .05, .56, tones[1], { p: [w / 2 - .62, h + rh - .25 + e, -.3] }));
  return { f, door: [door, 1.16, 1.5, f + .06], win: wins, eave, top: [-w / 2 + .65, h + rh + .15, 0], side: [-w / 2, h - .1] };
}

/* ---------- 2 통나무집 ---------- */
function cabin(k, c, lv) {
  const S = lv === 1 ? { w: 3, d: 2, h: 1.72, rh: 1.25 } : { w: 3.7, d: 2.4, h: 3.1, rh: 1.4 }, { w, d, h, rh } = S, wood = mix('#B07A45', c.wall, .26), dark = dim(wood, .82), end = mix(wood, '#FFF1D0', .62), R = .14, f = d / 2 + R, door = lv === 1 ? -.55 : 0;
  const eave = gable(k, c, { ...S, over: .42, wall: dark, side: mix(wood, dark, .4) }), wins = lv === 1 ? [[.78, .98, .74, .62]] : [[-1.2, .98, .72, .62], [1.2, .98, .72, .62], [-1.2, 2.45, .66, .6], [1.2, 2.45, .66, .6]];
  for (let y = R, i = 0; y < h; y += R * 1.94, i++) {
    [1, -1].forEach((q) => { k.cyl(R, R, w + .44, i % 2 ? wood : mix(wood, '#8C5E3C', .16), { p: [0, y, q * d / 2], r: [0, 0, HALF], n: 9, ...K }); [-1, 1].forEach((e) => k.cyl(R * .72, R * .72, .03, end, { p: [e * (w / 2 + .23), y, q * d / 2], r: [0, 0, HALF], n: 9 })); });
    if (y + R < h) [1, -1].forEach((q) => { k.cyl(R, R, d + .44, i % 2 ? mix(wood, '#8C5E3C', .16) : wood, { p: [q * w / 2, y + R * .97, 0], r: [HALF, 0, 0], n: 9, ...K }); k.cyl(R * .72, R * .72, .03, end, { p: [q * w / 2, y + R * .97, d / 2 + .23], r: [HALF, 0, 0], n: 9 }); });
  }
  /* 널빤지 문과 창문 */
  k.sheet(rect(1.02, 1.42), dark, { t: .1, p: [door, 0, f + .02], ...K }).sheet(rect(.84, 1.3), c.door, { t: .1, p: [door, .02, f + .06], ...C }); [-.21, 0, .21].forEach((x) => k.box(.02, 1.24, .02, dim(c.door, .75), { p: [door + x, .66, f + .115] })); [.34, .98].forEach((y) => k.box(.74, .09, .03, dim(c.door, .82), { p: [door, y, f + .12] })); knob(k, door + .3, .66, f + .14);
  wins.forEach(([x, y, a, b]) => { k.sheet(rect(a + .3, b + .3, 0, -b / 2 - .15), dark, { t: .08, p: [x, y, f + .02], ...K }); windowPane(k, a, b, [x, y, f + .06], { bar: dark }); });
  /* 문 앞 지붕과 기둥, 돌 굴뚝, 장작더미 */
  const py = lv === 1 ? 1.5 : 1.62, pw = .74; [-1, 1].forEach((q) => k.cyl(.07, .08, py, wood, { p: [door + q * pw, py / 2, f + .52], n: 8, ...K })); k.push([door, py + .22, f - .04], [.42, 0, 0]).sheet(rect(pw * 2 + .36, .8, 0, 0), c.roof, { t: .1, r: [HALF, 0, 0], ...C }).pop(); k.box(pw * 2 + .4, .1, .74, wood, { p: [door, .05, f + .32], ...K });
  if (lv === 2) { k.box(w + .5, .16, d + .5, dark, { p: [0, 1.76, 0], ...K }); windowPane(k, .6, .6, [0, 2.45, f + .06], { round: true, bar: dark }); windowPane(k, .5, .5, [0, 3.55, d / 2 + .02], { round: true, bar: dark }); }
  const cx = w / 2 - .55, cy = h + rh, r = seeded(4); k.box(.56, 1.2, .56, '#A8ADC0', { p: [cx, cy - .35, -.35], ...C }); for (let i = 0; i < 12; i++) k.ball(.13, ['#C8CCDA', '#8E94A8', '#B4B9CB'][i % 3], { p: [cx + (r() - .5) * .42, cy - .75 + r() * 1, -.07], s: [1, .75, .5], n: 7, m: 5 }); k.box(.66, .1, .66, '#8E94A8', { p: [cx, cy + .28, -.35] });
  [[0, 0], [.24, 0], [.12, .2]].forEach(([x, y]) => k.cyl(.12, .12, .5, wood, { p: [w / 2 - .3 + x - .1, .12 + y, f + .3], r: [HALF, 0, 0], n: 9, ...K }).cyl(.09, .09, .02, end, { p: [w / 2 - .3 + x - .1, .12 + y, f + .56], r: [HALF, 0, 0], n: 9 }));
  return { f: f + .04, door: [door, 1.02, 1.36, f + .06], win: wins, eave, top: [-w / 2 + .5, h + rh + .15, 0], side: [-w / 2 - .1, h - .1], porch: [py - .06, f + .72, pw * 2 + .3] };
}

/* ---------- 3 버섯집 ---------- */
const cap = (k, c, x, y, z, r, s) => {
  k.solid(new THREE.SphereGeometry(r, 30, 12, 0, TAU, 0, HALF), c.roof, { p: [x, y, z], s: [1, s, 1], ...C }).cyl(r * .99, r * .74, r * .13, mix(c.roof, SNOW, .82), { p: [x, y - r * .065, z], n: 30 });
  const shape = [null, null, null, null, starPts(1), heart(.95), null][c.tile] || circle(.86, 14), n = r > 1.3 ? [[0, .06, .26], [1.05, .6, .2], [2.1, .62, .25], [3.14, .6, .22], [4.2, .62, .26], [5.25, .6, .2], [.5, 1.08, .19], [1.55, 1.1, .24], [2.6, 1.08, .19], [3.7, 1.1, .22], [4.7, 1.08, .2], [5.8, 1.1, .24]] : [[0, .05, .17], [.2, .75, .17], [1.5, .8, .14], [2.8, .75, .16], [4.1, .8, .14], [5.3, .8, .17]];
  /* 갓에 붙인 점: 지붕 무늬가 별이나 하트면 점도 그 모양이에요 */
  n.forEach(([a, b, q]) => { const v = new THREE.Vector3(Math.sin(a) * Math.sin(b), Math.cos(b) * s, Math.cos(a) * Math.sin(b)), nn = new THREE.Vector3(v.x, v.y / s / s, v.z).normalize(); k.sheet(shape.map(([u, w]) => [u * q, w * q]), SNOW, { t: .07, p: [x + v.x * r + nn.x * .02, y + v.y * r + nn.y * .02, z + v.z * r + nn.z * .02], r: [-Math.asin(nn.y), Math.atan2(nn.x, nn.z), 0], wobble: 0 }); });
};
/* 둥근 벽에 붙이기: 각도 a 쪽 벽의 자리와 돌린 각 */
const around = (cx, cz, r, a) => [cx + Math.sin(a) * r, cz + Math.cos(a) * r];
function mushroom(k, c, lv) {
  const stem = mix(c.wall, '#FFF6E4', .3), frame = c.door, F = (o) => ({ ...C, n: 22, ...o });
  if (lv === 1) {
    k.cyl(1.12, 1.3, 1.75, stem, F({ p: [0, .87, 0] })).ball(1.36, dim(stem, .97), { p: [0, .1, 0], s: [1, .34, 1], n: 22, m: 8, ...C }); cap(k, c, 0, 1.62, 0, 1.98, .84);
    k.sheet(arch(1, 1.32), SNOW, { t: .12, p: [-.32, 0, 1.24] }).sheet(arch(.82, 1.2), frame, { t: .12, p: [-.32, .02, 1.3] }); knob(k, -.04, .58, 1.39); k.sheet(circle(.13, 12), '#FFE27A', { t: .04, p: [-.32, .88, 1.37], bucket: 'glow' });
    const [wx, wz] = around(0, 0, 1.24, .78); windowPane(k, .56, .56, [wx, .98, wz], { round: true, bar: frame, r: [0, .78, 0] }); windowPane(k, .5, .5, [0, 2.54, 1.69], { round: true, bar: frame, r: [-.65, 0, 0] });
    k.cyl(.13, .15, .6, '#C97B6B', { p: [.85, 3.05, -.3], n: 10 }).solid(new THREE.ConeGeometry(.26, .24, 12), frame, { p: [.85, 3.46, -.3], ...C });
    [[-1.35, .7, .2], [1.35, .55, .16]].forEach(([x, z, s]) => k.cyl(s * .5, s * .6, s * 1.6, '#FFF1D8', { p: [x, s * .8, z], n: 8 }).ball(s * 1.3, c.roof, { p: [x, s * 1.6, z], s: [1, .7, 1], n: 10, m: 7, ...C }));
    return { f: 1.3, door: [-.32, 1, 1.32, 1.3], win: [[wx, .98, .56, .5, wz, .78]], eave: [1.5, 1.86, 1.3], top: [0, 3.35, 0], side: [-1.12, 1.4], round: 1 };
  }
  /* 이층: 키 큰 버섯과 옆에 붙은 아기 버섯 */
  const X = -.42; k.cyl(1.12, 1.36, 3.1, stem, F({ p: [X, 1.55, 0] })).ball(1.42, dim(stem, .97), { p: [X, .1, 0], s: [1, .32, 1], n: 22, m: 8, ...C }); cap(k, c, X, 3, 0, 2.02, .86);
  k.cyl(1.36, 1.4, .1, WOOD, { p: [X, 1.72, .12], n: 24, ...K }); for (let i = 0; i < 9; i++) { const a = -1.2 + i * .3, [x, z] = around(X, .12, 1.36, a); k.cyl(.03, .03, .4, SNOW, { p: [x, 1.95, z], n: 6 }); if (i < 8) { const [x2, z2] = around(X, .12, 1.36, a + .3); k.stick([x, 2.15, z], [x2, 2.15, z2], .035, SNOW); } }
  k.sheet(arch(1.06, 1.42), SNOW, { t: .12, p: [X, 0, 1.3] }).sheet(arch(.88, 1.3), frame, { t: .12, p: [X, .02, 1.36] }); knob(k, X + .3, .62, 1.45); k.sheet(circle(.14, 12), '#FFE27A', { t: .04, p: [X, .95, 1.43], bucket: 'glow' });
  windowPane(k, .66, .66, [X, 2.42, 1.2], { round: true, bar: frame }); const [ax, az] = around(X, 0, 1.18, -.85); windowPane(k, .5, .5, [ax, 2.42, az], { round: true, bar: frame, r: [0, -.85, 0] }); windowPane(k, .5, .5, [X, 3.96, 1.72], { round: true, bar: frame, r: [-.64, 0, 0] });
  k.cyl(.52, .62, 1.15, stem, F({ p: [1.4, .57, .42] })); cap(k, c, 1.4, 1.08, .42, .92, .85); windowPane(k, .46, .46, [1.4, .62, 1.02], { round: true, bar: frame });
  k.cyl(.14, .16, .7, '#C97B6B', { p: [X + .8, 4.6, -.35], n: 10 }).solid(new THREE.ConeGeometry(.28, .26, 12), frame, { p: [X + .8, 5.07, -.35], ...C });
  return { f: 1.36, door: [X, 1.06, 1.42, 1.36], win: [[X, 2.42, .66, .6, 1.2], [1.4, .62, .46, .42, 1.02]], eave: [2.86, 1.9, 1.35, X], top: [X, 4.8, 0], side: [X - 1.2, 2.6], round: 1 };
}

/* ---------- 4 등대집 ---------- */
function lighthouse(k, c, lv) {
  const X = lv === 1 ? -.72 : -.95, H = lv === 1 ? 2.7 : 3.9, r0 = lv === 1 ? .86 : .98, r1 = lv === 1 ? .6 : .66, n = lv === 1 ? 5 : 6, R = (q) => r0 + (r1 - r0) * q, w = lv === 1 ? 1.75 : 2.15, d = lv === 1 ? 1.6 : 1.9, cx = lv === 1 ? .82 : 1, h = lv === 1 ? 1.15 : 1.5, rh = lv === 1 ? .75 : .85, z0 = .1;
  k.push([cx, 0, z0 - .1]); const e = gable(k, c, { w, d, h, rh, over: .22 }); const f = d / 2 + .02; windowPane(k, .7, .6, [.12, .68, f], { bar: c.door }); if (lv === 2) windowPane(k, .4, .4, [.12, 1.72, f - .04], { round: true, bar: c.door }); k.pop();
  k.cyl(r0 + .12, r0 + .2, .2, STONE, { p: [X, .1, z0], n: 22 });
  for (let i = 0; i < n; i++) k.cyl(R((i + 1) / n), R(i / n), H / n, i % 2 ? c.roof : mix(c.wall, SNOW, .5), { p: [X, .2 + (i + .5) * H / n, z0], n: 22, ...C });
  /* 전망대와 등불 */
  const y = .2 + H; k.cyl(r1 + .3, r1 + .18, .14, SNOW, { p: [X, y + .05, z0], n: 22 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, b = (i + 1) / 12 * TAU, p = (t, yy) => [X + Math.cos(t) * (r1 + .24), yy, z0 + Math.sin(t) * (r1 + .24)]; k.stick(p(a, y + .1), p(a, y + .42), .025, c.door).stick(p(a, y + .42), p(b, y + .42), .03, c.door); }
  k.cyl(r1 * .66, r1 * .66, .62, '#FFE27A', { p: [X, y + .42, z0], n: 14, bucket: 'glow' }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; k.box(.05, .62, .05, c.door, { p: [X + Math.cos(a) * r1 * .68, y + .42, z0 + Math.sin(a) * r1 * .68] }); }
  k.cone(r1 + .12, .62, c.roof, { p: [X, y + .72, z0], n: 14, ...C }).ball(.09, PAPER.yellow, { p: [X, y + 1.4, z0], n: 8, m: 6 });
  /* 문과 동그란 창, 구명 튜브 */
  k.sheet(arch(.94, 1.3), SNOW, { t: .12, p: [X, 0, z0 + r0 + .02] }).sheet(arch(.76, 1.18), c.door, { t: .12, p: [X, .02, z0 + r0 + .08] }); knob(k, X + .24, .58, z0 + r0 + .16);
  const wy = lv === 1 ? [2.02] : [2.05, 3.15]; wy.forEach((q) => windowPane(k, .38, .38, [X, q, z0 + R((q - .2) / H) + .02], { round: true, bar: c.door }));
  k.push([cx - .62, .66, z0 - .1 + f + .06]).ring(.2, .065, SNOW, { n: 20 }); for (let i = 0; i < 4; i++) k.ring(.2, .07, PAPER.red, { r: [0, 0, i * HALF + .3], arc: .55, n: 6 }); k.pop();
  return { f: z0 + r0 + .06, door: [X, .94, 1.3, z0 + r0 + .08], win: [[cx + .12, .68, .7, .6, z0 - .1 + f]], eave: [e[0], e[1] + z0 - .1, w / 2 + .1, cx], top: [X, y + 1.42, z0], side: [cx + w / 2 - .1, h - .05, z0 - .1 + f], flip: 1 };
}

/* ---------- 5 한옥: 휘어 올라간 기와지붕 ---------- */
/* 네 면이 만나는 지붕. L 용마루 반 길이, W · D 처마 반 폭과 반 깊이, D0 용마루 쪽 깊이, top 높이, rise 내려오는 높이, lift 추녀가 들리는 높이 */
export function giwa(k, color, { L, W, D, D0 = 0, top, rise, lift = .34, y = 0 }) {
  const at = (u, v, side) => { const yy = y + top - rise * (1 - Math.pow(1 - v, 1.65)) + lift * Math.pow(Math.abs(u), 3.4) * v * v, a = L + (W - L) * v, b = D0 + (D - D0) * v; return side ? [side * a, yy, u * b] : [u * a, yy, b]; };
  const NU = 14, NV = 7, P = [], th = .1, face = (...q) => q.forEach((p) => P.push(...p)), dn = ([a, b, c]) => [a, b - th, c];
  const slope = (side, flip) => { const g = (u, v) => { const p = at(u, v, side); return flip ? [p[0], p[1], -p[2]] : p; }; for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const u0 = -1 + i * 2 / NU, u1 = u0 + 2 / NU, v0 = j / NV, v1 = (j + 1) / NV, a = g(u0, v0), b = g(u1, v0), c = g(u1, v1), d = g(u0, v1); face(a, d, c, a, c, b); face(dn(a), dn(c), dn(d), dn(a), dn(b), dn(c)); if (j === NV - 1) face(d, dn(d), dn(c), d, dn(c), c); } };
  slope(0, false); slope(0, true); slope(1); slope(-1);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); geo.computeVertexNormals(); k.solid(geo, color, C);
  /* 기왓골과 막새 */
  const line = mix(color, INK, .22), dot = mix(color, SNOW, .5), row = (span, span0, half, fn) => { const n = Math.round(span * 2 / .3); for (let i = 0; i <= n; i++) { const X = -span + i * span * 2 / n; let v = Math.max(0, (Math.abs(X) - span0) / (span - span0)), last = null; for (let s = 0; s <= 4; s++) { const vv = v + (1 - v) * s / 4, a = span0 + (span - span0) * vv, p = fn(a ? X / a : 0, vv); p[1] += .025; if (last && vv > v) k.stick(last, p, .04, line, { n: 5 }); last = p; } k.ball(.06, dot, { p: [last[0], last[1] - .02, last[2]], n: 7, m: 5 }); } };
  row(W, L, D, (u, v) => at(Math.max(-1, Math.min(1, u)), v, 0)); [-1, 1].forEach((q) => row(D, D0, W, (u, v) => at(Math.max(-1, Math.min(1, u)), v, q)));
  /* 추녀마루 */
  [-1, 1].forEach((q) => { let last = null; for (let s = 0; s <= 6; s++) { const p = at(q, s / 6, 0); p[1] += .05; if (last) k.stick(last, p, .085, mix(color, SNOW, .16), { n: 6 }).stick([last[0], last[1], -last[2]], [p[0], p[1], -p[2]], .085, mix(color, SNOW, .16), { n: 6 }); last = p; } });
  return { at };
}
function hanok(k, c, lv) {
  const tile = mix(c.roof, '#3E4660', .56), post = mix(c.door, '#7A4A2C', .55), wall = mix(c.wall, SNOW, .45), paperC = '#FFF6DC';
  const lattice = (x, y, w, h, z) => { k.sheet(rect(w, h), post, { t: .08, p: [x, y, z], wobble: 0, ...C }).sheet(rect(w - .1, h - .1, 0, .05), paperC, { t: .06, p: [x, y, z + .03], wobble: 0, bucket: 'glow' }); const n = Math.max(2, Math.round(w / .17)); for (let i = 1; i < n; i++) k.box(.022, h - .1, .03, post, { p: [x - w / 2 + i * w / n, y + h / 2, z + .07] }); [.22, .5, .78].forEach((q) => k.box(w - .1, .024, .03, post, { p: [x, y + h * q, z + .072] })); };
  const story = (w, d, h, y, cols, base) => { k.box(w, h, d, wall, { p: [0, y + h / 2, 0], ...C }); for (let i = 0; i < cols; i++) [1, -1].forEach((q) => k.cyl(.075, .08, h, post, { p: [-w / 2 + .04 + i * (w - .08) / (cols - 1), y + h / 2, q * (d / 2 + .02)], n: 9, ...K })); [y + .06, y + h - .07].forEach((yy) => k.box(w + .1, .11, d + .1, post, { p: [0, yy, 0], ...K })); };
  const eyebrow = (w, y, z) => { const n = Math.round(w / .24); for (let i = 0; i < n; i++) k.box(.13, .1, .1, ['#3D9C7A', '#E8685C', '#3D8FD6'][i % 3], { p: [-w / 2 + (i + .5) * w / n, y, z] }); };      /* 단청 */
  k.box(lv === 1 ? 3.6 : 4.1, .2, lv === 1 ? 2.5 : 2.9, STONE, { p: [0, .1, .02], ...C }).box(lv === 1 ? 1.1 : 1.3, .12, .34, '#B4B9CB', { p: [0, .06, lv === 1 ? 1.4 : 1.6] });
  if (lv === 1) {
    const w = 3.1, d = 1.9, h = 1.4, f = d / 2 + .06; story(w, d, h, .2, 4); eyebrow(w, 1.66, d / 2 + .1);
    [-.27, .27].forEach((x) => lattice(x, .3, .5, 1.12, f)); [-1.03, 1.03].forEach((x) => lattice(x, .72, .62, .62, f)); k.box(.9, .1, .3, WOOD, { p: [-1.05, .42, f + .2], ...K }).box(.9, .1, .3, WOOD, { p: [1.05, .42, f + .2], ...K });
    giwa(k, tile, { L: 1.05, W: 2.12, D: 1.56, top: 1.35, rise: 1.3, y: 1.62 }); k.box(2.3, .2, .2, mix(tile, SNOW, .2), { p: [0, 3.02, 0], ...C }).box(2.42, .07, .24, SNOW, { p: [0, 3.12, 0] }); [-1, 1].forEach((q) => k.sheet([[-.05, 0], [.24, 0], [.3, .36], [.12, .26], [-.05, .2]].map(([a, b]) => [a * q, b]), mix(tile, SNOW, .3), { t: .2, p: [q * 1.08, 2.94, 0] }));
    return { f: f + .06, door: [0, 1.08, 1.42, f + .06], win: [[-1.03, 1.03, .62, .62], [1.03, 1.03, .62, .62]], eave: [1.66, 1.54, 1.5], top: [0, 3.14, 0], side: [-w / 2, 1.5] };
  }
  const w = 3.5, d = 2.2, f = d / 2 + .06, w2 = 2.6, d2 = 1.5, f2 = d2 / 2 + .06; story(w, d, 1.42, .2, 5); eyebrow(w, 1.68, d / 2 + .1);
  [-.3, .3].forEach((x) => lattice(x, .3, .56, 1.14, f)); [-1.2, 1.2].forEach((x) => lattice(x, .72, .72, .64, f)); [-1.2, 1.2].forEach((x) => k.box(1, .1, .32, WOOD, { p: [x, .42, f + .2], ...K }));
  giwa(k, tile, { L: w2 / 2 - .05, W: 2.24, D: 1.66, D0: d2 / 2 - .05, top: .72, rise: .66, lift: .26, y: 1.62 });
  k.box(w2 + .5, .1, d2 + .44, WOOD, { p: [0, 2.36, 0], ...K }); story(w2, d2, 1.12, 2.38, 4); eyebrow(w2, 3.56, d2 / 2 + .1); [-.72, 0, .72].forEach((x) => lattice(x, 2.56, .56, .78, f2));
  for (let i = 0; i <= 8; i++) k.cyl(.03, .03, .34, post, { p: [-w2 / 2 - .16 + i * (w2 + .32) / 8, 2.56, d2 / 2 + .2], n: 6 }); k.box(w2 + .42, .05, .06, post, { p: [0, 2.74, d2 / 2 + .2] });
  giwa(k, tile, { L: .8, W: 1.86, D: 1.36, top: 1.22, rise: 1.16, y: 3.54 }); k.box(1.8, .2, .2, mix(tile, SNOW, .2), { p: [0, 4.8, 0], ...C }).box(1.92, .07, .24, SNOW, { p: [0, 4.9, 0] }); [-1, 1].forEach((q) => k.sheet([[-.05, 0], [.24, 0], [.3, .36], [.12, .26], [-.05, .2]].map(([a, b]) => [a * q, b]), mix(tile, SNOW, .3), { t: .2, p: [q * .82, 4.72, 0] }));
  return { f: f + .06, door: [0, 1.2, 1.44, f + .06], win: [[-1.2, 1.04, .72, .64], [1.2, 1.04, .72, .64]], eave: [1.62, 1.64, 1.62], top: [0, 4.94, 0], side: [-w / 2, 1.5] };
}

/* ---------- 6 과자집 ---------- */
const cane = (k, x, z, h, r = .09) => { const n = Math.round(h / .16); for (let i = 0; i < n; i++) k.cyl(r, r, h / n, i % 2 ? PAPER.red : SNOW, { p: [x, (i + .5) * h / n, z], n: 10 }); k.ball(r * 1.6, PAPER.red, { p: [x, h + r * .6, z], n: 10, m: 7 }); };
function cookie(k, c, lv) {
  const S = lv === 1 ? { w: 3.2, d: 2.2, h: 1.75, rh: 1.25 } : { w: 3.8, d: 2.5, h: 3.15, rh: 1.45 }, { w, d, h, rh } = S, dough = mix(c.wall, '#B8733A', .68), f = d / 2 + .03, door = lv === 1 ? -.55 : 0, candy = ['#E8485C', '#FFCF33', '#5E9FDB', '#7CCB6A', '#F39BB8', '#A98BE0'];
  const eave = gable(k, c, { ...S, over: .32, wall: dough, side: dim(dough, .93), roofBucket: 'crayon' }), W = eave[2] * 2, wins = lv === 1 ? [[.82, 1, .76, .66]] : [[-1.22, 1, .74, .68], [1.22, 1, .74, .68], [-1.22, 2.48, .66, .64], [1.22, 2.48, .66, .64]];
  /* 처마에서 흘러내린 아이싱 */
  const icing = (y, z, wide, seed) => { const r = seeded(seed), n = Math.round(wide / .3), pts = [[-wide / 2, .16], [-wide / 2, -.06]]; for (let i = 0; i < n; i++) { const x0 = -wide / 2 + i * wide / n, e = wide / n, dd = .12 + r() * .2; for (let s = 1; s <= 6; s++) pts.push([x0 + e * s / 6, -.06 - Math.sin(s / 6 * Math.PI) * dd]); } pts.push([wide / 2, .16]); k.sheet(pts, SNOW, { t: .1, p: [0, y, z], wobble: 0, bucket: 'snow' }); };
  icing(eave[0], eave[1] + .04, W, 3); if (lv === 2) { icing(1.8, d / 2 + .07, w + .06, 8); }
  /* 박공 옆 테두리와 지붕 위 사탕 */
  const a = Math.atan2(rh, d / 2), len = Math.hypot(rh, d / 2) + .32; if (!c.tile) { k.push([0, h + rh + .1, 0]).push([0, 0, 0], [a - HALF, 0, 0]); spread(W, len, .62, .5, (x, y, j) => k.ball(.12, candy[Math.abs(Math.round(x * 3) + j * 2) % 6], { p: [x, y, .1], s: [1, 1, .7], n: 9, m: 6, ...C })); k.pop().pop(); }
  for (let i = 0; i < 9; i++) k.ball(.15, i % 2 ? '#F9C7D5' : SNOW, { p: [-W / 2 + .15 + i * (W - .3) / 8, h + rh + .16, 0], n: 9, m: 6, bucket: 'snow' });
  /* 초콜릿 문, 사탕 지팡이, 아이싱 창틀 */
  k.sheet(arch(1.08, 1.46), SNOW, { t: .1, p: [door, 0, f + .02], bucket: 'snow' }).sheet(arch(.86, 1.3), mix(c.door, '#5B3A24', .5), { p: [door, .02, f + .08], ...C }); [[-.18, .28], [.18, .28], [-.18, .66], [.18, .66]].forEach(([x, y]) => k.box(.27, .29, .05, mix(c.door, '#8A5A3A', .45), { p: [door + x, y, f + .15], ...C })); k.ball(.06, '#FFCF33', { p: [door + .33, .58, f + .19], n: 8, m: 6 });
  [-1, 1].forEach((q) => cane(k, door + q * .72, f + .24, lv === 1 ? 1.4 : 1.5));
  wins.forEach(([x, y, p, q]) => { k.sheet(rect(p + .28, q + .28, 0, -q / 2 - .14), SNOW, { t: .09, p: [x, y, f + .01], wobble: .04, bucket: 'snow' }); windowPane(k, p, q, [x, y, f + .05], { bar: '#F39BB8' }); [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([e, g], i) => k.ball(.08, candy[i], { p: [x + e * (p / 2 + .1), y + g * (q / 2 + .1), f + .09], n: 8, m: 6 })); });
  /* 벽에 붙은 쿠키와 젤리, 막대 사탕 */
  const r = seeded(12); for (let i = 0; i < (lv === 1 ? 7 : 14); i++) { const x = (r() - .5) * (w - .4), y = .2 + r() * (h - .5); if (Math.abs(x - door) < .85 && y < 1.7 || wins.some(([p, q]) => Math.abs(x - p) < .66 && Math.abs(y - q) < .6)) continue; k.ball(.085, candy[i % 6], { p: [x, y, d / 2 + .02], n: 8, m: 6 }); }
  for (let i = 0; i < 6; i++) { const x = -w / 2 + .2 + i * (w - .4) / 5; if (Math.abs(x - door) > .8) k.ball(.16, candy[(i * 2 + 1) % 6], { p: [x, .1, f + .16], s: [1, 1, .9], n: 10, m: 7, ...C }); }
  const lolly = (x, z, y, c1) => { k.stick([x, 0, z], [x, y, z], .035, SNOW).cyl(.27, .27, .1, c1, { p: [x, y + .2, z], r: [HALF, 0, 0], n: 18 }); for (let i = 0; i < 3; i++) k.ring(.06 + i * .075, .022, SNOW, { p: [x, y + .2, z + .055], n: 18 }); }; lolly(w / 2 + .05, f + .1, .95, '#F39BB8'); if (lv === 2) lolly(-w / 2 - .02, f + .12, 1.05, '#7CCB6A');
  if (lv === 2) { k.sheet(arch(.72, 1.02), mix(c.door, '#5B3A24', .5), { p: [0, 1.98, f + .02] }).sheet(heart(.2), '#F39BB8', { t: .06, p: [0, 2.62, f + .1] }); k.sheet(circle(.42, 22), SNOW, { t: .09, p: [0, 3.66, d / 2 - .03], bucket: 'snow' }); windowPane(k, .5, .5, [0, 3.66, d / 2], { round: true, bar: '#F39BB8' }); }
  cane(k, w / 2 - .62, -.3, h + rh + .42, .17);
  return { f: f + .04, door: [door, 1.08, 1.46, f + .08], win: wins, eave, top: [-w / 2 + .55, h + rh + .28, 0], side: [-w / 2, h - .2] };
}

/* ---------- 7 동화 성 ---------- */
function castle(k, c, lv) {
  const stone = mix(c.wall, '#C3C8DA', .42), dark = dim(stone, .84), pale = mix(stone, SNOW, .5), big = lv === 2, w = big ? 2.7 : 2.35, d = big ? 2 : 1.75, h = big ? 2.75 : 1.75, tr = big ? .5 : .43, tx = big ? 1.45 : 1.2, tz = big ? .72 : .58, th = big ? 3.5 : 2.35, f = d / 2 + .02;
  const cren = (x0, x1, y, z, n) => { for (let i = 0; i < n; i++) k.box((x1 - x0) / n * .58, .24, .16, pale, { p: [x0 + (i + .5) * (x1 - x0) / n, y, z], ...C }); };
  const blocks = (n, seed, wide, tall, z) => { const r = seeded(seed); for (let i = 0; i < n; i++) k.box(.3, .13, .04, i % 2 ? dark : pale, { p: [(r() - .5) * wide, .2 + r() * tall, z], ...C }); };
  const flag = (x, y, z, col, q = 1) => k.stick([x, y, z], [x, y + .62, z], .025, INK).sheet([[0, 0], [.42 * q, .12], [0, .26]], col, { t: .04, p: [x, y + .34, z] });
  const tower = (x, z, r, hh, cone) => {
    k.cyl(r, r * 1.08, hh, stone, { p: [x, hh / 2, z], n: 18, ...C }).cyl(r * 1.22, r * 1.05, .2, pale, { p: [x, hh, z], n: 18, ...C }); const s = seeded(Math.round(x * 10 + hh * 7)); for (let i = 0; i < 7; i++) { const a = (s() - .5) * 2.2, y = .3 + s() * (hh - .7); k.box(.22, .12, .04, i % 2 ? dark : pale, { p: [x + Math.sin(a) * (r + .015), y, z + Math.cos(a) * (r + .015)], r: [0, a, 0], ...C }); }
    k.cone(r * 1.42, cone, c.roof, { p: [x, hh + .08, z], n: 14, ...C }).ball(.07, PAPER.yellow, { p: [x, hh + cone + .1, z], n: 8, m: 6 });
    k.sheet(arch(.26, .5), SNOW, { t: .06, p: [x, hh * .62 - .03, z + r + .03] }).sheet(arch(.19, .43), '#FFE27A', { t: .07, p: [x, hh * .62, z + r + .05], bucket: 'glow', wobble: 0 });
  };
  /* 가운데 큰 탑, 본채, 앞쪽 두 탑 */
  tower(0, -.35, big ? .74 : .6, big ? 4.1 : 2.75, big ? 1.35 : 1.1); k.box(w, h, d, stone, { p: [0, h / 2, 0], ...C }); blocks(big ? 22 : 13, 5, w - .3, h - .4, d / 2 + .015); k.box(w + .16, .14, d + .16, pale, { p: [0, h, 0], ...C }); cren(-w / 2, w / 2, h + .18, d / 2 + .02, big ? 7 : 6);
  [-1, 1].forEach((q) => tower(q * tx, tz, tr, th, big ? 1.15 : .95)); [-1, 1].forEach((q) => flag(q * tx, th + (big ? 1.2 : 1), tz, q > 0 ? c.door : PAPER.yellow, q)); if (!c.cock) flag(0, big ? 5.5 : 3.9, -.35, c.door);
  /* 성문과 다리, 휘장 */
  k.sheet(arch(1.14, 1.5), pale, { t: .14, p: [0, 0, f + .02] }).sheet(arch(.88, 1.32), c.door, { p: [0, .02, f + .09], ...C }); [-.22, 0, .22].forEach((x) => k.box(.03, 1.12, .03, PAPER.yellow, { p: [x, .6, f + .17] })); [.36, .82].forEach((y) => k.box(.84, .05, .03, PAPER.yellow, { p: [0, y, f + .17] })); k.box(1.1, .08, .62, WOOD, { p: [0, .04, f + .42], ...K }); [-.32, 0, .32].forEach((x) => k.box(.03, .09, .62, OAK, { p: [x, .045, f + .42] }));
  const wins = big ? [[-.72, 2.05, .4, .6], [.72, 2.05, .4, .6]] : []; wins.forEach(([x, y, a, b]) => k.sheet(arch(a + .14, b + .14), SNOW, { t: .08, p: [x, y - b / 2 - .05, f + .01] }).sheet(arch(a, b), '#FFE27A', { t: .08, p: [x, y - b / 2, f + .04], bucket: 'glow' }));
  const by = big ? 1.72 : 1.56; if (big) { k.sheet([[-.24, 0], [.24, 0], [.24, .82], [-.24, .82]], c.roof, { t: .05, p: [0, by, f + .05], ...C }).sheet([[-.24, 0], [0, -.2], [.24, 0]], c.roof, { t: .05, p: [0, by, f + .05], ...C }).sheet(starPts(.17), PAPER.yellow, { t: .04, p: [0, by + .42, f + .09] }); }
  return { f: f + .02, door: [0, 1.14, 1.5, f + .1], win: wins, eave: [h - .06, d / 2 + .14, tx - tr + .02], top: [0, big ? 5.5 : 3.88, -.35], side: [-w / 2 + .36, h - .2], tight: 1 };
}

const STYLES = [paper, brick, cabin, mushroom, lighthouse, hanok, cookie, castle];

/* ---------- 바깥 장식. 집마다 다른 자리(s)에 맞춰 달아요 ---------- */
const petals = (k, x, y, z, r, c) => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; k.sheet(circle(r * .55, 7, Math.cos(a) * r * .62, Math.sin(a) * r * .62), c, { t: .03, p: [x, y, z], wobble: 0 }); } k.ball(r * .36, '#FFE27A', { p: [x, y, z + .02], n: 6, m: 4 }); };
const BLOOM = ['#F39BB8', '#FFCF33', '#E8685C', '#A98BE0', '#FFFDF6'];
const EXTRA = [
  /* 창가 꽃상자 */
  (k, s) => s.win.forEach(([x, y, w, h, z = s.f, a = 0]) => { k.push([x, y - h / 2 - .22, z + .04], [0, a, 0]).box(w + .18, .18, .24, OAK, { p: [0, 0, .12], ...K }); const n = Math.max(3, Math.round(w / .2)); for (let i = 0; i < n; i++) { const xx = -w / 2 + (i + .5) * w / n; k.ball(.1, i % 2 ? '#5DB56B' : '#7CCB6A', { p: [xx, .12, .12], n: 7, m: 5 }); petals(k, xx, .22 + (i % 2) * .05, .2, .09, BLOOM[(i + Math.round(Math.abs(x) * 2)) % 5]); } k.pop(); }),
  /* 문 앞 등불 */
  (k, s) => { const [x, w, , z = s.f] = s.door; [-1, 1].forEach((q) => { const lx = x + q * (w / 2 + .2); k.box(.06, .06, .22, INK, { p: [lx, 1.38, z + .04] }).cyl(.03, .15, .1, INK, { p: [lx, 1.3, z + .15], n: 6 }).cyl(.11, .09, .24, '#FFE27A', { p: [lx, 1.14, z + .15], n: 6, bucket: 'glow' }).cyl(.1, .1, .04, INK, { p: [lx, 1.01, z + .15], n: 6 }); }); },
  /* 줄무늬 차양 */
  (k, s, c) => { const [x, w, h, z = s.f] = s.door, P = s.porch, W = P ? P[2] : w + .5, n = 6, out = P ? .2 : .56; if (P) k.push([x, P[0], P[1]], [1.42, 0, 0]); else k.push([x, h + .2, z - .02], [.62, 0, 0]); for (let i = 0; i < n; i++) k.sheet([[-W / n / 2, 0], [W / n / 2, 0], [W / n / 2, -out], [W / n * .3, -out - .1], [-W / n * .3, -out - .1], [-W / n / 2, -out]], i % 2 ? SNOW : c.roof, { t: .05, p: [-W / 2 + (i + .5) * W / n, 0, 0], r: [-HALF, 0, 0], wobble: 0, ...C }); k.pop(); },
  /* 담쟁이 */
  (k, s) => { const [x, h, z = s.f] = s.side, q = s.flip ? -1 : 1, r = seeded(21), g = ['#4FA35A', '#6DBB66', '#3F8F58', '#8CCB74']; let px = x + q * .16; for (let y = .05; y < h; y += .13) { const wide = .34 * (1 - y / h * .45); px += (r() - .5) * .08; for (let i = 0; i < 3; i++) k.ball(.1 + r() * .05, g[Math.floor(r() * 4)], { p: [px + q * r() * wide, y + r() * .1, z + .03], s: [1, .9, .5], n: 7, m: 5, ...C }); if (r() < .22) petals(k, px + q * r() * wide, y + .06, z + .12, .07, '#FFFDF6'); } },
  /* 삼각 깃발 */
  (k, s) => { const [y, z, hw, cx = 0] = s.eave, n = Math.round(hw * 2 / .34), col = ['#E8685C', '#FFCF33', '#5E9FDB', '#7CCB6A', '#F39BB8']; let last = null; for (let i = 0; i <= n; i++) { const q = i / n, p = [cx - hw + q * hw * 2, y - .06 - .22 * 4 * q * (1 - q), z + .06 + (s.round ? .5 * Math.sin(q * Math.PI) - .42 : 0)]; if (last) { k.stick(last, p, .014, INK, { n: 4 }); const m = [(last[0] + p[0]) / 2, (last[1] + p[1]) / 2, (last[2] + p[2]) / 2]; k.sheet([[-.12, 0], [.12, 0], [0, -.27]], col[i % 5], { t: .03, p: m, wobble: 0 }); } last = p; } },
  /* 알전구 */
  (k, s) => { const [y, z, hw, cx = 0] = s.eave; if (s.round) { bulbLine(k, [cx - hw, y + .02, z - .28], [cx, y + .02, z + .12], 7, .16); bulbLine(k, [cx, y + .02, z + .12], [cx + hw, y + .02, z - .28], 7, .16); return; } bulbLine(k, [cx - hw, y + .04, z + .12], [cx, y + .04, z + .12], 7, .16); bulbLine(k, [cx, y + .04, z + .12], [cx + hw, y + .04, z + .12], 7, .16); },
  /* 풍향계 */
  (k, s) => { const [x, y, z] = s.top; k.stick([x, y - .15, z], [x, y + .62, z], .03, INK).stick([x - .3, y + .3, z], [x + .3, y + .3, z], .02, INK).sheet([[0, -.08], [.16, 0], [0, .08]], INK, { t: .04, p: [x + .3, y + .3, z] }); k.sheet([[-.3, .1], [-.16, .02], [.1, 0], [.22, .14], [.2, .34], [.3, .4], [.2, .48], [.1, .44], [.04, .26], [-.12, .22], [-.24, .4], [-.36, .32]], '#E3A21F', { t: .06, p: [x, y + .6, z], ...C }).sheet([[.06, .44], [.1, .56], [.15, .48], [.21, .55], [.21, .44]], PAPER.red, { t: .05, p: [x, y + .6, z] }); },
  /* 앞뜰 꽃밭 */
  (k, s) => { const [dx, dw] = s.door, r = seeded(33), hw = Math.max(1.55, Math.abs(s.side[0])), z = s.f + .34, run = (a, b) => { if (b - a < .3) return; k.box(b - a, .1, .34, '#9A6B45', { p: [(a + b) / 2, .05, z], ...K }); for (let x = a + .1; x < b - .04; x += .19) { const h = .22 + r() * .16; k.stick([x, .08, z], [x, h, z + .02], .02, '#4FA24F', { n: 4 }).ball(.07, '#7CCB6A', { p: [x + .05, .13, z + .04], n: 6, m: 4 }); petals(k, x, h + .04, z + .06, .1, BLOOM[Math.floor(r() * 5)]); } for (let x = a; x <= b + .01; x += (b - a) / Math.max(1, Math.round((b - a) / .24))) k.box(.07, .24, .03, SNOW, { p: [x, .12, z + .19] }); k.box(b - a, .04, .03, SNOW, { p: [(a + b) / 2, .16, z + .2] }); }; run(-hw, dx - dw / 2 - .2); run(dx + dw / 2 + .2, hw); },
  /* 문에 거는 꽃 리스 */
  (k, s) => { const [x, , h, z = s.f] = s.door, y = h * .68; k.push([x, y, z + .13]).ring(.2, .06, '#4FA35A', { n: 14 }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; petals(k, Math.cos(a) * .2, Math.sin(a) * .2, .07, .075, BLOOM[i % 5]); } k.sheet([[0, 0], [.13, .08], [.13, -.08]], PAPER.red, { t: .04, p: [0, -.22, .08] }).sheet([[0, 0], [-.13, .08], [-.13, -.08]], PAPER.red, { t: .04, p: [0, -.22, .08] }); k.pop(); },
  /* 디딤돌 길 */
  (k, s) => { const [x] = s.door, r = seeded(6); for (let i = 0; i < 4; i++) { const z = s.f + .5 + i * .42; if (z > 2.5) break; k.cyl(.27, .29, .07, ['#C8CCDA', '#B4B9CB', '#D9DCE6'][i % 3], { p: [x + (i % 2 ? .16 : -.14) + (r() - .5) * .06, .035, z], s: [1.15, 1, .8], n: 11, ...C }); } }
];

/* 집 한 채. h: 집 기록(lv, style, tile, ex, 색 번호) · roof, wall, door: 색 */
export function homeShape(k, h, roof, wall, door) {
  const c = { roof, wall, door, side: dim(wall, .93), tile: h.tile || 0, cock: (h.ex || 0) >> 6 & 1 }, spots = (STYLES[h.style || 0] || paper)(k, c, h.lv);
  EXTRA.forEach((fn, i) => { if ((h.ex || 0) >> i & 1) fn(k, spots, c); });
}
