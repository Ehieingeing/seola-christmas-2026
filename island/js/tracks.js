/* 땅에 남은 발자국: 길을 따라 하나씩 찍혀요. 도둑의 발자국(신발)과 너구리 발자국(발바닥)에 써요 */
import * as THREE from 'three';

const MAX = 90, geo = new THREE.PlaneGeometry(.34, .44); geo.rotateX(-Math.PI / 2);
const shoe = (g) => { g.beginPath(); g.ellipse(32, 22, 14, 19, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(32, 54, 10, 9, 0, 0, 7); g.fill(); };
const paw = (g) => { g.beginPath(); g.ellipse(32, 46, 15, 14, 0, 0, 7); g.fill(); [[13, 27, -.4], [25, 15, -.15], [39, 15, .15], [51, 27, .4]].forEach(([x, y, a]) => { g.beginPath(); g.ellipse(x, y, 6, 9, a, 0, 7); g.fill(); }); };

export function createTracks(scene, { kind = 'shoe', color = '#6A4A34', groundY }) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 72; const g = c.getContext('2d'); g.fillStyle = '#fff'; (kind === 'paw' ? paw : shoe)(g); const t = new THREE.CanvasTexture(c);
  const mat = new THREE.MeshBasicMaterial({ map: t, color, transparent: true, opacity: .62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), mesh = new THREE.InstancedMesh(geo, mat, MAX), o = new THREE.Object3D(); mesh.frustumCulled = false; mesh.count = 0; mesh.renderOrder = 1; mesh.visible = false; scene.add(mesh);
  let want = [], n = 0, wait = 0;
  return {
    /* path: 꺾이는 점들. 첫 점부터 마지막 점까지 걸어간 것처럼 찍혀요 */
    lay(path, quick) {
      want = []; n = 0; wait = 0; mesh.count = 0; let side = 1, left = .3;
      for (let i = 1; i < path.length; i++) { const a = path[i - 1], b = path[i], d = Math.hypot(b.x - a.x, b.z - a.z); if (d < .01) continue; const ux = (b.x - a.x) / d, uz = (b.z - a.z) / d; for (; left < d; left += .62) { want.push([a.x + ux * left - uz * side * .15, a.z + uz * left + ux * side * .15, Math.atan2(-ux, -uz)]); side = -side; } left -= d; }
      if (want.length > MAX) { const k = want.length / MAX; want = Array.from({ length: MAX }, (_, i) => want[Math.floor(i * k)]); } mesh.visible = want.length > 0; if (quick) while (n < want.length) step();
    },
    clear() { want = []; n = 0; mesh.count = 0; mesh.visible = false; },
    update(dt) { if (n >= want.length) return; wait -= dt; while (wait <= 0 && n < want.length) { step(); wait += .045; } }
  };
  function step() { const [x, z, a] = want[n]; o.position.set(x, groundY(x, z) + .035, z); o.rotation.set(0, a, 0); o.scale.setScalar(1); o.updateMatrix(); mesh.setMatrixAt(n, o.matrix); n++; mesh.count = n; mesh.instanceMatrix.needsUpdate = true; }
}
/* 발자국이 이어질 자리 고르기: 넓게 퍼지고, 걸어서 갈 수 있는 곳으로. seed가 같으면 늘 같은 자리예요 */
export function pickStops({ land, fits, route, roll, seed, from, n, min = 7, max = 17 }) {
  const all = ['forest', 'meadow', 'bug'].flatMap((z) => land.wild[z]), out = []; let at = from;
  for (let i = 0; i < n; i++) {
    const near = all.filter((p) => { const d = Math.hypot(p.x - at.x, p.z - at.z); return d > min && d < max && fits(p.x, p.z) && out.every((q) => Math.hypot(q.x - p.x, q.z - p.z) > 5); }), start = Math.floor(roll(seed * 7 + i * 131) * near.length); let got = null;
    for (let k = 0; k < near.length && k < 9 && !got; k++) { const p = near[(start + k * 3) % near.length], way = route(at.x, at.z, p.x, p.z), end = way[way.length - 1]; if (end && Math.hypot(end.x - p.x, end.z - p.z) < .9) got = { x: p.x, z: p.z, way: [{ x: at.x, z: at.z }, ...way] }; }
    if (!got) break; out.push(got); at = got;
  }
  return out;
}
