/* 수족관 여러 관이 함께 쓰는 것: 수조 목록, 물과 유리와 빛, 물속 소품, 물고기 움직이기.
   바다관은 aquarium.js, 민물관·산호관·심해관은 aquahalls.js */
import * as THREE from 'three';
import { Kit, MAT } from '../../js/paper.js';
import { ITEMS } from './data.js';
import { iconMaterial, bigMaterial } from './icons.js';

export const HALF = Math.PI / 2, TAU = Math.PI * 2, SNOW = '#FFFDF6', GOLD = '#E6B94F', NAVY = '#22406F', DARK = '#182D52', GLOW = '#FFE9A8';
export const C = { bucket: 'crayon' }, AU = { bucket: 'glow' }, G = { bucket: 'glow' }, N = { bucket: 'snow' }, K = { bucket: 'kraft' };
export const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), frac = (v) => v - Math.floor(v), smooth = (v) => { const t = clamp(v, 0, 1); return t * t * (3 - 2 * t); };
/* 수조: hall 어느 관인지 · x, z 가운데 · r 반지름 · w, d 너비와 깊이 · y0 바닥 · y1 물 위 (깊은 바다는 y 공의 가운데) */
export const T = {
  sea: { kind: 'sea', name: '바다 수조', hall: 'aquarium' },
  river: { kind: 'river', name: '강 수조', hall: 'aquarium:fresh', x: -7.6, z: -7.85, w: 20.4, d: 3.7, y0: .8, y1: 5.3 },
  pond: { kind: 'pond', name: '연못 수조', hall: 'aquarium:fresh', x: 11.2, z: -4.9, r: 4.1, y0: .85, y1: 7.6 },
  reef: { kind: 'reef', name: '산호 수조', hall: 'aquarium:reef', x: 0, z: -3.6, r: 6, y0: .8 },
  deep: { kind: 'deep', name: '깊은 바다 수조', hall: 'aquarium:deep', x: 0, z: -3.6, r: 4.2, y: 5.75 }
};

/* ---------- 물과 유리, 빛 (바닥이 둥글게 휘는 건 paper.js의 BEND와 같아요) ---------- */
export const CLOCK = { value: 0 };
const VERT = 'attribute float ph; varying vec3 vN, vV, vP; varying vec2 vUv; varying float vPh; void main() { vUv = uv; vPh = ph; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; float b = max(0., cameraPosition.z - w.z - 14.); w.y -= b * b * .0042; vec4 m = viewMatrix * w; vN = mat3(viewMatrix) * mat3(modelMatrix) * normal; vV = -m.xyz; gl_Position = projectionMatrix * m; }';
export const shader = (frag, u = {}, o = {}) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: `uniform float clock; varying vec3 vN, vV, vP; varying vec2 vUv; varying float vPh; ${frag.replace(/\}$/, '\n#include <colorspace_fragment>\n}')}`, uniforms: { clock: CLOCK, ...Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: typeof v === 'string' ? new THREE.Color(v) : v }])) }, transparent: true, depthWrite: false, ...o });
/* 물: 색종이를 겹겹이 붙인 듯한 물결 띠. rays 는 위에서 내려오는 빛줄기 */
export const water = (top, low, y0, y1, { rays = 0, alpha = 1, side = THREE.FrontSide } = {}) => shader(`uniform vec3 top, low; uniform vec2 span; uniform float rays, alpha; void main() {
  float h = clamp((vP.y - span.x) / (span.y - span.x), 0., 1.), s = (floor(h * 8. + sin(vP.x * .7 + vP.z * .5) * .32 + sin(vP.x * .23 + 1.) * .4) + .5) / 8.; h = mix(h, clamp(s, 0., 1.), .55);
  vec3 c = mix(low, top, pow(h, 1.2)); float x = vP.x + (8. - vP.y) * .32, r = sin(x * 1.15 + sin(clock * .21 + x * .3) * 1.1) * sin(x * .43 - clock * .12) + .35 * sin(x * 2.9 + clock * .3);
  c += rays * vec3(.25, .55, .7) * smoothstep(.2, 1.1, r) * h * h; gl_FragColor = vec4(c, alpha); }`, { top, low, span: new THREE.Vector2(y0, y1), rays, alpha }, { side, transparent: alpha < 1, depthWrite: alpha === 1 });
/* 유리: 비스듬히 보이는 가장자리일수록 하얗게 빛나요 */
export const glass = (tint, base, rim) => shader('uniform vec3 tint; uniform float base, rim; void main() { float f = pow(1. - abs(dot(normalize(vN), normalize(vV))), 2.6), g = smoothstep(.965, 1., sin(vP.x * 1.1 + vP.y * .75 + vP.z * .6)) * .05; gl_FragColor = vec4(mix(tint, vec3(1.), f * .7), base + g + rim * f); }', { tint, base, rim });
/* 바닥에 일렁이는 물그림자. pools: 수조마다 [x, z, 반지름, 빛깔], edge: 벽 수조의 유리가 있는 z, amt: 그 밝기 */
export const ripple = (pools, edge = -99, amt = 0) => shader(`uniform vec4 pool[3]; uniform vec3 hue[3]; uniform float edge, amt; float net(vec2 p, float t) { float a = sin(p.x * 1.3 + sin(p.y * 1.7 + t) * 1.2 + t) + sin(p.y * 1.5 + sin(p.x * 1.4 - t * .8) * 1.3 - t * .6); return pow(max(0., 1. - abs(a) * .62), 5.); }
  void main() { float t = clock * .55, n = net(vP.xz * 1.15, t) + .7 * net(vP.zx * 1.7 + 4., t * 1.2), far = max(0., vP.z - edge), sea = amt * exp(-far * .3) * (vP.z < edge ? .8 : 1.); vec3 c = vec3(.16, .5, .8) * sea * (.3 + n);
  for (int i = 0; i < 3; i++) { vec4 q = pool[i]; float d = max(0., length(vP.xz - q.xy) - q.z), e = exp(-d * q.w); c += e * (.2 + n * .5) * hue[i]; } gl_FragColor = vec4(c, 1.); }`,
{ pool: [0, 1, 2].map((i) => (pools[i] ? new THREE.Vector4(pools[i][0], pools[i][1], pools[i][2], .55) : new THREE.Vector4(0, 0, -999, .55))), hue: [0, 1, 2].map((i) => new THREE.Vector3(...(pools[i] ? pools[i][3] : [0, 0, 0]))), edge, amt }, { blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2 });
export const beam = () => shader('void main() { float e = smoothstep(0., .5, vUv.x) * smoothstep(1., .5, vUv.x), a = pow(vUv.y, 1.5) * e * (.5 + .5 * sin(clock * .45 + vPh)); gl_FragColor = vec4(vec3(.5, .82, 1.) * a * .42, 1.); }', {}, { blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
export const fall = () => shader('void main() { float x = vUv.x * 9., q = floor(x), s = fract(sin(q * 91.7) * 43.3), y = fract(vUv.y * 1.3 + clock * (.75 + s * .4) + s * 7.), a = smoothstep(.0, .25, y) * smoothstep(1., .55, y); vec3 c = mix(vec3(.2, .55, .78), vec3(.86, .97, 1.), a * .75 * step(.18, fract(x))); gl_FragColor = vec4(c, .86 * smoothstep(0., .06, vUv.x) * smoothstep(1., .94, vUv.x)); }', {}, { side: THREE.DoubleSide });
/* 물속에서 올려다본 물 표면: 안쪽으로 갈수록 뒷벽 물빛에 녹아들어요 */
export const ceiling = (top, glow, z0, z1) => shader(`uniform vec3 top, glow; uniform vec2 span; float net(vec2 p, float t) { float a = sin(p.x * 1.3 + sin(p.y * 1.7 + t) * 1.2 + t) + sin(p.y * 1.5 + sin(p.x * 1.4 - t * .8) * 1.3 - t * .6); return pow(max(0., 1. - abs(a) * .62), 4.); }
  void main() { float t = clock * .5, n = net(vP.xz * .8, t) + .6 * net(vP.zx * 1.3 + 4., t * 1.2), q = smoothstep(span.x, span.y, vP.z); gl_FragColor = vec4(mix(top, glow, clamp(.1 + q * .22 + n * (.25 + q * .5), 0., 1.)), 1.); }`, { top, glow, span: new THREE.Vector2(z0, z1) }, { side: THREE.DoubleSide, transparent: false, depthWrite: true });
const MATS = {}; export const mat = (id, make) => (MATS[id] = MATS[id] || make());      /* 다시 그릴 때마다 새로 만들지 않아요 */

/* ---------- 물속 소품 ---------- */
export const wave = (w, h, n, a, ph = 0) => { const p = [[-w / 2, 0], [w / 2, 0]], m = Math.round(w * 2.4); for (let i = 0; i <= m; i++) { const x = w / 2 - w * i / m; p.push([x, h + Math.sin(x * n + ph) * a + Math.sin(x * n * 2.3 + ph * 2) * a * .35]); } return p; };
export const weed = (k, x, y, z, h, c, w = 1) => k.sheet([[-.08, 0], [.08, 0], [.17, h * .35], [.04, h * .62], [.13, h * .82], [0, h], [-.12, h * .7], [-.02, h * .45], [-.15, h * .28]].map(([a, b]) => [a * w, b]), c, { t: .04, p: [x, y, z], ...C });
/* 켈프: 줄기에 잎이 번갈아 달린 키 큰 바닷말 */
export const kelp = (k, x, y, z, h, c, d) => { const at = (t) => [x + Math.sin(t * 5 + x) * .22, y + h * t, z]; for (let i = 0; i < 6; i++) k.stick(at(i / 6), at((i + 1) / 6), .035, d, { n: 5, ...C }); const n = Math.round(h * 2.1); for (let i = 1; i <= n; i++) { const q = i % 2 ? 1 : -1, [a, b] = at(i / n); k.sheet([[0, 0], [.34 * q, .05], [.72 * q, .34], [.36 * q, .27], [0, .12]], i % 3 ? c : d, { t: .03, p: [a, b - .05, z + .02 * (i % 3)], wobble: 0, ...C }); } };
export const rock = (k, x, y, z, s, c = '#8FA0BC', d = c) => k.ball(.5 * s, c, { p: [x, y + .1 * s, z], s: [1.35, .85, 1], n: 9, m: 7, ...N }).ball(.34 * s, d, { p: [x + .52 * s, y + .05 * s, z + .14 * s], s: [1.2, .8, 1], n: 8, m: 6, ...N });
export const coral = (k, x, y, z, s, c, d = c) => { const twig = (a, b, t, l, r, n) => { const tx = a + Math.sin(t) * l, ty = b + Math.cos(t) * l, q = (n % 2 - .5) * .16 * s; k.stick([a, b, z], [tx, ty, z + q], r, n % 2 ? c : d, { n: 6, ...C }).ball(r * 1.25, d, { p: [tx, ty, z + q], n: 6, m: 5, ...C }); if (n < 2) { twig(tx, ty, t - .5, l * .76, r * .8, n + 1); twig(tx, ty, t + .46, l * .72, r * .8, n + 1); } }; [-.45, .05, .5].forEach((t, i) => twig(x + t * .2 * s, y, t, (.46 - (i % 2) * .08) * s, .085 * s, 0)); };
export const fan = (k, x, y, z, s, c, d = '#FFFDF6') => { const p = [[-.08 * s, 0], [.08 * s, 0]]; for (let i = 0; i <= 16; i++) { const a = -.15 + i / 16 * 3.44; p.push([Math.cos(a) * s * (.62 + (i % 2) * .1), s * .5 + Math.sin(a) * s * (.55 + (i % 2) * .1)]); } k.sheet(p, c, { t: .06, p: [x, y, z], ...C }); [-.7, -.35, 0, .35, .7].forEach((a) => k.stick([x, y + .1 * s, z + .05], [x + Math.sin(a) * .55 * s, y + (.48 + Math.cos(a) * .48) * s, z + .05], .018 * s, d, { n: 4 })); };
export const anemone = (k, x, y, z, s, c, d = '#FFE9F0') => { k.cyl(.26 * s, .34 * s, .3 * s, c, { p: [x, y + .12 * s, z], n: 11, ...C }); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / 12) * .26 * s; k.stick([x + Math.cos(a) * r, y + .26 * s, z + Math.sin(a) * r], [x + Math.cos(a) * r * 2, y + .66 * s - r * .5, z + Math.sin(a) * r * 2], .045 * s, c, { n: 5 }).ball(.065 * s, d, { p: [x + Math.cos(a) * r * 2, y + .68 * s - r * .5, z + Math.sin(a) * r * 2], n: 6, m: 5, ...G }); } };
export const tube = (k, x, y, z, s, c, d) => [[0, 0, .2, 1.1], [.34, .08, .16, .72], [-.32, .1, .17, .88]].forEach(([a, b, r, h]) => k.cyl(r * 1.1 * s, r * .8 * s, h * s, c, { p: [x + a * s, y + h * s / 2, z + b * s], n: 10, ...C }).ring(r * 1.02 * s, r * .22 * s, d, { p: [x + a * s, y + h * s, z + b * s], r: [HALF, 0, 0], n: 13, ...C }));
/* 눕힌 종이: (x, z)로 그린 모양을 두께 h로 세워요 */
export const slab = (k, pts, y, h, c, o = {}) => k.sheet(pts.map(([x, z]) => [x, -z]), c, { t: h, p: [0, y + h / 2, 0], r: [-HALF, 0, 0], wobble: 0, ...C, ...o });
/* 떠 있는 해파리 등 */
export function jellyLamp(k, x, z, c, h = 2.5) {
  k.cyl(.3, .36, .1, DARK, { p: [x, .05, z], n: 18, ...C }).ring(.31, .03, GOLD, { p: [x, .1, z], r: [HALF, 0, 0], n: 18 }).stick([x, .1, z], [x, h, z], .032, GOLD, { n: 7, ...AU });
  k.solid(new THREE.SphereGeometry(.42, 16, 7, 0, TAU, 0, HALF), c, { p: [x, h, z], ...G }).cyl(.42, .36, .07, '#FFF4FA', { p: [x, h - .03, z], n: 16, ...G }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; k.sheet([[-.05, 0], [.05, 0], [.07, -.25], [-.01, -.48], [-.06, -.72], [-.03, -.4], [-.08, -.2]], i % 2 ? c : '#FFF4FA', { t: .02, p: [x + Math.cos(a) * .25, h - .03, z + Math.sin(a) * .25], r: [0, -a, 0], wobble: 0, ...G }); }
}
export const plate = (k, x, y, z, w) => k.box(w + .14, .56, .07, GOLD, { p: [x, y, z], ...AU }).box(w, .44, .08, DARK, { p: [x, y, z + .012], ...C });
export const GREENS = ['#4FB36A', '#6FCB74', '#3F9F7A', '#8FD97F'], TONE = [['#F58F7A', '#FFC2A8'], ['#F7B23C', '#FFDB7A'], ['#B98FE8', '#DCC2F7'], ['#F58FB0', '#FFC9DA'], ['#5CC9B8', '#A6EBDD']];
/* 둥근 수조의 받침: 금빛 테 두 줄과 바닥 불빛 */
export function drum(k, c, t, r, h) { k.cyl(r, r + .14, h, NAVY, { p: [t.x, h / 2, t.z], n: 56, ...C }); [[.08, .06], [h, .09]].forEach(([y, q]) => k.ring(r + .05, q, GOLD, { p: [t.x, y, t.z], r: [HALF, 0, 0], n: 60, ...AU })); k.ring(r + .42, .04, '#BFEFFF', { p: [t.x, .03, t.z], r: [HALF, 0, 0], n: 60, ...G }); plate(k, t.x, h / 2 + .01, t.z + r + .08, 3.5); c.round(t.x, t.z, r + .12); }

/* 물속은 같은 종이를 환하게 비춰요 */
let bright = null; const lit = () => bright || (bright = Object.fromEntries(Object.entries(MAT).map(([n, m]) => { if (n === 'glow') return [n, m]; const q = m.clone(); q.color.setRGB(1.75, 1.95, 2.1); return [n, q]; })));
export function buildWet(k) { const g = k.build(), m = lit(); g.children.forEach((q) => { const n = Object.keys(MAT).find((i) => MAT[i] === q.material); q.material = m[n]; q.castShadow = false; q.receiveShadow = false; }); return g; }

/* 멀리 있는 물고기일수록 물빛에 잠겨요 */
const skins = {}, skin = (id, big, far) => { const q = Math.round(clamp(far, 0, 1) * 3), base = big ? bigMaterial(id) : iconMaterial(id); if (!q) return base; const key = `${id}${big ? 'b' : ''}${q}`; if (!skins[key]) { skins[key] = base.clone(); skins[key].defines = { NO_FADE: '' }; skins[key].color.set('#FFFFFF').lerp(new THREE.Color('#5E9FD6'), q / 3 * .62); } return skins[key]; };
const card = new THREE.PlaneGeometry(1, 1); card.translate(0, .42, 0);
const PLAIN = { NO_FADE: '' }, flat = (color, opacity, o = {}) => { const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, ...o }); m.defines = PLAIN; return m; };
export const surface = (color, opacity) => flat(color, opacity, { side: THREE.DoubleSide });

/* ---------- 수조 채우기: 관마다 하나 만들어서 유리와 물고기, 거품을 넣고 finish 로 움직여요 ---------- */
export function createStage(group, museum, room) {
  const fish = [], bubbles = [], one = new THREE.Matrix4();
  const put = (geo, m, x, y, z, order) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.renderOrder = order; q.frustumCulled = false; q.userData.wet = true; group.add(q); return q; };
  /* 의자에 앉아서 화면 가득 볼 때(watch.js)는 물속 것(wet)만 남기고 방과 유리는 숨겨요. full: 그때만 보이는 물 표면과 옆벽, dry: 그때는 숨는 것 */
  const keep = (q) => { q.userData.wet = true; group.add(q); return q; }, dry = (q) => { q.userData.wet = false; return q; }, hide = (q) => { q.visible = false; q.userData.full = true; return q; }, full = (...a) => hide(put(...a));
  const craft = (fn) => { const q = new Kit(); fn(q); return hide(keep(buildWet(q))); }, bed = (x, y, z, r, c, wide = 1) => { const g = craft((q) => q.cyl(r, r, .04, c, { p: [x, y - .02, z], n: 64, ...N })); g.scale.x = wide; g.position.x = x * (1 - wide); };
  const add = (id, s, far, o) => { const m = new THREE.Mesh(card, skin(id, s > 1.05, far)); m.userData.shared = m.userData.wet = true; m.scale.setScalar(s); m.position.set(o.x, o.y, o.z); group.add(m); fish.push({ m, s, ...o }); };
  /* 그 물에 사는 것과 그중 기증된 것. fn(id, 물고기, 순서, 섞은 수 a와 b, 기본 움직임) */
  const list = (kind) => Object.keys(ITEMS).filter((id) => ITEMS[id].kind === kind), count = (kind) => { const all = list(kind); return `${T[kind].name}  ${all.filter((id) => museum[id]).length} / ${all.length}`; };
  const each = (kind, fn) => list(kind).forEach((id, i) => { if (!museum[id]) return; const it = ITEMS[id]; fn(id, it, i, frac(i * .618 + .3), frac(i * .381 + .12), { ph: frac(i * .618 + .1) * TAU, bob: it.low ? .012 : .07 }); });
  /* 층층이 나눠 헤엄쳐요. 같은 층의 친구들은 나란히 함께 오가서 서로 가리지 않아요.
     rows = [{ y 가운데 높이, x0, x1, z | arc: [x, z, r] 둥근 수조의 앞쪽 곡선, amp, v, max 들어갈 수 있는 크기, ring: 1 한 바퀴 도는 층 }] */
  const wide = (n, s) => n < 2 ? s : n < 3 ? s + .85 : s + 2.1 * (.32 + Math.sqrt(n - 1) * .3), dwell = (it, s) => it.low && s < 1.9;
  const pack = (list, x0, x1) => { const gap = (x1 - x0 - list.reduce((a, f) => a + f.w, 0)) / list.length; let x = x0 + gap / 2; list.sort((p, q) => p.key - q.key).forEach((f) => { f.c = x + f.w / 2; x += f.w + gap; }); return list; };
  const pick = (kind, size, low, school = 1) => { const all = []; each(kind, (id, it, i, a, b, base) => { const s = size(it), n = it.crowd ? Math.min(18, Math.round(it.crowd * (low ? 1 : school))) : 1; if (!!dwell(it, s) === low) all.push({ id, s, n, i, a, b, base, w: low ? s * (1 + (n - 1) * .62) : wide(n, s), key: frac(i * .618 + .3) }); }); return all.sort((p, q) => q.w - p.w || p.i - q.i); };
  function lanes(kind, size, rows, { school = 1, far = () => 0 } = {}) {
    rows.forEach((r) => { r.list = []; r.used = 0; r.room = r.ring ? r.ring : r.x1 - r.x0 - r.amp * 2; });
    pick(kind, size, false, school).forEach((f) => { const fit = rows.filter((r) => (r.max || 99) >= f.s), r = (fit.length ? fit : rows).reduce((p, q) => (q.used + f.w) / q.room < (p.used + f.w) / p.room ? q : p); r.list.push(f); r.used += f.w; });
    rows.forEach((r, k) => {
      if (!r.list.length) return; pack(r.list, r.ring ? 0 : r.x0 + r.amp, r.ring ? TAU : r.x1 - r.amp).forEach((f, q) => {
        const { s, n, base } = f, back = q % 2 * .12, sink = n < 2 ? 0 : (.32 + Math.sqrt(n - 1) * .3) * .62, lift = r.low ? Math.max(0, r.low(f.c - r.amp - .6) + .1 + sink + .42 * s - r.y) : 0; for (let j = 0; j < n; j++) {      /* lift: 강바닥이 높은 곳에서는 모래에 묻히지 않게 조금 위로 */
          const t = j * 2.4, e = j ? .32 + Math.sqrt(j) * .3 : 0, e2 = n === 2 && j ? .8 : Math.cos(t) * e, size_ = s * (j ? .86 + (j % 3) * .07 : 1), y = r.y + lift - .42 * size_ + Math.sin(t) * e * .62;
          if (r.ring) { const [x, z, R] = r.arc; add(f.id, size_, 0, { ...base, ring: 1, x, z, y, r: R - back - (j % 3) * .16, v: r.v * (k % 2 ? -1 : 1), ph: q / r.list.length * TAU + k + e2 * .45 }); }
          else add(f.id, size_, far(r.z || 0), { ...base, x: f.c + e2, y, z: (r.z || 0) - back - (j % 4) * .06, arc: r.arc, amp: r.amp, v: r.v / r.amp * (k % 2 ? -1 : 1), ph: k * 1.9 + (f.a - .5) * .5 + (j % 3) * .03 });
        }
      });
    });
  }
  /* 바닥에 사는 친구들: 앞쪽에 한 줄로. spans = [[x0, x1]…], at(순서) = z 또는 arc = [x, z, r] 안에서는 각도로 */
  function floor(kind, size, spans, y, z, arc) {
    const all = pick(kind, size, true), total = spans.reduce((a, [p, q]) => a + q - p, 0), bins = spans.map(([x0, x1]) => ({ x0, x1, list: [], used: 0 })); all.forEach((f) => { const b = bins.reduce((p, q) => (q.used + f.w) / (q.x1 - q.x0) < (p.used + f.w) / (p.x1 - p.x0) ? q : p); b.list.push(f); b.used += f.w; });
    bins.forEach((b) => { if (b.list.length) pack(b.list, b.x0, b.x1).forEach((f, q) => { for (let j = 0; j < f.n; j++) { const c = f.c + (j - (f.n - 1) / 2) * f.s * .62, x = arc ? arc[0] + Math.sin(c / arc[2]) * arc[2] : c; add(f.id, f.s, 0, { ...f.base, x, y: y(x), z: arc ? arc[1] + Math.cos(c / arc[2]) * arc[2] - j % 2 * .12 : z(q) - j % 2 * .12, amp: Math.min(.3, total / 30), v: .55 + f.a * .3, ph: f.base.ph + j * .2 }); } }); });
  }
  const up = (x, y, z, h, n, w, v = .5) => { for (let i = 0; i < n; i++) bubbles.push([x + Math.sin(i * 37.7 + x) * w, y, z + Math.sin(i * 11.3) * w * .6, h * (.75 + frac(i * .37) * .25), v * (.7 + frac(i * .71) * .6) / h, frac(i * .618)]); };
  const spot = (kind, x, z, r, h = 2.5) => room.spots.push({ tank: kind, x, z, h, r, label: `${T[kind].name} 보기` });
  function finish(also) {
    const foam = new THREE.InstancedMesh(new THREE.SphereGeometry(.06, 7, 5), mat('foam', () => flat('#EAF8FF', .8)), Math.max(1, bubbles.length)); foam.count = bubbles.length; foam.frustumCulled = false; foam.renderOrder = 4; keep(foam); let kids = 0, was = false;
    room.tide = (clock) => {
      CLOCK.value = clock; const on = !!room.watching; if (on !== was || on && group.children.length !== kids) { was = on; kids = group.children.length; group.children.forEach((q) => { q.visible = q.userData.full ? on : q.userData.wet || !on; }); } const face = room.face || 0;      /* 둥근 수조를 옆으로 돌아가며 보면 물고기도 나를 향해요 */
      fish.forEach((f) => {
        f.m.rotation.y = face;
        const a = clock * f.v + f.ph, p = f.m.position; p.y = f.y + Math.sin(clock * 1.3 + f.ph) * f.bob;
        /* 끝에 닿으면 종이가 돌듯 천천히 뒤집혀요 */
        if (f.ring) { const c = Math.cos(a), s = Math.sin(a), q = clamp(s * 1.7, -1, 1) * Math.sign(f.v); p.x = f.x + c * f.r; p.z = f.z + s * f.r; p.y -= s * .2; f.m.scale.x = f.s * (Math.abs(q) < .16 ? .16 * (Math.sign(q) || 1) : q); } else { const q = -clamp(Math.cos(a) * 9, -1, 1); p.x = f.x + Math.sin(a) * f.amp; if (f.arc) { const [ax, az, ar] = f.arc; p.z = az + f.z + Math.sqrt(Math.max(.05, ar * ar - (p.x - ax) ** 2)); } f.m.scale.x = f.s * (Math.abs(q) < .12 ? .12 : q); }
      });
      bubbles.forEach(([x, y, z, h, v, ph], i) => { const q = (clock * v + ph) % 1; one.makeScale(.5 + q * .8, .5 + q * .8, .5 + q * .8); one.setPosition(x + Math.sin(clock * 2 + ph * 9) * .07, y + q * h, z); foam.setMatrixAt(i, one); }); foam.instanceMatrix.needsUpdate = true;
      if (also) also(clock, one);
    };
    room.tide(CLOCK.value);
  }
  return { put, keep, dry, full, bed, craft, lanes, floor, count, up, spot, finish };
}
/* 이름판 글씨 */
export const PLATE = { w: 512, h: 96, size: 62, color: '#FFE9B0', glow: 1 };
