/* 우리 집 어항: 방 안의 어항에서 헤엄치는 물고기, 앉아서 화면 가득 보기(watch.js), 물고기 고르는 창.
   화면 가득 볼 때는 방에서 멀리 떨어진 곳(z = FAR)에 커다란 물속을 따로 만들어서 카메라만 그리로 가요. 크기와 적는 법은 tanks.js, 모양은 tankart.js */
import * as THREE from 'three';
import { Kit, starPts } from '../../js/paper.js';
import { ITEMS, angleOf, planOf, withPlan } from './data.js';
import { TANKS, WATERS3, isTank, readTank, noteTank, fits } from './tanks.js';
import { LOOKS } from './tankart.js';
import { perched, TINY } from './perch.js';
import { iconMaterial, icon } from './icons.js';
import { row } from './dye.js';
import { createStage, water, ceiling, mat, wave, weed, kelp, rock, coral, fan, anemone, tube, slab, HALF, C, G, N, K, frac, mix } from './aquakit.js';
import { el, btn, head, josa } from './panels.js';
import { myHouse, setHome } from './net.js';
import { save } from './save.js';

const TAU = Math.PI * 2, FAR = -34, HIGH = 5.6, LOW = .8, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const card = new THREE.PlaneGeometry(1, 1); card.translate(0, .42, 0);
const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 방 안의 작은 물고기들 ---------- */
/* 어항마다 층을 나눠서 같은 층은 나란히 오가요. 그림은 늘 화면 쪽을 봐요 */
export function createMinis(group, items) {
  const all = [], on = perched(items);
  items.forEach((q) => {
    if (!isTank(q[0])) return; const T = TANKS[q[0]], { fish } = readTank(q[0], q[5]); if (!fish.length) return; const g = new THREE.Group(), up = on.get(q), ry = -angleOf(q[3]); g.position.set(q[1], up ? up.y : 0, q[2]); g.rotation.y = ry; g.scale.setScalar(up ? TINY : 1); group.add(g);
    const swim = fish.filter((id) => !ITEMS[id].low), low = fish.filter((id) => ITEMS[id].low), h = T.y1 - T.y0;
    const put = (id, o) => { const s = Math.min(T.s * Math.min(1.5, .55 + (ITEMS[id].big || .72) * .62), h * .62), m = new THREE.Mesh(card, iconMaterial(id)); m.userData.shared = true; m.scale.setScalar(s); m.rotation.y = -ry; m.renderOrder = 2; g.add(m); all.push({ m, s, ...o(s) }); };
    if (q[0] === 'fishbowl') { put(fish[0], (s) => ({ x: 0, y: .56 - .42 * s, z: .3, amp: .07, v: .9, ph: q[1], bob: .02 })); return; }
    const rows = Math.min(T.rows, Math.max(1, Math.ceil(swim.length / (T.x < 1 ? 1.5 : 2)))); swim.forEach((id, n) => put(id, (s) => {
      const r = n % rows, list = Math.ceil((swim.length - r) / rows), k = Math.floor(n / rows), A = Math.min(T.x * .34, .7), half = Math.max(0, T.x - s * .52 - A), x = list > 1 ? mix(-half, half, k / (list - 1)) : 0;
      return { x, y: clamp(T.y0 + h * (.2 + .7 * (r + .5) / rows) - .42 * s, T.y0 + h * .1, T.y1 - h * .06 - .95 * s), z: mix(-T.z * .1, T.z * .72, (r * 2 % rows) / Math.max(1, rows - 1)), amp: list > 1 ? A : Math.max(.05, T.x - s * .55), v: (list > 1 ? .5 : .32) * (r % 2 ? -1 : 1) * (1 + r * .07), ph: r * 1.9 + k * .08, bob: .03 };
    }));
    low.forEach((id, n) => put(id, (s) => ({ x: low.length > 1 ? mix(-T.x + s * .6, T.x - s * .6, n / (low.length - 1)) : T.x * .3, y: T.y0 + h * .05, z: T.z * .74, amp: .06, v: .5, ph: n * 1.7, bob: .004 })));
  });
  return all.length ? (clock) => { const t = quiet ? 0 : clock; all.forEach((f) => { const a = t * f.v + f.ph, q = -clamp(Math.cos(a) * 8, -1, 1) * Math.sign(f.v); f.m.position.set(f.x + Math.sin(a) * f.amp, f.y + Math.sin(t * 1.3 + f.ph * 2) * f.bob, f.z); f.m.scale.x = f.s * (Math.abs(q) < .12 ? .12 : q); }); } : null;
}

/* ---------- 화면 가득 보는 물속 ---------- */
/* 물속 조명: 하늘빛, 바닥빛, 밝기, 해, 밝기 */
const LAMP = [['#EAF7FF', '#7FB4D8', 1.6, '#FFF4E0', 1.25], ['#EEFBEF', '#7FB8A0', 1.6, '#FFF6DC', 1.2], ['#BBD0FF', '#2A4F86', 1.5, '#D6E8FF', 1]];
const SCENE = [
  { top: '#A6ECFA', low: '#1F7DBE', far: ['#5FB9DF', '#4AA5D3', '#3A92C6'], rays: 1, roof: ['#86DCF2', '#FFFFFF'] },
  { top: '#D3F4DE', low: '#2E8A80', far: ['#7CCDB6', '#5FB9A2', '#4AA590'], rays: .8, roof: ['#B2E4C4', '#FFFFFF'] },
  { top: '#3E67B4', low: '#0F2150', far: ['#2D4F94', '#24427F', '#1C366C'], rays: .35, roof: ['#34599F', '#A9C6FF'] }
];
/* 모래는 종이를 겹친 세 단이에요. 뒤로 갈수록 높아요 */
const STEPS = [[1.6, 0, .35, 1], [-1.45, .28, .24, 2.6], [-2.7, .54, .2, 4.4]], ground = (x, dz) => LOW + STEPS.reduce((y, [z, h, a, p]) => (dz < z + Math.sin(x * .8 + p) * a + Math.sin(x * 1.9 + p * 2) * a * .3 ? h : y), 0);
function seabed(k, look, W) {
  const L = LOOKS[look], n = Math.round(W * 1.5), X = (i, s = .618) => -W + W * 2 * frac(i * s + .13), on = (f, x, dz, ...o) => f(k, x, ground(x, dz) - .03, FAR + dz, ...o), shade_ = (c) => `#${new THREE.Color(c).multiplyScalar(.8).getHexString()}`;
  STEPS.forEach(([z, h, a, p], j) => { const pts = [[W + 3, FAR - 5], [-W - 3, FAR - 5]]; for (let i = 0; i <= 64; i++) { const x = -W - 3 + (W * 2 + 6) * i / 64; pts.push([x, FAR + z + Math.sin(x * .8 + p) * a + Math.sin(x * 1.9 + p * 2) * a * .3]); } const c = j === 1 ? L.sand2 : L.sand; slab(k, pts, LOW + h - .3, .3, c, { edge: shade_(c) }); });
  if (look === 0) {
    const P = [['#FF8F78', '#FFD0B8'], ['#FFC04A', '#FFE48E'], ['#C39BF2', '#E4CDFA'], ['#FF97B8', '#FFD3E1'], ['#62D6C4', '#B4F2E5']]; for (let i = 0; i < n; i++) { const c = P[i % 5], s = .8 + frac(i * .37) * .7; on([coral, fan, tube][i % 3], X(i), -3.35 + (i % 3) * .12, s * [1, 1.05, .8][i % 3], c[0], c[1]); }
    for (let i = 0; i < n * .7; i++) on(rock, X(i, .381), -1.95, .4 + frac(i * .29) * .45, ...L.stone); for (let i = 0; i < n * .5; i++) on(anemone, X(i, .724), -1.9, .55 + frac(i * .41) * .3, P[(i + 3) % 5][0]); for (let i = 0; i < 5; i++) on(kelp, -W + 1 + i * W * .48, -3.75, 3.5 + (i % 2) * .6, '#4FB98E', '#3A9E77');
    for (let i = 0; i < n * .5; i++) { const x = X(i, .529), z = -.5 - (i % 3) * .25; if (i % 2) k.sheet(starPts(.2, .5), ['#F7944A', '#F58FB0'][i % 4 >> 1], { t: .07, p: [x, LOW + .05, FAR + z], r: [-HALF, 0, i], ...C }); else k.sheet([[-.16, 0], [.16, 0], [.22, .14], [.1, .26], [-.1, .26], [-.22, .14]], ['#FFE3D2', '#F9C6DE', '#FFF1C9'][i % 3], { t: .06, p: [x, LOW, FAR + z], r: [-.6, 0, frac(i * .7) - .5], ...C }); }
  } else if (look === 1) {
    const GR = ['#5CC077', '#7FD884', '#4BAE88', '#9CE58B']; for (let i = 0; i < n * 2.4; i++) on(weed, X(i), -3.7 + (i % 4) * .2, 1.1 + frac(i * .37) * 2.2, GR[i % 4], 1.6); for (let i = 0; i < n; i++) on(rock, X(i, .381), i % 2 ? -1.95 : -.9, .35 + frac(i * .29) * .55, L.stone[i % 2], L.stone[(i + 1) % 2]); for (let i = 0; i < n; i++) on(weed, X(i, .724), -1.85, .5 + frac(i * .3) * .5, GR[(i + 1) % 4], 1.2);
    k.push([-W * .3, LOW + .74, FAR - 2.15], [0, .1, .06]); k.cyl(.34, .42, 4.2, '#B9855A', { p: [0, 0, 0], r: [0, 0, HALF], n: 12, ...K }).cyl(.3, .3, .05, '#F0D9A8', { p: [-2.12, 0, 0], r: [0, 0, HALF], n: 12 }).cyl(.11, .15, .9, '#B9855A', { p: [.9, .5, 0], r: [0, 0, -.5], n: 8, ...K }); [[-1.3, .36], [.2, .33], [1.5, .38]].forEach(([a, b]) => k.ball(.26, '#7FD07A', { p: [a, b, .05], s: [1.5, .5, 1], n: 8, m: 6, ...C })); k.pop();
    for (let i = 0; i < 9; i++) { const x = X(i, .46), s = .5 + frac(i * .37) * .4, z = -1.3 - (i % 3) * .8, pad = []; for (let j = 0; j <= 20; j++) { const a = .3 + j / 20 * (TAU - .6); pad.push([x + Math.cos(a) * s, FAR + z + Math.sin(a) * s]); } slab(k, [[x, FAR + z], ...pad], HIGH - .2 + (i % 2) * .03, .05, GR[i % 4]); k.stick([x, HIGH - .2, FAR + z], [x + Math.sin(i) * .3, ground(x, z), FAR + z], .018, '#4BAE88', { n: 4, ...C }); }
  } else {
    const P = ['#8DF0E4', '#B9A2FF', '#FFB3DA', '#9CE6FF'], tip_ = (x, y, z, s, c) => [[0, 0, 1], [-.4, .24, .7], [.42, -.22, .62], [.16, .1, .46]].forEach(([dx, t, l]) => k.sheet([[-.13, 0], [.13, 0], [.16, .62], [0, 1], [-.16, .62]].map(([u, v]) => [u * s * l * 1.2, v * s * l * 1.2]), c, { t: .1, p: [x + dx * s * .6, y, z], r: [0, 0, t], edge: c, wobble: 0, ...G }));
    for (let i = 0; i < n; i++) { const x = X(i), z = -3.4 + (i % 3) * .14, s = .6 + frac(i * .37) * 1.1; on(rock, x, z, s * .75, ...L.stone); tip_(x, ground(x, z) + .1, FAR + z + .1, s, P[i % 4]); }
    for (let i = 0; i < n * .8; i++) { const x = X(i, .381), z = -1.9, y = ground(x, z), s = .5 + frac(i * .31) * .6, c = P[(i + 1) % 4]; k.stick([x, y, FAR + z], [x + .05, y + .5 * s, FAR + z], .05 * s, '#DCE6FF', { n: 7, ...C }).solid(new THREE.SphereGeometry(.3 * s, 14, 7, 0, TAU, 0, HALF), c, { p: [x + .05, y + .46 * s, FAR + z], ...G }); } for (let i = 0; i < n; i++) on(rock, X(i, .724), -.8, .3 + frac(i * .29) * .35, ...L.stone);
  }
}

/* 방마다 하나. open(가구 한 줄, 주인 이름) → 볼 곳(watch.js). tick은 방이 매 순간 불러요 */
export function createDive(room, hemi, sun) {
  let group = null, key = '', proxy = null, dim = null, lamp = 0;
  const light = () => { if (!dim) return; hemi.color.copy(dim[0]); hemi.groundColor.copy(dim[1]); hemi.intensity = dim[2]; sun.color.copy(dim[3]); sun.intensity = dim[4]; dim = null; };
  function wipe() { light(); room.fish = room.feed = null; if (!group) return; room.scene.remove(group); group.traverse((o) => { if (o.geometry && !o.userData.shared) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); group = proxy = null; key = ''; }
  function build(i, look, fish) {
    const cap = TANKS[i].cap, W = cap < 2 ? 4.6 : cap < 5 ? 5.6 : cap < 9 ? 7 : 9, S = SCENE[look]; wipe(); group = new THREE.Group(); group.visible = false; room.scene.add(group); proxy = { id: 'home', spots: [], watching: true };
    const st = createStage(group, Object.fromEntries(fish.map((id) => [id, 1])), proxy), plane = (w, h) => new THREE.PlaneGeometry(w, h), B = W + 6;
    st.put(plane(B * 2, HIGH - LOW + 7), mat(`hw${look}`, () => water(S.top, S.low, LOW, HIGH, { rays: S.rays })), 0, (HIGH + LOW) / 2, FAR - 4.4, 0); st.put(plane(B * 2, 5.4).rotateX(HALF), mat(`hr${look}`, () => ceiling(S.roof[0], S.roof[1], FAR - 4.4, FAR + 1)), 0, HIGH, FAR - 1.7, 1);
    /* 멀리 비치는 산호와 언덕 그림자 */
    st.craft((k) => { S.far.forEach((c, j) => k.sheet(wave(B * 2, 2.3 - j * .5, .9 + j * .3, .3, j * 2), c, { t: .03, p: [0, LOW - .1, FAR - 4.25 + j * .12], edge: c, wobble: 0, ...G })); seabed(k, look, W + 2); });
    const size = (it) => Math.min((it.big || .72) * 1.5, 2.7), L = -W + .2, lane = (y, z, v, max) => ({ y, z: FAR + z, x0: L, x1: -L, amp: cap < 5 ? 2 : 1.6, v, max }), kinds = WATERS3[look].kinds, lot = fish.length;
    st.lanes(kinds, size, lot < 2 ? [lane(3.3, -1.5, .45)] : lot < 6 ? [lane(2.7, -1.2, .45), lane(4.2, -1.9, .5, 2)] : [lane(2.35, -1.1, .42, 1.6), lane(3.5, -2.2, .5), lane(4.65, -1.5, .46, 1.6)], { school: lot < 5 ? 1.4 : 1 }); st.floor(kinds, size, [[L, -L]], () => LOW, (n) => FAR - .55 - (n % 2) * .3);
    [-.62, .05, .7].forEach((x, n) => st.up(x * W, LOW + .6, FAR - 2.2 + n * .5, HIGH - LOW - .8, 7, .25)); st.finish(); return { flat: true, x0: -W, x1: W, z: FAR, y0: LOW + .5, y1: HIGH - .1, deep: 1.5, dip: WATERS3[look].dip };
  }
  let view = null;
  return {
    open(q, owner) { const { look, fish } = readTank(q[0], q[5]); if (!fish.length) return null; lamp = look; const k = `${q[0]}|${q[5]}`; if (k !== key) { view = build(q[0], look, fish); key = k; } room.fish = proxy.fish; room.feed = proxy.feed; return { ...view, owner }; },
    /* 방을 다시 그리면 조명이 처음으로 돌아가요 */
    reset() { dim = null; }, wipe,
    tick(clock) {
      if (!group) return; const on = !!room.watching; group.visible = on; if (on) proxy.tide(clock);
      if (on && !dim) { dim = [hemi.color.clone(), hemi.groundColor.clone(), hemi.intensity, sun.color.clone(), sun.intensity]; const [a, b, c, d, e] = LAMP[lamp]; hemi.color.set(a); hemi.groundColor.set(b); hemi.intensity = c; sun.color.set(d); sun.intensity = e; }
      if (!on) light();
    }
  };
}
/* 어항 앞에 서는 자리들과, 어항을 보고 놓인 의자인지 */
const LOOK = .5;
export function tankSpots(items) {
  const on = perched(items); return items.filter((q) => isTank(q[0])).flatMap((q) => { const T = TANKS[q[0]], a = -angleOf(q[3]), up = on.get(q), at = (lx, lz) => ({ x: q[1] + lx * Math.cos(a) + lz * Math.sin(a), z: q[2] - lx * Math.sin(a) + lz * Math.cos(a) }); return (T.x > 2 ? [-1.9, 0, 1.9] : T.x > 1 ? [-.6, .6] : [0]).map((x) => ({ aqua: q, ...at(x, up ? .4 : T.z + .25), h: up ? 1.9 : T.x < 1 ? 1.9 : 2.4, r: up ? 1.3 : 1.25, label: `${ITEMS[q[0]].name} 보기` })); });
}
export function tankBefore(items, x, z, ry) {
  let best = null, near = 5.2; items.forEach((q) => { if (!isTank(q[0]) || !readTank(q[0], q[5]).fish.length) return; const T = TANKS[q[0]], dx = q[1] - x, dz = q[2] - z, d = Math.hypot(dx, dz), a = -angleOf(q[3]), side = Math.abs(dx * Math.cos(a) - dz * Math.sin(a)), ahead = -(dx * Math.sin(a) + dz * Math.cos(a)); if (d >= near || ahead < .2 || side > T.x + .9) return; if ((dx * Math.sin(ry) + dz * Math.cos(ry)) / d < LOOK) return; near = d; best = q; }); return best;
}

/* ---------- 물고기 고르는 창 ---------- */
/* look(가구 한 줄): 화면 가득 보기 */
export function createTankPanel({ panels, audio, tip, look }) {
  let at = null, busy = false; const same = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3];
  const now = () => { const h = myHouse(), p = h && at && planOf(h.data, at.part); return p ? p.items.find((q) => same(q, at.q)) : null; };
  async function write(l, fish, said) {
    const q = now(), h = myHouse(); if (!q || busy) return; busy = true; const next = row(...q.slice(0, 4), q[4], noteTank(l, fish)), p = setHome(withPlan(h.data, at.part, { items: planOf(h.data, at.part).items.map((x) => (x === q ? next : x)) })); panels.redraw('tankfish', { said });
    const r = await p; busy = false; if (r !== 'ok') { audio.nibble(); panels.redraw('tankfish', { said: '지금은 연결이 안 돼요. 잠시 뒤에 다시 해 주세요.' }); }
  }
  panels.add('tankfish', (arg) => {
    if (arg && arg.q) at = arg; const q = now(); if (!q) { panels.close(); return; } const i = q[0], T = TANKS[i], t = readTank(i, q[5]), W = WATERS3[t.look], all = Object.keys(ITEMS).filter((id) => W.kinds.includes(ITEMS[id].kind)), mine = all.filter((id) => save.seen[id]), full = t.fish.length >= T.cap;
    const tabs = el('div', 'tabs', WATERS3.map((w, n) => { const b = el('button', `tab${n === t.look ? ' on' : ''}`, w.name); b.type = 'button'; b.setAttribute('aria-pressed', String(n === t.look)); b.addEventListener('click', () => { if (n === t.look) return; audio.splash(); write(n, [], `${josa(w.name, '으로', '로')} 물을 갈았어요! ${w.where}에서 만난 친구들을 골라 주세요.`); }); return b; }));
    const cells = mine.map((id) => { const on = t.fish.includes(id), big = !fits(i, t.look, id), b = el('button', `cell${on ? ' on pick' : ''}`, icon(id, 64)); b.type = 'button'; b.title = ITEMS[id].name; b.setAttribute('aria-label', ITEMS[id].name); b.setAttribute('aria-pressed', String(on)); if (big) b.style.opacity = .45;
      b.addEventListener('click', () => { if (busy) return; if (on) { audio.pop(); write(t.look, t.fish.filter((x) => x !== id), `${josa(ITEMS[id].name, '이', '가')} 나들이를 갔어요.`); return; } if (big) { audio.nibble(); panels.redraw('tankfish', { said: `${josa(ITEMS[id].name, '은', '는')} 너무 커서 여기에는 못 들어와요. 더 큰 수조가 필요해요!` }); return; } if (full && T.cap > 1) { audio.nibble(); panels.redraw('tankfish', { said: `${T.cap}가지가 다 찼어요. 한 친구를 눌러서 먼저 꺼내 주세요.` }); return; } audio.splash(); write(t.look, full ? [id] : [...t.fish, id], `${josa(ITEMS[id].name, '이', '가')} 들어왔어요!`); }); return b; });
    panels.fill(...head(ITEMS[i].name, (arg && arg.said) || '잡아 본 물고기를 눌러서 넣어요. 도감은 그대로예요.'),
      el('div', 'good go', icon(t.fish[0] || i, 52), el('div', '', el('b', '', `${t.fish.length} / ${T.cap}가지`), el('p', '', t.fish.length ? t.fish.slice(0, 3).map((id) => ITEMS[id].name).join(', ') + (t.fish.length > 3 ? ` 외 ${t.fish.length - 3}` : '') : '아직 비어 있어요')), (() => { const b = btn('화면 가득 보기', t.fish.length ? 'green' : 'plain', () => { const r = now(); panels.close(); look(r); }); b.disabled = !t.fish.length; return b; })()),
      tabs, mine.length ? el('div', 'bag-grid dye-list', cells) : el('p', 'empty', `아직 ${W.where}에서 만난 물고기가 없어요. 낚시를 하고 오면 여기에서 고를 수 있어요!`),
      el('p', 'hint', `${W.where}의 물고기 ${all.length}가지 중 ${mine.length}가지를 만났어요.${i === 'fishbowl' ? '' : ' 의자를 수조 쪽으로 돌려 놓고 앉아도 화면 가득 보여요.'}`));
  });
}
