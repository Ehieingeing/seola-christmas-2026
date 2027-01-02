/* 금물고기: 아주 드물게 강에 나타나는 손님이에요. 물 위로 떠서 반짝이며 강을 오르내리고, 낚으면 솔방울을 주고 강으로 돌아가요.
   언제 나오는지는 시계로 정해져요(한국 시간 15분이 한 칸, 마흔 칸에 한 번쯤). 그래서 새로고침을 거듭해도 더 자주 나오지 않고,
   같은 때에는 친구들에게도 보여요. 한 번 나올 때 한 사람이 한 마리만 낚을 수 있고, 어느 칸에서 만났는지는 met.gold에 적어요.
   내 컴퓨터에서는 ?gold 로 미리 볼 수 있어요 */
import * as THREE from 'three';
import { Kit, glowTexture } from '../../js/paper.js';
import { save, touch } from './save.js';
import { world } from './net.js';
import { roll } from './weather.js';
import { riverX } from './land.js';

/* coins 낚으면 받는 솔방울 · min 한 번 머무는 시간(분) · odds 몇 칸에 한 번쯤 · tries 이만큼 놓치면 떠나요 */
export const GOLD = { coins: 1000, min: 15, odds: 40, tries: 3 };
const LONG = GOLD.min * 60, FORCE = ['localhost', '127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).has('gold');
const SHINE = ['#FFE27A', '#FFF3BF', '#FFFDF6', '#F7B93E'];
export const goldTime = (slot) => roll(slot * 23 + 11) < 1 / GOLD.odds;

function goldfish() {
  const k = new Kit(), G = '#FFCB3D', D = '#F29F2E', L = '#FFF1B8', INK = '#4A3326';
  k.ball(.5, G, { s: [1.5, .78, .62], n: 18, m: 12 }).ball(.43, L, { p: [-.05, -.1, 0], s: [1.42, .68, .64], n: 16, m: 10 });
  k.sheet([[.55, 0], [1.3, .5], [1.12, .02], [1.28, -.42]], D, { t: .07 }).sheet([[-.32, .3], [-.02, .74], [.3, .62], [.48, .22]], D, { t: .07 });
  [-1, 1].forEach((q) => {
    k.sheet([[-.1, 0], [.3, -.3], [.38, .04]], D, { t: .05, p: [-.12, -.06, q * .3], r: [q * .7, 0, 0] });
    k.ball(.095, '#FFFDF6', { p: [-.5, .1, q * .2], n: 10, m: 8 }).ball(.062, INK, { p: [-.545, .11, q * .25], n: 8, m: 6 }).ball(.05, '#FF9E8A', { p: [-.42, -.06, q * .265], n: 8, m: 6 });
  });
  /* 머리 위 작은 왕관 */
  k.cyl(.13, .12, .09, '#FFE58A', { p: [-.3, .42, 0], n: 10 }); [-.09, 0, .09].forEach((x) => k.ball(.045, x ? '#E8685C' : '#8ACBF1', { p: [-.3 + x, .5, 0], n: 7, m: 5 }));
  return k.build({ receive: false });
}

/* bits 종잇조각 · dry(x, z) 그 물 위에 다리가 있는지 · busy(f) 낚싯줄에 걸려 있는지 · seen() 바깥에서 강이 보이는지 */
export function createGold({ scene, bits, audio, tip, pos, dry, hooked, seen, still }) {
  const root = new THREE.Group(), body = goldfish(), halo = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: glowTexture(), transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending })); halo.renderOrder = 1; halo.frustumCulled = false; halo.visible = false; body.scale.setScalar(.82); root.add(body); root.visible = false; scene.add(root, halo);      /* 물 위에 눕힌 둥근 빛 */
  const now = () => Date.now() / 1000 + (world.mode === 'shared' ? world.skew : 0), slot = () => Math.floor(now() / LONG);
  const f = { water: 'river', gold: true, got: 'goldenfish', mesh: root, alive: false, x: riverX(0), z: 0, a: 0, h: 1.3, r: 5.2, prior: .35, label: '금물고기에게 낚싯대 던지기' };
  let size = 0, mine = 0, tries = 0, told = 0, spark = 0, hop = 0, next = 6, held = null;
  /* 강을 따라 천천히 오르내리는 자리. 시계를 따라서 친구들에게도 같은 곳에 보여요 */
  const lane = () => { const t = now() * .026, z = 1 + 17 * Math.sin(t); return [riverX(z) + Math.sin(t * 7) * .8, z]; };
  const due = () => { const n = slot(); return n > (save.met.gold || 0) && (FORCE || goldTime(n)) ? n : 0; };
  function update(dt, clock) {
    halo.visible = false; if (held) { root.visible = true; root.position.set(...held.at); root.rotation.set(0, 0, held.turn); return; }
    const hook = hooked(f), n = due();
    if (!f.alive && n && size <= 0) { f.alive = true; mine = n; tries = 0; [f.x, f.z] = lane(); hop = 0; next = clock + 3; }
    if (f.alive && !hook && n !== mine) f.alive = false;
    size = Math.max(0, Math.min(1, size + dt * (f.alive ? 1.2 : -1.6))); root.visible = size > 0; if (!root.visible) return;
    const [gx, gz] = hook ? [hook.x, hook.z] : lane(), dx = gx - f.x, dz = gz - f.z, d = Math.hypot(dx, dz), min = hook ? .8 : .02;
    if (d > min) { const go = Math.min(d - min, dt * (hook ? 1.5 : 1.3)); f.x += dx / d * go; f.z += dz / d * go; const want = Math.atan2(dz, -dx), q = Math.atan2(Math.sin(want - f.a), Math.cos(want - f.a)); f.a += q * Math.min(1, dt * 4); }
    /* 가끔 물 위로 폴짝. 다리 밑에서는 뛰지 않아요 */
    if (!hook && !still && !hop && clock > next) { next = clock + 6 + Math.random() * 5; if (!dry(f.x, f.z)) { hop = .001; splash(); } }
    if (hop) { hop += dt / .9; if (hop >= 1) { hop = 0; splash(); } }
    const up = hop ? Math.sin(hop * Math.PI) * 1.05 : 0; root.scale.setScalar(size); root.rotation.set(0, f.a + Math.sin(clock * 5) * .14, hop ? (hop - .5) * 1.5 : Math.sin(clock * 2.1) * .05);
    root.position.set(f.x, -.16 + up + Math.sin(clock * 2.4) * .04 - (1 - size) * .6, f.z); halo.visible = true; halo.position.set(f.x, -.27, f.z); halo.material.opacity = (.72 + Math.sin(clock * 3) * .2) * size;
    if (!seen()) return; const near = Math.hypot(f.x - pos.x, f.z - pos.z);
    if (clock > spark && near < 24) { spark = clock + (still ? 1.6 : .5); bits.burst([f.x + (Math.random() - .5) * 1.2, .3 + up, f.z + (Math.random() - .5) * .8], 3, SHINE, { speed: .7, up: 1.5, gravity: .5, life: 1.1 }); }
    if (f.alive && told !== mine && near < 12) { told = mine; audio.melody('E5:.5 G5:.5 C6:1', .2, 'triangle', .16); tip('강에서 무언가 금빛으로 반짝여요!', 4200); }
  }
  const splash = () => { if (seen() && Math.hypot(f.x - pos.x, f.z - pos.z) < 16) { audio.nibble(); bits.burst([f.x, 0, f.z], 10, ['#FFFFFF', '#DCEBFF', '#FFE27A'], { speed: 1.6, up: 2.2, life: .7 }); } };
  const leave = () => { f.alive = false; save.met.gold = Math.max(save.met.gold || 0, mine); touch(); };
  return {
    fish: f, update,
    /* 낚았어요. 이번이 처음이면 true */
    caught() { leave(); save.met.goldn = (save.met.goldn || 0) + 1; touch(); return save.met.goldn === 1; },
    /* 놓쳤어요. 세 번 놓치면 떠나요 */
    missed() { if (++tries >= GOLD.tries) { leave(); return '금물고기가 깊은 물로 숨어 버렸어요. 다음에 또 만나요!'; } return `앗, 놓쳤어요! 금물고기는 아직 강에 있어요 (남은 기회 ${GOLD.tries - tries}번)`; },
    /* 물에서 날아오르는 동안 잡고 있기: hold([x, y, z], 돌기), 놓기는 hold(null) */
    hold(at, turn = 0) { held = at ? { at, turn } : null; if (!at) { size = 0; root.visible = false; } else root.scale.setScalar(1); }
  };
}
