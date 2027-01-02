/* 낚시 도구와 낚는 모습: 나도 친구도 같은 낚싯대로 낚아요. 신기록이면 종이 메달이 활짝 펼쳐져요.
   친구 소식: 위치를 알릴 때 f = [찌 x, 찌 z, 물 높이, 0 던지기 · 1 기다리기 · 2 입질], 낚은 순간에는 'reel' 한 번 (social.js) */
import * as THREE from 'three';
import { Kit, textPlane } from '../../js/paper.js';
import { PAPER } from '../../js/config.js';
import { ITEMS } from './data.js';
import { iconMaterial } from './icons.js';
import { C, L, TAU } from './lotart.js';

const CONFETTI = [PAPER.red, PAPER.yellow, PAPER.blue, PAPER.green, PAPER.pink, PAPER.orange, '#FFFDF6'];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), FOAM = ['#FFFFFF', '#DCEBFF', '#B2D0F7'], GOLDS = ['#FFE27A', '#F7B93E', '#FFF3BF', '#FFFDF6'];
const back = (q) => { const u = clamp(q) - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; };
export const PHASES = ['cast', 'wait', 'bite'];

/* ---------- 낚싯대 · 줄 · 찌 한 벌 ---------- */
export function createTackle(scene) {
  const bobber = new Kit().ball(.17, PAPER.red, { p: [0, .08, 0], n: 10, m: 8 }).ball(.172, '#FFFDF6', { p: [0, .03, 0], s: [1, .75, 1], n: 10, m: 8 }).stick([0, .2, 0], [0, .42, 0], .025, PAPER.bark).build({ receive: false });
  const rod = new Kit().stick([0, 0, 0], [0, 2.1, 0], .045, '#D9A15E').stick([0, .1, 0], [0, .5, 0], .075, PAPER.red).build({ receive: false });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(13 * 3), 3));
  const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: .9 })); line.frustumCulled = false; const v = new THREE.Vector3();
  const show = (on) => { rod.visible = line.visible = bobber.visible = on; }; show(false); scene.add(bobber, rod, line);
  /* it: { x, z, y 물 높이, side 왼쪽 -1 · 오른쪽 1, phase, dip, sink, fly 날아가는 찌의 자리 } */
  function draw(it, base, clock, dt) {
    const bite = it.phase === 'bite', dz = it.z - base.z, tilt = bite ? .55 : .95;
    rod.position.set(base.x + it.side * .35, base.y + .75, base.z + .22); rod.rotation.set((dz > 0 ? .5 : -.5) * Math.min(1, Math.abs(dz) / 3), 0, -it.side * tilt + Math.sin(clock * 20) * (bite ? .05 : 0));
    rod.updateMatrixWorld(); const top = v.set(0, 2.1, 0).applyMatrix4(rod.matrixWorld);
    it.dip = Math.max(0, it.dip - dt * 1.8);
    if (it.fly) bobber.position.set(...it.fly); else bobber.position.set(it.x, it.y + Math.sin(clock * 2.6) * .03 - Math.sin(it.dip / .55 * Math.PI) * .16 - (it.sink ? .3 + Math.sin(clock * 24) * .05 : 0), it.z);
    const a = geo.attributes.position, b = bobber.position;
    for (let i = 0; i <= 12; i++) { const t = i / 12; a.setXYZ(i, top.x + (b.x - top.x) * t, top.y + (b.y + .4 - top.y) * t - Math.sin(t * Math.PI) * (bite ? .05 : .5), top.z + (b.z - top.z) * t); }
    a.needsUpdate = true;
  }
  return { rod, line, bobber, show, draw };
}

/* ---------- 신기록: 머리 위에 종이 메달이 펼쳐지고, 낚은 자리에서 물기둥이 솟아요 ---------- */
const solid = (m) => { m.defines = { ...m.defines, NO_FADE: '' }; return m; };
function medal() {
  const k = new Kit(), N = 16;
  for (let i = 0; i < N; i++) { const a = i / N * TAU, w = i % 2 ? .12 : .17, r = i % 2 ? 1.72 : 2.05; k.sheet([[-.05, .7], [.05, .7], [w, r], [0, r + .1], [-w, r]], ['#FFE27A', '#FFFDF6', '#F9B93E', '#FFF3BF'][i % 4], { t: .03, p: [0, 0, 0], r: [0, 0, a], wobble: 0, ...L }); }
  const rays = k.build({ receive: false }), d = new Kit(), pts = (r, n, q) => Array.from({ length: n * 2 }, (_, i) => { const a = i / (n * 2) * TAU, s = i % 2 ? r : r - q; return [Math.cos(a) * s, Math.sin(a) * s]; });
  d.sheet(pts(1.06, 18, .09), '#F2A93B', { t: .05, p: [0, 0, .05], wobble: 0, ...C }).sheet(pts(.9, 24, 0), '#FFF8E6', { t: .05, p: [0, 0, .09], wobble: 0, ...C });
  [-1, 1].forEach((q) => d.sheet([[0, .2], [.62, .2], [.46, 0], [.62, -.2], [0, -.2]].map(([x, y]) => [x * q, y]), '#B5322B', { t: .03, p: [q * .92, -1.06, .1], wobble: 0, ...C }));
  d.sheet([[-1.16, -.25], [1.16, -.25], [1.16, .25], [-1.16, .25]], PAPER.red, { t: .05, p: [0, -.98, .17], wobble: 0, ...C });
  /* 캐릭터 앞의 건물을 비치게 하는 효과가 메달에는 걸리지 않게 해요 */
  return [rays, d.build({ receive: false })].map((g) => { g.traverse((o) => { if (o.material) o.material = solid(o.material.clone()); }); return g; });
}
const fishGeo = new THREE.PlaneGeometry(1, 1);
export const fishName = (id) => (id === 'goldenfish' ? '금물고기' : ITEMS[id] ? ITEMS[id].name : '');

export function createAngler({ scene, bits, audio, still }) {
  const shows = new Set(), rigs = new Map(); let proto = null;
  /* at(): 머리 위 자리 · water: 찌가 있던 자리 · 돌려주는 함수를 부르면 일찍 접어요 */
  function cheer({ id, text, at, water, sec = 5.2, loud = true }) {
    proto = proto || medal(); const root = new THREE.Group(), rays = proto[0].clone(), disc = proto[1].clone(), fish = new THREE.Mesh(fishGeo, iconMaterial(id)), word = textPlane(text, 2.16, { w: 440, h: 92, size: 74, color: '#FFFDF6', font: '"Single Day"', weight: 400 });
    solid(word.material); fish.scale.setScalar(1.45); fish.position.set(0, .06, .22); word.position.set(0, -.98, .3); root.add(rays, disc, fish, word); root.traverse((o) => { o.frustumCulled = false; }); scene.add(root);
    const s = { t: 0, sec, root, rays, fish, word, at, water, next: 0 }; shows.add(s); place(s, 0);
    if (loud) audio.melody('G4:.5 C5:.5 E5:.5 G5:1 E5:.5 G5:.5 C6:2.4', .13, 'triangle', .26);
    return () => { s.sec = Math.min(s.sec, s.t + .35); };
  }
  /* 시간에 맞춰 터지는 것들: [몇 초에, 무엇을] */
  const BEATS = [
    [0, (s) => foam(s, 34, 6.4)], [.05, (s, p) => bits.burst(p, 46, GOLDS, { speed: 4.2, up: 2.2, life: 1.7 })], [.28, (s) => foam(s, 26, 7.4)], [.55, (s) => foam(s, 20, 6)],
    [.7, (s, p) => [-1, 1].forEach((q) => bits.burst([p[0] + q * 1.7, p[1] - 1, p[2]], 26, CONFETTI, { speed: 2.6, up: 4.6, life: 1.9 }))], [1.6, (s, p) => bits.burst(p, 34, GOLDS, { speed: 3.6, up: 2, life: 1.7 })], [2.5, (s, p) => [-1, 1].forEach((q) => bits.burst([p[0] + q * 1.5, p[1] - .6, p[2]], 20, CONFETTI, { speed: 2.4, up: 3.6, life: 1.8 }))]
  ];
  const foam = (s, n, up) => { if (s.water) bits.burst(s.water, n, FOAM, { speed: 1.9, up, gravity: 8, life: 1.5, size: 1.15, floor: s.water[1] }); };
  function place(s, clock) {
    const p = s.at(), q = Math.max(.001, back(s.t / .5) * clamp((s.sec - s.t) / .3)); s.root.position.set(p[0], p[1], p[2]); s.root.scale.setScalar(still ? clamp((s.sec - s.t) / .2, .001) : q);
    if (!still) { s.rays.rotation.z = clock * .45; s.fish.rotation.z = Math.sin(clock * 5) * .1; s.root.rotation.z = Math.sin(clock * 1.8) * .035; }
    while (s.next < BEATS.length && s.t >= BEATS[s.next][0]) { if (!still || s.next === 1) BEATS[s.next][1](s, p); s.next++; }
  }

  /* ---------- 친구의 낚시 ---------- */
  const rigOf = (id) => { if (!rigs.has(id)) rigs.set(id, { tackle: null, it: null, fly: null, stop: null }); return rigs.get(id); };
  function rest(r) { if (r.tackle) r.tackle.show(false); r.it = null; }
  function drop(id) { const r = rigs.get(id); if (!r) return; rest(r); if (r.fly) r.fly.mesh.removeFromParent(); if (r.stop) r.stop(); if (r.tackle) { const { rod, line, bobber } = r.tackle; [rod, line, bobber].forEach((o) => { o.removeFromParent(); o.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); }); line.material.dispose(); } rigs.delete(id); }
  /* 매 프레임. p: 친구 · on: 지금 같은 곳에 보이는지 */
  function step(p, dt, clock, on) {
    const f = on && !p.sticker.pose ? p.line : null, old = rigs.get(p.id); if (!f && !old) return; const r = old || rigOf(p.id), base = p.sticker.root.position;
    if (f) {
      if (!r.tackle) r.tackle = createTackle(scene);
      if (!r.it || Math.hypot(r.it.x - f[0], r.it.z - f[1]) > .2) { r.it = { x: f[0], z: f[1], y: f[2], dip: 0, side: f[0] < base.x ? -1 : 1, phase: 'cast', t: f[3] || still ? 9 : 0, next: 1.4 + Math.random() }; r.tackle.show(true); }
      const it = r.it, was = it.t; it.t += dt; const q = Math.min(1, it.t / .6);
      it.fly = q < 1 ? [base.x + (it.x - base.x) * q, 2.6 + (it.y - 2.6) * q + Math.sin(q * Math.PI) * 1.4, base.z + (it.z - base.z) * q] : null; if (was < .6 && q === 1) bits.burst([it.x, it.y + .1, it.z], 8, FOAM, { speed: 1.4, up: 1.6, life: .6, floor: it.y });
      const bite = f[3] === 2; if (bite && it.phase !== 'bite') bits.burst([it.x, it.y + .1, it.z], 16, FOAM, { speed: 2, up: 2.4, life: .7, floor: it.y }); it.phase = PHASES[f[3]]; it.sink = bite;
      if (it.t > it.next && !bite) { it.dip = .55; it.next = it.t + 1.3 + Math.random() * 1.8; }
      p.sticker.lookX = it.side * .5; r.tackle.draw(it, base, clock, dt);
    } else if (r.it) { p.sticker.lookX = 0; rest(r); }
    if (!on && (r.fly || r.stop)) { if (r.fly) r.fly.mesh.removeFromParent(); r.fly = null; if (r.stop) r.stop(); r.stop = null; }
    const g = r.fly; if (!g) return; g.t += dt; const q = clamp(g.t / (still ? .1 : .65)), m = g.mesh, to = g.big ? [base.x, base.y + 2.65, base.z + .1] : [base.x - g.side * 1.05, base.y + .75, base.z + .2];      /* 이름표에 가리지 않게 손 옆에 들어요 */
    m.position.set(...to.map((v, i) => g.from[i] + (v - g.from[i]) * q + (i === 1 ? Math.sin(q * Math.PI) * 1.7 : 0))); m.rotation.z = (1 - q) * 5 * (still ? 0 : 1) + (q === 1 ? Math.sin(clock * 4) * .08 : 0);
    if (q < 1) return;
    if (!g.up) { g.up = 1; p.sticker.hop(g.big ? 1.1 : .9, true); if (g.big) { m.visible = false; r.stop = cheer({ id: g.id, text: g.text, at: () => over(p.sticker), water: g.from, loud: g.near() }); } else bits.burst([base.x, 2.8, base.z], 22, CONFETTI, { speed: 3.2, life: 1.4 }); if (g.done) g.done(); }
    if (g.t > (g.big ? 5.8 : 2.6)) { m.removeFromParent(); r.fly = null; r.stop = null; }
  }
  /* 친구가 낚아 올렸어요 */
  function reel(p, { id, text, big, near, done }) {
    const r = rigOf(p.id), it = r.it, base = p.sticker.root.position, from = it ? [it.x, it.y, it.z] : [base.x + 1.6, 0, base.z - 1.4], mesh = new THREE.Mesh(fishGeo, iconMaterial(id)); if (r.fly) r.fly.mesh.removeFromParent(); if (r.stop) r.stop(); r.stop = null;
    mesh.scale.setScalar(1.15 * clamp(((ITEMS[id] || {}).big || .72) / .72, .85, 2)); mesh.frustumCulled = false; mesh.castShadow = true; mesh.renderOrder = 3; scene.add(mesh); rest(r); p.sticker.lookX = 0; p.line = null; bits.burst([from[0], from[1] + .1, from[2]], 20, FOAM, { speed: 2, up: 3, life: .8, floor: from[1] });
    r.fly = { t: 0, side: from[0] < base.x ? -1 : 1, id, text, big, near, done, from, mesh };
  }
  const over = (s) => { const o = s.root.position; return [o.x, o.y + s.info.height + 2.2, o.z + .12]; };
  function update(dt, clock) { shows.forEach((s) => { s.t += dt; if (s.t >= s.sec) { s.root.removeFromParent(); s.word.geometry.dispose(); s.word.material.map.dispose(); s.word.material.dispose(); shows.delete(s); return; } place(s, clock); }); }
  return { cheer, over, step, reel, drop, update, rigs, shows };
}
