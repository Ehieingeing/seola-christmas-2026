/* 탐험 섬: 비행기를 타고 솔방울을 내면 갈 수 있는 작은 섬. 날마다 모습이 바뀌고, 그날은 모두에게 같은 섬이에요.
   방(rooms.js)처럼 다뤄서 같은 섬에 간 친구가 서로 보여요. wild 가 붙은 방은 바깥처럼 하늘과 바다가 있어요 */
import * as THREE from 'three';
import { Kit, circle, rect, starPts, arch, seeded, textPlane } from '../../js/paper.js';
import { PAPER } from '../../js/config.js';
import { spriteMaterial } from '../../js/world.js';
import { isle, inside, Flock, leafyKit, bloomKit, tuftKit } from './land.js';
import { TREE, BONES3D } from './museum.js';
import { NEW } from './furniture2.js';
import { ITEMS, DIG_FOSSIL, MINERALS, FINDS, WILD } from './data.js';
import { BUGS } from './relics.js';
import { iconMaterial } from './icons.js';
import { save } from './save.js';
import { kday } from './weather.js';

const HALF = Math.PI / 2, TAU = Math.PI * 2, SNOW = '#FFFDF6', C = { bucket: 'crayon' }, K = { bucket: 'kraft' }, G = { bucket: 'glow' };
export const TRIP = { cost: 1000 };
/* gift: 보물 상자에서 처음 한 번 나오는 기념품. rare: 그다음부터 상자에서 나오는 것. finds: [무엇, 몇 군데] */
export const TRIPS = {
  dino: { name: '화석 섬', text: '땅속에 공룡 뼈가 잠들어 있는 섬', gift: 'dinonest', finds: [['sparkle', 7], ['mound', 2], ['fossil', 2]], rare: DIG_FOSSIL.filter(([, w]) => w < 12) },
  panda: { name: '대나무 섬', text: '판다가 낮잠을 자는 초록 섬', gift: 'pandaplush', finds: [['pouch', 6], ['wood', 5]], rare: FINDS.pouch.filter(([, w]) => w < 12) },
  firefly: { name: '반딧불 섬', text: '하루 종일 밤이라 반딧불이 반짝이는 섬', gift: 'fireflyjar', finds: [['bug', 9], ['wood', 2]], rare: BUGS.filter(([, w]) => w < 12) },
  crystal: { name: '수정 섬', text: '보랏빛 수정이 자라는 섬', gift: 'crystalcave', finds: [['ore', 8], ['sparkle', 2], ['mound', 1]], rare: [['meteorite', 5], ['crystal', 8], ['jade', 10]] },
  coral: { name: '산호 섬', text: '낡은 배와 조개가 밀려오는 섬', gift: 'pearlchair', finds: [['shore', 8], ['oldbox', 3]], rare: [['pearl', 10], ['starfish', 6]] },
  flower: { name: '꽃 섬', text: '꽃밭 사이로 나비가 날아다니는 섬', gift: 'giantsunflower', finds: [['pouch', 6], ['petal', 3], ['wing', 2]], rare: FINDS.pouch.filter(([, w]) => w < 12) }
};
export const dayNo = () => Math.floor(Date.parse(kday()) / 864e5);
export const tripToday = () => { const all = Object.keys(TRIPS); return all[((dayNo() % all.length) + all.length) % all.length]; };
/* 탐험하다가 창을 닫아도 그날 안에는 이어서 갈 수 있어요. td: 떠난 날, tm: 이미 주운 자리 */
export const tripOpen = () => save.met.td === dayNo();

const LISTS = {
  fossil: DIG_FOSSIL, bug: BUGS, wood: [...WILD.forest.pick, ['pinemushroom', 12]], shore: WILD.beach.pick, petal: [['tulip', 3], ['daisy', 3], ['cosmos', 4]], wing: [['whitebutterfly', 4], ['swallowtail', 6], ['ladybug', 3]]
};
/* 그 섬에서 찾을 수 있는 물건 모두 (도감 길잡이 where.js) */
const DIGS = { sparkle: [...DIG_FOSSIL.map(([id]) => id), ...Object.keys(ITEMS).filter((id) => ITEMS[id].kind === 'bone')], mound: FINDS.mound.map(([id]) => id), oldbox: FINDS.oldbox.map(([id]) => id), pouch: FINDS.pouch.map(([id]) => id), ore: [...MINERALS.map(([id]) => id), 'crystal'] }, FOUND = {};
export const tripFinds = (t) => (FOUND[t] = FOUND[t] || new Set([...TRIPS[t].finds.flatMap(([f]) => DIGS[f] || LISTS[f].map(([id]) => id)), ...TRIPS[t].rare.map(([id]) => id)]));
const kitOf = (f) => { const k = new Kit(); f(k); return k; };
const peak = (k, r, h, c, p, n = 6, o = {}) => k.solid(new THREE.ConeGeometry(r, h, n), c, { p: [p[0], p[1] + h / 2, p[2]], ...C, ...o });
const crystals = (k, s = 1, tones = ['#B79CF2', '#D9C8FF', '#8FA8F5']) => [[0, 0, .34, 1.9, 0], [.42, .1, .24, 1.25, -.28], [-.4, .14, .26, 1.4, .26], [.12, .36, .18, .8, -.1], [-.2, -.3, .22, 1.1, .12]].forEach(([x, z, r, h, a], i) => { k.push([x * s, 0, z * s], [z * .6, 0, a], s).cyl(r, r * .82, h, tones[i % 3], { p: [0, h / 2, 0], n: 6, ...(i % 2 ? G : C) }); peak(k, r, r * 1.5, tones[(i + 1) % 3], [0, h, 0], 6, i % 2 ? G : C); k.pop(); });
const coral = (c, d) => kitOf((k) => { const twig = (x, y, a, l, r, n) => { const tx = x + Math.sin(a) * l, ty = y + Math.cos(a) * l; k.stick([x, y, 0], [tx, ty, (n % 2 - .5) * .16], r, n % 2 ? c : d, { n: 7 }).ball(r * 1.15, c, { p: [tx, ty, (n % 2 - .5) * .16], n: 7, m: 5 }); if (n < 3) { twig(tx, ty, a - .5, l * .74, r * .8, n + 1); twig(tx, ty, a + .45, l * .7, r * .8, n + 1); } }; k.ball(.34, '#E9D3A4', { p: [0, 0, 0], s: [1.2, .5, 1], n: 10, m: 6, bucket: 'snow' }); twig(0, .05, 0, .5, .11, 0); });
const boulder = (a, b) => kitOf((k) => k.ball(.8, a, { p: [0, .4, 0], s: [1.15, .85, .95], n: 8, m: 6, bucket: 'snow' }).ball(.46, b, { p: [.58, .26, .32], s: [1.1, .8, 1], n: 7, m: 5, bucket: 'snow' }));
const lampstone = (k) => { const c = '#C8CCDA', d = '#A9AEC0'; k.cyl(.42, .48, .18, d, { p: [0, .09, 0], n: 6 }).cyl(.17, .2, .75, c, { p: [0, .55, 0], n: 8 }).cyl(.42, .3, .16, d, { p: [0, 1, 0], n: 6 }).cyl(.26, .26, .4, '#FFE27A', { p: [0, 1.28, 0], n: 6, ...G }); [0, 1, 2, 3, 4, 5].forEach((i) => k.box(.06, .4, .06, d, { p: [Math.cos(i / 6 * TAU) * .29, 1.28, Math.sin(i / 6 * TAU) * .29] })); peak(k, .62, .42, c, [0, 1.48, 0]); k.ball(.1, d, { p: [0, 1.96, 0], n: 8, m: 6 }); };
const shroom = (c, glow) => kitOf((k) => [[0, 0, 1], [.34, .16, .62], [-.28, .2, .5]].forEach(([x, z, s]) => k.push([x, 0, z], [0, 0, 0], s).cyl(.09, .12, .5, '#FFF3DC', { p: [0, .25, 0], n: 8 }).ball(.32, c, { p: [0, .5, 0], s: [1, .62, 1], n: 12, m: 7, ...(glow ? G : C) }).ball(.06, SNOW, { p: [.12, .66, .16], n: 6, m: 4 }).ball(.05, SNOW, { p: [-.14, .62, .2], n: 6, m: 4 }).pop()));
const fern = () => kitOf((k) => { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; k.push([0, 0, 0], [0, a, 0]); k.sheet([[0, 0], [.16, .3], [.12, .72], [0, 1], [-.12, .72], [-.16, .3]], i % 2 ? '#4FA35A' : '#6DBF6A', { t: .03, r: [.85, 0, 0], ...C }).pop(); } });

/* ---------- 섬마다 다른 모습. put(그리는 함수, x, z, 돌림, 크기, 부딪히는 크기), many(모양, 자리들, 부딪히는 크기), some(개수, 조건, 간격) ---------- */
const LOOK = {
  dino: {
    land: { seed: 1.3, grass: '#B5CC74', rim: '#8FAE55', spots: ['#C3D886', '#A7C167', '#CFDD9A'], far: ['#C9BE8E', '#B98F78', '#A9869A'] }, sky: { top: '#6FB6D9', mid: '#CFE3DA', low: '#FFE3BC', fog: '#E6DDC8', sunColor: '#FFE9C4' },
    draw({ put, many, some, tick, bits, still }) {
      put((k) => { k.cyl(1.15, 3.7, 4, '#B07A5E', { p: [0, 2, 0], n: 13, ...C }).cyl(1.02, 1.02, .16, '#FF8A4A', { p: [0, 3.98, 0], n: 13, ...G }).ring(1.12, .14, '#8C5E4A', { p: [0, 4, 0], r: [HALF, 0, 0], n: 16 }); [[.2, 1.7], [-.75, 1.1], [1.1, .8]].forEach(([a, l], i) => k.push([Math.sin(a) * 1.16, 4, Math.cos(a) * 1.16], [0, a, 0]).sheet([[-.26, .02], [.26, .02], [.2, -l * .5], [.32, -l * .8], [0, -l], [-.3, -l * .7], [-.16, -l * .4]], i % 2 ? '#FFB347' : '#FF8A4A', { t: .1, r: [-.57, 0, 0], ...G }).pop()); }, 2.5, -7, 0, 1, 3.3);
      put(BONES3D.brachio, -8.6, -4.6, .25, 1.15, { hx: 2.6, hz: .9 }); put(BONES3D.trex, 10.2, -2.6, -.3, 1.05, { hx: 1.9, hz: .7 }); put(NEW.dinonest, -11.6, 3.4, .4, 1.9, 1.15);
      many(kitOf(TREE.palmtree), some(10, (x, z) => Math.abs(x) > 5 || z < -3, 2.3, [1.05, 1.4]), .34); many(boulder('#C9B79A', '#DCCDB2'), some(4, () => 1, 2.4), .8); many(fern(), some(26, () => 1, 1, [.7, 1.2])); many(tuftKit(), some(60, () => 1, .5, [.9, 1.5]));
      /* 화산은 가끔 종이 연기를 퐁퐁 뿜어요 */
      let at = 1; tick((clock) => { if (still || clock < at) return; at = clock + 1.4 + Math.random() * 2; for (let i = 0; i < 5; i++) bits.add([2.5 + (Math.random() - .5) * .8, 4.2, -7], [(Math.random() - .5) * .7, 1.6 + Math.random(), 0], ['#FFFDF6', '#E8DAD0', '#FFB347'][i % 3], { life: 2.8, size: 2.2, gravity: -.2 }); });
    }
  },
  panda: {
    land: { seed: 2.6, grass: '#97D07A', rim: '#6FAE5B', spots: ['#A9DB8C', '#88C46C', '#BCE59B'], far: ['#9FD3A0', '#7DBE9E', '#8FB8C9'] }, sky: { top: '#6CBFD6', mid: '#C5EBE0', low: '#F7FBE0', fog: '#DDF0E0' },
    draw({ put, many, some }) {
      put(NEW.pandaplush, -7.4, -4.4, .3, 3.1, 1.6); put(NEW.pavilion, 8.6, -4.6, -.2, 1.25, 1.75); [[2.6, 3.2], [-3.2, 1.2], [4.6, -1.8]].forEach(([x, z]) => put(lampstone, x, z, 0, .85, .42));
      many(kitOf(TREE.bamboo), some(30, (x, z) => Math.abs(x) > 4.4 || z < -3.4, 1.95, [1, 1.4]), .55); many(boulder('#B4B9CB', '#8FBF7A'), some(4, () => 1, 2.3), .8); many(shroom('#E8685C'), some(7, () => 1, 1.2, [.5, .8])); many(tuftKit(), some(90, () => 1, .45, [.9, 1.6])); many(bloomKit('#FFFDF6'), some(24, () => 1, .5, [.9, 1.3]));
    }
  },
  firefly: {
    night: true, land: { seed: 4.1, grass: '#5D9A7E', rim: '#3F7A66', spots: ['#6BA98A', '#528C74', '#77B592'], sand: '#CDBFA6', hem: '#BFE3D0', far: ['#4F7F8A', '#476C8C', '#4A5A8C'] }, sky: { top: '#2B3768', mid: '#4A5C96', low: '#8E8CC0', fog: '#5E6C9C', sky: '#AFC0F2', ground: '#6E7FA0', hemi: 1.75, sunColor: '#CFDBFF', sun: 1.05, paper: '#DCE2F5' },
    draw({ put, many, some, tick, glow, still }) {
      put((k) => { k.cyl(.62, .95, 3.2, '#7A5A48', { p: [0, 1.6, 0], n: 11, ...K }); [[0, 4.5, 0, 2.2, '#3F8A70'], [-1.7, 3.8, .4, 1.5, '#4C9A7C'], [1.75, 3.9, .3, 1.45, '#377A66'], [.2, 5.9, -.1, 1.45, '#4C9A7C'], [.1, 3.6, 1.1, 1.3, '#3F8A70']].forEach(([x, y, z, r, c]) => k.ball(r, c, { p: [x, y, z], s: [1, .86, .95], n: 13, m: 9, bucket: 'snow' })); [[-1.9, 2.1, 1.5, 1], [-.8, 1.7, 2.1, .7], [.7, 1.9, 2.1, 1.1], [1.9, 2, 1.5, .8]].forEach(([x, y, z, l], i) => { k.stick([x, y + l + .3, z], [x, y, z], .012, SNOW, { n: 4 }).ball(.2, ['#FFE27A', '#FFC2A1', '#BFF0C8', '#FFE27A'][i], { p: [x, y - .1, z], s: [1, 1.2, 1], n: 11, m: 8, ...G }).cyl(.08, .08, .06, '#8C5E3C', { p: [x, y + .14, z], n: 8 }); }); }, 0, -6, 0, 1.05, 1.1);
      [[-1.9, 2, -4.4], [.7, 1.9, -3.8], [1.9, 2, -4.4], [-.8, 1.7, -3.8]].forEach(([x, y, z]) => glow(x, y, z, 1.9, .7));
      many(leafyKit(['#3F8A70', '#4C9A7C', '#377A66']), some(11, (x) => Math.abs(x) > 5, 2.6, [.95, 1.35]), .5); const s = some(9, () => 1, 1.6, [.8, 1.3]); many(shroom('#8FE3D0', 1), s); s.forEach((p) => glow(p.x, .5 * p.s, p.z + .3, 1.5, .45)); many(boulder('#7C86A8', '#8F99BA'), some(4, () => 1, 2.4), .8); many(tuftKit(), some(80, () => 1, .5, [.9, 1.6])); many(bloomKit('#BFD0F5'), some(22, () => 1, .5));
      const flies = Array.from({ length: 34 }, () => ({ m: glow(0, 0, 0, .9, .95), x: (Math.random() - .5) * 32, z: (Math.random() - .5) * 21, y: .5 + Math.random() * 2.4, v: .7 + Math.random() * .7, ph: Math.random() * 6 }));
      tick((clock) => flies.forEach((f) => { const t = still ? 0 : clock; f.m.position.set(f.x + Math.sin(t * .4 * f.v + f.ph) * 1.6, f.y + Math.sin(t * .9 + f.ph) * .35, f.z + Math.cos(t * .33 * f.v + f.ph) * 1.6); f.m.material.opacity = still ? .8 : .95 * Math.max(.05, Math.sin(clock * 1.6 * f.v + f.ph)); }));
    }
  },
  crystal: {
    land: { seed: 5.7, grass: '#D8CFF2', rim: '#B3A6DB', spots: ['#E6DFF8', '#CBC0EA', '#F1ECFC'], sand: '#EFE6F2', bucket: 'snow', far: ['#C6BCE8', '#A9A8DE', '#93A3D6'] }, sky: { top: '#7C8FDB', mid: '#C8C2F2', low: '#FFE6F0', fog: '#E0DAF3', ground: '#C9C2E2', sunColor: '#FFF0F6' },
    draw({ put, many, some, glow }) {
      put(NEW.crystalcave, -8.4, -5, .2, 2.1, { hx: 2, hz: 1.3 }); [[8.8, -4.6, 1.7], [12.6, 1.4, 1.15], [2.2, -7.4, 1.35], [-12.8, 1.6, 1.2], [-3.4, -7.6, 1]].forEach(([x, z, s], i) => { put((k) => crystals(k, 1, i % 2 ? ['#8FC9F5', '#CFEBFF', '#9AB4F5'] : undefined), x, z, i, s, .72 * s); glow(x, s, z + .5, 3.4 * s, .4); });
      many(leafyKit(['#C9B8F0', '#DCCFF8', '#B5A2E6']), some(8, (x) => Math.abs(x) > 4, 2.6, [.85, 1.15]), .5); many(boulder('#C7C3DE', '#DAD6EC'), some(5, () => 1, 2.3), .8); many(kitOf((k) => crystals(k, .3, ['#F5B8D9', '#FFE0F0', '#C9B8F0'])), some(18, () => 1, 1.1, [.8, 1.4])); many(bloomKit('#B79CF2'), some(34, () => 1, .5));
    }
  },
  coral: {
    land: { seed: 7.2, grass: '#FBEBC2', rim: '#E6CD94', spots: ['#FFF4D8', '#F5DFAE', '#FBE3C4'], hem: '#FFFFFF', bucket: 'snow', far: ['#A8E0D0', '#86CBDD', '#8FB6E6'] }, sky: { top: '#4FB4E6', mid: '#A9E3F2', low: '#FFF3DC', fog: '#D6F0F2', ground: '#EFE2BE' },
    draw({ put, many, some }) {
      /* 모래에 얹힌 낡은 배 */
      put((k) => { k.push([0, .72, 0], [0, 0, .14]); const hull = [[-3.1, .95], [-2.5, -.35], [-1.6, -.8], [1.7, -.8], [2.7, -.2], [3.5, 1.15], [2.4, .72], [-1.9, .62]]; k.sheet(hull, '#A8734A', { t: 1.7, ...K }); [-.86, .86].forEach((z) => { [.42, .1, -.24, -.56].forEach((y, i) => k.stick([-2.5 + i * .25, y, z], [2.85 - i * .3, y + .02, z], .035, '#8C5E3C', { n: 4 })); [-1.2, .1, 1.4].forEach((x) => k.ring(.2, .05, '#E9C15A', { p: [x, .12, z + Math.sign(z) * .03], n: 16 }).cyl(.17, .17, .04, '#5B4636', { p: [x, .12, z], r: [HALF, 0, 0], n: 16 })); }); k.box(4.2, .1, 1.5, '#D9AC73', { p: [.2, .66, 0], ...K }).stick([.1, .6, 0], [.3, 4.1, 0], .11, '#8C5E3C', { n: 8 }).stick([-1, 3, .02], [1.55, 3.2, .02], .06, '#8C5E3C'); k.sheet([[-1, 3], [1.45, 3.18], [1.6, 1.75], [1.05, 1.9], [.55, 1.35], [.1, 1.75], [-.75, 1.4]], SNOW, { t: .05, p: [0, 0, .12], ...C }).sheet(starPts(.34), PAPER.red, { t: .04, p: [.25, 2.35, .17], ...C }); k.pop(); }, 8.2, -4.6, -.28, 1, { hx: 3, hz: 1 });
      put(NEW.pearlchair, -9, -4.8, .35, 2, { hx: 1.7, hz: 1 }); many(kitOf(TREE.palmtree), some(9, (x, z) => Math.abs(x) > 5 || z < -4, 2.4, [1.1, 1.5]), .34); many(coral('#F58F7E', '#F9A9B8'), some(7, () => 1, 1.9, [.8, 1.25]), .32); many(coral('#F9A95C', '#FFD27A'), some(6, () => 1, 1.9, [.7, 1.1]), .3); many(boulder('#D9C9A8', '#EADCC0'), some(4, () => 1, 2.3), .8);
      many(kitOf((k) => k.sheet(starPts(.24, .5), '#F9885C', { t: .07, p: [0, .06, 0], r: [-HALF, 0, 0] })), some(14, () => 1, 1)); many(tuftKit(), some(26, () => 1, .8, [.8, 1.2]));
    }
  },
  flower: {
    land: { seed: 8.4, grass: '#A5D981', rim: '#7FBF6A', spots: ['#B8E596', '#97CC74', '#C6ECA6'], far: ['#F7C6D6', '#D9B8E8', '#A9C6F0'] }, sky: { top: '#77BDEE', mid: '#CFE6FB', low: '#FFEAF0', fog: '#EBEAF6' },
    draw({ put, many, some }) {
      [[-8.6, -4.8, 1.75], [-11.4, -2.6, 1.35], [9.4, -5, 1.6]].forEach(([x, z, s]) => put(NEW.giantsunflower, x, z, x < 0 ? .25 : -.25, s, .5)); const petals = ['#F58FB0', '#FFFDF6', '#F9C7D5', '#FFDC5E', '#E8685C'];
      put((k) => { const P = (a) => [Math.cos(a) * 1.75, 1.35 + Math.sin(a) * 1.5, 0]; [-1, 1].forEach((q) => k.stick([q * 1.75, 0, 0], [q * 1.75, 1.35, 0], .09, '#8C5E3C', { n: 7 })); for (let i = 0; i < 14; i++) k.stick(P(i / 14 * Math.PI), P((i + 1) / 14 * Math.PI), .08, '#5DAF55', { n: 6 }); for (let i = 0; i < 30; i++) { const a = -.5 + i / 29 * (Math.PI + 1), y = a < 0 ? 1.35 + a * 2.6 : a > Math.PI ? 1.35 - (a - Math.PI) * 2.6 : 0, p = y ? [a < 0 ? 1.75 : -1.75, y, 0] : P(a); k.ball(.2 + i % 3 * .04, petals[i % 5], { p: [p[0], p[1], .06 - i % 2 * .16], n: 8, m: 6, ...C }); } }, .1, 5.4, 0, 1, null); [-1.75, 1.75].forEach((x) => put(null, x + .1, 5.4, 0, 1, .2));
      /* 색종이처럼 줄 맞춰 심은 꽃밭 */
      [['#F58FB0', 4.6, 1.2], ['#FFDC5E', 4.6, 2.2], ['#E8685C', 4.6, 3.2], ['#B79CF2', -9.4, 1.6], ['#FFFDF6', -9.4, 2.6], ['#F9A13B', -9.4, 3.6]].forEach(([c, x0, z]) => many(bloomKit(c, 1.35), Array.from({ length: 13 }, (_, i) => ({ x: x0 + i * .42, z: z + (i % 2) * .12, s: 1 + (i * 7 % 5) * .06, ry: 0 }))));
      many(leafyKit(['#F9B8CC', '#FBCBDA', '#F5A3BD']), some(9, (x, z) => Math.abs(x) > 5 || z < -4, 2.6, [.9, 1.2]), .5); many(kitOf(TREE.plumtree), some(3, (x, z) => z < -2, 2.6), .4); petals.forEach((c) => many(bloomKit(c), some(20, () => 1, .5, [.9, 1.4]))); many(tuftKit(), some(60, () => 1, .5, [.9, 1.4]));
    }
  }
};
const SIZE = { rx: 17, rz: 11.5 };

/* env: { bits, still, moods, lucky(목록), openUp(무엇, x, z, 찾는 법), collect(id), treasure(), goHome(), onTake() } */
export function createTrip(id, env) {
  const kind = id.split(':')[1], T = TRIPS[kind], L = LOOK[kind], scene = new THREE.Scene(), ticks = [], { rx, rz } = SIZE;
  const land = isle(scene, { rx, rz, ...L.land }), dock = { x: 0, z: land.port }, room = { id, wild: true, name: T.name, scene, w: rx * 2 + 4, d: (rz + 6) * 2, outX: 0, reach: rx - 6, dock, plane: [4.75, land.port - .4], colliders: [], spots: [], refresh() {}, canWalk: land.walkable, floorY: land.groundY };
  const props = new Kit(), rnd = seeded(Math.round(L.land.seed * 10)), taken = [], put = (f, x, z, ry, s, hit) => { if (f) { props.push([x, land.groundY(x, z), z], [0, ry, 0], s); f(props); props.pop(); } if (hit) { const c = typeof hit === 'number' ? { x, z, r: hit } : { x, z, hx: hit.hx, hz: hit.hz, a: ry }; room.colliders.push(c); taken.push({ x, z, r: c.r || Math.hypot(c.hx, c.hz) }); } };
  const path = (x, z) => Math.abs(x) < 1.7 && z > -1.2, whole = { x: 0, half: 999, near: 999, far: -999 };
  const some = (n, test, gap, [lo, hi] = [.85, 1.2]) => { const out = []; for (let i = 0; i < n * 40 && out.length < n; i++) { const x = (rnd() - .5) * rx * 1.9, z = (rnd() - .5) * rz * 1.9; if (!inside(land.green, x, z) || path(x, z) || !test(x, z) || taken.some((t) => Math.hypot(t.x - x, t.z - z) < t.r + Math.min(gap, 1.4) * .72) || out.some((t) => Math.hypot(t.x - x, t.z - z) < gap)) continue; out.push({ x, z, s: lo + rnd() * (hi - lo), ry: rnd() * TAU }); } return out; };
  const many = (kit, items, hit) => { if (!items.length) return; new Flock(scene, kit, items, { cast: !!hit }).update(whole); if (hit) items.forEach((t) => { room.colliders.push({ x: t.x, z: t.z, r: hit * t.s }); taken.push({ x: t.x, z: t.z, r: hit * t.s }); }); };
  const glow = (x, y, z, s, o) => { const m = new THREE.Sprite(spriteMaterial(o)); m.scale.setScalar(s); m.position.set(x, y, z); scene.add(m); return m; };
  /* 안내판 */
  put((k) => { k.cyl(.09, .11, 1.9, PAPER.bark, { p: [0, .95, 0], n: 8, ...K }).sheet(rect(2.5, .86), '#E3B982', { t: .1, p: [0, 1.2, .1], ...K }).sheet(rect(2.3, .68), '#FFF8E6', { t: .05, p: [0, 1.29, .17] }); }, 2.7, rz - 3.1, -.12, 1, .25);
  L.draw({ put, many, some, glow, tick: (f) => ticks.push(f), bits: env.bits, still: env.still });
  document.fonts.load('400 60px "Single Day"', T.name).catch(() => {}).then(() => { const m = textPlane(T.name, 1.9, { w: 384, h: 110, size: 80, color: '#B33429', font: '"Single Day"', weight: 400 }); m.position.set(2.7 - Math.sin(.12) * .24, 1.62, rz - 3.1 + Math.cos(.12) * .24); m.rotation.y = -.12; scene.add(m); });
  const g = props.build(); g.traverse((o) => { o.frustumCulled = false; }); scene.add(g);

  /* ---------- 찾을 것들. 자리는 떠날 때마다 달라지고, 다시 들어와도 주운 자리는 비어 있어요 ---------- */
  const lay = seeded((save.met.trips || 0) * 131 + dayNo() * 7 + 11), places = [], plate = new THREE.PlaneGeometry(1, 1); plate.translate(0, .42, 0);
  const spot = (far) => { for (let i = 0; i < 400; i++) { const x = (lay() - .5) * rx * 1.85, z = (lay() - .5) * rz * 1.85, roomy = i > 250 ? 1.3 : 2.3; if (inside(land.green, x, z) && !path(x, z) && (!far || z < 0 && Math.abs(x) > 5 || i > 200) && room.colliders.every((c) => Math.hypot(c.x - x, c.z - z) > (c.r || Math.hypot(c.hx, c.hz)) + .75) && places.every((p) => Math.hypot(p.x - x, p.z - z) > roomy)) { const p = { x, z }; places.push(p); return p; } } return null; };
  const gone = (i) => { save.met.tm = (save.met.tm || 0) | 1 << i; env.onTake(); }, things = []; let no = 0;
  const had = (i) => !!((save.met.tm || 0) & 1 << i);
  const chestNo = no++, cp = spot(true) || { x: -6, z: -2 }, chest = new THREE.Group(), box = new Kit(), top = new Kit();
  box.box(1.05, .52, .7, '#B9783F', { p: [0, .26, 0], ...K }).box(1.09, .08, .74, '#E9C15A', { p: [0, .06, 0], ...C }).box(.94, .1, .58, '#FFE27A', { p: [0, .5, 0], ...G }); [-.36, .36].forEach((x) => box.box(.1, .53, .73, '#E9C15A', { p: [x, .265, 0], ...C }));
  top.solid(new THREE.CylinderGeometry(.36, .36, 1.05, 16, 1, false, 0, Math.PI), '#C98A4B', { p: [0, 0, .35], r: [0, 0, HALF], ...K }); [-.36, .36].forEach((x) => top.solid(new THREE.CylinderGeometry(.375, .375, .1, 16, 1, false, 0, Math.PI), '#E9C15A', { p: [x, 0, .35], r: [0, 0, HALF], ...C })); top.box(.2, .24, .08, '#E9C15A', { p: [0, .02, .72], ...C }).ball(.045, '#5B4636', { p: [0, 0, .77], n: 7, m: 5 });
  const lid = top.build(), hinge = new THREE.Group(); hinge.position.set(0, .53, -.35); hinge.add(lid); chest.add(box.build(), hinge); chest.position.set(cp.x, 0, cp.z); chest.rotation.y = cp.x > 0 ? -.35 : .35; scene.add(chest); room.colliders.push({ ...cp, r: .5 });
  const shine = glow(cp.x, .8, cp.z + .2, 2.6, .5); let lift = had(chestNo) ? 1 : 0; room.found = () => had(chestNo);
  room.spots.push({ ...cp, h: 1.5, r: 1.75, label: '보물 상자 열기', on: () => !had(chestNo), run: async () => { if (had(chestNo) || !await env.treasure(T, cp)) return; gone(chestNo); } });
  T.finds.forEach(([what, n]) => { for (let q = 0; q < n; q++) {
    const i = no++, p = spot(); if (!p || had(i)) continue; const open = ['sparkle', 'mound', 'oldbox', 'pouch', 'ore'].includes(what), item = open ? what : env.lucky(LISTS[what]); let m;
    if (what === 'ore') { m = kitOf((k) => { k.ball(.5, '#B9B4D3', { p: [0, .2, 0], s: [1.3, .7, 1.05], n: 9, m: 6, bucket: 'snow' }); crystals(k, .52); }).build(); room.colliders.push(p.hit = { x: p.x, z: p.z, r: .5 }); } else { m = new THREE.Mesh(plate, iconMaterial(item)); m.castShadow = true; m.scale.setScalar(.85); m.rotation.x = -.25; }
    m.frustumCulled = false; m.position.set(p.x, land.groundY(p.x, p.z), p.z); scene.add(m); const fly = !open && ITEMS[item].kind === 'bug';
    const s = { x: p.x, z: p.z, h: 1.2, r: what === 'ore' ? 1.8 : 1.6, label: open ? env.labels[what] : `${ITEMS[item].name} ${fly ? '잡기' : '줍기'}`, run() { if (!things.includes(t) || !(open ? env.openUp(what, p.x, p.z) : env.collect(item))) return; things.splice(things.indexOf(t), 1); room.spots.splice(room.spots.indexOf(s), 1); if (p.hit) room.colliders.splice(room.colliders.indexOf(p.hit), 1); scene.remove(m); gone(i); } }, t = { m, p, fly, flat: what !== 'ore', ph: lay() * 6, s }; things.push(t); room.spots.push(s);
  } });
  room.left = () => things.length;
  room.spots.push({ x: 2.4, z: land.port - .4, h: 3.2, r: 3.4, label: '비행기 타고 돌아가기', weak: true, run: env.goHome });

  /* 섬마다 하늘빛이 달라요. 반딧불 섬은 언제나 밤 */
  room.mood = (name) => (L.night ? { ...env.moods.dusk, ...L.sky } : name === 'dusk' ? env.moods.dusk : { ...env.moods.day, ...L.sky }); room.night = !!L.night;
  room.update = (dt, clock) => {
    ticks.forEach((f) => f(clock, dt)); lift += ((had(chestNo) ? 1 : 0) - lift) * Math.min(1, dt * 6); hinge.rotation.x = -1.25 * lift; shine.material.opacity = had(chestNo) ? .25 : .4 + Math.sin(clock * 2.4) * .2;
    if (!env.still && !had(chestNo) && Math.random() < dt * 1.6) env.bits.add([cp.x + (Math.random() - .5), .8 + Math.random() * .5, cp.z + .3], [0, .7, 0], Math.random() < .5 ? '#FFE27A' : SNOW, { life: 1.2, size: .8, gravity: -.1 });
    things.forEach((t) => { if (!t.flat) return; t.m.rotation.z = Math.sin(clock * 1.6 + t.ph) * .05; if (t.fly && !env.still) t.m.position.set(t.p.x + Math.sin(clock * .8 + t.ph) * .25, .12 + Math.abs(Math.sin(clock * 1.7 + t.ph)) * .3, t.p.z); });
  };
  room.dispose = () => scene.traverse((o) => { if (o.geometry && o.isMesh) o.geometry.dispose(); if (o.isSprite) o.material.dispose(); });
  return room;
}
