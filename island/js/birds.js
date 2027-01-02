/* 새: 잡지 않고 살금살금 다가가서 봐요. 먹이를 쪼는 동안 다가가고, 고개를 들면 멈춰요. 눈이 마주쳤을 때 움직이면 날아가요 */
import * as THREE from 'three';
import { BIRDS, ITEMS } from './data.js';
import { iconMaterial } from './icons.js';
import { fits } from './weather.js';
import { POND, groundY } from './land.js';

const geo = new THREE.PlaneGeometry(1, 1); geo.translate(0, .44, 0); const markGeo = new THREE.PlaneGeometry(1, 1);
const clamp = (v, a, b) => Math.min(Math.max(v, a), b), any = (list) => list[Math.floor(Math.random() * list.length)];
/* 머리 위에 뜨는 글자 표시 (음반의 음표도 같이 써요) */
const marks = {};
export function markOf(char, color) {
  if (marks[char]) return marks[char]; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.font = '700 50px Jua, "Apple SD Gothic Neo", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = '#FFFDF6'; g.strokeText(char, 32, 35); g.fillStyle = color; g.fillText(char, 32, 35);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = marks[char] = new THREE.MeshBasicMaterial({ map: t, alphaTest: .5, side: THREE.DoubleSide }); m.defines = { NO_FADE: '' }; return m;
}
export const markMesh = (char, color, size) => { const m = new THREE.Mesh(markGeo, markOf(char, color)); m.scale.setScalar(size); m.frustumCulled = false; m.visible = false; return m; };

/* 밤에는 새들도 자요. 물가의 새와 밤새만 깨어 있어요 */
export const awake = (b, air) => (b.when === 'night' ? air.night : fits(b.when, air) && (!air.night || b.at === 'pond' || b.at === 'beach')) && (!b.seasons || b.seasons.includes(air.season));
export const birdsNow = (air) => Object.keys(BIRDS).filter((id) => awake(BIRDS[id], air));

/* vel: 내가 걷는 빠르기 · free: 지금 볼 수 있는지 · seen: 본 적이 있는지 · onSee: 가까이서 봤을 때 */
export function createBirds({ scene, land, town, things, bits, audio, pos, vel, air, free, seen, onSee, onFlee, few }) {
  const birds = new Set(), MAX = few ? 2 : 3; let next = 2, clock = 0;
  const far = (x, z, d) => Math.hypot(x - pos.x, z - pos.z) > d && [...birds].every((b) => Math.hypot(b.x - x, b.z - z) > 5);
  /* 사는 곳마다 앉을 자리 */
  function seat(at) {
    if (at === 'tree') { const list = town.trees.filter((t) => t.grown >= 1 && far(t.x, t.z, 8)); if (!list.length) return null; const t = any(list), q = Math.random() < .5 ? -1 : 1, s = t.s; return t.kind === 'pine' ? { x: t.x, y: 3.0 * s, z: t.z + .12, tree: t } : { x: t.x + q * .82 * s, y: 2.5 * s, z: t.z + .35 * s, tree: t }; }
    if (at === 'pond') { const a = Math.random() * 6.283, x = POND.x + Math.cos(a) * POND.rx * .62, z = POND.z + .4 + Math.sin(a) * POND.rz * .5; return far(x, z, 8) ? { x, z, y: -.12, float: true } : null; }
    const list = (at === 'beach' ? land.wild.beach : land.wild.bug).filter((p) => far(p.x, p.z, 8) && !town.covered(p.x, p.z) && [...things].every((t) => Math.hypot(t.x - p.x, t.z - p.z) > 1)); if (!list.length) return null; const p = any(list); return { x: p.x, z: p.z, y: groundY(p.x, p.z) };
  }
  function come(id) {
    const list = birdsNow(air).filter((q) => ![...birds].some((b) => b.id === q)); if (!id && !list.length) return null;
    if (!id) { const w = list.map((q) => [q, BIRDS[q].luck * (seen(q) ? 1 : 1.7)]); let r = Math.random() * w.reduce((t, q) => t + q[1], 0); id = w[0][0]; for (const q of w) { r -= q[1]; if (r <= 0) { id = q[0]; break; } } }
    const info = BIRDS[id], p = seat(info.at); if (!p) return null;
    const m = new THREE.Mesh(geo, iconMaterial(id)), size = info.big * (info.at === 'tree' ? 1.05 : 1.15); m.castShadow = info.at !== 'pond'; m.frustumCulled = false; scene.add(m);
    const ask = markMesh('?', '#E0872A', .42), eek = markMesh('!', '#E8483C', .5); scene.add(ask, eek);
    /* alert: 0 편안 … 1 날아감 · look: 고개를 들고 둘러보는 중 · flip: 보는 쪽 */
    const b = { id, info, m, ask, eek, size, x: p.x, z: p.z, home: p, y: p.y, tree: p.tree, float: p.float, state: 'come', t: 0, alert: 0, eyed: 0, look: false, turn: 1.5 + Math.random() * 2, flip: Math.random() < .5 ? -1 : 1, ph: Math.random() * 6, h: p.y + size + .55, r: info.at === 'pond' ? 4.4 : 2.3, label: `${seen(id) ? ITEMS[id].name : '처음 보는 새'} 관찰하기`, on: () => b.state === 'rest' && !b.look, run: () => see(b) };
    birds.add(b); return b;
  }
  function remove(b) { [b.m, b.ask, b.eek].forEach((o) => o.removeFromParent()); birds.delete(b); }
  function see(b) { if (b.state !== 'rest') return; b.state = 'shown'; b.t = 0; b.ask.visible = b.eek.visible = false; b.flip = pos.x < b.x ? 1 : -1; onSee(b); }
  function leave(b, scared) { b.state = 'go'; b.t = 0; b.scared = scared; b.ask.visible = b.eek.visible = false; b.way = pos.x < b.x ? 1 : -1; b.flip = -b.way; audio.rustle(); bits.burst([b.x, b.y + b.size * .5, b.z], scared ? 12 : 7, ['#FFFDF6', '#E9DFC9'], { speed: 1.5, up: 1.4, gravity: .5, life: 1.6 }); if (scared) onFlee(b); }

  function step(b, dt, view) {
    b.t += dt; const m = b.m, d = Math.hypot(b.x - pos.x, b.z - pos.z), speed = Math.hypot(vel.x, vel.z), s = b.size; let lean = 0, tall = 1, wing = 1, y = b.y + (b.float ? Math.sin(clock * 1.7 + b.ph) * .035 : 0), x = b.x, z = b.z;
    if (b.state === 'come' || b.state === 'go') {
      const go = b.state === 'go', q = go ? b.t / 1.5 : 1 - b.t / 1.3, k = clamp(q, 0, 1), way = go ? b.way : b.flip;
      if (q >= 1 && go) { remove(b); return; } if (!go && q <= 0) { b.state = 'rest'; b.t = 0; }
      x += way * k * k * 9; y += Math.sin(k * 1.57) * 6.5 + k * 2; z -= k * 2; wing = k > .02 ? .62 + .38 * Math.sin(clock * 34 + b.ph) : 1; lean = k > .02 ? -.35 * way * (go ? 1 : -1) : 0;
    } else if (b.state === 'rest') {
      /* 먹이를 쪼다가, 갸웃하고, 고개를 들어 둘러봐요 */
      b.turn -= dt; const close = d < 8 && free(); if (close && !b.near) { b.near = true; if (!b.look) b.turn = Math.min(b.turn, .2 + Math.random() * .35); } else if (d > 11) b.near = false;      /* 누가 오면 곧 고개를 들어요 */
      if (b.look) b.eyed += dt; if (b.turn <= 0) { b.look = !b.look; b.eyed = 0; b.turn = b.look ? 1 + Math.random() * .8 : 1.5 + Math.random() * 1.9; if (!b.look && Math.random() < .5) b.flip *= -1; if (b.look && close) { b.flip = pos.x < b.x ? 1 : -1; audio.pick(); } }
      if (close && speed > .9) b.alert += dt * (b.look ? (b.eyed > .32 || b.alert > .4 ? 2.6 : .3) * Math.min(1.3, speed / 4.4) : d < 2.4 ? .3 : .04) * (d < 5.5 ? 1 : .6); else b.alert = Math.max(0, b.alert - dt * .3);
      if (b.alert >= 1) { leave(b, true); return; }
      if (b.look) { tall = 1.07; lean = Math.sin(clock * 3 + b.ph) * .04; } else { const p = Math.max(0, Math.sin(clock * (b.float || b.tree ? 2.4 : 5.2) + b.ph)); lean = p * (b.tree ? .14 : b.float ? .08 : .34) * b.flip; }
      b.ask.visible = close && (b.look || b.turn < .45) && b.alert < .55; b.eek.visible = close && b.alert >= .55;
      if (b.t > 75 && d > 9 || !b.fine && !awake(b.info, air) || b.tree && !town.trees.includes(b.tree) || !b.tree && !b.float && town.covered(b.x, b.z)) { leave(b, false); return; }
    } else if (b.state === 'shown') { tall = 1 + Math.abs(Math.sin(b.t * 7)) * .09; lean = Math.sin(b.t * 7) * .09; if (b.t > 3.4 && free()) { leave(b, false); return; } }
    m.visible = Math.abs(x - view.x) < view.half && z > view.far; m.position.set(x, y, z); m.rotation.set(-.12, 0, lean); m.scale.set(s * b.flip, s * tall * wing, s);
    [b.ask, b.eek].forEach((o) => { if (o.visible) { o.position.set(x + .1, y + s + .28 + Math.sin(clock * 6) * .04, z + .05); o.rotation.z = Math.sin(clock * 5) * .12; } });
  }
  return {
    birds, come, leave,
    update(dt, t, view, outside) {
      clock = t; birds.forEach((b) => { if (outside) step(b, dt, view); });
      if (!outside || t < next) return; next = t + (birds.size < MAX ? 14 + Math.random() * 22 : 20); if (birds.size < MAX) { come(); if (birds.size < 2) come(); }
    },
    get spots() { return [...birds]; }
  };
}
