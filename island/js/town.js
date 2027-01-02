/* 친구들이 섬에 놓은 모든 것: 집, 시설, 나무, 길, 울타리, 밭, 장식, 그리고 광장 게시판.
   놓을 수 있는 자리인지도 여기서 판단해요. 같은 모양은 한 번에 모아서 그려요 */
import * as THREE from 'three';
import { Kit, rect, textPlane } from '../../js/paper.js';
import { PAPER } from '../../js/config.js';
import { NOTE_COLORS, TOWN, BRIDGES, SPANS, TREE_GROW, HOME, ITEMS, STARS, POINTS, sizeOf, footOf, angleOf, stretch, fixtureOf, apart } from './data.js';
import { world, me, serverNow, cropOf } from './net.js';
import { save } from './save.js';
import { Flock, PLACE, terrain, fruitKit, onSand, spanAt, westSpan, deckY, walkable, state as ground } from './land.js';
import { bridgeKit, workKit } from './bridges.js';
import { XMAS } from './season.js';
import { house, sign, mailbox, facility, kitFor } from './decor.js';
import { MOVE } from './lux.js';
import { SEATS, doing } from './plays.js';

const FRUIT = { apple: '#EC5448', orange: '#F9A13B', peach: '#FBB3A6', cherry: '#D9304A' };
const now = () => Date.now() / 1000;
/* 섬 별점 */
export function stars() {
  let n = Object.keys(world.museum).length * POINTS.museum; world.things.forEach((t) => { if (t.k === 'site') { if (t.data.paid >= TOWN[t.data.f].cost) n += POINTS.site; } else if (t.k === 'bridge') { if (t.data.paid >= BRIDGES[t.data.f].cost) n += POINTS.bridge; } else if (!t.ref) n += POINTS[t.k] * (t.k === 'house' ? 1 + t.data.lv : 1); });
  const s = STARS.filter((p) => n >= p).length; return { n: Math.floor(n), stars: s, next: STARS[s] || 0 };
}

export function createTown({ scene, land, onHome, onSite, onSpan, onField, onShake, onBoard, onMail, onUse, viewDirty }) {
  const drop = (g) => { scene.remove(g); g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.userData.own) { o.material.map.dispose(); o.material.dispose(); } }); };
  /* 이름에는 어떤 글자든 올 수 있어서, 그 글자의 글꼴을 받은 다음에 써요 */
  const text = (g, t, w, p, o = {}) => { const f = { w: 384, h: 110, size: 74, color: '#3B2A1E', font: 'Gaegu', weight: 700, ...o }; document.fonts.load(`${f.weight} 60px ${f.font}`, t).catch(() => {}).then(() => { if (!g.parent) return; const m = textPlane(t, w, f); m.position.set(...p); m.userData.own = true; g.add(m); }); };

  /* ---------- 모아 그리기 ---------- */
  const flocks = new Map();
  function fill(groups) {
    groups.forEach((items, key) => { let f = flocks.get(key); if (!f) { const flat = /^(path|field|fruit)/.test(key); f = new Flock(scene, key.startsWith('fruit:') ? fruitKit(FRUIT[key.slice(6)]) : kitFor(key), [], { cast: !flat }); flocks.set(key, f); land.flocks.push(f); } f.set(items); });
    flocks.forEach((f, key) => { if (!groups.has(key) && f.items.length) f.set([]); }); viewDirty();
  }

  /* ---------- 나무: 처음 있던 나무는 옮긴 기록이 있으면 그 자리에, 새로 심은 나무는 자라면서 커져요 ---------- */
  const treeMap = new Map();
  function tree(id, o) {
    let t = treeMap.get(id);
    if (!t) { t = { id, shake: 0, tilt: 0, fruit: { hidden: false }, spot: { weak: true, h: 3, r: 2.2, run: () => onShake(t) } }; Object.defineProperty(t.spot, 'label', { get: () => (t.grown < 1 ? '묘목 살펴보기' : '나무 흔들기') }); treeMap.set(id, t); }
    Object.assign(t, o); t.spot.x = t.x; t.spot.z = t.z; return t;
  }
  function grow(t) {
    const q = t.at ? Math.min(1, (serverNow() - t.at) / TREE_GROW) : 1, was = t.stage; t.grown = q; t.s = t.full * (q >= 1 ? 1 : .45 + q * .45); t.stage = q >= 1 ? 2 : q > .3 ? 1 : 0;
    t.spot.h = 3 * t.s; t.spot.r = 2.1 + .25 * t.s; Object.assign(t.fruit, { x: t.x, z: t.z, s: t.s, tilt: t.tilt, hidden: q < 1 || (save.next[t.id] || 0) > now() }); return was !== t.stage;
  }

  /* ---------- 집과 시설 ---------- */
  const builds = new Map(); let worn = null;
  function render(t) {
    if (t.k === 'bridge') return span(t);
    /* 우리 집은 외관을 바꾸는 동안 입혀 보는 모습(worn)으로 보여요 */
    const data = worn && t.k === 'house' && t.o === me.id ? { ...t.data, ...worn } : t.data, key = JSON.stringify(t.k === 'house' ? [t.n, data.lv, data.roof, data.wall, data.door, data.style, data.tile, data.ex] : [t.data, t.data.paid, t.k]), old = builds.get(t.id); let b = old;
    if (!old || old.key !== key) {
      const size = t.k === 'house' ? t.data.lv + 1 : t.data.paid >= TOWN[t.data.f].cost ? 2 : 1, k = new Kit(), names = [];
      if (t.k === 'house') { k.push([0, 0, -.55]); house(k, data); k.pop(); sign(k, -1.45, 1.55, '#FFF8E6'); mailbox(k, 1.8, 1.5, HOME.roof[data.roof]); names.push([`${t.n}네`, 1.3, [-1.45, 1.07, 1.74]]); }
      else {
        const f = TOWN[t.data.f], open = size === 2; facility(k, t.data);
        if (open) { const cafe = t.data.f === 'cafe', [y, z] = { museum: [3.1, 1.36], aquarium: [2.45, 1.1], cafe: [2.42, 1.02], observatory: [2.5, 1.06], spa: [2.78, 1.05], workshop: [2.32, 1.05], ranch: [2.5, 1.12] }[t.data.f]; k.sheet(rect(cafe ? 2.6 : 2.3, .54), '#D3A56C', { t: .08, p: [0, y - .27, z], bucket: 'kraft' }).sheet(rect(cafe ? 2.46 : 2.16, .42), '#FFF8E6', { t: .05, p: [0, y - .21, z + .06] }); names.push([f.name, cafe ? 2.2 : 1.9, [0, y, z + .12], { size: 82, font: '"Single Day"', weight: 400, color: '#2F6FB0' }]); }
        else { k.push([0, 0, .5]); k.cyl(.07, .09, 1.5, PAPER.bark, { p: [-1.1, .75, 0], n: 7, bucket: 'kraft' }).cyl(.07, .09, 1.5, PAPER.bark, { p: [1.1, .75, 0], n: 7, bucket: 'kraft' }).sheet(rect(3.1, 1.15), PAPER.kraft, { t: .08, p: [0, 1.05, .1], bucket: 'kraft' }).sheet(rect(2.92, .98), '#FFF8E6', { t: .05, p: [0, 1.13, .16] }).pop(); names.push([`${f.name} 자리`, 2.75, [0, 1.84, .72], { w: 512, size: f.name.length > 5 ? 66 : 78, color: '#B33429' }], [`${t.data.paid} / ${f.cost}`, 2.1, [0, 1.38, .72], { size: 64 }]); }
      }
      const g = k.build(); g.traverse((o) => { o.frustumCulled = false; }); scene.add(g); names.forEach((n) => text(g, ...n));
      b = { id: t.id, key, size, group: g, pop: old && old.size === size ? 0 : 1, fresh: !old || old.size !== size, spot: old ? old.spot : { r: 2.2 } }; if (old) drop(old.group); builds.set(t.id, b);
    } else b.fresh = b.x !== t.x || b.z !== t.z;
    b.t = t; b.x = t.x; b.z = t.z; b.group.position.set(t.x, 0, t.z);
    if (t.k === 'house') Object.assign(b.spot, { x: t.x, z: t.z + 1.35, h: [2.3, 2.8, 3.6][t.data.lv], label: t.o === me.id ? '우리 집' : `${t.n}네 집`, run: () => onHome(b.t) }), b.mail = Object.assign(b.mail || {}, { x: t.x + 1.8, z: t.z + 2.05, h: 1.4, r: 1.15, label: t.o === me.id ? '우체통 열기' : `${t.n}에게 편지 쓰기`, run: () => onMail(b.t) });
    else { const open = b.size === 2; Object.assign(b.spot, { x: t.x, z: t.z + (open ? 1.8 : 2), h: open ? 3 : 2.4, r: open ? 2.3 : 2.8, label: open ? `${TOWN[t.data.f].name} 들어가기` : `${TOWN[t.data.f].name} 짓기 돕기`, run: () => onSite(b.t) }); }
    return b;
  }

  /* 공사 팻말이 집이나 시설의 앞을 가리는 쪽인지 */
  const shades = (x, z) => [...world.things.values()].some((h) => { if (h.k !== 'house' && h.k !== 'site') return false; const [w, d] = sizeOf(h.k, h.data); return Math.abs(h.x - x) < w / 2 + 1.2 && h.z < z && h.z + d / 2 > z - 3.9; });
  /* 다리: 공사 중이면 팻말과 모인 만큼 놓인 다리, 다 모이면 진짜 다리 */
  function span(t) {
    const f = BRIDGES[t.data.f], open = t.data.paid >= f.cost, s = spanAt(t.z, f.rise), len = s.r - s.l, side = !open && shades(s.l - .5, t.z) && !shades(s.r + .5, t.z) ? -1 : 1, key = JSON.stringify([t.data.f, t.data.paid, t.z, side]), old = builds.get(t.id); let b = old;
    if (!old || old.key !== key) {
      const size = open ? 2 : 1, names = []; let k;
      if (open) { k = bridgeKit(t.data.f, len, s.dip); names.push([f.name, .98, [-len / 2 - .55, .865, 1.47], { size: 66, font: '"Single Day"', weight: 400, color: '#2F6FB0' }]); }
      else { const w = workKit(t.data.f, len, t.data.paid / f.cost, s.dip, side), won = (n) => n.toLocaleString('ko-KR'); k = w.k; names.push([`${f.name} 공사`, 2.55, [w.sign[0], 1.76, w.sign[1]], { w: 600, color: '#B33429' }], [`${won(t.data.paid)} / ${won(f.cost)}`, 2.5, [w.sign[0], 1.34, w.sign[1]], { w: 600, size: 64 }]); }
      const g = k.build(); g.traverse((o) => { o.frustumCulled = false; }); scene.add(g); names.forEach((n) => text(g, ...n));
      b = { id: t.id, key, size, group: g, pop: old && old.size === size ? 0 : 1, fresh: !old || old.size !== size, spot: old ? old.spot : {}, far: old ? old.far : {} }; if (old) drop(old.group); builds.set(t.id, b);
    } else b.fresh = false;
    b.side = side; b.t = t; b.x = t.x; b.z = t.z; b.span = s; b.group.position.set((s.l + s.r) / 2, s.y, t.z);
    Object.assign(b.spot, open ? { x: s.l - .5, z: t.z + 1.4, h: 1.4, r: 1.2, weak: true, label: '다리 이름판 보기' } : { x: s.l - .7, z: t.z, h: 2.3, r: 2.4, weak: false, label: '다리 공사 돕기' }, { run: () => onSpan(world.things.get(t.id) || t) }); Object.assign(b.far, b.spot, { x: s.r + .7 }); return b;      /* far: 강 건너편에서도 공사를 도울 수 있어요 */
  }

  /* 겨울 섬 다리: 마을 사업이지만 건물이 아니라 서쪽 바닷가에 놓이는 다리예요. 팻말은 늘 이쪽(오른쪽) 바닷가에 서요 */
  function westward(t) {
    const f = TOWN.winter, open = t.data.paid >= f.cost, s = westSpan(), len = s.r - s.l, key = `west:${t.data.paid}`, old = builds.get(t.id); let b = old;
    if (!old || old.key !== key) {
      const size = open ? 2 : 1, won = (n) => n.toLocaleString('ko-KR'); let k, names = [];
      if (open) { k = bridgeKit('winter', len, s.dip, -1); names = [['겨울 놀이터', .98, [len / 2 + .55, .865, 1.47], { size: 66, font: '"Single Day"', weight: 400, color: '#2F6FB0' }]]; }
      else { const w = workKit('winter', len, t.data.paid / f.cost, s.dip, -1); k = w.k; names = [[`${f.name} 공사`, 2.55, [w.sign[0], 1.76, w.sign[1]], { w: 600, color: '#B33429' }], [`${won(t.data.paid)} / ${won(f.cost)}`, 2.5, [w.sign[0], 1.34, w.sign[1]], { w: 600, size: 64 }]]; }
      const g = k.build(); g.traverse((o) => { o.frustumCulled = false; }); scene.add(g); names.forEach((n) => text(g, ...n)); b = { id: t.id, key, size, group: g, pop: old && old.size === size ? 0 : 1, fresh: !old || old.size !== size, spot: old ? old.spot : {} }; if (old) drop(old.group); builds.set(t.id, b);
    } else b.fresh = false;
    b.t = t; b.x = s.r; b.z = t.z; b.span = s; b.group.position.set((s.l + s.r) / 2, s.y, s.z);
    Object.assign(b.spot, open ? { x: s.r + .5, z: s.z + 1.4, h: 1.4, r: 1.2, weak: true, label: '다리 이름판 보기' } : { x: s.r + .7, z: s.z, h: 2.3, r: 2.4, weak: false, label: '겨울 섬 다리 공사 돕기' }, { run: () => onSite(world.things.get(t.id) || t) }); return b;
  }

  /* ---------- 전체 다시 놓기 ---------- */
  let trees = [], roster = [], colliders = [], spots = [], areas = [], moving = [], held = null, ducked = '';
  /* 옮기려고 집은 것은 미리보기만 보이게 숨겨요 */
  function hold(h) { const id = h ? h.id : null; if (id === held) return; held = id; sync(); }
  function wear(o) { worn = o; sync(); }
  /* 집 자리를 고르는 동안, 뽑힐 나무는 미리 숨겨요 */
  function duck(list) { const key = list.map((t) => t.id).join(); if (key === ducked) return; ducked = key; sync(); }
  /* 길을 놓는 동안, 그 칸 위에 있거나 앞에서 가리는 물건은 안 보이게 해요. 모습만 숨기고 자리는 그대로예요.
     look: [가로 반, 앞면까지, 앞뒤 두께, 키] */
  let veiled = new Set(), veilKey = '';
  const look = (a) => {
    const t = a.tree || a.t; if (a.tree) return [1.2 * t.s, .6, 1.2, 2.9 * t.s]; if (t.fix) return { rock: [1.1, .9, 1.8, 1.1], lamp: [.3, .3, .6, 3.2], bench: [1, .5, 1, 1.1], parasol: [1.5, 1.2, 2.4, 2.5], castle: [.9, .7, 1.4, 1.1] }[t.fix];
    return t.k === 'house' ? [[1.5, .8, 2.7, 2.1], [1.95, .7, 2.6, 3], [2.35, .95, 3.1, 4.6]][t.data.lv] : t.k === 'site' ? [a.w / 2 - .3, .9, 3.4, t.data.paid >= TOWN[t.data.f].cost && { aquarium: 5.4, observatory: 4.6, spa: 4.4, ranch: 4.5 }[t.data.f] || 3.1] : t.k === 'flower' ? [.2, .2, .4, .5] : t.k === 'fence' ? [a.w / 2 - .3, a.d / 2 - .3, a.d - .6, 0] : t.k === 'decor' ? [a.w / 2, a.d / 2, a.d, a.l ? ITEMS[t.data.i].tall || 1.2 : 0] : null;
  };
  /* p: 길을 놓을 칸, eye: 카메라. 카메라에서 그 칸을 보는 선이 물건에 걸리는지 봐요 */
  function covers(a, p, eye) {
    const s = look(a); if (!s) return false; const front = a.z + s[1], back = front - s[2]; if (Math.abs(a.x - p.x) < s[0] + .4 && p.z < front + .4 && p.z > back - .4) return true;
    const q = (back - p.z) / (eye.z - p.z); return q > 0 && q < 1 && eye.y * q < s[3] + .1 && Math.abs(a.x - p.x - (eye.x - p.x) * q) < s[0] + .4;
  }
  function veil(p, eye) {
    const list = p ? areas.filter((a) => covers(a, p, eye)).map((a) => (a.tree || a.t).id) : [], key = list.join(); if (key === veilKey) return; veilKey = key; veiled = new Set(list); sync();
  }
  const big = (kind) => kind === 'house' || kind === 'site' || kind === 'bridge', over = (a, x, z, w, d) => Math.abs(a.x - x) < (a.w + w) / 2 - .05 && Math.abs(a.z - z) < (a.d + d) / 2 - .05;
  const block = (t, w, d, dz = 0) => colliders.push({ x: t.x, z: t.z + dz, hx: w, hz: d, a: 0 });
  /* 다리는 물건이 있는 자리에도 놓을 수 있어요. 그래서 다 놓은 다리에서 건너가는 길을 막는 것은 비켜나요: 평소에는 안 보이고 부딪히지도 않고,
     꾸미기를 켜면(editing) 다시 보여서 옮기거나 치울 수 있어요. 길을 막지 않는 것은 다리 바닥 높이에 올라서요 */
  let editing = false;
  const jams = (c) => { const s = Math.abs(Math.sin(c.a || 0)), q = Math.abs(Math.cos(c.a || 0)), ex = c.r || q * c.hx + s * c.hz, ez = c.r || s * c.hx + q * c.hz; return ground.spans.some((b) => Math.abs(c.z - b.z) < .55 + ez && c.x + ex > b.l - .35 && c.x - ex < b.r + .35); };
  const floorAt = (x, z, low) => { const s = ground.spans.find((b) => Math.abs(z - b.z) < 1.2 && x > b.l && x < b.r); return s ? deckY(s, x) - .03 : low ? -.14 : 0; };
  function edit(on) { if (on === editing) return; editing = on; if (ground.spans.length) sync(); }
  function sync() {
    const groups = new Map(), add = (key, item) => { if (!groups.has(key)) groups.set(key, []); groups.get(key).push(item); }, moved = new Map(), live = new Set(), alive = new Set(), fresh = [];
    colliders = []; spots = []; areas = []; trees = []; moving = []; ground.spans = [];
    world.things.forEach((t) => { if (t.ref) moved.set(t.ref, t); if (t.k === 'bridge' && t.data.paid >= BRIDGES[t.data.f].cost) ground.spans.push(spanAt(t.z, BRIDGES[t.data.f].rise)); });
    /* 바위, 긴 의자, 가로등처럼 처음부터 있던 물건. 크리스마스에는 가로등에 전구 줄이 걸려 있어서 처음 자리에 있어요 */
    land.fixtures.forEach((f) => {
      f.still = XMAS && f.fix === 'lamp'; const m = f.still ? null : moved.get(f.id); f.thing = m || null; f.r = m ? m.r : 0; const [w, d, l] = footOf('decor', { i: f.id }, f.r);
      f.x = m ? m.x : f.bx; f.z = m ? m.z : f.bz; f.ry = m ? -angleOf(m.r) : f.a; f.y = floorAt(f.x, f.z, onSand(f.x, f.z));
      const wall = f.wall && { x: f.x, z: f.z, a: f.ry, ...f.wall }, off = !!wall && jams(wall); f.hidden = f.id === held || veiled.has(f.id) || off && !editing; if (f.glow) { f.glow.position.set(f.x, 2.74, f.z + .3); f.glow.visible = !f.hidden; }
      areas.push({ x: f.x, z: f.z, w, d, l, t: f }); if (wall && f.id !== held && !off) colliders.push(wall);
    });
    land.trees.forEach((b) => { const m = moved.get(b.id); trees.push(tree(b.id, { kind: b.kind, full: b.s, ry: b.ry, x: m ? m.x : b.x, z: m ? m.z : b.z, at: 0, thing: m || null, base: b, own: true })); live.add(b.id); });
    world.things.forEach((t) => {
      if (t.k === 'decor' && t.ref) return;
      const [w, d, l] = sizeOf(t.k, t.data), foot = footOf(t.k, t.data, t.r);
      if (t.k === 'bridge') { const s = spanAt(t.z); areas.push({ x: (s.l + s.r) / 2, z: t.z, w: s.r - s.l, d: 2.4, l, t, span: true }); } else if (t.k !== 'tree' && !(t.k === 'site' && TOWN[t.data.f].fixed)) areas.push({ x: t.x, z: t.z, w: foot[0], d: foot[1], l, t });
      const at = { x: t.x, z: t.z, y: 0, ry: -angleOf(t.r) }, long = stretch(t.k, t.r), solid_ = (hx, hz) => colliders.push({ x: t.x, z: t.z, hx, hz, a: at.ry }), gone = t.id === held;
      if (t.k === 'tree') { if (!t.ref) { const id = `w${t.id}`; live.add(id); trees.push(tree(id, { kind: t.data.k, full: 1, ry: 0, x: t.x, z: t.z, at: t.data.at, thing: t, base: null, own: t.o === me.id })); } return; }
      if (t.k === 'bridge') {
        alive.add(t.id); const b = render(t), s = b.span; b.hide = gone; if (gone) return; if (b.fresh) fresh.push(b); if (!t.temp) spots.push(b.spot, ...(b.size === 2 ? [] : [b.far]));
        if (b.size === 2) { colliders.push({ x: s.l - .55, z: t.z + 1.38, hx: .5, hz: .08, a: 0 }); } else colliders.push({ x: s.l - .32, z: t.z, hx: .08, hz: 1.1, a: 0 }, { x: s.r + .32, z: t.z, hx: .08, hz: 1.1, a: 0 }, { x: b.side < 0 ? s.r + .52 : s.l - .52, z: t.z - 1.4, hx: 1.2, hz: .08, a: 0 });
        return;
      }
      if (t.k === 'site' && TOWN[t.data.f].fixed) { alive.add(t.id); const b = westward(t), s = b.span; if (b.fresh) fresh.push(b); spots.push(b.spot); if (b.size === 2) colliders.push({ x: s.r + .55, z: s.z + 1.38, hx: .5, hz: .08, a: 0 }); else colliders.push({ x: s.r + .32, z: s.z, hx: .08, hz: 1.1, a: 0 }, { x: s.r + .52, z: s.z - 1.4, hx: 1.2, hz: .08, a: 0 }); return; }
      if (t.k === 'house' || t.k === 'site') { alive.add(t.id); const b = render(t); b.hide = gone || veiled.has(t.id); if (gone) return; if (b.fresh) fresh.push(b); spots.push(b.spot); if (t.k === 'house') { spots.push(b.mail); block(t, [1.15, 1.6, 2][t.data.lv], [1, 1.15, 1.35][t.data.lv], -.55); } else if (b.size === 2) block(t, ...({ cafe: [2.25, 1.45], aquarium: [3.45, 1.8], observatory: [2.05, 1.8], spa: [3.35, 1.5], workshop: [3, 1.45], ranch: [3.4, 1.6] }[t.data.f] || [3.15, 1.8]), -.9); else block(t, 1.4, .15, .5); return; }
      if (gone) return;
      if (t.k === 'path') { add(`path:${t.data.s}`, at); return; }
      const add_ = veiled.has(t.id) ? () => {} : add;
      if (t.k === 'flower') { at.y = floorAt(t.x, t.z); if (editing || !jams({ x: t.x, z: t.z, r: .15 })) add_(`flower:${t.data.i}`, at); return; }
      if (t.k === 'field') {
        const c = cropOf(t.data); add(`field:${t.data.w ? 1 : 0}`, at); if (c) { add(`crop:${t.data.c}:${c.stage}`, { ...at, y: .02, s: c.rich ? 1.25 : 1 }); if (c.rich) add('bounty', at); if (c.gone) add('thief', at); } t.shown = c ? c.stage : -1;
        if (t.temp) return; const mine = t.o === me.id; spots.push({ x: t.x, z: t.z, h: c && c.stage ? 1.2 : .7, r: 1.35, label: c ? (c.ripe ? (mine ? `${c.rich ? '풍작! ' : ''}${ITEMS[t.data.c].name} 거두기` : c.steal ? `${c.rich ? '풍작! ' : ''}${ITEMS[t.data.c].name} 서리하기` : '밭 구경하기') : t.data.w ? '밭 살펴보기' : '물 주기') : mine ? '씨앗 심기' : '빈 밭 보기', run: () => onField(world.things.get(t.id)) }); return;
      }
      if (t.k === 'fence') { at.y = floorAt(t.x, t.z); solid_(.5 * long, .05); const c = colliders[colliders.length - 1]; c.wall = true; if (jams(c)) { colliders.pop(); if (!editing) return; } add_(`fence:${t.data.s}`, { ...at, sx: long }); return; }
      const y = floorAt(t.x, t.z, terrain(t.x, t.z, 'tree') === '풀밭에만 놓을 수 있어요'); if (l) { solid_(Math.max(.1, w / 2 - .26), Math.max(.1, d / 2 - .26)); if (jams(colliders[colliders.length - 1])) { colliders.pop(); if (!editing) return; } } add_(`decor:${t.data.i}`, { ...at, y });
      /* 명품: 움직이는 부분을 그리고, 다가가면 타거나 써 볼 수 있어요 */
      const it = ITEMS[t.data.i]; if (!it) return; const lux = { id: t.id, mine: t.o === me.id, i: t.data.i, x: t.x, z: t.z, y, ry: at.ry }; if (MOVE[t.data.i] && !veiled.has(t.id)) moving.push(lux);
      /* 그냥 만져 보는 것(weak)은 다른 할 일이 가까이 있으면 양보해요 */
      const todo = doing(t.data.i); if (todo && !t.temp) spots.push({ use: t.data.i, mine: lux.mine, x: t.x, z: t.z, y, ry: at.ry, weak: !it.lux, h: SEATS[t.data.i] ? 2 : Math.min(it.tall || 1.4, 2.8), r: (it.lux ? .9 : .65) + Math.max(w, d) / 2, label: `${it.name} ${todo}`, run: () => onUse(lux) });
    });
    treeMap.forEach((t, id) => { if (!live.has(id)) treeMap.delete(id); });
    /* 집과 시설에 깔린 나무는 뽑혀요. 처음 있던 나무는 다른 것이 놓인 자리에서도 물러나요 */
    const planted = trees.filter((t) => t.thing).map((t) => ({ x: t.x, z: t.z, w: 1.5, d: 1.5 })), solid = areas.filter((a) => a.l), homes = areas.filter((a) => big(a.t.k)), hide = ducked.split(',');
    roster = trees.filter((t) => t.id === held || !(t.thing ? homes : [...solid, ...planted]).some((a) => over(a, t.x, t.z, 1.5, 1.5))); trees = roster.filter((t) => t.id === held || !hide.includes(t.id));
    trees.forEach((t) => { grow(t); if (t.id === held) { areas.push({ x: t.x, z: t.z, w: 1.5, d: 1.5, l: 1, tree: t }); return; } if (!veiled.has(t.id)) { if (t.stage === 0) add('sapling', t); else add(t.kind === 'pine' ? 'pine' : `leafy:${t.kind}`, t); if (t.kind !== 'pine') add(`fruit:${t.kind}`, t.fruit); } if (t.stage) colliders.push({ x: t.x, z: t.z, r: .26 * t.s }); areas.push({ x: t.x, z: t.z, w: 1.5, d: 1.5, l: 1, tree: t }); });
    builds.forEach((b, id) => { if (!alive.has(id)) { drop(b.group); builds.delete(id); } });
    /* 놓은 것 밑의 풀과 꽃은 숨겨요 */
    land.grass.forEach((g) => { g.hidden = areas.some((a) => !a.tree && Math.abs(g.x - a.x) < a.w / 2 + (a.span ? .85 : .1) && Math.abs(g.z - a.z) < a.d / 2 + .1); });
    fill(groups); renderBoard(); return fresh;
  }
  /* 시간이 지나 모양이 바뀐 밭이나 나무가 있으면 다시 놓아요 */
  function tick() {
    let change = false; trees.forEach((t) => { const h = t.fruit.hidden, a = t.grown; if (grow(t)) change = true; if (h !== t.fruit.hidden || a !== t.grown) viewDirty(); });
    world.things.forEach((t) => { if (t.k === 'field') { const c = cropOf(t.data); if ((c ? c.stage : -1) !== t.shown) change = true; } }); if (change) sync();
  }

  /* ---------- 놓아도 되는지: 칸마다 살펴보고, 안 되면 까닭도 알려줘요 ---------- */
  /* 다리는 바닥재처럼 울타리, 장식, 밭, 길, 나무와 겹쳐도 놓여요. 양쪽 끝이 땅에 닿고, 건물과 다른 다리만 피하면 돼요 */
  function spanTest(z, self) {
    const s = spanAt(z), len = s.r - s.l, x = (s.l + s.r) / 2, w = len + 1, d = 2.4, cells = [], others = areas.filter((a) => a.span && !(self && a.t.id === self.id));
    const why = [s.l - .6, s.r + .6].some((q) => [-1, 0, 1].some((e) => !walkable(q, z + e))) ? '다리가 닿을 땅이 없어요' : [PLACE.bridge.z, ...others.map((a) => a.z)].some((q) => Math.abs(q - z) < SPANS.gap) ? '다른 다리와 너무 가까워요'
      : areas.some((a) => !a.tree && ['house', 'site'].includes(a.t.k) && over(a, x, z, w, d)) || land.colliders.some((c) => over({ x: c.x, z: c.z, w: 2 * (c.r || c.hx), d: 2 * (c.r || c.hz) }, x, z, w, d)) ? '건물과 겹쳐요' : '';
    const nx = Math.round(w / .5), nz = 5; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) cells.push([x - w / 2 + (i + .5) * w / nx, z - d / 2 + (j + .5) * d / nz, w / nx, d / nz, !why]);
    return { ok: !why, why, cells, trees: why ? [] : roster.filter((t) => over({ x, z, w: len, d }, t.x, t.z, 1.5, 1.5)), span: { x, len, y: s.y } };
  }
  /* 다리 위에는 길 말고는 새로 놓을 수 없어요. 집과 시설은 다리 앞도 비워 둬요. 예전 다리(r 0)는 서버가 아는 자리만큼 비워요 */
  const zone = (a, kind) => (!a.span ? a : a.t.r ? { ...a, w: a.w + (big(kind) ? 1.8 : 0) } : { ...a, x: a.t.x, w: 9, d: 3 });
  function test(kind, data, x, z, r, self) {
    if (kind === 'bridge') return spanTest(z, self);
    const soil = kind === 'decor' && fixtureOf(data.i) ? 'fixture' : kind, [w, d, l] = footOf(kind, data, r), cells = []; let why = '';
    const pull = big(kind) ? roster.filter((t) => over({ x, z, w, d }, t.x, t.z, 1.5, 1.5)) : [];
    const near = areas.map((a) => zone(a, kind)).filter((a) => !(self && (a.tree || a.t).id === self.id) && !(a.tree && big(kind)) && (a.l === l || a.l === 2 || l === 2) && !apart(kind, a.tree ? 'tree' : a.t.k) && over(a, x, z, w, d));
    const nx = Math.max(1, Math.round(w / .5)), nz = Math.max(1, Math.round(d / .5)), sx = w / nx, sz = d / nz;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const cx = x - w / 2 + (i + .5) * sx, cz = z - d / 2 + (j + .5) * sz, hit = near.find((a) => Math.abs(a.x - cx) < (a.w + sx) / 2 - .06 && Math.abs(a.z - cz) < (a.d + sz) / 2 - .06), bad = terrain(cx, cz, soil) || (hit ? (hit.span ? '다리 앞은 비워 주세요' : '다른 것과 겹쳐요') : '');
      if (bad && !why) why = bad; cells.push([cx, cz, sx, sz, !bad]);
    }
    if (near.length && !why) { why = '다른 것과 겹쳐요'; cells.forEach((c) => { c[4] = false; }); }
    return { ok: !why, why, cells, trees: why ? [] : pull };
  }
  function at(x, z) {
    const rank = (a) => (a.span ? .5 : a.l);      /* 다리와 겹친 것은 그것부터, 길은 다리 다음에 */
    const list = areas.filter((a) => Math.abs(a.x - x) < Math.max(a.w, .7) / 2 + .1 && Math.abs(a.z - z) < Math.max(a.d, .7) / 2 + .1).sort((a, b) => rank(b) - rank(a) || a.w * a.d - b.w * b.d);
    /* 울타리가 밭이나 길과 같이 있으면: 울타리 바로 위를 눌렀을 때만 울타리 */
    const off = (a) => { const q = angleOf(a.t.r); return Math.abs((a.x - x) * Math.sin(q) - (a.z - z) * Math.cos(q)); }, fence = list.filter((a) => !a.tree && a.t.k === 'fence').sort((a, b) => off(a) - off(b))[0], ground = list.find((a) => !a.tree && apart('fence', a.t.k));
    return fence && ground ? (off(fence) < .22 ? fence : ground) : fence && list[0].t && list[0].t.k === 'fence' ? fence : list[0];
  }
  /* 그 자리에 서 있는 주민(가슴 높이)이 앞의 물건에 가리는지. 가까이 가서 볼 때의 화면을 기준으로 봐요 */
  const TALL = [[PLACE.shop.x, PLACE.shop.z, 2.9, 4.6], [PLACE.office.x, PLACE.office.z, 3, 5.4], [PLACE.mill.x, PLACE.mill.z, 1.9, 6]];
  const blocks = (x, z, ox, oz, half, tall) => oz > z && Math.abs(ox - x) < half + .8 && .8 + 7 * (oz - z) / 15 < tall;
  const hides = (x, z) => TALL.some(([a, b, w, h]) => blocks(x, z, a, b, w, h)) || areas.some((a) => { const s = look(a); return s && s[3] > 1 && blocks(x, z, a.x, a.z + s[1] - s[2] / 2, s[0], s[3]); });
  const covered = (x, z) => areas.some((a) => Math.abs(a.x - x) < a.w / 2 + .4 && Math.abs(a.z - z) < a.d / 2 + .4);

  /* ---------- 명품의 움직이는 부분: 화면 가까이에 있는 것만 매 순간 자리를 새로 정해요 ---------- */
  const parts = new Map(), lift = { id: null, y: 0, far: null };      /* lift: 내가 탄 열기구가 떠오른 높이 · far: 섬 밖으로 물러난 만큼 (aloft.js) */
  function turn(view, clock) {
    if (!moving.length && !parts.size) return; const now_ = new Map();
    moving.forEach((q) => {
      if (Math.abs(q.x - view.x) > view.half + 4 || q.z > view.near + 4 || q.z < view.far) return; const c = Math.cos(q.ry), s = Math.sin(q.ry);
      MOVE[q.i].at(clock, (part, x, y, z, ry = 0, tilt = 0, rx = 0) => { const key = `${q.i}:${part}`; if (!now_.has(key)) now_.set(key, []); const up = q.id === lift.id && lift.far; now_.get(key).push({ x: q.x + x * c + z * s + (up ? up.x : 0), y: q.y + y, z: q.z - x * s + z * c + (up ? up.z : 0), ry: (up ? q.ry * (1 - up.q) : q.ry) + ry, tilt, rx: rx + (up ? up.rx : 0) }); }, q.id === lift.id ? lift.y : 0, q);
    });
    now_.forEach((list, key) => { let f = parts.get(key); if (!f) { const [i, part] = key.split(':'), k = new Kit(); MOVE[i].parts[part](k); f = new Flock(scene, k, []); parts.set(key, f); } f.set(list); });
    parts.forEach((f, key) => { if (!now_.has(key)) { if (!f.count) return; f.set([]); } f.update(WIDE); });
  }
  const WIDE = { x: 0, half: 999, near: 999, far: -999 };

  /* ---------- 광장 게시판: 최근 글이 색종이로 붙어요 ---------- */
  const B = PLACE.board; let board = null, boardKey = '';
  land.colliders.push({ x: B.x, z: B.z, hx: 1.25, hz: .15, a: 0 });
  function renderBoard() {
    const key = world.posts.slice(0, 9).map((p) => `${p.id}.${p.color}`).join(); if (board && key === boardKey) return; boardKey = key; if (board) drop(board);
    const k = new Kit();
    [-1.2, 1.2].forEach((x) => k.cyl(.08, .1, 2.35, PAPER.bark, { p: [x, 1.17, 0], n: 8, bucket: 'kraft' }));
    k.sheet(rect(2.7, 1.5), '#A9764A', { t: .12, p: [0, .62, .02], bucket: 'kraft' }).sheet(rect(2.48, 1.28), '#E3B982', { t: .06, p: [0, .73, .09], bucket: 'kraft' });
    [1, -1].forEach((q) => k.push([0, 2.62, 0], [0, 0, q * -.24]).sheet(rect(1.7, .14, q * .8, -.1), PAPER.red, { t: .55, bucket: 'crayon' }).pop());
    world.posts.slice(0, 9).forEach((p, i) => { const x = -.88 + (i % 5) * .44 + (i > 4 ? .2 : 0), y = i > 4 ? .82 : 1.42; k.push([x, y, .14], [0, 0, ((i * 7) % 5 - 2) * .05]).sheet(rect(.36, .44), NOTE_COLORS[p.color], { t: .03 }); [.32, .24, .16].forEach((yy, n) => k.box(.22 - n * .04, .015, .01, '#A08F7E', { p: [-.02 * n, yy, .025] })); k.ball(.035, [PAPER.red, PAPER.blue, PAPER.green][i % 3], { p: [0, .41, .04], n: 6, m: 5 }).pop(); });
    k.sheet(rect(1.7, .46), '#D3A56C', { t: .08, p: [0, 2.16, .36], bucket: 'kraft' }).sheet(rect(1.58, .36), '#FFF8E6', { t: .04, p: [0, 2.21, .42] });
    board = k.build(); board.traverse((o) => { o.frustumCulled = false; }); board.position.set(B.x, 0, B.z); scene.add(board); text(board, '마을 게시판', 1.5, [0, 2.4, .45], { size: 70, color: '#B33429', font: '"Single Day"', weight: 400 });
  }
  const boardSpot = { x: B.x, z: B.z + .9, h: 3, r: 2.1, label: '게시판 보기', run: onBoard };

  return {
    sync, tick, test, at, covered, hides, hold, wear, edit, duck, veil, lift, get trees() { return trees; }, get colliders() { return colliders; }, get spots() { return [boardSpot, ...spots, ...trees.map((t) => t.spot)]; }, get areas() { return areas; },
    frame(dt, view, clock) {
      turn(view, clock);
      builds.forEach((b) => { b.group.visible = !b.hide && Math.abs(b.x - view.x) < view.half + 5 && b.z < view.near && b.z > view.far; if (b.pop > 0) { b.pop = Math.max(0, b.pop - dt * 1.4); const t = 1 - b.pop; b.group.scale.y = Math.max(.05, 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2)); } });
    }
  };
}
