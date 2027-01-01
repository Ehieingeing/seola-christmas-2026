/* 수족관 안: 불을 낮춘 전시관이에요.
   뒤쪽 벽은 통째로 바다 수조이고, 가운데 아치로 들어가면 물속을 걷는 유리 길과 둥근 유리 방이 나와요.
   강은 폭포가 떨어지는 계곡, 연못은 천장까지 닿는 원통, 깊은 바다는 커다란 유리 공, 산호는 유리 돔이에요 */
import * as THREE from 'three';
import { Kit, MAT, circle, starPts } from '../../js/paper.js';
import { ITEMS } from './data.js';
import { iconMaterial, bigMaterial } from './icons.js';

const HALF = Math.PI / 2, TAU = Math.PI * 2, SNOW = '#FFFDF6', GOLD = '#E6B94F', NAVY = '#22406F', DARK = '#182D52', GLOW = '#FFE9A8';
const C = { bucket: 'crayon' }, AU = { bucket: 'glow' }, G = { bucket: 'glow' }, N = { bucket: 'snow' }, K = { bucket: 'kraft' };
const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), frac = (v) => v - Math.floor(v), smooth = (v) => { const t = clamp(v, 0, 1); return t * t * (3 - 2 * t); };
export const HALL = { w: 40, d: 24, tall: 8.7, paper: '#22396A', floor: '#213B69', plain: true, out: '#081226' };
/* 바다: z1 앞 유리 · z0 뒷벽 · y0 모래 · y1 물 위 */
const SEA = { w: 40, z0: -11.9, z1: -3.2, y0: .7, y1: 8.1 };
/* 물속 길: r 아치 반지름 · y 아치가 시작하는 높이 · end 길 끝 · 유리 방은 dz 가운데, dr 반지름, dy 벽 높이 */
const PATH = { r: 1.55, y: 1.5, end: -5.95, dz: -7.9, dr: 2.4, dy: 1.25 };
const TANKS = [
  { kind: 'sea', name: '바다 수조' },
  { kind: 'river', name: '강 수조', x: -15.3, z: 1.6, w: 6.2, d: 2.8, y0: .8, y1: 3.5 },
  { kind: 'pond', name: '연못 수조', x: -7.8, z: 2.2, r: 2.3, y0: .85, y1: 6.3 },
  { kind: 'deep', name: '깊은 바다 수조', x: 7.8, z: 2.2, r: 2.6, y: 3.6 },
  { kind: 'reef', name: '산호 수조', x: 15.4, z: 1.6, r: 3.35, y0: .8 }
];
const T = Object.fromEntries(TANKS.map((t) => [t.kind, t]));

/* 카메라: 수조가 높으니까 눈높이를 낮추고, 물속 길에 들어가면 바짝 다가가서 올려다봐요 */
const SIGHT = { z: 20, n: 0 };
export function gaze(t, q, look, eye) {
  const n = SIGHT.n = smooth((SEA.z1 + .7 - t.z) / 2.4), w = mix(q, .55 + q * .45, n); look.x = mix(look.x, t.x * .55, n); look.y = mix(2.6, 2.3, n); look.z = mix(Math.min(9.1, t.z - 1.3), t.z - 1.6, n);
  eye.set(look.x, look.y + mix(2.5, .42, n) * w, look.z + mix(10.6, 8.3, n) * w); SIGHT.z = eye.z;
}

/* ---------- 물과 유리, 빛 (바닥이 둥글게 휘는 건 paper.js의 BEND와 같아요) ---------- */
const CLOCK = { value: 0 };
const VERT = 'attribute float ph; varying vec3 vN, vV, vP; varying vec2 vUv; varying float vPh; void main() { vUv = uv; vPh = ph; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; float b = max(0., cameraPosition.z - w.z - 14.); w.y -= b * b * .0042; vec4 m = viewMatrix * w; vN = mat3(viewMatrix) * mat3(modelMatrix) * normal; vV = -m.xyz; gl_Position = projectionMatrix * m; }';
const shader = (frag, u = {}, o = {}) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: `uniform float clock; varying vec3 vN, vV, vP; varying vec2 vUv; varying float vPh; ${frag.replace(/\}$/, '\n#include <colorspace_fragment>\n}')}`, uniforms: { clock: CLOCK, ...Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: typeof v === 'string' ? new THREE.Color(v) : v }])) }, transparent: true, depthWrite: false, ...o });
/* 물: 색종이를 겹겹이 붙인 듯한 물결 띠. rays 는 위에서 내려오는 빛줄기 */
const water = (top, low, y0, y1, { rays = 0, alpha = 1, side = THREE.FrontSide } = {}) => shader(`uniform vec3 top, low; uniform vec2 span; uniform float rays, alpha; void main() {
  float h = clamp((vP.y - span.x) / (span.y - span.x), 0., 1.), s = (floor(h * 8. + sin(vP.x * .7 + vP.z * .5) * .32 + sin(vP.x * .23 + 1.) * .4) + .5) / 8.; h = mix(h, clamp(s, 0., 1.), .55);
  vec3 c = mix(low, top, pow(h, 1.2)); float x = vP.x + (8. - vP.y) * .32, r = sin(x * 1.15 + sin(clock * .21 + x * .3) * 1.1) * sin(x * .43 - clock * .12) + .35 * sin(x * 2.9 + clock * .3);
  c += rays * vec3(.25, .55, .7) * smoothstep(.2, 1.1, r) * h * h; gl_FragColor = vec4(c, alpha); }`, { top, low, span: new THREE.Vector2(y0, y1), rays, alpha }, { side, transparent: alpha < 1, depthWrite: alpha === 1 });
/* 유리: 비스듬히 보이는 가장자리일수록 하얗게 빛나요 */
const glass = (tint, base, rim) => shader('uniform vec3 tint; uniform float base, rim; void main() { float f = pow(1. - abs(dot(normalize(vN), normalize(vV))), 2.6), g = smoothstep(.965, 1., sin(vP.x * 1.1 + vP.y * .75 + vP.z * .6)) * .05; gl_FragColor = vec4(mix(tint, vec3(1.), f * .7), base + g + rim * f); }', { tint, base, rim });
/* 바닥과 벽에 일렁이는 물그림자. 바다 유리에 가까울수록, 다른 수조 둘레일수록 밝아요 */
const ripple = () => shader(`uniform vec4 pool[4]; float net(vec2 p, float t) { float a = sin(p.x * 1.3 + sin(p.y * 1.7 + t) * 1.2 + t) + sin(p.y * 1.5 + sin(p.x * 1.4 - t * .8) * 1.3 - t * .6); return pow(max(0., 1. - abs(a) * .62), 5.); }
  void main() { float t = clock * .55, n = net(vP.xz * 1.15, t) + .7 * net(vP.zx * 1.7 + 4., t * 1.2), far = max(0., vP.z - ${SEA.z1.toFixed(1)}), sea = exp(-far * .3) * (vP.z < ${SEA.z1.toFixed(1)} ? .8 : 1.); vec3 c = vec3(.16, .5, .8) * sea * (.3 + n);
  for (int i = 0; i < 4; i++) { vec4 q = pool[i]; float d = max(0., length(vP.xz - q.xy) - q.z), e = exp(-d * 1.1); c += e * (.22 + n * .5) * (q.w < .5 ? vec3(.12, .5, .42) : q.w < 1.5 ? vec3(.2, .22, .75) : q.w < 2.5 ? vec3(.55, .36, .3) : vec3(.16, .46, .5)); } gl_FragColor = vec4(c, 1.); }`,
{ pool: [T.pond, T.deep, T.reef, T.river].map((q, i) => new THREE.Vector4(q.x, q.z, (q.r || 2.4) - .2, i)) }, { blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2 });
const beam = () => shader('void main() { float e = smoothstep(0., .5, vUv.x) * smoothstep(1., .5, vUv.x), a = pow(vUv.y, 1.5) * e * (.5 + .5 * sin(clock * .45 + vPh)); gl_FragColor = vec4(vec3(.5, .82, 1.) * a * .42, 1.); }', {}, { blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
const fall = () => shader('void main() { float x = vUv.x * 9., q = floor(x), s = fract(sin(q * 91.7) * 43.3), y = fract(vUv.y * 1.3 + clock * (.75 + s * .4) + s * 7.), a = smoothstep(.0, .25, y) * smoothstep(1., .55, y); vec3 c = mix(vec3(.2, .55, .78), vec3(.86, .97, 1.), a * .75 * step(.18, fract(x))); gl_FragColor = vec4(c, .86 * smoothstep(0., .06, vUv.x) * smoothstep(1., .94, vUv.x)); }', {}, { side: THREE.DoubleSide });
const MATS = {}; const mat = (id, make) => (MATS[id] = MATS[id] || make());      /* 다시 그릴 때마다 새로 만들지 않아요 */

/* ---------- 물속 소품 ---------- */
const wave = (w, h, n, a, ph = 0) => { const p = [[-w / 2, 0], [w / 2, 0]], m = Math.round(w * 2.4); for (let i = 0; i <= m; i++) { const x = w / 2 - w * i / m; p.push([x, h + Math.sin(x * n + ph) * a + Math.sin(x * n * 2.3 + ph * 2) * a * .35]); } return p; };
const weed = (k, x, y, z, h, c, w = 1) => k.sheet([[-.08, 0], [.08, 0], [.17, h * .35], [.04, h * .62], [.13, h * .82], [0, h], [-.12, h * .7], [-.02, h * .45], [-.15, h * .28]].map(([a, b]) => [a * w, b]), c, { t: .04, p: [x, y, z], ...C });
/* 켈프: 줄기에 잎이 번갈아 달린 키 큰 바닷말 */
const kelp = (k, x, y, z, h, c, d) => { const at = (t) => [x + Math.sin(t * 5 + x) * .22, y + h * t, z]; for (let i = 0; i < 6; i++) k.stick(at(i / 6), at((i + 1) / 6), .035, d, { n: 5, ...C }); const n = Math.round(h * 2.1); for (let i = 1; i <= n; i++) { const q = i % 2 ? 1 : -1, [a, b] = at(i / n); k.sheet([[0, 0], [.34 * q, .05], [.72 * q, .34], [.36 * q, .27], [0, .12]], i % 3 ? c : d, { t: .03, p: [a, b - .05, z + .02 * (i % 3)], wobble: 0, ...C }); } };
const rock = (k, x, y, z, s, c = '#8FA0BC', d = c) => k.ball(.5 * s, c, { p: [x, y + .1 * s, z], s: [1.35, .85, 1], n: 9, m: 7, ...N }).ball(.34 * s, d, { p: [x + .52 * s, y + .05 * s, z + .14 * s], s: [1.2, .8, 1], n: 8, m: 6, ...N });
const coral = (k, x, y, z, s, c, d = c) => { const twig = (a, b, t, l, r, n) => { const tx = a + Math.sin(t) * l, ty = b + Math.cos(t) * l, q = (n % 2 - .5) * .16 * s; k.stick([a, b, z], [tx, ty, z + q], r, n % 2 ? c : d, { n: 6, ...C }).ball(r * 1.25, d, { p: [tx, ty, z + q], n: 6, m: 5, ...C }); if (n < 2) { twig(tx, ty, t - .5, l * .76, r * .8, n + 1); twig(tx, ty, t + .46, l * .72, r * .8, n + 1); } }; [-.45, .05, .5].forEach((t, i) => twig(x + t * .2 * s, y, t, (.46 - (i % 2) * .08) * s, .085 * s, 0)); };
const fan = (k, x, y, z, s, c, d = '#FFFDF6') => { const p = [[-.08 * s, 0], [.08 * s, 0]]; for (let i = 0; i <= 16; i++) { const a = -.15 + i / 16 * 3.44; p.push([Math.cos(a) * s * (.62 + (i % 2) * .1), s * .5 + Math.sin(a) * s * (.55 + (i % 2) * .1)]); } k.sheet(p, c, { t: .06, p: [x, y, z], ...C }); [-.7, -.35, 0, .35, .7].forEach((a) => k.stick([x, y + .1 * s, z + .05], [x + Math.sin(a) * .55 * s, y + (.48 + Math.cos(a) * .48) * s, z + .05], .018 * s, d, { n: 4 })); };
const anemone = (k, x, y, z, s, c, d = '#FFE9F0') => { k.cyl(.26 * s, .34 * s, .3 * s, c, { p: [x, y + .12 * s, z], n: 11, ...C }); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / 12) * .26 * s; k.stick([x + Math.cos(a) * r, y + .26 * s, z + Math.sin(a) * r], [x + Math.cos(a) * r * 2, y + .66 * s - r * .5, z + Math.sin(a) * r * 2], .045 * s, c, { n: 5 }).ball(.065 * s, d, { p: [x + Math.cos(a) * r * 2, y + .68 * s - r * .5, z + Math.sin(a) * r * 2], n: 6, m: 5, ...G }); } };
const tube = (k, x, y, z, s, c, d) => [[0, 0, .2, 1.1], [.34, .08, .16, .72], [-.32, .1, .17, .88]].forEach(([a, b, r, h]) => k.cyl(r * 1.1 * s, r * .8 * s, h * s, c, { p: [x + a * s, y + h * s / 2, z + b * s], n: 10, ...C }).ring(r * 1.02 * s, r * .22 * s, d, { p: [x + a * s, y + h * s, z + b * s], r: [HALF, 0, 0], n: 13, ...C }));
/* 눕힌 종이: (x, z)로 그린 모양을 두께 h로 세워요 */
const slab = (k, pts, y, h, c, o = {}) => k.sheet(pts.map(([x, z]) => [x, -z]), c, { t: h, p: [0, y + h / 2, 0], r: [-HALF, 0, 0], wobble: 0, ...C, ...o });
/* 떠 있는 해파리 등 */
function jellyLamp(k, x, z, c, h = 2.5) {
  k.cyl(.3, .36, .1, DARK, { p: [x, .05, z], n: 18, ...C }).ring(.31, .03, GOLD, { p: [x, .1, z], r: [HALF, 0, 0], n: 18 }).stick([x, .1, z], [x, h, z], .032, GOLD, { n: 7, ...AU });
  k.solid(new THREE.SphereGeometry(.42, 16, 7, 0, TAU, 0, HALF), c, { p: [x, h, z], ...G }).cyl(.42, .36, .07, '#FFF4FA', { p: [x, h - .03, z], n: 16, ...G }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; k.sheet([[-.05, 0], [.05, 0], [.07, -.25], [-.01, -.48], [-.06, -.72], [-.03, -.4], [-.08, -.2]], i % 2 ? c : '#FFF4FA', { t: .02, p: [x + Math.cos(a) * .25, h - .03, z + Math.sin(a) * .25], r: [0, -a, 0], wobble: 0, ...G }); }
}
const long_ = (t) => (t.kind === 'deep' ? .7 : 0), plate = (k, x, y, z, w) => k.box(w + .14, .56, .07, GOLD, { p: [x, y, z], ...AU }).box(w, .44, .08, DARK, { p: [x, y, z + .012], ...C });

/* ---------- 전시관: 어두운 곳 ---------- */
export function buildHall(k, c, { counter, plant, bench }) {
  /* 큰 돌판 바닥과 금빛 줄, 입구에서 바다까지 이어지는 불빛 길 */
  for (let x = -16; x <= 16; x += 4) if (x) k.box(.045, .012, 15, '#B8924A', { p: [x, .006, 4.4] }); for (let z = -1.2; z < 12; z += 3.3) [-1, 1].forEach((q) => k.box(18, .012, .045, '#B8924A', { p: [q * 11, .006, z] }));
  k.box(4, .02, 15, '#1A3059', { p: [0, .008, 4.4], ...C }).box(.07, .024, 15, GOLD, { p: [-2, .012, 4.4] }).box(.07, .024, 15, GOLD, { p: [2, .012, 4.4] }); for (let z = -2.6; z < 11.6; z += .95) [-1, 1].forEach((q) => k.cyl(.085, .085, .03, '#BFEFFF', { p: [q * 1.72, .03, z], n: 9, ...G }));
  /* 바다 수조의 받침과 천장 처마: 유리는 벽에서 벽까지 한 장 */
  const open = PATH.r + .1, half = SEA.w / 2 - open; [-1, 1].forEach((q) => { const x = q * (open + half / 2); k.box(half, SEA.y0 + .06, .34, NAVY, { p: [x, (SEA.y0 + .06) / 2, SEA.z1 + .12], ...C }).box(half, .07, .42, GOLD, { p: [x, SEA.y0 + .08, SEA.z1 + .12], ...C }).box(half, .05, .38, GOLD, { p: [x, .1, SEA.z1 + .13] }); });
  k.box(SEA.w, .9, .5, NAVY, { p: [0, 8.35, SEA.z1 + .1], ...C }).box(SEA.w, .09, .58, GOLD, { p: [0, 7.92, SEA.z1 + .1], ...C }).box(SEA.w, .07, .56, GOLD, { p: [0, 8.74, SEA.z1 + .1], ...C }); for (let x = -19; x <= 19; x += 1.9) k.ball(.1, GLOW, { p: [x, 8.34, SEA.z1 + .38], n: 8, m: 6, ...G });
  c.box(-open - half / 2, (PATH.end + SEA.z1 + .3) / 2, half / 2, (SEA.z1 + .3 - PATH.end) / 2); c.box(open + half / 2, (PATH.end + SEA.z1 + .3) / 2, half / 2, (SEA.z1 + .3 - PATH.end) / 2);
  for (let z = PATH.end; z > -12; z -= .35) { const d = z - .175 - PATH.dz, r = PATH.dr - .2, w = Math.max(Math.abs(d) < r ? Math.sqrt(r * r - d * d) : 0, z > PATH.end - .6 ? open : 0); if (!w) { c.box(0, (z - 12) / 2, 20, (z + 12) / 2); break; } [-1, 1].forEach((q) => c.box(q * (w + 20) / 2, z - .175, (20 - w) / 2, .175)); }
  /* 바루의 안내대, 바다를 바라보는 긴 의자, 해파리 등, 화분 */
  counter(k, 4.6, 7.6, 2.2, '#3F78B8', GOLD); c.box(4.6, 7.6, 1.15, .4); k.cyl(.2, .16, .24, '#E6F4FC', { p: [3.95, 1.13, 7.6], n: 12 }).cyl(.17, .15, .14, '#7CC4EC', { p: [3.95, 1.12, 7.6], n: 12, ...G }).box(.5, .04, .36, SNOW, { p: [5.1, 1.04, 7.6], r: [0, .2, 0] });
  [-3.7, 3.7].forEach((x) => { k.push([x, 0, -.9], [0, Math.PI, 0]); bench(k); k.pop(); c.box(x, -.9, .95, .35); c.seat('bench', x, -.9, Math.PI); });
  [[-3.3, 5.4, '#F9B7D6'], [3.3, 5.4, '#A9DDF9'], [-3.3, 9.9, '#A9DDF9'], [-11.3, -1.5, '#D9C2F7'], [11.2, -1.5, '#F9B7D6'], [-18.8, 5.6, '#F9B7D6'], [19, 6.4, '#A9DDF9']].forEach(([x, z, q], i) => { jellyLamp(k, x, z, q, 2.4 + (i % 2) * .3); c.round(x, z, .36); });
  [[7.4, 7.4], [-5.1, 7.6]].forEach(([x, z]) => { plant(k, x, z, 1.3); c.round(x, z, .36); });
  stands(k, c);
}
/* 아치 문: 물속 길에 들어가면 카메라를 가리지 않게 비켜 줘요 */
function archway(k) {
  const bow = (r, y, n = 22) => Array.from({ length: n + 1 }, (_, i) => [Math.cos(i / n * Math.PI) * r, y + Math.sin(i / n * Math.PI) * r]);
  const gate = (a, b, col, z, t) => k.sheet([[a, 0], ...bow(a, PATH.y), [-a, 0], [-b, 0], ...bow(b, PATH.y).reverse(), [b, 0]], col, { t, p: [0, 0, z], wobble: 0, edge: col === GOLD ? '#B98A35' : '#1A2F55', ...(col === GOLD ? AU : C) });
  gate(2.35, 1.6, NAVY, SEA.z1 + .28, .5); gate(2.42, 2.28, GOLD, SEA.z1 + .5, .12); gate(1.72, 1.58, GOLD, SEA.z1 + .5, .14); for (let i = 1; i < 12; i++) { const a = i / 12 * Math.PI; k.ball(.07, GLOW, { p: [Math.cos(a) * 2, PATH.y + Math.sin(a) * 2, SEA.z1 + .55], n: 8, m: 6, ...G }); }
  k.box(3.3, .78, .16, GOLD, { p: [0, 4.22, SEA.z1 + .56], ...AU }).box(3.12, .62, .18, DARK, { p: [0, 4.22, SEA.z1 + .575], ...C }); k.push([0, 4.64, SEA.z1 + .56]); k.sheet([[-.5, 0], [.5, 0], [.72, .36], [.5, .72], [.2, .9], [0, .96], [-.2, .9], [-.5, .72], [-.72, .36]], '#F9C9D4', { t: .14, ...C }); [-.44, -.2, 0, .2, .44].forEach((x) => k.stick([x * .4, .05, .09], [x * 1.2, .8 - Math.abs(x) * .5, .09], .02, SNOW)); k.ball(.13, '#FFFFFF', { p: [0, .1, .14], n: 10, m: 8, ...G }); k.pop();
}
/* 수조 받침들 */
function stands(k, c) {
  const drum = (t, r, h) => { k.cyl(r, r + .12, h, NAVY, { p: [t.x, h / 2, t.z], n: 40, ...C }); [[.08, .05], [h, .07]].forEach(([y, q]) => k.ring(r + .04, q, GOLD, { p: [t.x, y, t.z], r: [HALF, 0, 0], n: 44, ...AU })); k.ring(r + .34, .035, '#BFEFFF', { p: [t.x, .03, t.z], r: [HALF, 0, 0], n: 44, ...G }); plate(k, t.x, h / 2 + .01, t.z + r + .06, 2.9 + long_(t)); c.round(t.x, t.z, r + .1); };
  drum(T.pond, T.pond.r + .16, T.pond.y0); drum(T.reef, T.reef.r + .12, T.reef.y0); drum(T.deep, 1.9, .8); c.round(T.deep.x, T.deep.z, 2.15);
  /* 연못 원통의 금빛 테 */
  k.ring(T.pond.r + .05, .09, GOLD, { p: [T.pond.x, T.pond.y1 + .22, T.pond.z], r: [HALF, 0, 0], n: 44, ...AU }).cyl(T.pond.r + .06, T.pond.r + .06, .2, NAVY, { p: [T.pond.x, T.pond.y1 + .12, T.pond.z], n: 40, ...C });
  /* 깊은 바다: 닻줄을 감은 듯한 다리 넷이 유리 공을 받쳐요 */
  { const { x, z, r, y } = T.deep, low = y - 1.5, q = Math.sqrt(r * r - 1.5 * 1.5); k.cyl(1.25, 1.75, .5, DARK, { p: [x, 1, z], n: 32, ...C }).ring(q + .05, .1, GOLD, { p: [x, low, z], r: [HALF, 0, 0], n: 44, ...C }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + HALF / 3; k.stick([x + Math.cos(a) * 1.55, .8, z + Math.sin(a) * 1.55], [x + Math.cos(a) * (q + .08), low, z + Math.sin(a) * (q + .08)], .09, GOLD, { n: 8, ...AU }).ball(.14, GOLD, { p: [x + Math.cos(a) * (q + .08), low, z + Math.sin(a) * (q + .08)], n: 9, m: 7, ...C }); } k.ring(.5, .07, GOLD, { p: [x, y + r - .02, z], r: [HALF, 0, 0], n: 24, ...AU }).ball(.16, GOLD, { p: [x, y + r + .12, z], n: 10, m: 8, ...C }); }
  /* 강: 받침과 금빛 틀 */
  { const { x, z, w, d, y0, y1 } = T.river; k.box(w + .3, y0, d + .2, NAVY, { p: [x, y0 / 2, z], ...C }); [[y0, .1], [.08, .07]].forEach(([y, h]) => k.box(w + .44, h, d + .34, GOLD, { p: [x, y, z], ...AU })); [-1, 1].forEach((q) => k.box(.12, y1 - y0 + .1, .12, GOLD, { p: [x + q * (w / 2 + .06), (y0 + y1) / 2, z + d / 2], ...AU })); k.box(w + .3, .11, .14, GOLD, { p: [x, y1 + .04, z + d / 2], ...AU }); plate(k, x, y0 / 2 + .01, z + d / 2 + .16, 2.9); c.box(x, z, w / 2 + .2, d / 2 + .15); c.box(-18.9, .2, 1.1, 1.5); }
}

/* ---------- 수조 속: 환한 곳 (같은 종이를 밝게 비춰요) ---------- */
let bright = null; const lit = () => bright || (bright = Object.fromEntries(Object.entries(MAT).map(([n, m]) => { if (n === 'glow') return [n, m]; const q = m.clone(); q.color.setRGB(1.75, 1.95, 2.1); return [n, q]; })));
function decor() {
  const k = new Kit();
  /* 바다 바닥: 물속 길과 둥근 유리 방 자리는 비워요 */
  const q = PATH.r + .1, ring = []; for (let i = 0; i <= 26; i++) { const a = .71 + i / 26 * (TAU - 1.42); ring.push([-Math.sin(a) * 2.52, PATH.dz + Math.cos(a) * 2.52]); }
  slab(k, [[-20, SEA.z1], [-q, SEA.z1], ...ring, [q, SEA.z1], [20, SEA.z1], [20, -12], [-20, -12]].reverse(), 0, SEA.y0, '#E6CF9E', { edge: '#3B62A0' });
  [['#1C66A8', 3.1, .5, .75, 0, -11.84], ['#185893', 2.1, .72, .6, 2, -11.74], ['#15497C', 1.25, 1.05, .42, 4, -11.62]].forEach(([c, h, n, a, ph, z]) => k.sheet(wave(40, h, n, a, ph), c, { t: .03, p: [0, SEA.y0, z], edge: c, wobble: 0, ...G }));
  const y = SEA.y0 - .02, greens = ['#4FB36A', '#6FCB74', '#3F9F7A', '#8FD97F'];
  /* 켈프 숲 (왼쪽) */
  [[-19.2, -5, 6.2], [-18.3, -7.5, 6.9], [-17.4, -5.9, 5.1], [-16.5, -9.4, 7], [-15.6, -7, 5.8], [-14.5, -10.2, 6.4], [-13.4, -8.4, 4.4], [-18.9, -10.4, 7.1], [19.1, -9.8, 6.8], [18.2, -7.4, 5.4], [6.1, -10.8, 5], [-5.4, -11, 5.6]].forEach(([x, z, h], i) => kelp(k, x, y, z, h, greens[i % 4], '#2F8A5C'));
  /* 바위 아치 */
  for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI; k.ball(.62 + Math.sin(i * 2.3) * .12, i % 2 ? '#6F83AC' : '#8296BD', { p: [-9.6 + Math.cos(a) * 2.35, y + Math.sin(a) * 2.9, -9.5 + Math.sin(i) * .15], s: [1.15, 1, 1.1], n: 9, m: 7, ...N }); } [-11.6, -7.5].forEach((x, i) => { coral(k, x, y + .2, -8.5, 1.5, ['#F58F7A', '#F2B84B'][i]); fan(k, x + .9, y, -8.7, 1.1, ['#E888B0', '#B98FE8'][i]); }); fan(k, -9.6, y + 3.3, -9.3, .8, '#F58FB0');
  /* 가라앉은 배 */
  k.push([10.2, y + .15, -9.7], [0, -.22, -.16], [1.95, 1.95, 1.95]); k.sheet([[-1.7, .95], [-1.25, 0], [1.05, 0], [1.75, 1.15], [1.1, .82], [-.9, .74]], '#B07C4C', { t: .62, edge: '#8C5E3C', ...K }).sheet([[-1.45, .56], [-1.34, .36], [1.34, .36], [1.5, .56]], '#8C5E3C', { t: .05, p: [0, 0, .33] }).sheet([[-1.72, .98], [-1.6, .8], [-.9, .78], [-.9, .9]], '#D9AC73', { t: .66 }); [-.75, -.25, .25, .75].forEach((x) => k.ring(.13, .035, GOLD, { p: [x, .6, .34], n: 14, ...AU }).sheet(circle(.1, 10), '#2B4A6E', { t: .02, p: [x, .6, .33], wobble: 0 }));
  k.stick([-.1, .7, 0], [.02, 2.75, 0], .06, '#8C5E3C', K).stick([-.75, 2.2, 0], [.8, 2.3, 0], .035, '#8C5E3C', K).sheet([[-.66, 0], [.7, .06], [.62, -1.05], [.3, -.86], [.05, -1.1], [-.2, -.9], [-.5, -1.06]], '#FFF1D8', { t: .03, p: [0, 2.2, .05], ...C }).sheet(circle(.16, 14), '#E8685C', { t: .03, p: [0, 1.75, .09], wobble: 0 }).sheet([[0, 0], [.42, -.12], [0, -.24]], '#E8685C', { t: .02, p: [.02, 2.74, 0], wobble: 0 }); k.pop(); c_(k, 12.6, y, -7.6);
  /* 가라앉은 신전 */
  [[15.4, 3.6], [17, 4.4], [18.6, 2.3]].forEach(([x, h]) => { k.cyl(.34, .4, h, '#DDE6EE', { p: [x, y + h / 2, -10.3], n: 14, ...C }).box(1.05, .2, 1, '#C6D3E0', { p: [x, y + .1, -10.3], ...C }); for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; k.stick([x + Math.cos(a) * .37, y + .2, -10.3 + Math.sin(a) * .37], [x + Math.cos(a) * .34, y + h, -10.3 + Math.sin(a) * .34], .022, '#B5C5D6', { n: 4 }); } if (h > 3) k.box(1, .24, 1, '#C6D3E0', { p: [x, y + h + .1, -10.3], ...C }); }); k.box(2.9, .34, .9, '#DDE6EE', { p: [16.2, y + 4.36, -10.3], r: [0, 0, .4], ...C });
  /* 물속 길 양옆의 산호 정원: 길에서 가장 가까이 보여요 */
  const tone = [['#F58F7A', '#FFC2A8'], ['#F7B23C', '#FFDB7A'], ['#B98FE8', '#DCC2F7'], ['#F58FB0', '#FFC9DA'], ['#5CC9B8', '#A6EBDD']];
  [[2.5, -4.3, 1.1], [3.7, -5.3, 1.5], [3.3, -6.9, 1.2], [3.9, -8.9, 1.5], [5.3, -6.5, 1.7], [6.6, -4.6, 1.2], [8.4, -6, 1.3], [13.4, -5.2, 1.4], [16.4, -6.4, 1.3]].forEach(([x, z, s], i) => [-1, 1].forEach((m) => { const [a, b] = tone[(i + (m > 0 ? 0 : 2)) % 5], X = m * x + (m > 0 ? 0 : .3); if (i % 4 === 3) tube(k, X, y, z, s * .85, a, b); else if (i % 4 === 1) { rock(k, X, y, z, s * .9); fan(k, X, y + .3 * s, z, s, a); } else { rock(k, X, y, z, s * .7); coral(k, X, y + .2 * s, z, s, a, b); } }));
  [[2.35, -5.7], [-2.5, -6.1], [4.6, -4.1], [-4.4, -4.3], [-7.6, -4.5], [11, -4.6]].forEach(([x, z], i) => anemone(k, x, y, z, .8 + (i % 2) * .2, ['#E888B0', '#9BD88F', '#F2A65A'][i % 3])); [[-3.1, -4, 1.2], [2.9, -7.9, 1.5], [-2.9, -8, 1.7], [7.5, -4.2, 1.3], [-10, -4.4, 1.5], [-12.4, -5, 1.9], [15, -4.4, 1.2], [18.8, -5, 2]].forEach(([x, z, h], i) => { weed(k, x, y, z, h, greens[i % 4], 1.5); weed(k, x + .3, y, z + .1, h * .7, greens[(i + 1) % 4], 1.4); });
  /* 유리 방 뒤쪽: 들어가면 정면으로 보여요 */
  [[-2.6, 1.5, 0], [-1.1, 1.15, 1], [.5, 1.6, 0], [2.1, 1.2, 2]].forEach(([x, s, m], i) => { const [a, b] = tone[(i * 2 + 1) % 5]; rock(k, x, y, -10.95, s * .7); if (m === 1) fan(k, x, y + .2, -10.9, s * 1.1, a); else if (m) tube(k, x, y, -10.8, s, a, b); else coral(k, x, y + .2, -10.9, s, a, b); }); [[-3.5, 3.2], [-1.9, 2.1], [1.3, 2.4], [3.1, 3.6]].forEach(([x, h], i) => { weed(k, x, y, -11.1, h, greens[i % 4], 1.7); weed(k, x + .35, y, -11.05, h * .66, greens[(i + 1) % 4], 1.5); });
  /* 보물 상자 */
  k.push([6, y, -5.9], [0, -.35, 0], [1.5, 1.5, 1.5]); k.box(.7, .32, .42, '#B07C4C', { p: [0, .16, 0], ...K }).box(.72, .06, .44, '#FFCF33', { p: [0, .33, 0] }).box(.7, .3, .1, '#C98A4B', { p: [0, .5, -.22], r: [-.35, 0, 0], ...K }); [[-.2, .02], [0, .08], [.2, .02], [-.08, .1], [.1, .1]].forEach(([a, h]) => k.ball(.09, '#FFE27A', { p: [a, .38 + h, 0], n: 7, m: 5, ...G })); k.pop();

  /* 강: 겹겹이 선 산, 벼랑과 폭포 자리, 자갈과 물풀 */
  { const { x, z, w, d, y0, y1 } = T.river, zb = z - d / 2; k.box(w, .2, d - .1, '#CDB487', { p: [x, y0 + .06, z], ...N }); [['#6FB7C9', 2.55, .9], ['#57A38F', 1.9, 1.3], ['#4C9170', 1.15, 1.9]].forEach(([c, h, n], i) => k.sheet(wave(w, h, n, .2, i * 2), c, { t: .05, p: [x, y0 + .1, zb + .1 + i * .07], edge: c, wobble: 0, ...C }));
    for (let i = 0; i < 9; i++) { const r = 1.75 - i * .1, pts = []; for (let j = 0; j < 13; j++) { const a = j / 13 * TAU, e = r * (1 + Math.sin(j * 2.1 + i * 1.7) * .1); pts.push([-18.35 + Math.cos(a) * e * .95 + Math.sin(i) * .08, -.05 + Math.sin(a) * e * .85]); } slab(k, pts, i * .68, .7, ['#8C9A92', '#7A8A84', '#9BA896'][i % 3], { edge: '#64756F' }); }
    slab(k, [[-19.6, -1], [-17, -1], [-16.9, .7], [-17.6, 1], [-19.6, .9]], 6.1, .16, '#6DBB63', { edge: '#4FA04E' }); [[-18.9, -.5, 1.6], [-17.7, -.7, 1.2], [-19.3, .3, 1]].forEach(([a, b, s]) => [0, .42, .8].forEach((h, i) => k.cone((.62 - i * .15) * s, .75 * s, i % 2 ? '#4FA86A' : '#3E9460', { p: [a, 6.25 + h * s, b], n: 9 })));
    [[-2.6, 1.5], [-2, 1], [-.5, 1.4], [1, .9], [2.3, 1.8], [2.7, 1.2]].forEach(([a, h], i) => weed(k, x + a, y0 + .12, z - .75 + (i % 3) * .28, h, greens[i % 4], 1.2)); rock(k, x - 1.3, y0 + .12, z - .4, .8, '#9AA99F'); rock(k, x + 1.7, y0 + .12, z + .2, .6, '#B4AC9A'); rock(k, x - 2.5, y0 + .12, z + .5, .55, '#8C9A92'); k.cyl(.17, .21, 2.2, '#A9764A', { p: [x + .5, y0 + .4, z - .5], r: [0, .12, HALF - .1], n: 10, ...K }).cyl(.15, .15, .04, '#F0D9A8', { p: [x + 1.6, y0 + .51, z - .62], r: [0, .12, HALF - .1], n: 10 }); }

  /* 연못: 바닥에서 물 위까지 올라가는 연잎 줄기, 연꽃 */
  { const { x, z, r, y0, y1 } = T.pond; k.cyl(r - .05, r - .05, .18, '#B7A46C', { p: [x, y0 + .08, z], n: 36, ...N }); rock(k, x - .7, y0 + .15, z + .3, .9, '#8F9C86', '#A8A58C'); rock(k, x + 1, y0 + .15, z - .6, .8, '#A8A58C');
    [[-1.3, -.7, .78], [.2, -1.25, .9], [1.35, -.35, .66], [-.35, .55, .6], [.95, .95, .5], [-1.35, .75, .48]].forEach(([a, b, s], i) => { const at = (t) => [x + a * (.35 + t * .65) + Math.sin(t * 4 + i) * .16, y0 + .1 + (y1 - y0 - .15) * t, z + b * (.35 + t * .65)]; for (let j = 0; j < 7; j++) k.stick(at(j / 7), at((j + 1) / 7), .042, i % 2 ? '#6BAF5C' : '#548F4E', { n: 6, ...C }); k.cyl(s, s * .94, .05, i % 2 ? '#74CB68' : '#5DB862', { p: [x + a, y1 + .02, z + b], n: 20, ...C }); for (let j = 0; j < 7; j++) { const v = j / 7 * TAU; k.stick([x + a, y1 - .02, z + b], [x + a + Math.cos(v) * s * .86, y1 - .02, z + b + Math.sin(v) * s * .86], .016, '#3F8A4C', { n: 4 }); }
      if (i % 2 === 0) { for (let j = 0; j < 9; j++) { const v = j / 9 * TAU, e = j % 2 ? .2 : .3; k.ball(.17, j % 2 ? '#FBC9DA' : '#F79FC0', { p: [x + a + Math.cos(v) * e, y1 + .2, z + b + Math.sin(v) * e], s: [.8, 1.4, .8], n: 8, m: 6, ...C }); } k.ball(.11, '#FFE27A', { p: [x + a, y1 + .3, z + b], n: 8, m: 6, ...G }); } });
    [[-1.7, .3, 1.9], [1.75, .2, 2.3], [.4, 1.5, 1.1], [-1, -1.5, 2.8], [1.2, -1.3, 3]].forEach(([a, b, h], i) => { weed(k, x + a, y0 + .15, z + b, h, greens[i % 4], 1.5); weed(k, x + a * .88, y0 + .15, z + b * .9, h * .66, greens[(i + 2) % 4], 1.4); }); }

  /* 깊은 바다: 연기 나는 굴뚝과 빛나는 알갱이 */
  { const { x, z, r, y } = T.deep, f = y - 1.65; k.cyl(1.98, 1.5, .3, '#56639A', { p: [x, f - .1, z], n: 30, ...N }); [[-1, -.6, 1.7], [-.35, -1, 1.1], [1.15, -.5, 1.35]].forEach(([a, b, h], i) => { k.cyl(.16, .36, h, '#5A679E', { p: [x + a, f + h / 2, z + b], n: 9, ...C }); for (let j = 0; j < 4; j++) k.ball(.1 + j * .05, '#7F8FC9', { p: [x + a + Math.sin(j * 2 + i) * .12, f + h + .12 + j * .26, z + b], n: 7, m: 5, ...C }); }); rock(k, x + .5, f + .05, z + .5, .8, '#67749F'); rock(k, x - 1, f + .05, z + .7, .6, '#5A679E'); [[-.2, .3, '#7CE3E8'], [1.35, .55, '#C49BF2'], [-1.35, .1, '#F59BD0'], [.5, -1.2, '#7CE3E8']].forEach(([a, b, c], i) => fan(k, x + a, f + .04, z + b, .5 + (i % 2) * .16, c, '#E9FBFF'));
    for (let i = 0; i < 46; i++) { const v = i * 2.4, h = Math.sin(i * 7.7) * 2.1, e = Math.sqrt(Math.max(.1, (r - .2) ** 2 - h * h)) * (.35 + frac(i * .37) * .62); k.sheet(starPts(.045 + (i % 3) * .022), ['#FFF3B0', '#BFEFFF', '#F5C6EE'][i % 3], { t: .02, p: [x + Math.cos(v) * e, y + h, z + Math.sin(v) * e], wobble: 0, ...G }); } }

  /* 산호 산 */
  { const { x, z, r, y0 } = T.reef; k.cyl(r - .06, r - .06, .2, '#FBEBC4', { p: [x, y0 + .08, z], n: 40, ...N }); [[0, 0, .1, 1.5], [-.7, .2, .2, 1], [.75, -.1, .2, 1.1], [.1, 0, .95, 1.05], [-.2, .1, 1.5, .7]].forEach(([a, b, h, s], i) => k.ball(.72 * s, i % 2 ? '#9FB0C8' : '#B3C1D4', { p: [x + a, y0 + h, z + b], s: [1.15, .85, 1], n: 10, m: 8, ...N }));
    [[-.1, 0, 2, 1.1], [-.85, .35, 1.15, 1], [.8, .2, 1.2, 1.1], [-1.4, .5, .4, .9], [1.5, .4, .35, 1], [.1, .8, 1, .9], [-.6, -.6, 1.3, 1]].forEach(([a, b, h, s], i) => { const [p, q_] = tone[i % 5]; if (i % 3 === 1) fan(k, x + a, y0 + h, z + b, s * .85, p); else coral(k, x + a, y0 + h, z + b, s, p, q_); }); tube(k, x - .2, y0 + .15, z + 1.45, .7, '#B98FE8', '#DCC2F7'); tube(k, x + 2.2, y0 + .15, z + .5, .8, '#5CC9B8', '#A6EBDD'); tube(k, x - 2.3, y0 + .15, z - .2, .9, '#F7B23C', '#FFDB7A'); anemone(k, x + 1, y0 + .15, z + 1.5, .9, '#E888B0'); anemone(k, x - 1.4, y0 + .15, z + 1.6, .8, '#9BD88F'); anemone(k, x - 2.2, y0 + .15, z + 1, .6, '#F2A65A');
    [[2, 1.6, .5], [-.7, 2.3, .4], [1.9, -1.2, .9], [-1.8, -1.3, .9]].forEach(([a, b, s], i) => rock(k, x + a, y0 + .15, z + b, s, '#B3C1D4')); [[.4, 2.5, '#F7894A'], [-1.9, 1.9, '#F58FB0']].forEach(([a, b, c]) => k.sheet(starPts(.2, .5), c, { t: .06, p: [x + a, y0 + .22, z + b], r: [-HALF, 0, 0], ...C })); }
  const g = k.build(), m = lit(); g.children.forEach((q_) => { const n = Object.keys(MAT).find((i) => MAT[i] === q_.material); q_.material = m[n]; q_.castShadow = false; q_.receiveShadow = false; }); return g;
}
/* 배 옆에 쓰러진 항아리 */
const c_ = (k, x, y, z) => [[0, .5, 1], [.9, -.6, .75]].forEach(([a, r, s]) => { k.push([x + a, y + .28 * s, z + a * .3], [0, a, r], [s, s, s]); k.ball(.36, '#D9936A', { p: [0, 0, 0], s: [1, 1.15, 1], n: 12, m: 9, ...C }).cyl(.15, .2, .3, '#C97B55', { p: [0, .48, 0], n: 11, ...C }).ring(.17, .05, '#E6AE88', { p: [0, .62, 0], r: [HALF, 0, 0], n: 13, ...C }).ring(.36, .025, SNOW, { p: [0, .05, 0], r: [HALF, 0, 0], n: 20 }); k.pop(); });

/* 아치 길의 유리 */
function tunnel() {
  const n = 20, prof = [[PATH.r, SEA.y0], ...Array.from({ length: n + 1 }, (_, i) => [Math.cos(i / n * Math.PI) * PATH.r, PATH.y + Math.sin(i / n * Math.PI) * PATH.r]), [-PATH.r, SEA.y0]], z = [SEA.z1, PATH.end], pos = [], idx = [];
  prof.forEach(([x, y]) => z.forEach((q) => pos.push(x, y, q))); for (let i = 0; i < prof.length - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function beams() {
  const list = [-18, -14.5, -11, -7.5, -4, -1, 2.2, 5.4, 9, 12.6, 16], pos = [], uv = [], ph = [];
  list.forEach((x, i) => { const z = -5 - frac(i * .618) * 5.6, w = .5 + (i % 3) * .2, a = [x, 8.1], b = [x - 2.2 - (i % 2) * .6, 1 + (i % 3) * .5], v = [[b[0] - w * 1.8, b[1], 0, 0], [b[0] + w * 1.8, b[1], 1, 0], [a[0] + w, a[1], 1, 1], [a[0] - w, a[1], 0, 1]]; [0, 1, 2, 0, 2, 3].forEach((j) => { pos.push(v[j][0], v[j][1], z); uv.push(v[j][2], v[j][3]); ph.push(i * 1.9); }); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('ph', new THREE.Float32BufferAttribute(ph, 1)); return g;
}

/* 멀리 있는 물고기일수록 물빛에 잠겨요 */
const skins = {}, skin = (id, big, far) => { const q = Math.round(clamp(far, 0, 1) * 3), base = big ? bigMaterial(id) : iconMaterial(id); if (!q) return base; const key = `${id}${big ? 'b' : ''}${q}`; if (!skins[key]) { skins[key] = base.clone(); skins[key].defines = { NO_FADE: '' }; skins[key].color.set('#FFFFFF').lerp(new THREE.Color('#5E9FD6'), q / 3 * .62); } return skins[key]; };
const card = new THREE.PlaneGeometry(1, 1); card.translate(0, .42, 0);

/* ---------- 물, 유리, 빛, 물고기 ---------- */
export function fillTanks(group, museum, room, text) {
  const put = (geo, m, x, y, z, order) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.renderOrder = order; q.frustumCulled = false; group.add(q); return q; }, plane = (w, h) => new THREE.PlaneGeometry(w, h);
  const wet = decor(); group.add(wet);
  put(plane(SEA.w, SEA.y1 + .2), mat('sea', () => water('#4CC3EE', '#0C3A78', 0, SEA.y1, { rays: 1 })), 0, (SEA.y1 + .2) / 2, SEA.z0 - .02, 0);
  put(beams(), mat('beam', beam), 0, 0, 0, 4); put(plane(SEA.w, SEA.y1 - SEA.y0), mat('front', () => glass('#8FD3F5', .035, .12)), 0, (SEA.y0 + SEA.y1) / 2, SEA.z1, 6);
  const clear = mat('tube', () => { const m = glass('#BFE9FB', .045, .55); m.side = THREE.DoubleSide; return m; }); put(tunnel(), clear, 0, 0, 0, 5); put(new THREE.SphereGeometry(PATH.dr, 32, 12, 0, TAU, 0, HALF), clear, 0, PATH.dy, PATH.dz, 5); put(new THREE.CylinderGeometry(PATH.dr, PATH.dr, PATH.dy - SEA.y0, 32, 1, true), clear, 0, (PATH.dy + SEA.y0) / 2, PATH.dz, 5);
  const ribs = [-4.5, -5.8].map((z) => { const q = new Kit(); q.ring(PATH.r + .02, .04, GOLD, { p: [0, PATH.y, z], arc: Math.PI, n: 26, ...AU }); [-1, 1].forEach((s) => q.stick([s * (PATH.r + .02), .7, z], [s * (PATH.r + .02), PATH.y, z], .04, GOLD, AU)); const g = q.build({ cast: false }); g.userData.z = z; group.add(g); return g; }), gate = new Kit(); archway(gate); const door = gate.build({ cast: false }); group.add(door);
  const frame = new Kit(); frame.ring(PATH.dr + .02, .06, GOLD, { p: [0, SEA.y0 + .05, PATH.dz], r: [HALF, 0, 0], n: 44, ...AU }); [-1, 1].forEach((q) => frame.box(.12, .08, 2.8, GOLD, { p: [q * (PATH.r + .03), SEA.y0 + .04, -4.6], ...AU })); for (let i = 0; i < 18; i++) { const a = HALF + .8 + i / 17 * (TAU - 1.6); frame.ball(.07, '#BFEFFF', { p: [Math.cos(a) * 2.3, .1, PATH.dz + Math.sin(a) * 2.3], n: 7, m: 5, ...G }); } group.add(frame.build({ cast: false }));
  put(plane(40, 24).rotateX(-HALF), mat('ripple', ripple), 0, .034, 0, 1);

  { const { x, z, w, d, y0, y1 } = T.river, h = y1 - y0; put(plane(w, h), mat('rfront', () => glass('#BFE9FB', .1, .2)), x, (y0 + y1) / 2, z + d / 2 - .02, 6); const top = put(plane(w, d - .1).rotateX(-HALF), mat('rtop', () => new THREE.MeshBasicMaterial({ color: '#7CC9E6', transparent: true, opacity: .5, depthWrite: false })), x, y1 - .12, z, 3); top.material.defines = { NO_FADE: '' }; put(plane(1.7, 2.75), mat('fall', fall), -17.05, 4.72, 1.42, 4).rotation.y = .3; put(plane(1.5, .9).rotateX(-1.25), mat('fall', fall), -17.3, 6.18, 1.02, 4); }
  { const { x, z, r, y0, y1 } = T.pond, h = y1 - y0, tube_ = (R) => new THREE.CylinderGeometry(R, R, h, 48, 1, true), y = (y0 + y1) / 2; put(tube_(r - .04), mat('pback', () => water('#8BE3CB', '#1F7F78', y0, y1, { rays: .35, alpha: .8, side: THREE.BackSide })), x, y, z, 2); put(tube_(r), mat('pfront', () => glass('#C9F5E6', .07, .6)), x, y, z, 5); const top = put(new THREE.CircleGeometry(r - .05, 40).rotateX(-HALF), mat('ptop', () => new THREE.MeshBasicMaterial({ color: '#A6ECD8', transparent: true, opacity: .45, depthWrite: false, side: THREE.DoubleSide })), x, y1, z, 3); top.material.defines = { NO_FADE: '' }; }
  { const { x, z, r, y } = T.deep; put(new THREE.SphereGeometry(r - .03, 40, 28), mat('dback', () => water('#2C3F9A', '#0A1030', y - r, y + r, { side: THREE.BackSide })), x, y, z, 0); put(new THREE.SphereGeometry(r, 40, 28), mat('dfront', () => glass('#9FB4FF', .05, .75)), x, y, z, 5); }
  { const { x, z, r, y0 } = T.reef; put(new THREE.SphereGeometry(r - .04, 44, 18, 0, TAU, 0, HALF), mat('fback', () => water('#8FE9F5', '#2FA3CF', y0, y0 + r, { rays: .3, alpha: .72, side: THREE.BackSide })), x, y0 + .05, z, 2); put(new THREE.SphereGeometry(r, 44, 18, 0, TAU, 0, HALF), mat('ffront', () => glass('#D6F7FF', .05, .65)), x, y0 + .05, z, 5); }

  /* 물고기: 벽 수조와 강에서는 오가고, 둥근 수조에서는 빙글빙글 돌아요 */
  let sign = null; const fish = [], bubbles = [], add = (id, s, far, o) => { const m = new THREE.Mesh(card, skin(id, s > 1.05, far)); m.userData.shared = true; m.scale.setScalar(s); m.position.set(o.x, o.y, o.z); group.add(m); fish.push({ m, s, ...o }); };
  TANKS.forEach((t) => {
    const all = Object.keys(ITEMS).filter((id) => ITEMS[id].kind === t.kind), here = all.filter((id) => museum[id]), name = `${t.name}  ${here.length} / ${all.length}`, f = { w: t.kind === 'deep' ? 620 : 512, h: 96, size: 62, color: '#FFE9B0', glow: 1 };
    if (t.kind === 'sea') { text('바닷속 길', 2.7, 0, 4.2, SEA.z1 + .68, { ...f, size: 74, font: '"Single Day"', weight: 400 }, 0, (m) => { sign = m; }); [-6.6, 6.6].forEach((x) => text(name, 3, x, .36, SEA.z1 + .3, f)); } else text(name, 2.8 + long_(t) * .9, t.x, (t.y0 || .8) / 2 + .01, t.z + (t.kind === 'deep' ? 1.9 : t.r ? t.r + (t.kind === 'pond' ? .16 : .12) : t.d / 2 + .1) + .12, f);
    all.forEach((id, i) => {
      if (!museum[id]) return; const it = ITEMS[id], big = it.big || .72, a = frac(i * .618 + .3), b = frac(i * .381 + .12), v = .36 + ((i * 7) % 5) * .07, side = i % 2 ? 1 : -1, ph = frac(i * .618 + .1) * TAU, base = { ph, bob: it.low ? .012 : .07 };
      if (t.kind === 'sea') {
        const s = Math.min(4.3, big * (big > 1.15 ? 1.5 : 1.35)), n = it.crowd ? Math.min(18, it.crowd * 2) : 1; let x = 0, y, z, amp, sp = v;
        if (it.low && s < 1.9) { x = side * (3.5 + (i * 2.63) % 14.5); z = -4 - b * 1.9; amp = .7; y = SEA.y0 - .02; sp = .2; }
        else if (s >= 1.9) { y = Math.min(SEA.y1 - s * .95, 3.95 + a * 1.6); z = -5 - b * 5.4; amp = 12 + a * 5; sp = .75 + b * .4; }      /* 큰 친구들은 물속 길 위로 지나가요 */
        else if (i % 3 === 0) { y = 4.1 + a * (SEA.y1 - 4.3 - s); z = -4.3 - b * 6.4; amp = 9 + b * 7; sp = .7 + a * .4; }
        else if (i % 3 === 1) { y = SEA.y0 + .5 + a * 2.4; z = -10.45 - b * .25; amp = 4.5 + b * 5; sp = .5 + b * .3; }      /* 유리 방 뒤로 지나가요 */
        else { x = side * (6.2 + (i * 3.1) % 9.5); amp = Math.min(4.4, Math.abs(x) - 3 - s * .3); z = -4.1 - b * 6.6; y = SEA.y0 + .35 + a * 3.2; }
        for (let j = 0; j < n; j++) { const q = j * 2.4, r = j ? .32 + Math.sqrt(j) * .3 : 0; add(id, s * (j ? .86 + (j % 3) * .07 : 1), (-4.4 - z) / 6.4, { ...base, x: x + Math.cos(q) * r * 1.3, y: Math.max(SEA.y0 + .05, y + Math.sin(q) * r * .8), z: z + (j % 4) * .07, amp, v: sp / amp, ph: ph + (j % 3) * .02 }); } return;
      }
      const n = it.crowd || 1;
      if (t.kind === 'river') { const s = Math.min(big * 1.15, 2.1), h = t.y1 - t.y0, y = t.y0 + .18 + (it.low ? 0 : a * Math.max(0, h - s - .35)), amp = Math.max(.3, t.w / 2 - s * .5 - (n > 1 ? .5 : .1)), z = t.z + t.d / 2 - .4 - b * 1.5; for (let j = 0; j < n; j++) { const q = j * 2.4, r = j ? .32 + (j % 3) * .14 : 0; add(id, s, 0, { ...base, x: t.x + Math.cos(q) * r, y: clamp(y + Math.sin(q) * r * .7, t.y0 + .15, t.y1 - s * .9), z: z + (j % 3) * .05, amp, v: (it.low ? .22 : v) / amp }); } return; }
      /* 둥근 수조: 높이마다 유리 안쪽에 닿지 않는 반지름으로 돌아요 */
      const s = Math.min(big * (t.kind === 'deep' ? 1.05 : 1.25), t.kind === 'deep' ? 2 : t.kind === 'reef' ? 2 : 1.45), R = t.r - .15;
      if (it.low && s < 1.7) { const g = (i * 1.3) % 2.4 + .37, e = t.kind === 'deep' ? 1.05 : R * .72; for (let j = 0; j < n; j++) add(id, s, 0, { ...base, x: t.x + Math.cos(g + j * .3) * e, y: t.kind === 'deep' ? t.y - 1.5 : t.y0 + .16, z: t.z + Math.sin(g + j * .3) * e + .1, amp: .22, v: .9 }); return; }
      let y, r; if (t.kind === 'pond') { y = t.y0 + .5 + a * (t.y1 - t.y0 - .75 - s); r = (R - s * .28) * (.72 + b * .28); } else if (t.kind === 'deep') { const room_ = Math.max(.1, R * .82 - s * .5), h = (a * 2 - 1) * room_; y = t.y + h - s * .42; r = clamp(Math.sqrt(Math.max(.05, R * R - (Math.abs(h) + s * .36) ** 2)) - s * .34, .2, 1.75); } else { const h = .35 + a * 1.75; y = t.y0 + h; r = clamp(Math.sqrt(Math.max(.1, R * R - (h + s * .7) ** 2)) - s * .2, .9, 2.75); }
      for (let j = 0; j < n; j++) add(id, s * (j ? .9 : 1), 0, { ...base, ring: 1, x: t.x, z: t.z, y: y + (j ? Math.sin(j * 2.4) * .22 : 0), r: r - (j % 3) * .12, v: side * v * (t.kind === 'deep' ? .8 : 1.15) / Math.max(.6, r), ph: ph + j * .26 });
    });
  });

  /* 거품: 바위틈과 굴뚝, 폭포 아래에서 올라와요 */
  const up = (x, y, z, h, n, w, v = .5) => { for (let i = 0; i < n; i++) bubbles.push([x + Math.sin(i * 37.7 + x) * w, y, z + Math.sin(i * 11.3) * w * .6, h * (.75 + frac(i * .37) * .25), v * (.7 + frac(i * .71) * .6) / h, frac(i * .618)]); };
  [[-2.3, -4.6], [2.5, -7.4], [-12.4, -7.5], [7.9, -6.4], [16, -7], [-6.4, -9]].forEach(([x, z]) => up(x, SEA.y0, z, 7.1, 11, .3, .9)); up(T.pond.x + .6, T.pond.y0 + .2, T.pond.z + 1, 5, 12, .25, .8); up(T.pond.x - 1.2, T.pond.y0 + .2, T.pond.z - .3, 5, 8, .2, .8); up(T.reef.x - 1.7, T.reef.y0 + .2, T.reef.z + 1.3, 1.9, 9, .2); up(T.reef.x + 1.5, T.reef.y0 + .2, T.reef.z + .6, 2, 8, .2); up(T.deep.x - .2, T.deep.y - 1.5, T.deep.z + .6, 3.3, 9, .3); up(T.river.x + 1.9, T.river.y0 + .2, T.river.z + .5, 2.2, 7, .25); up(-17.1, 3.3, 1.55, .5, 16, .75, .7);
  const foam = new THREE.InstancedMesh(new THREE.SphereGeometry(.06, 7, 5), mat('foam', () => { const m = new THREE.MeshBasicMaterial({ color: '#EAF8FF', transparent: true, opacity: .8, depthWrite: false }); m.defines = { NO_FADE: '' }; return m; }), bubbles.length), one = new THREE.Matrix4(); foam.frustumCulled = false; foam.renderOrder = 4; group.add(foam);
  /* 저 멀리 은빛 물고기 떼가 공처럼 뭉쳐 돌아요 (풍경) */
  const shape = new THREE.Shape(); shape.moveTo(-.16, 0); shape.quadraticCurveTo(-.02, .1, .1, .01); shape.lineTo(.17, .07); shape.lineTo(.15, 0); shape.lineTo(.17, -.07); shape.lineTo(.1, -.01); shape.quadraticCurveTo(-.02, -.1, -.16, 0);
  const COUNT = 130, flock = new THREE.InstancedMesh(new THREE.ShapeGeometry(shape, 4), mat('flock', () => { const m = new THREE.MeshBasicMaterial({ color: '#8FD0F2', side: THREE.DoubleSide, transparent: true, opacity: .62, depthWrite: false }); m.defines = { NO_FADE: '' }; return m; }), COUNT); flock.frustumCulled = false; flock.renderOrder = 1; group.add(flock);

  room.tide = (clock) => {
    CLOCK.value = clock; door.visible = SIGHT.n < .3; if (sign) sign.visible = door.visible; ribs.forEach((q) => { q.visible = SIGHT.n < .3 || q.userData.z < SIGHT.z - 4.6; });
    fish.forEach((f) => {
      const a = clock * f.v + f.ph, p = f.m.position; p.y = f.y + Math.sin(clock * 1.3 + f.ph) * f.bob;
      /* 끝에 닿으면 종이가 돌듯 천천히 뒤집혀요 */
      if (f.ring) { const c = Math.cos(a), s = Math.sin(a), q = clamp(s * 1.7, -1, 1) * Math.sign(f.v); p.x = f.x + c * f.r; p.z = f.z + s * f.r; f.m.scale.x = f.s * (Math.abs(q) < .16 ? .16 * (Math.sign(q) || 1) : q); } else { const q = -clamp(Math.cos(a) * 9, -1, 1); p.x = f.x + Math.sin(a) * f.amp; f.m.scale.x = f.s * (Math.abs(q) < .12 ? .12 : q); }
    });
    bubbles.forEach(([x, y, z, h, v, ph], i) => { const q = (clock * v + ph) % 1; one.makeScale(.5 + q * .8, .5 + q * .8, .5 + q * .8); one.setPosition(x + Math.sin(clock * 2 + ph * 9) * .07, y + q * h, z); foam.setMatrixAt(i, one); }); foam.instanceMatrix.needsUpdate = true;
    const X = Math.sin(clock * .07) * 9, Y = 5.2 + Math.sin(clock * .19) * .7; for (let i = 0; i < COUNT; i++) { const u = i * 2.4, r = Math.sqrt((i + .5) / COUNT) * 2.1, w = clock * (.5 - r * .1) + u, c = Math.cos(w), d = -Math.sin(w) < 0 ? 1 : -1, k = 1 + (i % 4) * .14; one.makeScale(d * k, k, k); one.setPosition(X + c * r * 1.35, Y + Math.sin(u * 1.7) * r * .55, SEA.z0 + .62 + Math.sin(w) * .25); flock.setMatrixAt(i, one); } flock.instanceMatrix.needsUpdate = true;
  };
  room.tide(CLOCK.value);

  /* 다가가서 보는 자리 */
  const spot = (kind, x, z, r, h = 2.5) => room.spots.push({ tank: kind, x, z, h, r, label: `${T[kind].name} 보기` });
  [-17, -12.8, -8.6, -5, 5, 8.6, 12.8, 17].forEach((x) => spot('sea', x, SEA.z1 + .75, 1.9)); spot('sea', 0, PATH.dz - .4, 2.3, 2.9); room.spots.push({ stroll: { x: 0, z: PATH.dz + .2 }, x: 0, z: SEA.z1 + 1, h: 2.4, r: 1.55, label: '바닷속 길로 들어가기' });
  [['pond', T.pond.r + .75], ['deep', 2.8], ['reef', T.reef.r + .75]].forEach(([q, r]) => [HALF, HALF - 1.15, HALF + 1.15, -HALF, -HALF - 1, -HALF + 1].forEach((a) => spot(q, T[q].x + Math.cos(a) * r, T[q].z + Math.sin(a) * r, 1.6))); [-1.7, 1.7].forEach((q) => spot('river', T.river.x + q, T.river.z + T.river.d / 2 + .7, 1.8));
}
