/* 깜짝 만남: 섬을 걷다가 우연히 만나는 네 가지. 황금 나비 따라가기, 무지개 끝의 항아리, 달빛 꽃, 길 잃은 아기 동물 (금물고기는 gold.js).
   언제 나오는지는 시계와 날씨로 정해져서 새로고침을 거듭해도 더 자주 나오지 않아요. 한 번 나올 때 한 사람이 한 번씩 만나고,
   만난 칸은 met['lk:이름'], 만난 횟수는 met['ln:이름']에 적어요. 솔방울 대신 여기서만 얻는 장식을 줘요 (이름은 trinkets.js, 모양은 luckyart.js).
   내 컴퓨터에서는 ?meet=wing, pot, moon, baby 로 미리 볼 수 있어요 */
import * as THREE from 'three';
import { Kit, glowTexture } from '../../js/paper.js';
import { save, touch } from './save.js';
import { clockNow, skyNow, skyOf, roll } from './weather.js';
import { goldWing, rainbowPot, moonLeaf, moonPetal, moonHeart, babyKit } from './luckyart.js';

/* min 한 칸(분) · odds 몇 칸에 한 번쯤 · gifts 받는 장식 */
export const LUCKY = {
  wing: { name: '황금 나비', icon: 'goldwing', min: 20, odds: 12, gifts: ['goldwing', 'butterflydome', 'butterflybox'], hint: '낮에 가끔 숲과 들판에 날아와요. 네 번 따라가면 친구가 돼요.' },
  pot: { name: '무지개 끝의 항아리', icon: 'rainbowpot', min: 360, odds: 1, gifts: ['rainbowpot', 'rainbowmobile', 'cloudcushion'], hint: '비나 눈이 그친 낮에 작은 무지개가 땅에 닿아요.' },
  moon: { name: '달빛 꽃', icon: 'moonpot', min: 1440, odds: 2, gifts: ['moonpot', 'dewlamp', 'moonrabbit'], hint: '구름 없는 밤, 들판 어딘가에 한 송이가 피어요.' },
  baby: { name: '길 잃은 아기 동물', icon: 'babyduck', min: 30, odds: 8, gifts: ['babysquirrel', 'babyduck', 'babybunny'], hint: '낮에 가끔 혼자 울고 있어요. 엄마에게 데려다주세요.' }
};
const KST = 9 * 3600e3, FORCE = ['localhost', '127.0.0.1'].includes(location.hostname) ? new URLSearchParams(location.search).get('meet') : null, SHINE = ['#FFE27A', '#FFF3BF', '#FFFDF6'];
const KIDS = { babysquirrel: '아기 다람쥐', babyduck: '아기 오리', babybunny: '아기 토끼' };
export const times = (k) => save.met[`ln:${k}`] || 0;
/* 밤은 자정을 넘어도 같은 밤이에요 (정오에서 정오까지) */
const slotOf = (k, ms = clockNow()) => Math.floor((ms + KST - (k === 'moon' ? 432e5 : 0)) / (LUCKY[k].min * 6e4));
const SEED = { wing: 101, pot: 211, moon: 307, baby: 401 };
export function due(k) {
  const n = slotOf(k), q = skyNow(); if (n <= (save.met[`lk:${k}`] || 0)) return 0; if (FORCE === k) return n;
  if (k === 'pot') return !q.night && ['sunny', 'cloudy'].includes(q.sky) && ['rain', 'snow'].includes(skyOf(n - 1)) ? n : 0;
  if (k === 'moon' ? !q.night || q.sky !== 'sunny' : q.night || q.sky === 'rain') return 0;
  return roll(n * 31 + SEED[k]) < 1 / LUCKY[k].odds ? n : 0;
}

/* seen() 바깥에서 섬이 보이는지 · fits(x, z) 서 있어도 되는 빈자리인지 · win(이름, 자리, 말) 장식 주기 */
export function createLucky({ scene, bits, audio, tip, pos, land, fits, seen, still, win }) {
  const show = (...kits) => { const g = new THREE.Group(); kits.forEach((k) => g.add(k)); g.visible = false; scene.add(g); return g; }, one = (fn, ...a) => { const k = new Kit(); fn(k, ...a); return k.build({ receive: false }); };
  const light = (size, y) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: glowTexture(), transparent: true, opacity: .6, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.y = y; m.renderOrder = 2; return m; };
  /* 만날 자리: 그 칸의 번호로 고르고, 집이나 가구가 있으면 다음 자리 */
  const places = (zones) => zones.flatMap((z) => land.wild[z]); function pick(list, n, ok = () => true) { const from = Math.floor(roll(n) * list.length); for (let i = 0; i < list.length; i++) { const p = list[(from + i * 7) % list.length]; if (fits(p.x, p.z) && ok(p)) return p; } return null; }
  const far = (p, d) => Math.hypot(p.x - pos.x, p.z - pos.z) > d, mine = {}, told = {};
  const done = (k) => { save.met[`lk:${k}`] = mine[k]; save.met[`ln:${k}`] = times(k) + 1; touch(); };
  const spot = (k, o) => ({ x: 0, z: 0, h: 1.8, r: 1.7, prior: .3, live: false, kind: k, ...o });
  const hello = (k, d, text, tune) => { const s = spots[k]; if (told[k] !== mine[k] && Math.hypot(s.x - pos.x, s.z - pos.z) < d) { told[k] = mine[k]; audio.melody(tune, .17, 'triangle', .14); tip(text, 4600); } };
  const start = (k, zones, ok) => { const s = spots[k]; if (s.live || s.rest > 0) return s.live; const n = due(k), p = n && pick(places(zones), n * 13 + SEED[k], ok); if (!p) { s.rest = 4; return false; } mine[k] = n; s.x = p.x; s.z = p.z; s.live = true; return true; };

  /* ---------- 황금 나비: 다가가면 팔랑팔랑 달아나고, 네 번째에 손등에 앉아요 ---------- */
  const wings = [-1, 1].map((q) => one(goldWing, q)), fly = show(...wings, light(1.5, .1)); let hops = 0, path = null, flyAt = [0, 0, 0];
  const wing = spot('wing', { r: 1.9, h: 2, label: '황금 나비에게 다가가기', on: () => wing.live && !path, run() {
    hops++; if (hops > 3) { wing.live = false; done('wing'); win('wing', wing, '황금 나비가 손등에 앉았다가 선물을 떨어뜨리고 날아갔어요!'); return; }
    const near = places(['forest', 'meadow', 'bug']).filter((p) => { const d = Math.hypot(p.x - wing.x, p.z - wing.z); return d > 4 && d < 10 && fits(p.x, p.z); }), p = near.length ? near[Math.floor(Math.random() * near.length)] : { x: wing.x + 3, z: wing.z }; path = { x: wing.x, z: wing.z, to: p, t: 0, sec: Math.hypot(p.x - wing.x, p.z - wing.z) / 3.4 };
    audio.pick(); tip(['팔랑! 날아갔어요. 따라가 보세요', '또 날아갔어요! 조금 가까워진 것 같아요', '이제 겁내지 않는 것 같아요. 한 번만 더!'][hops - 1]);
  } });
  function moveWing(dt, clock) {
    if (!wing.live && mine.wing) { if (flyAt[1] < 12 && fly.visible) { flyAt[1] += dt * 3; flyAt[0] += dt * 2; } else fly.visible = false; }
    if (start('wing', ['forest', 'meadow'], (p) => far(p, 7)) && !fly.visible) { hops = 0; path = null; fly.visible = true; }
    if (!fly.visible) return; if (wing.live && !path && due('wing') !== mine.wing && far(wing, 9)) { wing.live = false; return; }
    if (path) { path.t += dt / path.sec; const t = Math.min(1, path.t); wing.x = path.x + (path.to.x - path.x) * t; wing.z = path.z + (path.to.z - path.z) * t; if (t === 1) path = null; }
    if (wing.live) flyAt = [wing.x, 1 + (path ? Math.sin(Math.min(1, path.t) * Math.PI) * 1.1 : 0), wing.z]; const f = Math.abs(Math.sin(clock * (path ? 15 : 7)));
    fly.position.set(flyAt[0] + Math.sin(clock * 1.3) * .15, flyAt[1] + Math.sin(clock * 2.6) * .12, flyAt[2]); fly.rotation.set(-.35, Math.sin(clock * .8) * .5, Math.sin(clock * 1.1) * .2); wings.forEach((w, i) => { w.rotation.y = (i ? -1 : 1) * (.15 + f * 1.05); });
    if (wing.live) hello('wing', 11, '금빛 나비가 날아다녀요! 살금살금 따라가 볼까요?', 'G5:.5 B5:.5 D6:1');
  }

  /* ---------- 무지개 끝의 항아리 ---------- */
  const potArt = show(one(rainbowPot)), pot = spot('pot', { r: 1.8, h: 1.5, label: '무지개 항아리 열어 보기', on: () => pot.live, run() { pot.live = false; done('pot'); win('pot', pot, '무지개 끝에는 정말 항아리가 있었어요!'); } });
  function movePot(dt, clock) {
    if (start('pot', ['meadow', 'bug'], (p) => p.z > -6) && !potArt.visible) { potArt.visible = true; potArt.scale.setScalar(.01); }
    if (!potArt.visible) return; if (pot.live && due('pot') !== mine.pot && far(pot, 9)) pot.live = false;
    const s = potArt.scale.x + ((pot.live ? 1 : 0) - potArt.scale.x) * Math.min(1, dt * 2.4); potArt.scale.setScalar(Math.max(.01, s)); potArt.visible = pot.live || s > .03; potArt.position.set(pot.x, 0, pot.z); if (pot.live) hello('pot', 13, '무지개가 땅에 닿아 있어요! 저 끝에 무언가 있어요', 'C5:.5 E5:.5 G5:.5 C6:1');
  }

  /* ---------- 달빛 꽃: 가까이 가면 꽃잎이 열려요 ---------- */
  const petals = Array.from({ length: 12 }, (_, i) => { const g = new THREE.Group(), m = one(moonPetal, i < 6); g.add(m); g.rotation.order = 'YXZ'; g.rotation.y = i / 6 * Math.PI * 2 + (i < 6 ? 0 : .52); return g; }), heart = one(moonHeart), halo = light(1.9, 1.02), cup = new THREE.Group(), flower = show(one(moonLeaf), halo, cup); cup.add(heart, ...petals); cup.position.y = .82; cup.rotation.x = .5; heart.position.y = .06; let open = 0;
  const moon = spot('moon', { r: 1.6, h: 1.8, label: '달빛 꽃 만져 보기', on: () => moon.live && open > .8, run() { moon.live = false; done('moon'); win('moon', moon, '달빛 꽃이 사르르 빛나더니 선물을 남겼어요!'); } });
  function moveMoon(dt, clock) {
    if (start('moon', ['meadow', 'bug'], (p) => p.z > -7) && !flower.visible) { flower.visible = true; flower.scale.setScalar(.01); open = 0; }
    if (!flower.visible) return; const on = moon.live; if (on && due('moon') !== mine.moon && far(moon, 9)) moon.live = false; const near = Math.hypot(moon.x - pos.x, moon.z - pos.z) < 4.5;
    const s = flower.scale.x + ((on ? 1.55 : 0) - flower.scale.x) * Math.min(1, dt * (on ? 2 : .8)); flower.scale.setScalar(Math.max(.01, s)); flower.visible = on || s > .05; flower.position.set(moon.x, 0, moon.z); open += ((near || !on ? 1 : 0) - open) * Math.min(1, dt * 1.6);
    petals.forEach((p, i) => { p.rotation.x = (i < 6 ? .22 : .1) + open * (i < 6 ? 1.05 : .62) + Math.sin(clock * 1.4 + i) * .02; }); halo.material.opacity = .25 + open * .55 + Math.sin(clock * 2) * .06; if (on) hello('moon', 10, '달빛을 머금은 꽃봉오리가 있어요. 가까이 가 볼까요?', 'E5:1 B5:1 G5:1.5');
  }

  /* ---------- 길 잃은 아기 동물: 말을 걸면 뒤를 졸졸 따라오고, 엄마를 만나면 끝 ---------- */
  const kin = Object.fromEntries(Object.keys(KIDS).map((id) => [id, [show(one(babyKit, id, 1)), show(one(babyKit, id, 1.75, true))]])); let who = 'babyduck', trail = null, mom = null, hint = 0, cry = 0, bye = 0, side = 0, lean = 1;
  const way = () => { const x = mom.x - baby.x, z = mom.z - baby.z; return [z < -3 ? '위' : z > 3 ? '아래' : '', x < -3 ? '왼쪽' : x > 3 ? '오른쪽' : ''].filter(Boolean).reverse().join(' ') || '바로 옆'; };
  const baby = spot('baby', { r: 1.7, h: 1.5, label: '아기 동물에게 말 걸기', on: () => baby.live && !trail, run() {
    const n = mine.baby; mom = pick(places(['forest', 'meadow', 'bug']), n * 17 + 5, (p) => Math.hypot(p.x - baby.x, p.z - baby.z) > 13) || pick(places(['meadow', 'forest']), n + 3, (p) => Math.hypot(p.x - baby.x, p.z - baby.z) > 7); if (!mom) { tip('아기가 아직 낯을 가려요. 조금 있다가 다시 와 주세요'); return; }
    trail = [[baby.x, baby.z]]; hint = 0; audio.pick(); tip(`${KIDS[who]}가 따라와요! 엄마 냄새는 ${way()} 쪽에서 난대요`, 5200);
  } });
  function moveBaby(dt, clock) {
    if (start('baby', ['forest', 'meadow', 'bug'], (p) => far(p, 6)) && !kin[who][0].visible && !bye) { const all = Object.keys(KIDS); who = all.find((id) => !save.seen[id] && times('baby') < 3) || all[Math.floor(roll(mine.baby * 7) * all.length)]; trail = null; kin[who][0].visible = true; }
    const [kid, big] = kin[who]; if (!kid.visible) return; if (bye) { bye -= dt; kid.position.y = big.position.y = Math.abs(Math.sin(clock * 7)) * .22; if (bye <= 0) { bye = 0; kid.visible = big.visible = false; } return; }
    if (!trail && due('baby') !== mine.baby && far(baby, 9)) { baby.live = kid.visible = false; return; }
    let go = false; if (trail) {
      const last = trail[trail.length - 1], d = Math.hypot(pos.x - last[0], pos.z - last[1]); if (d > 9) trail = [[pos.x, pos.z]]; else if (d > .3) trail.push([pos.x, pos.z]);
      const to = trail[0], dx = to[0] - baby.x, dz = to[1] - baby.z, m = Math.hypot(dx, dz); if (m > 9) { baby.x = to[0]; baby.z = to[1]; } else if (trail.length > 4 || m > .1 && trail.length > 3) { go = true; const v = Math.min(m, dt * (trail.length > 9 ? 8 : 4.4)); if (m > .001) { baby.x += dx / m * v; baby.z += dz / m * v; kid.rotation.y = Math.atan2(dx, dz) * .6; } if (m < .35) trail.shift(); }
      big.visible = true; big.position.set(mom.x, 0, mom.z); big.rotation.y = Math.max(-.7, Math.min(.7, (pos.x - mom.x) * .12)); hint += dt; if (hint > 16) { hint = 0; tip(`${KIDS[who]}의 엄마는 ${way()} 쪽에 있대요`); bits.burst([mom.x, 2, mom.z], 10, ['#F58FB0', '#FFFDF6'], { speed: 1, up: 2, life: 1.6 }); }
      if (Math.hypot(mom.x - pos.x, mom.z - pos.z) < 2.6) { const at = { ...mom }; trail = null; baby.live = false; done('baby'); bye = 5; kid.position.set(mom.x + .85, 0, mom.z + .15); kid.rotation.y = -.5; bits.burst([mom.x, 1.6, mom.z], 26, ['#F58FB0', '#E8483C', '#FFFDF6'], { speed: 1.8, up: 2, life: 1.6 }); win('baby', at, `${KIDS[who]}가 엄마를 만났어요! 고맙다며 선물을 줬어요.`, who); return; }
    } else { kid.rotation.y = Math.sin(clock * .7) * .3; cry += dt; if (cry > 2.2 && !far(baby, 14)) { cry = 0; bits.burst([baby.x, .8, baby.z + .2], 4, ['#8ACBF1', '#CFE8F6'], { speed: .6, up: 1, life: .8 }); } hello('baby', 9, '어디선가 훌쩍이는 소리가 나요. 아기 동물이 길을 잃었나 봐요', 'E5:.7 C5:.7 A4:1'); }
    /* 내 캐릭터 바로 뒤에 숨지 않게, 따라올 때는 한 걸음 옆에서 걸어요 */
    const gap = baby.x - pos.x; if (Math.abs(gap) > .5) lean = Math.sign(gap); side += ((trail ? lean * Math.max(0, 1.15 - Math.abs(gap)) : 0) - side) * Math.min(1, dt * 5);
    kid.position.set(baby.x + side, go ? Math.abs(Math.sin(clock * 11)) * .13 : 0, baby.z); kid.rotation.z = go ? Math.sin(clock * 11) * .1 : 0;
  }

  const spots = { wing, pot, moon, baby }; let spark = 0;
  return {
    spots: Object.values(spots), due,
    update(dt, clock) {
      if (!seen()) return; Object.values(spots).forEach((s) => { if (s.rest > 0) s.rest -= dt; }); moveWing(dt, clock); movePot(dt, clock); moveMoon(dt, clock); moveBaby(dt, clock);
      if (clock < spark) return; spark = clock + (still ? 1.6 : .45); [[wing.live, flyAt[0], flyAt[1], flyAt[2]], [pot.live, pot.x, .9, pot.z], [moon.live, moon.x, 1, moon.z]].forEach(([on, x, y, z]) => { if (on && Math.hypot(x - pos.x, z - pos.z) < 20) bits.burst([x + (Math.random() - .5) * .8, y, z], 2, SHINE, { speed: .4, up: 1, gravity: .4, life: 1.2 }); });
    }
  };
}
/* 이번에 받을 장식: 아직 없는 것부터. first가 있으면 그것부터 */
export const giftOf = (k, first) => { const g = LUCKY[k].gifts; if (first && !save.seen[first]) return first; const left = g.filter((id) => !save.seen[id]), from = left.length ? left : g; return from[Math.floor(Math.random() * from.length)]; };
