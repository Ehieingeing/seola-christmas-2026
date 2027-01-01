/* 수조에 먹이 주기: 먹이 둘레로 가까운 물고기들이 모여들었다가, 다 먹으면 하트를 띄우고 제자리로 돌아가요.
   aquakit.js의 수조마다 하나씩 만들고, 누르는 일은 watch.js가 맡아요 */
import * as THREE from 'three';
import { ITEMS } from './data.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, frac = (v) => v - Math.floor(v), smooth = (t) => t * t * (3 - 2 * t);
const FEAST = 6.4, CROWD = 15, PELLETS = 26, HEARTS = 7, LAST = FEAST + 1.6;
const one = new THREE.Matrix4(), MATS = {}, paper = (color) => { if (!MATS[color]) { MATS[color] = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }); MATS[color].defines = { NO_FADE: '' }; } return MATS[color]; };
function heart() { const s = new THREE.Shape(); s.moveTo(0, -.15); s.bezierCurveTo(-.3, .06, -.17, .26, 0, .1); s.bezierCurveTo(.17, .26, .3, .06, 0, -.15); return new THREE.ShapeGeometry(s, 6); }

/* fish: 수조의 물고기들 { m 그림, id, s 크기, low 바닥에 사는지 } · keep(물건): 물속에 넣기 */
export function createFeeding(fish, keep) {
  let meal = null, pellets = null, hearts = null;
  const many = (geo, color, n) => { const q = new THREE.InstancedMesh(geo, paper(color), n); q.count = 0; q.frustumCulled = false; q.renderOrder = 5; return keep(q); };
  const lay = (mesh, list) => { mesh.count = list.length; list.forEach(([x, y, z, s], i) => { one.makeScale(s, s, s); one.setPosition(x, y, z); mesh.setMatrixAt(i, one); }); mesh.instanceMatrix.needsUpdate = true; };
  return {
    /* at = { x, y, z 먹이 자리, lo, hi 물 바닥과 물 위, eye 보는 눈, round 둥근 수조인지, kind 그 물의 물고기만 }. 몇 마리가 오는지 돌려줘요 */
    feed(at) {
      const kin = {}, gap = (f) => Math.hypot(f.m.position.x - at.x, f.m.position.y - at.y), list = fish.filter((f) => !f.low && f.s < 3 && (!at.kind || ITEMS[f.id].kind === at.kind) && gap(f) < 13).sort((p, q) => gap(p) - gap(q)).filter((f) => (kin[f.id] = (kin[f.id] || 0) + 1) < 6).slice(0, CROWD).sort((p, q) => p.s - q.s);      /* 한 가지만 몰려오지 않게 다섯 마리까지 */
      let area = .12; meal = { ...at, t: 0, list }; list.forEach((f, k) => { const a = k * 2.4 + at.x, r = .28 + Math.sqrt(area) * .62; area += f.s * f.s; f.to = { meal, x: Math.cos(a) * r * 1.25, y: Math.sin(a) * r * .74, z: k * .035 }; }); return list.length;
    },
    /* 떨어지는 먹이와 하트 */
    serve(dt, clock) {
      if (!meal) return; const m = meal; m.t += dt; if (!pellets) { pellets = many(new THREE.CylinderGeometry(.055, .055, .03, 7).rotateX(Math.PI / 2), '#F0A95E', PELLETS); hearts = many(heart(), '#F58FB0', HEARTS); }
      const crumbs = []; for (let i = 0; i < PELLETS; i++) { const t = m.t - frac(i * .37) * .5; if (t < 0 || t > 1.6 + frac(i * .618) * (FEAST - 2)) continue; const a = i * 2.4, r = Math.sqrt(i / PELLETS) * .85; crumbs.push([m.x + Math.cos(a) * r + Math.sin(clock * 1.7 + i) * .06, clamp(m.y + 1 - Math.min(t * 1.1, .55) - t * .13 + Math.sin(a) * r * .5, m.lo + .05, m.hi - .1), m.z + .3 + (i % 3) * .05, 1]); }
      const love = []; m.list.slice(0, HEARTS).forEach((f, i) => { const t = m.t - FEAST + 1.3 - i * .17, p = f.m.position; if (t > 0 && t < 1.5) love.push([p.x + Math.sin(t * 4 + i) * .07, p.y + f.s * .8 + t * .5, p.z + .1, Math.min(1, t * 5) * Math.min(1, (1.5 - t) * 3)]); });
      lay(pellets, crumbs); lay(hearts, love); if (m.t > LAST) { meal = null; lay(pellets, []); lay(hearts, []); }
    },
    /* 제자리에서 헤엄치던 물고기를 먹이 쪽으로 옮겨요. was: 조금 전의 x */
    roam(f, dt, clock, was) {
      const p = f.m.position, to = f.to, m = to && to.meal, hungry = m && m === meal && m.t < FEAST, plain = f.m.scale.x / f.s; if (!hungry && !f.go) { f.to = null; f.face = plain; return; }
      if (hungry) {
        /* 층마다 앞뒤로 떨어져 있어도 화면에서는 한곳에 모인 것처럼 보이게, 눈과 먹이를 잇는 줄 위로 가요 */
        const z = m.round ? m.z + to.z : p.z, k = m.eye && !m.round ? (z - m.eye.z) / (m.z - m.eye.z) : 1, e = m.eye || m, bite = Math.sin(clock * 2.6 + f.ph * 3) * .1;
        const x = e.x + (m.x - e.x) * k + (to.x + bite) * k, y = clamp(e.y + (m.y - e.y) * k + to.y * k - .42 * f.s, m.lo + .05, m.hi - f.s * .9), q = f.aim && f.go > .03 ? Math.min(1, dt * 2.5) : 1, a = f.aim = f.aim || { x, y, z }; a.x = mix(a.x, x, q); a.y = mix(a.y, y, q); a.z = mix(a.z, z, q); a.at = m.x;
      }
      const a = f.aim, far = Math.hypot(a.x - p.x, a.y - p.y); f.go = clamp(f.go + dt * (hungry ? clamp(4.2 / (far + 1.5), .5, 1.4) : -.5), 0, 1); const e = smooth(f.go); p.x = mix(p.x, a.x, e); p.y = mix(p.y, a.y, e); p.z = mix(p.z, a.z, e);
      /* 가는 쪽을 보고, 다 왔으면 먹이를 봐요 (그림은 모두 왼쪽을 보고 있어요) */
      const v = (p.x - was) / (dt || 1), side = Math.abs(v) > .3 ? -Math.sign(v) : hungry ? -Math.sign(a.at - p.x) || 1 : Math.sign(plain); f.face += clamp(side - f.face, -dt * 5, dt * 5); f.m.scale.x = f.s * (Math.abs(f.face) < .14 ? .14 : f.face);
      if (!f.go) f.aim = f.to = null;
    }
  };
}
