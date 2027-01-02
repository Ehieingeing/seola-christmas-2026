/* 잠자는 친구: 섬에 없는 친구는 자기 집 침대에서 쿨쿨 자고 있어요. 침대가 없으면 방바닥에 이불을 펴고, 아직 집이 없으면 광장 아래 돗자리에서 자요.
   밖에서는 지붕 위로 Z와 이름이 떠올라요. 낙서, 혹, 이불은 친구가 다시 들어올 때까지 남아요 (pranks.js) */
import * as THREE from 'three';
import { Sticker } from '../../js/actors.js';
import { Kit, rect } from '../../js/paper.js';
import { createMarks } from './marks.js';
import { looks } from './pranks.js';
import { share, bookOf, others, penName } from './share.js';
import { houses, live } from './net.js';
import { HOME, planOf, sizeOf, angleOf } from './data.js';
import { SEATS } from './plays.js';
import { startPose, pose, endPose, freePose } from './pose.js';

const LEAN = -1.3, WAIT = 7;
/* 집 없는 친구는 광장 아래에서 */
const YARD = { seola: [-5.6, 9.6], puppy: [-3, 10.4], bird: [-.4, 10.4] };
/* 어느 방 어느 침대에서 자는지: 1층, 2층, 늘린 방 차례로 찾아요. 해먹은 침대가 없을 때만 */
const isBed = (i) => SEATS[i] && SEATS[i].kind === 'lie' && i !== 'rugbear';
function bedOf(h) {
  const parts = ['', ...(h.data.lv > 1 ? ['2'] : []), ...Object.keys(HOME.rooms).filter((p) => h.data[p])], all = parts.flatMap((p) => ((planOf(h.data, p) || {}).items || []).filter((q) => isBed(q[0])).map((q) => ({ part: p, q })));
  return all.find((b) => b.q[0] !== 'hammock') || all[0] || null;
}
/* 방바닥에 이불을 펼 자리: 가구와 문 앞을 피해서 안쪽부터 */
function floorAt(r) {
  const hit = (x, z) => r.colliders.some((c) => { const dx = x - c.x, dz = z - c.z; if (c.r) return Math.hypot(dx, dz) < c.r + .1; const s = Math.sin(c.a || 0), k = Math.cos(c.a || 0); return Math.abs(dx * k - dz * s) < c.hx + .1 && Math.abs(dx * s + dz * k) < c.hz + .1; }); let best = null;
  for (let z = 1.35 - r.d / 2; z <= r.d / 2 - 1.3; z += .25) for (const x of [0, .25, .5, .75, 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3].filter((v) => v <= r.w / 2 - 1.15).sort((a, b) => Math.abs(a - 1.75) - Math.abs(b - 1.75))) for (const s of [-1, 1]) { let n = Math.abs(x) < 1.9 && z > r.d / 2 - 2.5 ? 6 : 0; for (let a = -.9; a <= .9; a += .45) for (let b = -1.2; b <= 1.2; b += .4) if (hit(s * x + a, z + b)) n++; if (!best || n < best.n) best = { n, x: s * x, z }; if (!n) return best; } return best || { x: 0, z: 0 };
}
const CLOTH = { seola: ['#F3B9C6', '#FFF6EA'], puppy: ['#BFD79A', '#FFF6EA'], bird: ['#A9C6E8', '#FFF6EA'] };
function mat(k, who) { const [a, b] = CLOTH[who]; k.sheet(rect(1.95, 2.5, 0, -1.25), a, { t: .05, p: [0, .04, 0], r: [-Math.PI / 2, 0, 0], bucket: 'crayon' }); for (let i = 0; i < 5; i++) k.box(1.83, .012, .2, b, { p: [0, .075, -.98 + i * .49] }); [-1, 1].forEach((q) => { for (let i = 0; i < 9; i++) k.box(.035, .012, .14, b, { p: [-.84 + i * .21, .05, q * 1.31] }); }); k.ball(.42, '#FFFDF6', { p: [0, .2, -.84], s: [1.5, .42, .72], n: 16, m: 10 }).ball(.43, b === a ? '#fff' : a, { p: [0, .2, -.84], s: [1.2, .34, .735], n: 16, m: 10, bucket: 'crayon' }); }
const zMat = (() => { let m = null; return () => { if (m) return m; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.font = '54px "Single Day", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 11; g.strokeStyle = '#FFFDF6'; g.strokeText('Z', 32, 35); g.fillStyle = '#5B76B8'; g.fillText('Z', 32, 35); m = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }); m.defines = { NO_FADE: '' }; return m; }; })();

/* online(who): 지금 섬에 있는지 · fits(x, z) · talkTo(nap): 말 걸기 · room(): 지금 있는 방 */
export function createNaps({ scene, cast, art, fits, groundY, online, project, room, talkTo, rain }) {
  const layer = document.getElementById('people'), naps = {}; let look = 0, since = 0, last = null;
  const known = (who) => houses().some((h) => h.v === who) || !!bookOf(who).n || bookOf(who).on > 0, homeOf = (who) => houses().find((t) => t.v === who && !t.temp) || null;
  const open = (x, z) => [[0, 0], [-.9, -1.1], [.9, -1.1], [-.9, 1.1], [.9, 1.1], [0, 1.5]].every(([a, b]) => fits(x + a, z + b));
  function yardFor(who) { const taken = (x, z) => Object.values(naps).some((n) => n.who !== who && !n.home && Math.hypot(n.x - x, n.z - z) < 2.6), [x, z] = YARD[who]; return [[x, z], [x, z + 2.8], [x - 3, z], [x + 7, z + 1], [x - 6, z + 2], [x + 3, z + 5]].find(([a, b]) => open(a, b) && !taken(a, b)) || null; }
  function make(who) {
    const tag = document.createElement('div'); tag.className = 'tag napping'; layer.append(tag); const zz = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.42, .42), zMat()); m.renderOrder = 4; m.frustumCulled = false; m.visible = false; scene.add(m); return m; });
    const n = { who, tag, zz, s: null, bed: null, marks: null, home: null, where: '', x: 0, z: 0, poke: 0, up: false };
    n.spot = { x: 0, z: 0, h: 2.15, r: 1.9, prior: .22, nap: who, get label() { return `자는 ${penName(who)} 살펴보기`; }, on: () => n.up, run: () => talkTo(n) }; return n;
  }
  /* 몸과 이불: 보이는 곳에 있을 때만 만들어요 */
  function wake(n) {
    if (!n.s) return; if (n.s.pose) endPose(n.s); freePose(n.s); n.marks.clear(); n.s.root.removeFromParent(); n.s.face.dispose(); n.s.kraft.dispose(); const i = cast.indexOf(n.s); if (i >= 0) cast.splice(i, 1); if (n.bed) { n.bed.removeFromParent(); n.bed.traverse((q) => { if (q.geometry) q.geometry.dispose(); }); } n.s = n.bed = n.marks = null; n.where = ''; n.up = false;
  }
  function gone(n) { wake(n); n.zz.forEach((m) => { m.removeFromParent(); m.geometry.dispose(); }); n.tag.remove(); delete naps[n.who]; }
  function settle(n, where, world_, q) {
    wake(n); const s = n.s = new Sticker(n.who, art[n.who]); cast.push(s); n.marks = createMarks(s); n.marks.set({ mask: true }); n.where = where; n.up = true; world_.add(s.root); s.root.traverse((o) => { o.frustumCulled = false; });
    if (q.bed) { const [id, x, z, r] = q.bed, [w, d] = sizeOf('decor', { i: id }); startPose(s, { id, n: 0, x, z, y: 0, ry: -angleOf(r) }, { x, y: 0, z }).t = 9; n.x = x; n.z = z; n.spot.r = 1 + Math.max(w, d) / 2; }
    else { const k = new Kit(); mat(k, n.who); n.bed = k.build({ cast: false }); n.bed.traverse((o) => { o.frustumCulled = false; }); world_.add(n.bed); n.x = q.x; n.z = q.z; n.spot.r = 1.9; }
    n.spot.x = n.x; n.spot.z = n.z + (q.bed ? 0 : .5); dress(n);
  }
  function check() {
    const r = room();
    others().forEach((who) => {
      const there = share.ready && live.on && since > WAIT && !online(who) && known(who); let n = naps[who]; if (!there) { if (n) gone(n); return; } if (!n) n = naps[who] = make(who);
      n.home = homeOf(who); n.tag.textContent = `${penName(who)} (쿨쿨)`;
      if (n.home) {
        const b = bedOf(n.home), id = `home:${n.home.o}${b && b.part ? `:${b.part}` : ''}`; if (!r || r.id !== id) { wake(n); return; }
        const at = b ? null : n.where.startsWith(`${id}|`) && n.floor === r.colliders ? n : floorAt(r), key = b ? `${id}|${b.q.join()}` : `${id}|${at.x},${at.z}`; if (n.where !== key) { settle(n, key, r.scene, b ? { bed: b.q } : at); n.floor = r.colliders; } return;
      }
      if (r) { wake(n); return; } if (n.where === 'yard' && open(n.x, n.z)) return; const p = yardFor(who); if (!p) wake(n); else settle(n, 'yard', scene, { x: p[0], z: p[1] });
    });
    Object.values(naps).forEach(dress);
  }
  const dress = (n) => { if (!n.s) return; const q = looks(n.who); n.marks.set({ bumps: q.bumps, draw: q.draw, tuck: q.tuck }); };
  function update(dt, clock, playing) {
    if (!playing) return; since += dt; if (room() !== last) { last = room(); look = 0; } if (clock > look) { look = clock + 1.5; check(); } const wet = rain(), r = room();
    Object.values(naps).forEach((n) => {
      let at = null, z3 = null;
      if (n.s) {
        const s = n.s, b = s.body; s.update(dt, 0, 0, clock * .6); n.poke = Math.max(0, n.poke - dt * 1.6); const hop = Math.sin(n.poke * Math.PI) * .35, shake = Math.sin(n.poke * 20) * n.poke * .16, breath = 1 + Math.sin(clock * 1.5 + s.phase) * .018;
        /* 침대의 이불은 걷어차고 자요. 친구가 덮어 주면 조각 이불이 보여요 */
        if (s.pose) { pose(s, dt, clock); if (s.quilt) s.quilt.visible = false; b.position.y += hop; b.rotation.z = shake; b.scale.set(1, breath, 1); at = [n.x, SEATS[s.pose.id].at[0][1] + 1.05, n.z - .5]; }
        else { const y = r ? .05 : groundY(n.x, n.z); n.bed.position.set(n.x, y, n.z); s.root.position.set(n.x, y + .14, n.z + .95); s.root.scale.setScalar(.88); b.position.y = .02 + hop; b.rotation.set(LEAN, 0, shake); b.scale.set(1, breath, 1); at = [n.x, y + 1.15, n.z - 1]; z3 = [n.x + .62, y + .75, n.z - .7, 1]; }
        n.marks.update(dt, clock);
      } else if (n.home && !r) { const h = n.home, y = groundY(h.x, h.z) + 3.1 + Math.min(2, h.data.lv) * .5; at = [h.x, y, h.z]; z3 = [h.x + 1, y + .1, h.z + .3, 1.5]; }
      const out = z3 && !(r && !n.s);
      n.zz.forEach((m, i) => { m.visible = !!out; if (!out) return; const w = r ? r.scene : scene; if (m.parent !== w) w.add(m); const t = (clock * .34 + i / 3) % 1; m.position.set(z3[0] + t * .5 + Math.sin(clock * 1.6 + i) * .08, z3[1] + t * 1.5, z3[2]); m.scale.setScalar((.5 + t * .75) * z3[3] * Math.min(1, (1 - t) * 4) * (wet ? .8 : 1)); m.rotation.z = Math.sin(clock + i * 2) * .25; });
      const p = at && project(...at), vis = p && p.ahead && p.x > -80 && p.x < innerWidth + 80 && p.y > -40 && p.y < innerHeight + 60; n.tag.style.visibility = vis ? '' : 'hidden'; if (vis) n.tag.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -100%)`;
    });
  }
  /* 그 집 주인이 자고 있으면 어느 방인지 ('' 1층). 안 자면 null */
  const asleep = (who) => { const n = naps[who]; if (!n || !n.home) return null; const b = bedOf(n.home); return b ? b.part : ''; };
  return { update, asleep, redress() { Object.values(naps).forEach(dress); }, get spots() { return Object.values(naps).filter((n) => n.s).map((n) => n.spot); }, get list() { return Object.values(naps); }, hurry() { since = WAIT + 1; look = 0; } };
}
