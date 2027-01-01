/* 고래 꿀꺽이의 배 속(sea:whale). 날마다 다른 난파선이 있고, 물건 더미를 여섯 군데 뒤질 수 있어요.
   꿈틀거리는 혹을 간질여서 간지럼이 가득 차면 재채기! 숨을 어디까지 들이마셨을 때 누르는지로 얼마나 높이 나는지 정해져요.
   난파선 모형은 wreck.js, 삼켜지고 날아가는 장면은 gulp.js. 기록은 save.met에 적어요
   wd 마지막으로 뒤진 날 · wm 뒤진 더미(비트) · wh 삼켜진 횟수 · wb 제일 높이 난 기록 · wf 마지막으로 난 날 · wg:<배> 기념품을 받았는지 */
import * as THREE from 'three';
import { Kit, rect, circle, seeded } from '../../js/paper.js';
import { spriteMaterial } from '../../js/world.js';
import { lay, blob, DRY } from './land.js';
import { save } from './save.js';
import { seaDay, afloat, crowd, wipe } from './sea.js';
import { SHIPS } from './wreck.js';

const HALF = Math.PI / 2, TAU = Math.PI * 2, SNOW = '#FFFDF6', INK = '#3B2A1E', C = { bucket: 'crayon' }, G = { bucket: 'glow' };
export const WHALE = { name: '고래 꿀꺽이', pitch: 110 };
export const shipToday = () => SHIPS[seaDay() % SHIPS.length];
/* 더미에서 나오는 것: [무엇, 얼마나 자주]. 하나는 늘 낡은 궤짝(근현대사 유물)이에요 */
export const BELLY_FINDS = [['seaglass', 26], ['coralpiece', 17], ['conch', 17], ['boot', 14], ['starfish', 9], ['pearl', 3]];
/* gain: 한 번 간질일 때 차는 정도, drain: 1초에 식는 정도, hop: 혹이 다른 데로 옮겨 가는 시간(초), period: 숨을 한 번 들이마시는 시간 */
const TICKLE = { gain: 15, friend: 7, drain: 2.2, hop: 6, period: 1.75, rounds: 4 };
const PILES = [[-8.6, 2.1], [-5, 4.5], [5.9, 4.6], [8.9, 1.3], [8.3, -3.9], [-4.3, -1]], SPOTS = [[-7.3, 5.2], [-6.8, .5], [-1.9, 1.7], [2.7, 3.5], [6.3, 1.5], [9.4, -1.3], [3.1, -.4], [-9.6, -.4]], HOLE = { x: 0, z: -.5 };
const LAUGH = ['푸흡!', '이히히히!', '거, 거기는!', '간지러워어!', '크흐흐흡!', '꺄하하하!', '아이고 배야!'];
const pinks = ['#F2A0AE', '#E98798', '#DD7086', '#C95A74', '#A9445F', '#84304B', '#5E1F37'];
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

/* 꿈틀거리는 혹: 간지러워서 눈을 꼭 감고 있어요 */
function bumpModel() {
  const k = new Kit(); k.ball(.8, '#FF9DB2', { s: [1, .74, 1], n: 24, m: 14, ...C }).ring(.8, .1, '#E5708C', { p: [0, .04, 0], r: [HALF, 0, 0], n: 26, ...C }); [-1, 1].forEach((q) => k.stick([q * .34, .32, .7], [q * .14, .4, .75], .028, INK, { n: 5 }).stick([q * .34, .46, .66], [q * .14, .4, .75], .028, INK, { n: 5 }).ball(.1, '#F2607A', { p: [q * .44, .2, .68], s: [1, .7, .4], n: 8, m: 6, ...C })); k.ring(.1, .024, INK, { p: [0, .22, .8], r: [0, 0, Math.PI], arc: Math.PI, n: 10 });
  return k.build();
}

/* env: 바다 나라의 것 + { dig(더미 번호, 물건, 낡은 궤짝인지), prize(난파선), sneeze(방), friends(), hop(), out(), giggle() } */
export function createBelly(env) {
  const w = 23, d = 14.4, tall = 7.4, scene = new THREE.Scene(), ship = shipToday(), rnd = seeded(31), still = env.still;
  const room = { id: 'sea:whale', sea: true, own: true, scene, w, d, tall, roomy: 1.3, outX: 0, colliders: [], spots: [], back: { to: 'sea:town' }, refresh() {}, floorY: afloat(env), ship, hole: HOLE }; scene.background = new THREE.Color('#4A1830');
  const hemi = new THREE.HemisphereLight('#FFF1F0', '#D98A9C', 1.95), sun = new THREE.DirectionalLight('#FFE6CC', 1.55); sun.position.set(-3, 11, 7); sun.castShadow = true; sun.shadow.mapSize.setScalar(1024); Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 10, bottom: -10, near: 1, far: 30 }); sun.shadow.bias = -.001; sun.shadow.normalBias = .03; scene.add(hemi, sun, sun.target);
  const hit = (x, z, hx, hz) => room.colliders.push(hz ? { x, z, hx, hz, a: 0 } : { x, z, r: hx });

  /* ---------- 배 속: 겹겹이 접힌 분홍 종이 굴과 갈비뼈 ---------- */
  const shell = new THREE.Group(); scene.add(shell); const A = w / 2 + .9, B = tall + .6, oval = (sx, sy, n = 40, wave = 0) => { const p = [[-sx, -1]]; for (let i = 0; i <= n; i++) { const a = Math.PI - i / n * Math.PI, q = 1 + Math.sin(i * 1.3) * wave; p.push([Math.cos(a) * sx * q, Math.sin(a) * sy * q]); } p.push([sx, -1]); return p; };
  const wall = new Kit(), tube = (z0, z1, c, s) => { const pos = [], n = 40; for (let i = 0; i < n; i++) { const pt = (j, z) => { const a = j / n * Math.PI, q = s + Math.sin(a * 9) * .012; return [-Math.cos(a) * A * q, Math.sin(a) * B * q - .05, z]; }, a = pt(i, z0), b = pt(i + 1, z0), e = pt(i + 1, z1), f = pt(i, z1); pos.push(...a, ...b, ...e, ...a, ...e, ...f); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); wall.raw('crayon', g, c); };
  for (let i = 0; i < 8; i++) tube(-d / 2 - .2 + i * 1.9, -d / 2 + 1.7 + i * 1.9, pinks[i % 2 ? 1 : 2], 1);
  [1, .82, .66, .5, .35, .21].forEach((s, i) => wall.sheet(oval(A * s, B * s * (1 - i * .01), 44, .006), pinks[Math.min(6, i + 1)], { t: .1, p: [0, 0, -d / 2 - .2 + i * .1], edge: '#FFC9D2', wobble: 0, ...C }));
  /* 갈비뼈 */
  [-6.5, -4, -1.4, 1.3, 4.1].forEach((z, i) => { const s = .965 - i * .002; for (let j = 0; j < 30; j++) { const a = j / 30 * Math.PI, b = (j + 1) / 30 * Math.PI, r = .2 + .1 * Math.abs(Math.cos(a)); wall.stick([-Math.cos(a) * A * s, Math.sin(a) * B * s, z], [-Math.cos(b) * A * s, Math.sin(b) * B * s, z], r, '#FFF3E0', { n: 8, ...C }); } });
  shell.add(wall.build({ cast: false }));

  /* ---------- 바닥: 주름, 혀 융단, 작은 연못 ---------- */
  const floor = new Kit(); floor.dry = true; floor.box(w + 3, .5, d + .6, '#EE93A4', { p: [0, -.3, 0], ...C });
  for (let i = 0; i < 9; i++) { const z = -6.3 + i * 1.55, p = []; for (let j = 0; j <= 26; j++) p.push([(j / 26 - .5) * (w + 3), z + Math.sin(j * .55 + i * 1.7) * .32]); for (let j = 26; j >= 0; j--) p.push([(j / 26 - .5) * (w + 3), z + .62 + Math.sin(j * .55 + i * 1.7 + .5) * .3]); lay(floor, p, -.044 + (i % 3) * .003, i % 2 ? '#F4A6B4' : '#E5808F', 'crayon', DRY); }
  lay(floor, blob(HOLE.x, HOLE.z, 2.5, 1.9, 4, 40), -.02, '#FFD3CF', 'crayon', DRY); lay(floor, blob(HOLE.x, HOLE.z, 2, 1.45, 4, 40), -.01, '#FFF1E2', 'paper', DRY);
  const tongue = [[-1.75, d / 2 + .1]]; for (let i = 0; i <= 18; i++) { const a = Math.PI - i / 18 * Math.PI; tongue.push([Math.cos(a) * 1.75, 3.7 - Math.sin(a) * 1.5]); } tongue.push([1.75, d / 2 + .1]); lay(floor, tongue, .012, '#C9435F', 'crayon', DRY); lay(floor, tongue.map(([x, z]) => [x * .86, z + .16]), .03, '#EE6C82', 'crayon', DRY); floor.box(.1, .03, 3.3, '#C9435F', { p: [0, .05, 5.1], ...C });
  floor.sheet(rect(1.7, .8, 0, -.4), '#B33A55', { t: .03, p: [0, .06, d / 2 - .55], r: [-HALF, 0, 0] }).sheet([[-.28, .08], [.28, .08], [0, -.22]], SNOW, { t: .02, p: [0, .09, d / 2 - .5], r: [-HALF, 0, 0], wobble: 0 });
  /* 앞쪽 가장자리의 고래수염 */
  for (let i = 0; i < 22; i++) { const x = -10.9 + i * 1.04; if (Math.abs(x) > 1.9) floor.sheet([[-.36, 0], [.36, 0], [.3, .34], [0, .46], [-.3, .34]], i % 2 ? '#FFF3E0' : '#F7E2C4', { t: .2, p: [x, -.02, d / 2 - .02], ...C }); }
  lay(floor, blob(-7.9, -3.5, 2.6, 1.7, 7, 40), .004, '#FFD3CF', 'crayon', DRY); lay(floor, blob(-7.9, -3.5, 2.3, 1.45, 7, 40), .016, '#7FD0DA', 'crayon', DRY); lay(floor, blob(-8.1, -3.6, 1.5, .85, 9, 30), .026, '#A9E6EA', 'crayon', DRY); hit(-7.9, -3.5, 2, 1);
  for (let i = 0; i < 24; i++) { const x = (rnd() - .5) * 20, z = (rnd() - .5) * 11; if (Math.hypot(x - HOLE.x, z - HOLE.z) > 3 && Math.abs(x) > 2) floor.ball(.1 + rnd() * .16, '#F7B2BE', { p: [x, 0, z], s: [1.3, .5, 1], n: 8, m: 5, ...C }); }
  scene.add(floor.build({ cast: false }));
  /* 연못에 떠다니는 유리병과 물고기 */
  const pond = new Kit(); pond.cyl(.13, .13, .42, '#8FD6B0', { p: [0, .06, 0], r: [0, 0, 1.2], n: 12, ...G }).cyl(.05, .09, .2, '#8FD6B0', { p: [.27, .17, 0], r: [0, 0, 1.2], n: 10, ...G }).box(.2, .1, .1, SNOW, { p: [-.02, .06, .08], r: [0, 0, -.35] }); const bottle = pond.build(); scene.add(bottle);

  /* ---------- 오늘의 난파선 ---------- */
  const wreck = new Kit(); ship.build(wreck); const hull = wreck.build(); scene.add(hull); ship.hit.forEach((h) => hit(...h));

  /* ---------- 물건 더미 여섯 ---------- */
  const day = seaDay(); if (save.met.wd !== day) { save.met.wd = day; save.met.wm = 0; } const lucky = seeded(day * 7 + 3), glow = (x, y, z, s, o, c, to = scene) => { const m = new THREE.Sprite(spriteMaterial(o)); if (c) m.material.color.set(c); m.scale.setScalar(s); m.position.set(x, y, z); to.add(m); return m; }; for (let i = 0; i < 4; i++) lucky();
  const relic = Math.floor(lucky() * PILES.length), sum = BELLY_FINDS.reduce((n, [, q]) => n + q, 0), items = PILES.map(() => { let q = lucky() * sum; for (const [id, v] of BELLY_FINDS) { if (q < v) return id; q -= v; } return 'boot'; });
  const piles = PILES.map(([x, z], i) => {
    const k = new Kit(); ship.junk[i % 3](k); const g = k.build(); g.position.set(x, 0, z); g.rotation.y = -x * .045 + (i % 2 - .5) * .3; scene.add(g); hit(x, z, .72); const p = { g, x, z, spark: null, shake: 0 }; if (save.met.wm & 1 << i) return p;
    p.spark = glow(x, 1, z + .5, 2.2, .6, '#FFE9A0'); p.spot = { x, z: z + .5, h: 1.9, r: 1.75, label: i === relic ? '낡은 궤짝 뒤지기' : '물건 더미 뒤지기', run() {
      if (!p.spot || !env.dig(i, items[i], i === relic)) return; save.met.wm = (save.met.wm || 0) | 1 << i; room.spots.splice(room.spots.indexOf(p.spot), 1); p.spot = null; scene.remove(p.spark); p.shake = 1; env.audio.rustle(); env.bits.burst([x, 1, z + .3], 22, ['#FFF3E0', '#FFC9D2', '#FFE27A'], { speed: 2.4, up: 2, life: 1.3 }); if (!room.left()) setTimeout(() => env.prize(ship), 700); env.onTake(); } }; room.spots.push(p.spot); return p;
  });
  room.left = () => piles.filter((p) => p.spot).length;
  room.goal = () => (room.left() ? `난파선 물건 뒤지기 · ${room.left()}군데 남음` : '꿈틀거리는 곳 간질여서 재채기시키기');

  /* ---------- 숨구멍에서 내려오는 빛, 두근거리는 심장 ---------- */
  const cone = new THREE.CylinderGeometry(.8, 1.75, 8.4, 30, 1, true); cone.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: cone.attributes.position.count }, (_, i) => (cone.attributes.position.getY(i) > 0 ? [1, .93, .8] : [.16, .14, .12])).flat(), 3));   /* 아래로 갈수록 흐려지는 빛 */
  const beam = new THREE.Mesh(cone, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .17, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); beam.position.set(HOLE.x, 4.2, HOLE.z); beam.userData.own = true; beam.renderOrder = 6; scene.add(beam); glow(HOLE.x, .5, HOLE.z + .4, 4.4, .5, '#FFF3D6');
  const hk = new Kit(); hk.sheet([[0, -1], [.75, -.3], [1.02, .28], [.86, .76], [.42, .86], [0, .48], [-.42, .86], [-.86, .76], [-1.02, .28], [-.75, -.3]], '#F2506C', { t: .3, edge: '#FFC9D2', ...C }).sheet([[-.66, .2], [-.52, .5], [-.3, .58], [-.42, .36]], '#FFB3C0', { t: .05, p: [0, 0, .18] }); const heart = hk.build({ cast: false }); heart.position.set(4.9, 5.1, -6.35); scene.add(heart); const hot = glow(4.75, 5, -5.2, 3.6, .55, '#FF9DB2');

  /* ---------- 눌러사는 선장님 ---------- */
  const people = crowd(scene, env, { captain: [5.3, -1.9, 0, 2.3] }); room.people = people.folk; room.spots.push(...people.spots, { x: 0, z: d / 2 - .7, h: 1, r: 1.1, weak: true, label: '하품하는 입으로 나가기', run: env.out }); room.colliders.push(...people.colliders);

  /* ---------- 간지럼 ---------- */
  const calm = new Kit(); SPOTS.forEach(([x, z]) => calm.ball(.62, '#F4A6B4', { p: [x, -.02, z], s: [1.1, .24, 1], n: 18, m: 8, ...C }).ring(.6, .05, '#E07F92', { p: [x, .01, z], r: [HALF, 0, 0], s: [1.1, 1, 1], n: 22 })); scene.add(calm.build({ cast: false }));
  const bump = bumpModel(), aura = glow(0, .5, .2, 3, .6, '#FFD0DA', bump); scene.add(bump); let now = 2, since = 0, gauge = 0, on = false, done = false, laugh = 0, breath = null, size = 1;
  const spot = { x: 0, z: 0, h: 1.75, r: 1.85, label: '간질간질!', run: tickle }; room.spots.push(spot);
  const settle = (i) => { now = i; since = 0; size = .1; [spot.x, spot.z] = SPOTS[i]; bump.position.set(spot.x, 0, spot.z); }; settle(3);
  const move = () => { const far = SPOTS.map((p, i) => [i, Math.hypot(p[0] - env.pos.x, p[1] - env.pos.z)]).filter(([i, q]) => i !== now && q > 3.4 && q < 12); settle(far.length ? far[Math.floor(Math.random() * far.length)][0] : (now + 3) % SPOTS.length); };
  const hud = el('div', 'tickle'), say = el('b', '', '...'), bar = el('i'), where = el('small'); { const box = el('span', 'tickle-bar'); box.append(bar); hud.append(say, box, where); hud.hidden = true; document.body.append(hud); }
  const show = () => { hud.hidden = !on || done; document.body.classList.toggle('tickling', !hud.hidden); bar.style.transform = `scaleX(${gauge / 100})`; };
  function tickle() {
    if (done) return; const pals = env.friends(); if (!on) { on = true; where.textContent = '꿈틀거리는 곳을 찾아가요'; } gauge = Math.min(100, gauge + TICKLE.gain + pals * TICKLE.friend); laugh = 1; env.giggle(); env.hop(); say.textContent = LAUGH[Math.floor(Math.random() * LAUGH.length)]; say.classList.remove('pop'); void say.offsetWidth; say.classList.add('pop');
    env.bits.burst([spot.x, .9, spot.z], 24, ['#FFC9D2', '#FFFDF6', '#FF9DB2'], { speed: 2.6, up: 2.4, gravity: .6, life: 1.3 }); show(); if (gauge >= 100) { done = true; show(); scene.remove(bump); room.spots.splice(room.spots.indexOf(spot), 1); env.sneeze(room); } else move();
  }
  /* 숨을 들이마시는 동안 누르기. 가득 찰수록 높이 날아요 (0~1). 다 차면 '파하' 하고 숨이 빠져서 다시 들이마셔요 */
  room.breathe = (onTick) => new Promise((ok) => {
    const box = el('div', 'sneeze'), word = el('b', '', '에...'), gaugeEl = el('div', 'sneeze-bar'), fill = el('i'), goldEl = el('em', '', '여기!'), hint = el('p', '', '숨이 금색까지 찼을 때 누르세요!'); gaugeEl.append(goldEl, fill); box.append(word, gaugeEl, hint); document.body.append(box); let round = 0, t = 0; const finish = (v) => { if (!breath) return; breath = null; room.press = null; word.textContent = '에취!!'; word.style.transform = ''; box.classList.add('go'); setTimeout(() => box.remove(), 700); ok(v); };
    breath = { v: 0, tick(dt) { t += dt / (TICKLE.period * (still ? 1.5 : 1)); if (t >= 1) { t = 0; env.audio.puff(); if (++round >= TICKLE.rounds) { finish(.3); return; } } this.v = t ** 1.6; onTick(this.v); fill.style.transform = `scaleX(${this.v})`; word.textContent = t < .34 ? '에...' : t < .68 ? '에에...' : '에에에...!'; word.style.transform = `scale(${1 + this.v * .35})`; }, quit: () => finish(.3) };
    room.press = () => finish(breath.v); box.addEventListener('pointerdown', (e) => { e.preventDefault(); if (room.press) room.press(); });
  });
  room.jolt = () => { laugh = 1.5; };
  room.quit = () => { on = false; gauge = 0; show(); if (breath) breath.quit(); };

  scene.traverse((m) => { m.frustumCulled = false; });
  let beat = 0; room.update = (dt, clock) => {
    people.update(dt, clock); const t = still ? 0 : clock, puff = breath ? breath.v : 0; if (breath) breath.tick(dt); laugh = Math.max(0, laugh - dt * .8); size = Math.min(1, size + dt * 4);
    const in_ = Math.sin(t * .9) * .006 + puff * .05, jig = still ? 0 : Math.sin(clock * 34) * laugh * .016; shell.scale.set(1 + in_ + jig, 1 + in_ * .6 - jig, 1); hull.rotation.z = jig * .5; hull.position.y = Math.abs(jig) * 3; beam.material.opacity = .1 + .03 * Math.sin(t * 1.3) + puff * .15; beam.rotation.y = t * .1;
    piles.forEach((p) => { p.shake = Math.max(0, p.shake - dt * 2); p.g.rotation.z = Math.sin(clock * 30) * (p.shake + laugh * .3) * .05; p.g.position.y = Math.abs(Math.sin(clock * 15 + p.x)) * laugh * .22; if (p.spark) p.spark.material.opacity = .6 + .3 * Math.sin(t * 3 + p.x); });
    const q = (clock % 1.25) / 1.25, thump = still ? 0 : Math.max(0, Math.sin(Math.min(1, q * 4) * Math.PI)) + .6 * Math.max(0, Math.sin(Math.min(1, Math.max(0, q - .28) * 4) * Math.PI)); heart.scale.setScalar(1 + thump * .11); hot.material.opacity = .35 + thump * .3; if (q < beat && laugh > .2) env.audio.pop(); beat = q;
    const wob = still ? 0 : Math.sin(clock * 11); bump.scale.set(size * (1 + wob * .07), size * (1 - wob * .1), size * (1 + wob * .07)); bump.rotation.z = Math.sin(clock * 7) * .07; aura.material.opacity = .45 + .3 * Math.sin(clock * 5); bottle.position.set(-7.9 + Math.sin(t * .4) * .8, .04 + Math.sin(t * 1.6) * .04, -3.5 + Math.cos(t * .33) * .4); bottle.rotation.y = t * .2;
    if (!on || done || env.busy()) return; since += dt; gauge = Math.max(0, gauge - dt * TICKLE.drain); if (!gauge) { on = false; show(); return; }
    if (gauge > 40 && since > TICKLE.hop) { move(); say.textContent = '앗, 옮겨 갔다!'; env.audio.nibble(); } const side = spot.x - env.pos.x; where.textContent = Math.hypot(side, spot.z - env.pos.z) < 1.85 ? '지금 간질여요!' : Math.abs(side) < 2.5 ? (spot.z > env.pos.z ? '▼ 앞쪽에서 꿈틀!' : '▲ 안쪽에서 꿈틀!') : side < 0 ? '◀ 왼쪽에서 꿈틀!' : '오른쪽에서 꿈틀! ▶'; show();
  };
  room.dispose = () => { room.quit(); hud.remove(); people.leave(); sun.dispose(); wipe(scene); };
  return room;
}
