/* 순무 장수의 손수레와 시세판, 두더지 두둑의 그림 (하는 일은 turnip.js) */
import * as THREE from 'three';
import { Kit, rect, circle, canvas, textPlane } from '../../js/paper.js';
import { PAPER } from '../../js/config.js';
import { blob, poly, line, fillInk, face, stickerOf } from '../../js/villagers.js';
import { state } from './land.js';

/* 곰실 상점 왼쪽. 앞이 트여 있고, 뒤에 가려지는 것(우체통, 게시판, 문)이 없는 자리예요 */
const X = -10.7, Z = .4, BIG = 1.22, SNOW = '#FFFDF6', PLUM = '#C77BB0', C = { bucket: 'crayon' }, K = { bucket: 'kraft' };
/* 두둑은 키가 작아서 나무 상자 위에 서 있어요. 앞에 친구가 서도 얼굴이 보여요 */
export const AT = { x: X, z: Z, step: .62, board: { x: X - 2.1, z: Z }, mole: { x: X + 1.68, z: Z + .38 } };

/* 순무 하나: 아래는 하얗고 어깨는 자줏빛 */
export function turnip(k, x, y, z, r = .16, a = 0) {
  k.push([x, y, z], [Math.sin(a) * .5, a, Math.cos(a) * .4]).ball(r, SNOW, { s: [1, .92, 1], n: 12, m: 9 }).ball(r * .99, PLUM, { p: [0, r * .2, 0], s: [1.012, .82, 1.012], n: 12, m: 8, ...C }).cyl(.001, r * .22, r * .7, SNOW, { p: [0, -r * 1.05, 0], r: [Math.PI, 0, 0], n: 6 });
  [-.5, 0, .5].forEach((q, i) => k.sheet([[0, 0], [r * .32, r * .7], [0, r * 1.5], [-r * .32, r * .7]], ['#5DB56B', '#7CCB6A', '#4FAE55'][i], { t: .02, p: [q * r * .5, r * .8, 0], r: [0, 0, -q * .9], wobble: 0 })); k.pop();
}
export function buildStall(scene, land) {
  const k = new Kit(), full = new Kit(), rest = new Kit();
  /* 손수레: 바퀴 두 개, 나무 짐칸, 손잡이 */
  k.push([X, 0, Z], [0, 0, 0], BIG);
  k.box(1.75, .1, .84, '#C98A4B', { p: [0, .5, 0], ...K }); [[0, .7, .42, 1.75, .06], [0, .7, -.42, 1.75, .06]].forEach(([x, y, z, w, d]) => k.box(w, .34, d, '#E3B982', { p: [x, y, z], ...K })); [-.86, .86].forEach((x) => k.box(.06, .34, .84, '#D9AC73', { p: [x, .7, 0], ...K }));
  [-.87, 0, .87].forEach((x) => k.box(.09, .44, .08, '#A9764A', { p: [x, .7, .46], ...K }));
  [-1, 1].forEach((q) => { k.ring(.36, .05, '#8C5E3C', { p: [-.25, .37, q * .54], n: 22, ...K }).cyl(.08, .08, .12, PAPER.yellow, { p: [-.25, .37, q * .54], r: [Math.PI / 2, 0, 0], n: 10 }); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI; k.stick([-.25 - Math.cos(a) * .34, .37 - Math.sin(a) * .34, q * .54], [-.25 + Math.cos(a) * .34, .37 + Math.sin(a) * .34, q * .54], .022, '#A9764A', K); } k.stick([.8, .55, q * .34], [1.3, .78, q * .34], .035, '#A9764A', K); k.stick([.6, .5, q * .36], [.68, 0, q * .36], .035, '#A9764A', K); });
  k.stick([1.3, .78, -.38], [1.3, .78, .38], .035, '#A9764A', K);
  /* 줄무늬 차양 */
  [[-.8, -.36], [.8, -.36]].forEach(([x, z]) => k.cyl(.035, .04, 1.5, PAPER.bark, { p: [x, 1.25, z], n: 7, ...K }));
  for (let i = 0; i < 6; i++) { const x = -.9 + i * .36, c = i % 2 ? SNOW : PLUM; k.sheet(rect(.36, .86), c, { t: .04, p: [x, 1.98, -.38], r: [Math.PI / 2 + .34, 0, 0], wobble: 0 }).sheet([[-.18, 0], [.18, 0], [.18, -.1], [.1, -.18], [0, -.2], [-.1, -.18], [-.18, -.1]], c, { t: .04, p: [x, 1.69, .44], wobble: 0 }); }
  [-.8, .8].forEach((x) => k.stick([x, 1.1, -.36], [x, 1.68, .4], .025, PAPER.bark, K));
  /* 차양 위의 간판 */
  [-.5, .5].forEach((x) => k.stick([x, 1.86, .02], [x, 2.1, .02], .03, PAPER.bark, K)); k.box(1.5, .4, .07, '#C98A4B', { p: [0, 2.2, .02], ...K }).box(1.38, .3, .09, '#FFF6E4', { p: [0, 2.2, .02] }); k.pop();
  /* 시세판: 이젤에 세운 칠판 */
  k.push([AT.board.x, 0, Z], [0, 0, 0], 1.15); [-.52, .52].forEach((x) => k.stick([x * 1.12, 0, .16], [x * .8, 1.95, -.06], .045, '#A9764A', K)); k.stick([0, 0, -.5], [0, 1.8, -.06], .04, '#A9764A', K);
  k.push([0, 1.2, .05], [-.11, 0, 0]).box(1.42, 1.14, .07, '#C98A4B', K).box(1.28, 1, .09, '#3E5B4F').box(1.3, .07, .16, '#E3B982', { p: [0, -.59, .05], ...K }).box(.16, .04, .05, SNOW, { p: [-.3, -.54, .1] }).box(.12, .04, .05, '#FFB3A6', { p: [.1, -.54, .1] }); k.pop(); k.pop();
  /* 일요일: 순무가 한가득 · 다른 날: 빈 상자가 쌓여 있어요 */
  full.push([X, 0, Z], [0, 0, 0], BIG); [[-.6, -.2], [-.28, -.22], [.04, -.2], [.36, -.22], [.66, -.2], [-.62, .12], [-.3, .14], [.02, .12], [.34, .14], [.64, .12]].forEach(([x, z], i) => turnip(full, x, .78 + (i % 3) * .02, z, .17, i * 1.7)); [[-.44, -.04], [-.12, 0], [.2, -.05], [.5, 0]].forEach(([x, z], i) => turnip(full, x, 1, z, .17, i * 2.3 + 1)); [[-.25, 0], [.1, -.02]].forEach(([x, z], i) => turnip(full, x, 1.2, z, .17, i * 2 + .5));
  turnip(full, -.72, .17, .82, .17, 1.2); full.pop();
  full.push([AT.mole.x, 0, AT.mole.z - .02]).box(1.16, AT.step - .06, .74, '#B98350', { p: [0, (AT.step - .06) / 2, -.02], ...K }); [.1, .29, .48].forEach((y) => full.box(1.22, .15, .05, '#D9AC73', { p: [0, y, .37], ...K })); [-.52, .52].forEach((x) => full.box(.1, AT.step - .05, .06, '#C98A4B', { p: [x, AT.step / 2 - .02, .4], ...K })); full.box(1.24, .07, .84, '#E3B982', { p: [0, AT.step - .04, 0], ...K }); turnip(full, .78, .17, .42, .16, 2.6); full.pop();
  rest.push([AT.mole.x, 0, AT.mole.z], [0, 0, 0], 1.1); [[0, .2, 0, .2], [.05, .62, -.02, -.15]].forEach(([x, y, z, a], i) => { rest.push([x, y, z], [0, a, 0], 1 - i * .12); [-.15, 0, .15].forEach((q) => { rest.box(.86, .1, .05, i ? '#E3B982' : '#D9AC73', { p: [0, q, .3], ...K }).box(.86, .1, .05, '#C98A4B', { p: [0, q, -.3], ...K }); rest.box(.05, .1, .6, '#D9AC73', { p: [.41, q, 0], ...K }).box(.05, .1, .6, '#D9AC73', { p: [-.41, q, 0], ...K }); }); rest.box(.8, .04, .56, '#B98350', { p: [0, -.17, 0], ...K }); rest.pop(); });
  rest.push([-.02, 1.02, .02], [-.5, .1, 0]).sheet(circle(.34, 16), '#8CBF6E', { t: .05, r: [-Math.PI / 2, 0, 0], ...C }); rest.pop(); rest.pop();
  const g = k.build(), a = full.build(), b = rest.build(), name = textPlane('두둑네 순무', 1.46, { w: 320, h: 92, size: 74, color: '#8C3F78', font: '"Single Day"', weight: 400 }), bye = textPlane('일요일에 만나요', 1.5, { w: 360, h: 80, size: 58, color: '#5B4636', font: '"Single Day"', weight: 400 });
  name.position.set(X, 2.2 * BIG, Z + .075 * BIG); bye.position.copy(name.position); g.add(name, bye);
  /* 칠판 글씨 */
  const W = 384, H = 300, tex = new THREE.CanvasTexture(canvas(W, H, () => {})), chalk = new THREE.Mesh(new THREE.PlaneGeometry(1.43, 1.43 * H / W), new THREE.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  chalk.position.set(AT.board.x, 1.38, Z + .118); chalk.rotation.x = -.11; g.add(chalk); [g, a, b].forEach((o) => { o.traverse((m) => { m.frustumCulled = false; }); scene.add(o); });
  land.colliders.push({ x: X + .12, z: Z, hx: 1.3, hz: .58, a: 0 }, { x: AT.board.x, z: Z, hx: .62, hz: .22, a: 0 }, { x: AT.mole.x, z: AT.mole.z, hx: .62, hz: .44, a: 0 }); state.props.push([X - .15, Z + .35, 2.95, 1.35, '순무 장수가 오는 자리예요']);
  /* 손수레 밑과 뒤에는 줍는 것이 돋지 않아요 */
  Object.keys(land.wild).forEach((zone) => { land.wild[zone] = land.wild[zone].filter((p) => Math.abs(p.x - X + .2) > 3.3 || p.z < Z - 2.2 || p.z > Z + 1.5); });
  let last = null;
  const write = ({ sunday, price, diff = 0, half }) => {
    const q = tex.image.getContext('2d'), t = (s, x, y, size, c, al = 'center') => { q.font = `400 ${size}px "Single Day"`; q.textAlign = al; q.fillStyle = c; q.fillText(s, x, y); }; q.clearRect(0, 0, W, H);
    t(sunday ? '순무 사는 날' : `${half} 순무 값`, W / 2, 64, 64, '#F4EBD2'); q.strokeStyle = 'rgba(244,235,210,.55)'; q.lineWidth = 4; q.setLineDash([12, 9]); q.beginPath(); q.moveTo(40, 86); q.lineTo(W - 40, 84); q.stroke(); q.setLineDash([]);
    t(String(price), W / 2, 212, 150, '#FFFDF6'); if (sunday) t('오늘만 팔아요!', W / 2, 276, 58, '#FFE27A'); else t(diff ? `${diff > 0 ? '▲' : '▼'} ${Math.abs(diff)}` : '그대로', W / 2, 276, 62, diff > 0 ? '#FFA59A' : diff < 0 ? '#A9D2F7' : '#F4EBD2'); tex.needsUpdate = true;
  };
  return { set(v) { last = v; write(v); a.visible = name.visible = !!v.sunday; b.visible = bye.visible = !v.sunday; document.fonts.load('400 40px "Single Day"').then(() => last === v && write(v)).catch(() => {}); } };
}

/* 두더지 두둑: 전등 달린 안전모, 커다란 분홍 손, 초록 목수건 */
export function moleArt() {
  const fur = '#7A6660', pink = '#F6B3AC', hat = '#F5C63C', claw = (q) => new Path2D(q < 0 ? 'M84 300 Q44 296 36 326 Q18 330 24 350 Q14 362 30 374 Q34 392 54 386 Q76 396 96 372 Z' : 'M316 300 Q356 296 364 326 Q382 330 376 350 Q386 362 370 374 Q366 392 346 386 Q324 396 304 372 Z');
  return stickerOf({
    parts: [{ path: blob(154, 440, 40, 18, 2), fill: pink }, { path: blob(246, 440, 40, 18, 3), fill: pink }, { path: blob(200, 304, 124, 138, 4, 0, .018), fill: fur }, { path: claw(-1), fill: pink }, { path: claw(1), fill: pink }, { path: new Path2D('M92 204 Q96 92 200 88 Q304 92 308 204Z'), fill: hat }, { path: blob(200, 204, 132, 18, 2, 0, .01), fill: hat }],
    top: [],
    marks(g) {
      g.fillStyle = '#9C8780'; g.fill(blob(200, 396, 78, 40, 3)); [[170, 388], [200, 398], [230, 388]].forEach(([x, y]) => line(g, [[x - 8, y], [x, y + 9], [x + 8, y]], 4, '#7A6660'));
      /* 주둥이와 얼굴 */
      fillInk(g, blob(200, 292, 62, 40, 5), '#E9D3C2', 5); face(g, 200, 246, 52, 'none'); line(g, [[186, 312], [193, 320], [200, 313], [207, 320], [214, 312]], 5); fillInk(g, blob(200, 274, 24, 18, 2), '#F0808F', 5); g.fillStyle = 'rgba(255,255,255,.75)'; g.fill(blob(193, 268, 6, 4, 1));
      [[-1, 288], [-1, 302], [1, 288], [1, 302]].forEach(([q, y]) => line(g, [[200 + q * 66, y], [200 + q * 98, y + (y > 295 ? 7 : -5)]], 3.5, '#4E3F3A'));
      /* 목수건 */
      fillInk(g, new Path2D('M106 340 Q200 372 294 340 L290 362 Q200 394 110 362Z'), '#4FAE55', 5); fillInk(g, poly([[146, 368], [180, 374], [158, 412]]), '#4FAE55', 5); [[140, 358], [176, 366], [224, 366], [260, 358]].forEach(([x, y]) => { g.fillStyle = '#FFFDF6'; g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill(); });
      /* 안전모와 전등 */
      fillInk(g, blob(200, 204, 132, 15, 2, 0, .01), '#FFD95A', 6); line(g, [[150, 104], [144, 186]], 4.5, '#CF9A24'); line(g, [[250, 104], [256, 186]], 4.5, '#CF9A24'); fillInk(g, blob(200, 148, 33, 33, 2, 0, .02), '#8A93A6', 5); fillInk(g, blob(200, 148, 22, 22, 3, 0, .02), '#FFF6C9', 4); g.fillStyle = '#FFFFFF'; g.fill(blob(193, 140, 7, 6, 1));
      /* 손톱 */
      [[-1, 36, 326], [-1, 24, 350], [-1, 30, 374], [1, 364, 326], [1, 376, 350], [1, 370, 374]].forEach(([q, x, y]) => line(g, [[x, y], [x - q * 22, y + 2]], 4.5)); [[-1, 54, 386], [1, 346, 386]].forEach(([q, x, y]) => line(g, [[x, y], [x - q * 12, y - 16]], 4.5));
    }
  });
}
