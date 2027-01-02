/* 열기구에서 섬 전체 내려다보기: 섬이 화면에 다 들어오는 카메라 자리를 재고, 둘러보기와 확대를 맡아요 */
import * as THREE from 'three';
const smooth = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* box(): 지금 보여 줄 땅 { l, r, n, s } (왼쪽, 오른쪽, 위, 아래) */
export function createAloft({ box }) {
  const eye = new THREE.Vector3(), look = new THREE.Vector3(), f = new THREE.Vector3(), r = new THREE.Vector3(1, 0, 0), u = new THREE.Vector3(), c = new THREE.Vector3(), from = new THREE.Vector3(), at = { x: 0, z: 0 };
  let q = 0, goal = 0, near = 1, nearGoal = 1, far = 100, pitch = .9, cx = 0, cz = 0, key = '', tan = .4, asp = 1;
  /* 네 귀퉁이가 모두 들어올 때까지 뒤로 물러나요 */
  function fit(aspect, fov) {
    const b = box(), k = [aspect.toFixed(3), fov, b.l, b.r].join(); if (k === key) return; key = k; asp = aspect; tan = Math.tan(fov * Math.PI / 360); pitch = aspect < .8 ? 1.12 : .92; f.set(0, -Math.sin(pitch), -Math.cos(pitch)); u.set(0, Math.cos(pitch), -Math.sin(pitch)); cx = (b.l + b.r) / 2; cz = (b.n + b.s) / 2;
    const pts = [[b.l, b.n], [b.r, b.n], [b.l, b.s], [b.r, b.s]]; let lo = 20, hi = 420;
    for (let i = 0; i < 24; i++) { const d = (lo + hi) / 2, ok = pts.every(([x, z]) => { c.set(x - cx, 0, z - cz); const w = d + c.dot(f); return w > 1 && Math.abs(c.x) / (w * tan * aspect) < .97 && Math.abs(c.dot(u)) / (w * tan) < (aspect < .8 ? .8 : .86); }); if (ok) hi = d; else lo = d; } far = hi;
  }
  return {
    get q() { return q; }, get on() { return q > .001; }, get full() { return q > .98; },
    start() { goal = 1; near = nearGoal = 1; at.x = at.z = 0; key = ''; }, down() { goal = 0; nearGoal = 1; at.x = at.z = 0; }, stop() { goal = q = 0; near = nearGoal = 1; at.x = at.z = 0; }, get falling() { return goal === 0; },
    /* 손가락이나 마우스로 끌면 둘러보고, 벌리거나 바퀴를 굴리면 가까이 봐요 */
    pan(dx, dy, h) { const k = far * near * tan * 2 / h; at.x = clamp(at.x - dx * k, -70, 70); at.z = clamp(at.z - dy * k / Math.sin(pitch), -40, 40); }, get near() { return nearGoal; }, set near(v) { nearGoal = clamp(v, .22, 1); if (nearGoal > .97) at.x = at.z = 0; },
    /* 땅에 있을 때의 카메라(wantEye, wantLook)에서 하늘까지 이어 줘요 */
    frame(dt, aspect, fov, wantEye, wantLook) {
      fit(aspect, fov); q = goal ? Math.min(1, q + dt / 5) : Math.max(0, q - dt / 3.2); near += (nearGoal - near) * Math.min(1, dt * 6); const s = smooth(q), ease = s * s * .35 + s * .65, d = far * near, gx = clamp(cx + at.x, box().l, box().r), gz = clamp(cz + at.z, box().n, box().s); look.x += (gx - look.x) * (q < .1 ? 1 : Math.min(1, dt * 8)); look.z += (gz - look.z) * (q < .1 ? 1 : Math.min(1, dt * 8)); look.y = 0;
      eye.copy(look).addScaledVector(f, -d); wantEye.lerp(eye, ease); wantLook.lerp(look, ease); return ease;
    },
    /* 열기구가 떠 있을 자리: 화면 한쪽 구석, 섬을 가리지 않는 곳 */
    spot(cam, ground, out) {
      const s = smooth(q), D = 4.6 / ((asp < .8 ? .2 : .27) * 2 * tan), nx = asp < .8 ? .04 : .74, ny = asp < .8 ? -.84 : -.78; from.copy(ground); out.copy(cam).addScaledVector(f, D).addScaledVector(r, nx * D * tan * asp).addScaledVector(u, ny * D * tan); const k = s * s * .35 + s * .65; return out.set(from.x + (out.x - from.x) * k, from.y + (out.y - from.y) * k, from.z + (out.z - from.z) * k);
    },
    get tilt() { return -pitch * smooth(q); }, get span() { return box().r - box().l; }
  };
}
