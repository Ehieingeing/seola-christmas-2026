/* 캐릭터에 잠깐 붙는 장난 자국: 꿀밤 혹과 빙글빙글 별, 얼굴 낙서, 수면 안대, 덮어 준 이불. 원래 그림은 고치지 않고 그 위에 종이를 덧붙여요 */
import * as THREE from 'three';

/* 그림마다 얼굴 자리가 달라요 (원래 그림의 크기와 그 안의 자리) */
const FACE = {
  seola: { w: 480, h: 580, eyes: [[175, 240], [315, 234]], r: 33, cheek: [[128, 294], [368, 280]], brow: [242, 142], stache: [243, 322], nose: [243, 274], top: [262, 92], lift: 36 },
  puppy: { w: 392, h: 557, eyes: [[128, 222], [264, 212]], r: 30, cheek: [[122, 268], [284, 256]], brow: [196, 146], stache: [203, 296], nose: [200, 247], top: [214, 106], lift: 34 },
  bird: { w: 442, h: 480, eyes: [[108, 180], [237, 165]], r: 54, cheek: [[78, 300], [272, 296]], brow: [166, 88], stache: [186, 312], nose: [186, 248], top: [176, 56], lift: 32 }
};
export const DOODLES = { stache: '콧수염', swirl: '빙글빙글 볼', whisker: '고양이 수염', heart: '하트', brows: '진한 눈썹' };
const INK = '#2E241E', PEN = '#33509E', SNOW = '#FFFDF6', plane = new THREE.PlaneGeometry(1, 1), cache = {};
const make = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round'; draw(g, w, h); return c; };
const material = (key, c) => { if (!cache[key]) { const t = new THREE.CanvasTexture(c()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; cache[key] = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide }); cache[key].defines = { NO_FADE: '' }; } return cache[key]; };
const path = (g, d, w, color) => { g.strokeStyle = color; g.lineWidth = w; g.stroke(new Path2D(d)); };

/* 펜으로 그린 낙서 */
export function doodle(g, f, id) {
  const pen = (d, w = 9) => { path(g, d, w + 5, 'rgba(255,253,246,.75)'); path(g, d, w, PEN); };
  if (id === 'stache') { const [x, y] = f.stache, d = `M${x} ${y - 6} Q${x - 26} ${y - 24} ${x - 52} ${y - 2} Q${x - 68} ${y + 10} ${x - 84} ${y - 10} Q${x - 80} ${y + 28} ${x - 48} ${y + 24} Q${x - 16} ${y + 22} ${x} ${y + 4} Q${x + 16} ${y + 22} ${x + 48} ${y + 24} Q${x + 80} ${y + 28} ${x + 84} ${y - 10} Q${x + 68} ${y + 10} ${x + 52} ${y - 2} Q${x + 26} ${y - 24} ${x} ${y - 6}Z`; g.fillStyle = PEN; g.fill(new Path2D(d)); pen(d, 5); g.fill(new Path2D(d)); }
  if (id === 'swirl') f.cheek.forEach(([x, y], q) => { let d = ''; for (let i = 0; i <= 44; i++) { const a = i / 44 * 15 * (q ? -1 : 1), r = 3 + i / 44 * 29; d += `${i ? 'L' : 'M'}${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)} `; } pen(d, 7); });
  if (id === 'whisker') { f.cheek.forEach(([x, y], q) => [-1, 0, 1].forEach((n) => { const s = q ? 1 : -1; pen(`M${x - s * 26} ${y + n * 12} Q${x + s * 8} ${y + n * 17 - 4} ${x + s * 42} ${y + n * 25}`, 7); })); const [x, y] = f.nose; g.fillStyle = PEN; g.beginPath(); g.ellipse(x, y, 15, 11, 0, 0, 7); g.fill(); }
  if (id === 'heart') { const [x, y] = f.brow, d = `M${x} ${y + 30} Q${x - 46} ${y} ${x - 32} ${y - 22} Q${x - 14} ${y - 38} ${x} ${y - 14} Q${x + 14} ${y - 38} ${x + 32} ${y - 22} Q${x + 46} ${y} ${x} ${y + 30}Z`; g.fillStyle = '#F58FB0'; g.fill(new Path2D(d)); pen(d, 7); }
  if (id === 'brows') f.eyes.forEach(([x, y], q) => { const s = q ? 1 : -1, t = y - f.r - 26; pen(`M${x - s * 36} ${t + 12} Q${x} ${t - 22} ${x + s * 44} ${t + 2}`, 24); });
}
/* 수면 안대: 두 눈을 덮는 잠옷 천 */
function mask(g, f) {
  const [[ax, ay], [bx, by]] = f.eyes, r = f.r + 13, a = Math.atan2(by - ay, bx - ax), cx = (ax + bx) / 2, cy = (ay + by) / 2, half = Math.hypot(bx - ax, by - ay) / 2; g.save(); g.translate(cx, cy); g.rotate(a);
  path(g, `M${-half - r} 0 L${-half - r - 52} -10 M${half + r} 0 L${half + r + 52} -12`, 13, INK); path(g, `M${-half - r} 0 L${-half - r - 52} -10 M${half + r} 0 L${half + r + 52} -12`, 6, '#8FA6DC');
  const d = new Path2D(`M${-half} ${-r} Q0 ${-r * .66} ${half} ${-r} Q${half + r} ${-r} ${half + r} 0 Q${half + r} ${r} ${half} ${r} Q${half * .4} ${r * 1.05} 0 ${r * .36} Q${-half * .4} ${r * 1.05} ${-half} ${r} Q${-half - r} ${r} ${-half - r} 0 Q${-half - r} ${-r} ${-half} ${-r}Z`);
  g.strokeStyle = SNOW; g.lineWidth = 20; g.stroke(d); g.fillStyle = '#7E97D6'; g.fill(d); g.save(); g.clip(d); g.fillStyle = 'rgba(255,255,255,.35)'; for (let x = -half - r; x < half + r; x += 26) for (let y = -r; y < r; y += 26) { g.beginPath(); g.arc(x + (Math.round(y / 26) % 2 ? 13 : 0), y, 4, 0, 7); g.fill(); } g.restore(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(d);
  [-half, half].forEach((x) => { const q = r * .5; path(g, `M${x - q} 0 Q${x} ${q} ${x + q} 0`, 7, INK); [-.7, 0, .7].forEach((k) => path(g, `M${x + k * q} ${q * (.5 - Math.abs(k) * .3)} L${x + k * q * 1.25} ${q * (.95 - Math.abs(k) * .3)}`, 5, INK)); }); g.restore();
}
/* 혹: 볼록한 분홍 혹에 반창고 */
const bump = () => make(160, 130, (g) => { const d = new Path2D('M14 122 Q20 76 46 66 Q48 18 82 16 Q116 18 118 62 Q144 74 148 122Z'); g.strokeStyle = SNOW; g.lineWidth = 16; g.stroke(d); g.fillStyle = '#F6A3AE'; g.fill(d); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(66, 38, 11, 7, -.6, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(new Path2D('M14 122 Q20 76 46 66 Q48 18 82 16 Q116 18 118 62 Q144 74 148 122')); g.save(); g.translate(92, 72); [.7, -.75].forEach((a) => { g.save(); g.rotate(a); g.beginPath(); g.roundRect(-32, -10, 64, 20, 9); g.fillStyle = '#F3D3A0'; g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); g.restore(); }); g.restore(); });
const star = () => make(64, 64, (g) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.571 + i * .6283, r = i % 2 ? 11 : 25; g[i ? 'lineTo' : 'moveTo'](32 + Math.cos(a) * r, 33 + Math.sin(a) * r); } g.closePath(); g.strokeStyle = SNOW; g.lineWidth = 11; g.stroke(); g.fillStyle = '#FFD23F'; g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); });
/* 조각 이불: 위쪽은 한 번 접혀 있어요 */
const quilt = () => make(360, 300, (g, w, h) => {
  const d = new Path2D(); d.roundRect(14, 14, w - 28, h - 28, 26); g.strokeStyle = SNOW; g.lineWidth = 18; g.stroke(d); g.save(); g.clip(d); const C = ['#F2B5A0', '#FBE3B0', '#A9CFAE', '#A9C6E8', '#E3B7D6', '#F7D08A'];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const x = 14 + i * 67, y = 44 + j * 64; g.fillStyle = C[(i * 2 + j * 3) % 6]; g.fillRect(x, y, 67, 64); g.fillStyle = 'rgba(255,255,255,.6)'; if ((i + j) % 3 === 0) for (let n = 0; n < 9; n++) { g.beginPath(); g.arc(x + 14 + n % 3 * 20, y + 13 + Math.floor(n / 3) * 19, 3.6, 0, 7); g.fill(); } if ((i + j) % 3 === 1) for (let n = 0; n < 3; n++) g.fillRect(x, y + 12 + n * 18, 67, 5); }
  g.setLineDash([9, 8]); g.strokeStyle = 'rgba(90,60,40,.45)'; g.lineWidth = 3; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(14 + i * 67, 0); g.lineTo(14 + i * 67, h); g.stroke(); } for (let j = 1; j < 4; j++) { g.beginPath(); g.moveTo(0, 44 + j * 64); g.lineTo(w, 44 + j * 64); g.stroke(); } g.setLineDash([]);
  g.fillStyle = '#FFF8EA'; g.fillRect(0, 0, w, 62); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 62); g.lineTo(w, 62); g.stroke(); g.restore(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(d);
});

/* 캐릭터 하나에 붙는 자국들. set({ bumps, draw, mask, tuck }) · whack(): 혹이 생기고 별이 돌아요 */
export function createMarks(sticker) {
  const f = FACE[sticker.id] || FACE.seola, H = sticker.info.height, W = H * f.w / f.h, u = H / f.h, at = (x, y) => [(x / f.w - .5) * W, H * (1 - y / f.h) - H * .025], parts = {}, stars = []; let now = {}, spin = 0, pop = 0;
  const sheet = (key, draw) => material(key, () => make(f.w, f.h, draw));
  const put = (key, mat, x, y, w, h, z) => { const m = new THREE.Mesh(plane, mat); m.scale.set(w, h, 1); m.position.set(x, y, z); m.renderOrder = 3; m.frustumCulled = false; sticker.body.add(m); parts[key] = m; return m; }, off = (key) => { if (parts[key]) { parts[key].removeFromParent(); delete parts[key]; } };
  const over = (key, mat, z) => put(key, mat, 0, H / 2 - H * .025, W, H, z);
  function set(o) {
    const q = { ...now, ...o };
    if (q.draw !== now.draw) { off('draw'); if (q.draw && Object.hasOwn(DOODLES, q.draw)) over('draw', sheet(`${sticker.id}-${q.draw}`, (g) => doodle(g, f, q.draw)), .0715); }
    if (!!q.mask !== !!now.mask) { off('mask'); if (q.mask) over('mask', sheet(`${sticker.id}-mask`, (g) => mask(g, f)), .0725); }
    if (!!q.tuck !== !!now.tuck) { off('tuck'); if (q.tuck) put('tuck', material('quilt', quilt), 0, H * .2, W * 1.16, H * .62, .079); }
    if ((q.bumps || 0) !== (now.bumps || 0)) { [0, 1, 2].forEach((i) => off(`b${i}`)); const [x, y] = at(...f.top); for (let i = 0; i < (q.bumps || 0); i++) { const s = (1 - i * .24) * H * .2; put(`b${i}`, material('bump', bump), x + (i % 2 ? .05 : 0) * H, y + H * (.045 + i * .088), s * 1.23, s, .066 + (2 - i) * .001); } }
    now = q;
  }
  function whack(sec = 6) { pop = 1; spin = sec; if (!stars.length) for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(plane, material('star', star)); m.scale.setScalar(H * .13); m.renderOrder = 3; m.frustumCulled = false; sticker.body.add(m); stars.push(m); } }
  function update(dt, clock) {
    if (pop > 0) { pop = Math.max(0, pop - dt * 3); const s = 1 + Math.sin(pop * 9) * pop * .5; Object.entries(parts).forEach(([k, m]) => { if (/^b\d/.test(k)) { m.base = m.base || [m.scale.x, m.scale.y]; m.scale.set(m.base[0] * s, m.base[1] / Math.max(.6, s), 1); } }); }
    if (!stars.length) return; spin -= dt; const [x, y] = at(...f.top), top = y + H * (.14 + (now.bumps || 0) * .07);
    stars.forEach((m, i) => { const a = clock * 4.2 + i * 1.571; m.visible = spin > 0; m.position.set(x + Math.cos(a) * W * .36, top + Math.sin(a) * .09, .05 + Math.sin(a) * .2); m.rotation.z = Math.sin(clock * 3 + i) * .4; }); if (spin <= 0) { stars.forEach((m) => m.removeFromParent()); stars.length = 0; }
  }
  return { set, whack, update, get state() { return now; }, clear() { set({ bumps: 0, draw: '', mask: false, tuck: false }); stars.forEach((m) => m.removeFromParent()); stars.length = 0; spin = 0; } };
}
/* 창에 보여 주는 작은 그림: 얼굴에 낙서한 모습 */
export function facePicture(who, src, id, size = 120, extra) {
  const f = FACE[who], c = make(f.w, f.h, () => {}), g = c.getContext('2d'), i = new Image(); c.style.height = `${size}px`; c.style.width = 'auto'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', id ? DOODLES[id] : ''); i.onload = () => { g.drawImage(i, 0, 0, f.w, f.h); if (id) doodle(g, f, id); if (extra) extra(g, f); }; i.src = src; return c;
}
