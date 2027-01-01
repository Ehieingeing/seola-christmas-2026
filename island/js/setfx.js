/* 세트 가구를 한 방에 다 모으면 나타나는 특별한 효과: 별빛 방, 얼음 궁전, 숲속 카페, 바닷속 방, 여름밤 숲 */
import * as THREE from 'three';
import { Snowfall } from '../../js/actors.js';

const TAU = Math.PI * 2, still = matchMedia('(prefers-reduced-motion: reduce)').matches, few = matchMedia('(pointer: coarse)').matches, rnd = (a, b) => a + Math.random() * (b - a);
const basic = (o) => { const m = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, ...o }); m.defines = { NO_BEND: '' }; return m; };
const picture = (draw) => { const c = document.createElement('canvas'); c.width = c.height = 64; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const star = () => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .48 : 1; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return new THREE.ShapeGeometry(s); };
/* 종이 스티커처럼 가장자리가 진한 별 */
const sticker = () => picture((q) => { q.translate(32, 33); q.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 12.5 : 26; q.lineTo(Math.cos(a) * r, Math.sin(a) * r); } q.closePath(); q.lineJoin = 'round'; q.lineWidth = 9; q.strokeStyle = '#FFFFFF'; q.stroke(); q.lineWidth = 3; q.strokeStyle = '#B98A4A'; q.stroke(); q.fillStyle = '#FFD34D'; q.fill(); });
const leaf = () => { const s = new THREE.Shape(); s.moveTo(0, -1); s.quadraticCurveTo(.75, -.2, 0, 1); s.quadraticCurveTo(-.75, -.2, 0, -1); return new THREE.ShapeGeometry(s, 5); };
/* 위로 갈수록, 끝으로 갈수록 옅어지는 빛 한 폭 */
function veil(w, h, n, alpha, color) {
  const g = new THREE.PlaneGeometry(w, h, n, 1), p = g.attributes.position, c = new Float32Array(p.count * 4), q = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / w + .5, y = p.getY(i) / h + .5; q.set(color(x)); c.set([q.r, q.g, q.b, alpha(x, y)], i * 4); } g.setAttribute('color', new THREE.BufferAttribute(c, 4)); return g;
}
/* 세트를 다 모은 방의 조명: [빛깔, 섞는 정도, 밝기] */
export const MOOD = { star: ['#7F8BFF', .42, .72], ice: ['#A9DCFF', .4, .86], cafe: ['#FFE0A0', .35, 1], sea: ['#7FD4FF', .42, .84], bug: ['#7FB6A0', .42, .66] };
/* 작은 종이 조각 여러 장을 한꺼번에 움직여요 */
function swarm(group, geo, mat, n, seed, step, tint) {
  const count = Math.round(n * (few ? .65 : 1)), m = new THREE.InstancedMesh(geo, mat, count), o = new THREE.Object3D(), list = Array.from({ length: count }, (_, i) => seed(i)); m.frustumCulled = false; m.renderOrder = 7;
  if (tint) list.forEach((_, i) => m.setColorAt(i, new THREE.Color(tint[i % tint.length]))); group.add(m);
  return (dt, t) => { list.forEach((s, i) => { o.rotation.set(0, 0, 0); step(o, s, t, dt); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; };
}
const MAKE = {
  star(g, w, d) {
    const drift = swarm(g, new THREE.PlaneGeometry(1, 1), basic({ map: sticker(), alphaTest: .3 }), 30, () => ({ x: rnd(-w / 2, w / 2) * .94, y: rnd(1, 3.05), z: rnd(-d / 2 + .3, d / 2 - 1.2), r: rnd(.14, .34), p: rnd(0, TAU), v: rnd(.25, .6) }), (o, s, t) => { o.position.set(s.x + Math.sin(t * s.v + s.p) * .28, s.y + Math.sin(t * s.v * .8 + s.p * 2) * .16, s.z); o.rotation.z = Math.sin(t * s.v + s.p) * .5; o.scale.setScalar(s.r * (.8 + .2 * Math.sin(t * 2.4 + s.p * 3))); }, ['#FFFFFF', '#FFF1D0', '#FFD3E2', '#D5E6FF']);
    const c = new THREE.Group(), tail = new THREE.Mesh(veil(2.3, .16, 10, (x) => (1 - x) ** 1.3, () => '#FFD86B'), basic({ vertexColors: true })), head = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), basic({ map: sticker() })); tail.position.x = 1.15; head.scale.setScalar(.46); head.position.z = .03; c.rotation.z = .3; c.add(tail, head); g.add(c); let at = 1.5;
    return (dt, t) => { drift(dt, t); at -= dt; const q = -at / 1.3; c.visible = q > 0 && q < 1; if (q >= 1) at = rnd(2.5, 5.5); if (c.visible) { const k = Math.sin(q * Math.PI); c.position.set((.48 - q * .95) * w, 2.95 - q * .95, -d / 2 + .3); tail.material.opacity = k; head.material.opacity = k; head.rotation.z = t * 5; } };
  },
  ice(g, w, d) {
    const snow = new Snowfall(g, few ? 70 : 120), a = snow.geo.attributes.position; snow.box = [w * .96, 3.3, d * .92]; snow.mesh.material.size = .1; for (let i = 0; i < a.count; i++) a.setXYZ(i, rnd(-.48, .48) * w, rnd(0, 3.3), rnd(-.46, .46) * d);
    const N = 44, band = [['#2FD69A', '#35B7F0', 1.5, 2.25], ['#5C8BFF', '#B77BFF', 1.1, 2.62]].map(([c1, c2, h, y], i) => { const A = new THREE.Color(c1), B = new THREE.Color(c2), m = new THREE.Mesh(veil(w * .94, h, N, (x, yy) => (yy < .5 ? .6 : 0) * Math.sin(x * Math.PI) ** .6, (x) => A.clone().lerp(B, x)), basic({ vertexColors: true })); m.position.set(0, y, -d / 2 + .2 + i * .1); m.renderOrder = 6; m.frustumCulled = false; g.add(m); return { m, h, i, x: Float32Array.from(m.geometry.attributes.position.array) }; });
    return (dt, t) => { snow.update(dt, t, { x: 0, z: 0 }); band.forEach(({ m, h, i, x }) => { const p = m.geometry.attributes.position; for (let j = 0; j < p.count; j++) { const px = x[j * 3], wave = Math.sin(px * 1.15 + t * .55 + i * 2) * .17 + Math.sin(px * 2.6 - t * .8) * .07; p.setY(j, x[j * 3 + 1] * (1 + .18 * Math.sin(px * 1.9 + t * .9 + i)) + wave); } p.needsUpdate = true; m.material.opacity = .78 + .2 * Math.sin(t * .7 + i * 2); }); };
  },
  cafe(g, w, d) {
    const beam = [-.36, -.02, .33].map((x, i) => { const m = new THREE.Mesh(veil(1.15, 4.4, 8, (q, y) => Math.sin(q * Math.PI) * (.12 + y * .88) * .3, () => '#FFE3A1'), basic({ vertexColors: true, blending: THREE.AdditiveBlending })); m.position.set(x * w + .7, 1.55, -d / 2 + 1.15 + i * .2); m.rotation.z = .5; m.renderOrder = 6; g.add(m); return m; });
    const fall = swarm(g, leaf(), basic({ color: '#FFFFFF' }), 22, () => ({ x: rnd(-.48, .48) * w, y: rnd(0, 3.3), z: rnd(-d / 2 + .4, d / 2 - .9), r: rnd(.085, .15), p: rnd(0, TAU), v: rnd(.24, .42) }), (o, s, t, dt) => { s.y -= s.v * dt; if (s.y < .03) { s.y = 3.3; s.x = rnd(-.48, .48) * w; } const q = Math.sin(t * 1.3 + s.p); o.position.set(s.x + q * .3, s.y, s.z); o.rotation.set(Math.sin(t * 1.7 + s.p) * .9, t * .8 + s.p, q * .9); o.scale.set(s.r, s.r * 1.25, s.r); }, ['#8CC152', '#B7D96A', '#F2B84B', '#6FA84A', '#E8925A']);
    const dust = swarm(g, star(), basic({ color: '#FFF3CC', opacity: .7 }), 20, () => ({ x: rnd(-.45, .45) * w, y: rnd(.4, 2.8), z: rnd(-d / 2 + .4, 0), p: rnd(0, TAU) }), (o, s, t) => { o.position.set(s.x + Math.sin(t * .3 + s.p) * .3, s.y + Math.sin(t * .4 + s.p * 2) * .2, s.z); o.scale.setScalar(.02 + .014 * Math.sin(t * 1.6 + s.p)); });
    return (dt, t) => { fall(dt, t); dust(dt, t); beam.forEach((m, i) => { m.material.opacity = .8 + .2 * Math.sin(t * .5 + i * 2); }); };
  },
  sea(g, w, d) {
    const map = picture((q) => { q.fillStyle = 'rgba(210,240,255,.28)'; q.beginPath(); q.arc(32, 32, 27, 0, 7); q.fill(); q.strokeStyle = 'rgba(255,255,255,.95)'; q.lineWidth = 4; q.stroke(); q.lineCap = 'round'; q.lineWidth = 6; q.beginPath(); q.arc(32, 32, 17, 3.5, 4.4); q.stroke(); });
    const up = swarm(g, new THREE.PlaneGeometry(1, 1), basic({ map }), 40, (i) => ({ k: i % 6, r: rnd(.11, .32), y: rnd(0, 3.3), p: rnd(0, TAU), v: rnd(.45, .85) }), (o, s, t, dt) => { s.y += s.v * dt; if (s.y > 3.35) { s.y = .02; s.p = rnd(0, TAU); } const x = (s.k / 5 - .5) * .88 * w, z = s.k % 2 ? -d / 2 + .7 : d * .12; o.position.set(x + Math.sin(t * 1.6 + s.p) * .16 + Math.sin(s.p) * .34, s.y, z + Math.cos(s.p) * .3); o.scale.setScalar(s.r * Math.min(1, s.y * 3 + .2) * (s.y > 3.1 ? (3.35 - s.y) * 4 : 1)); });
    /* 벽에 물빛을 한 겹 비추고, 그 위로 물결이 지나가요 */
    const deep = new THREE.Mesh(veil(w * .985, 3.1, 1, (x, y) => (y > .5 ? .2 : .5), () => '#2F9BD8'), basic({ vertexColors: true })); deep.position.set(0, 1.58, -d / 2 + .1); g.add(deep);
    const N = 30, light = [0, 1, 2].map((i) => { const m = new THREE.Mesh(veil(w * .9, .2, N, (x, y) => .6 * Math.sin(x * Math.PI) * (y > .5 ? 1 : .1), () => '#DDF8FF'), basic({ vertexColors: true })); m.position.set(0, 1.35 + i * .62, -d / 2 + .16); m.frustumCulled = false; g.add(m); return { m, i, x: Float32Array.from(m.geometry.attributes.position.array) }; });
    return (dt, t) => { up(dt, t); light.forEach(({ m, i, x }) => { const p = m.geometry.attributes.position; for (let j = 0; j < p.count; j++) p.setY(j, x[j * 3 + 1] + Math.sin(x[j * 3] * 2.1 + t * (.9 + i * .2) + i * 2) * .1); p.needsUpdate = true; m.material.opacity = .55 + .3 * Math.sin(t * .9 + i * 1.7); }); };
  },
  bug(g, w, d) {
    const map = picture((q) => { const r = q.createRadialGradient(32, 32, 1, 32, 32, 31); r.addColorStop(0, '#FFFFF0'); r.addColorStop(.2, '#F4FF9A'); r.addColorStop(.5, 'rgba(190,240,90,.38)'); r.addColorStop(1, 'rgba(160,230,80,0)'); q.fillStyle = r; q.fillRect(0, 0, 64, 64); });
    const fly = swarm(g, new THREE.PlaneGeometry(1, 1), basic({ map }), 36, () => ({ x: rnd(-.46, .46) * w, y: rnd(.4, 2.8), z: rnd(-d / 2 + .4, d / 2 - .9), r: rnd(.26, .48), p: rnd(0, TAU), v: rnd(.35, .8) }), (o, s, t) => { o.position.set(s.x + Math.sin(t * s.v + s.p) * .6, s.y + Math.sin(t * s.v * 1.4 + s.p * 2) * .3, s.z + Math.cos(t * s.v * .8 + s.p) * .25); o.scale.setScalar(s.r * Math.max(.06, Math.sin(t * s.v * 2.1 + s.p * 3)) ** .6); });
    return fly;
  }
};
export function createSetFx(scene) {
  let key = '', group = null, run = [];
  const drop = () => { if (!group) return; scene.remove(group); group.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } if (o.isInstancedMesh) o.dispose(); }); group = null; run = []; };
  return {
    /* 지금 방에 갖춘 세트. 두 세트까지 함께 보여줘요 */
    set(list, w, d) { const next = list.length ? [list.slice(0, 2), w, d].join() : ''; if (next === key) return; key = next; drop(); if (!next) return; group = new THREE.Group(); scene.add(group); run = list.slice(0, 2).map((s) => MAKE[s](group, w, d)); run.forEach((f) => f(0, 1)); },
    update(dt, clock) { if (still && run.length) return; run.forEach((f) => f(dt, clock)); }
  };
}
