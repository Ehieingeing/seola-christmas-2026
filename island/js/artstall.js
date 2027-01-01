/* 떠돌이 그림 장수의 자리와 족제비 족자비의 그림 (하는 일은 art.js). 수요일에는 병풍을 펼치고, 다른 날에는 접어 둬요 */
import { Kit, rect, circle, textPlane } from '../../js/paper.js';
import { PAPER } from '../../js/config.js';
import { blob, poly, line, fillInk, face, stickerOf } from '../../js/villagers.js';
import { state } from './land.js';
import { framed } from './artpic.js';

/* 다리를 건너 박물관으로 가는 길의 빈 풀밭. 여기 세우면 박물관 문도, 풍차도 가려지지 않아요 */
const X = 21.6, Z = -3.2, SNOW = '#FFFDF6', NAVY = '#34506E', C = { bucket: 'crayon' }, K = { bucket: 'kraft' }, PW = 1.34, PH = 2.02, TILT = .17, BASE = .16;
/* 병풍 네 폭의 가운데 */
const FOLD = [-1.5, -.5, .5, 1.5].map((n, i) => ({ x: X + n * PW * Math.cos(TILT), a: i % 2 ? -TILT : TILT }));
export const AT = { x: X, z: Z, seller: { x: X + 3.55, z: Z + .5 }, pics: FOLD.map(({ x }) => ({ x, z: Z })) };

function lantern(k, x, y, z) { k.stick([x, y + .2, z], [x, y + .5, z], .012, '#4A3A30').cyl(.13, .13, .32, '#F2674E', { p: [x, y, z], n: 12, bucket: 'glow' }).cyl(.15, .15, .05, '#C9A24A', { p: [x, y + .17, z], n: 12 }).cyl(.15, .15, .05, '#C9A24A', { p: [x, y - .17, z], n: 12 }).stick([x, y - .2, z], [x, y - .42, z], .018, '#C9A24A'); }
function scroll(k, x, y, z, l, r, c, a = 0, tilt = 0) { k.push([x, y, z], [0, a, tilt]).cyl(r, r, l, '#F6EBD0', { r: [0, 0, Math.PI / 2], n: 12 }).cyl(r * 1.02, r * 1.02, l * .36, c, { r: [0, 0, Math.PI / 2], n: 12 }); [-1, 1].forEach((q) => k.cyl(r * .5, r * .5, .09, '#8A5A38', { p: [q * (l / 2 + .04), 0, 0], r: [0, 0, Math.PI / 2], n: 8 })); k.pop(); }

export function buildArtStall(scene, land) {
  const base = new Kit(), full = new Kit(), rest = new Kit();
  /* 돗자리 */
  base.sheet(rect(6.2, 1.9, 0, -.95), '#D9B87A', { t: .03, p: [X, .03, Z + .25], r: [-Math.PI / 2, 0, 0], ...K }); for (let i = 0; i < 9; i++) base.box(6.2, .012, .05, '#C49A58', { p: [X, .055, Z - .55 + i * .2] }); [-3.06, 3.06].forEach((x) => base.box(.12, .02, 1.9, '#8C4A3A', { p: [X + x, .055, Z + .25], ...C }));
  /* 병풍 네 폭: 나무 틀, 남색 비단, 미색 한지 */
  FOLD.forEach(({ x, a }) => {
    full.push([x, 0, Z], [0, a, 0]); full.box(PW, PH, .07, '#7A4E30', { p: [0, BASE + PH / 2, 0], ...K }).box(PW - .08, PH - .08, .09, NAVY, { p: [0, BASE + PH / 2, 0], ...C }).box(PW - .22, PH - .5, .11, '#F3EAD6', { p: [0, BASE + PH / 2 + .1, 0] }).box(PW - .22, .2, .11, '#E3D2AC', { p: [0, BASE + .19, 0] });
    [-1, 1].forEach((q) => { full.box(.07, BASE + .02, .3, '#7A4E30', { p: [q * (PW / 2 - .06), BASE / 2, 0], ...K }); full.box(.1, .1, .1, '#C9A24A', { p: [q * (PW / 2 - .02), BASE + PH - .03, 0] }); }); full.sheet(circle(.05, 8), '#C9A24A', { t: .02, p: [0, BASE + .19, .065], wobble: 0 }); full.pop();
  });
  /* 대나무 장대에 건 간판과 초롱 */
  [-1, 1].forEach((q) => full.stick([X + q * 2.1, 0, Z - .24], [X + q * 2.1, 3.02, Z - .24], .05, '#9DB46A', K)); full.stick([X - 2.5, 2.92, Z - .24], [X + 2.5, 2.92, Z - .24], .045, '#9DB46A', K); lantern(full, X - 2.38, 2.42, Z - .2); lantern(full, X + 2.38, 2.42, Z - .2);
  full.box(2.5, .46, .07, '#8A5A38', { p: [X, 2.62, Z - .16], ...K }).box(2.36, .34, .09, '#FFF6E4', { p: [X, 2.62, Z - .16] });
  /* 항아리에 꽂은 두루마리와 보자기 짐 */
  full.cyl(.2, .15, .4, '#5E8C8A', { p: [X - 3.02, .24, Z + .42], n: 14, ...C }).ring(.19, .03, '#7FB0AC', { p: [X - 3.02, .44, Z + .42], r: [Math.PI / 2, 0, 0], n: 16 }); [[-.07, .1, .12, '#C2453A'], [.07, -.16, .02, '#3F6E7C'], [0, .02, -.08, '#C9A24A']].forEach(([x, t, z, c]) => { full.push([X - 3.02 + x, .66, Z + .42 + z], [0, 0, t]).cyl(.06, .06, .62, '#F6EBD0', { n: 10 }).cyl(.063, .063, .2, c, { n: 10 }).ball(.045, '#8A5A38', { p: [0, .34, 0], n: 7, m: 5 }); full.pop(); });
  scroll(full, X - 1.9, .14, Z + .86, .9, .085, '#C2453A', .22); scroll(full, X - 1.62, .14, Z + 1.04, .8, .075, '#3F6E7C', -.1); full.ball(.3, '#C77BB0', { p: [X + 2.5, .26, Z + .78], s: [1.15, .8, 1], n: 12, m: 9, ...C }); [[-.13, .3], [.13, -.3]].forEach(([x, t]) => full.sheet([[0, 0], [.13, .1], [.05, .26], [-.08, .12]], '#DDA0CC', { t: .04, p: [X + 2.5 + x, .46, Z + .82], r: [0, 0, t], wobble: 0 }));
  /* 다른 날: 접어서 묶어 둔 병풍과 나무 팻말 */
  rest.push([X + .7, 0, Z], [0, -.1, 0]); for (let i = 0; i < 4; i++) rest.box(PW, PH - .2, .08, i % 2 ? NAVY : '#7A4E30', { p: [0, .1 + (PH - .2) / 2, -.16 + i * .1], ...C }); [.62, 1.42].forEach((y) => rest.box(PW + .06, .07, .5, '#E8C36A', { p: [0, y, 0] })); rest.sheet([[-.16, 0], [0, .05], [.16, 0], [.1, .14], [0, .08], [-.1, .14]], '#E8C36A', { t: .05, p: [0, 1.38, .27], wobble: 0 }); rest.pop();
  scroll(rest, X + .5, .12, Z + .62, .9, .085, '#C2453A', .15); scroll(rest, X + .75, .12, Z + .82, .8, .075, '#3F6E7C', -.06);
  rest.cyl(.05, .06, 1.3, PAPER.bark, { p: [X - 1.1, .65, Z + .05], n: 8, ...K }).box(1.75, .84, .08, '#8A5A38', { p: [X - 1.1, 1.36, Z + .1], ...K }).box(1.61, .7, .1, '#FFF6E4', { p: [X - 1.1, 1.36, Z + .1] });
  const O = (t, w, o) => textPlane(t, w, { font: '"Single Day"', weight: 400, ...o }), name = O('족자비 그림방', 2.05, { w: 420, h: 72, size: 60, color: '#34506E' }), bye = O('그림 장수 족자비', 1.5, { w: 360, h: 72, size: 52, color: '#34506E' }), when = O('수요일에 만나요', 1.5, { w: 360, h: 80, size: 58, color: '#B33429' });
  name.position.set(X, 2.62, Z - .108); bye.position.set(X - 1.1, 1.52, Z + .156); when.position.set(X - 1.1, 1.2, Z + .156); const g = base.build(), a = full.build(), b = rest.build(); a.add(name); b.add(bye, when); [g, a, b].forEach((o) => { o.traverse((m) => { m.frustumCulled = false; }); scene.add(o); });
  /* 막는 것은 날마다 달라요 */
  const big = { x: X, z: Z, hx: 2.75, hz: .3, a: 0 }, man = { x: AT.seller.x, z: AT.seller.z, r: .42 }, jar = { x: X - 3.02, z: Z + .42, r: .24 }, packed = { x: X + .7, z: Z, hx: .72, hz: .3, a: 0 }, post = { x: X - 1.1, z: Z + .08, hx: .84, hz: .12, a: 0 }; land.colliders.push(big, man, jar, packed, post); const far = (c, on) => { c.home = c.home || c.x; c.x = on ? c.home : 9999; };
  state.props.push([X, Z + .15, 7.7, 2.7, '그림 장수가 오는 자리예요']); Object.keys(land.wild).forEach((zone) => { land.wild[zone] = land.wild[zone].filter((p) => Math.abs(p.x - X) > 4.3 || p.z < Z - 1.8 || p.z > Z + 1.9); });
  let pics = null;
  return {
    /* ids: 오늘 파는 그림 네 점. 없으면 쉬는 날 */
    set(ids) {
      a.visible = !!ids; b.visible = !ids; [big, man, jar].forEach((c) => far(c, !!ids)); [packed, post].forEach((c) => far(c, !ids)); if (pics) { scene.remove(pics); pics.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); pics = null; } if (!ids) return;
      const k = new Kit(); ids.forEach((id, i) => { const { x, a: t } = FOLD[i]; k.push([x, 0, Z], [0, t, 0]); k.push([0, 0, .06]); framed(k, id, BASE + PH / 2 + .12, { area: .95, w: 1.02, h: 1.34, style: 'silk' }); k.pop(); k.pop(); }); pics = k.build(); pics.traverse((m) => { m.frustumCulled = false; }); scene.add(pics);
    }
  };
}

/* 족제비 족자비: 솜을 단 패랭이를 쓰고, 족자를 옆구리에 낀 그림 장수 */
export function weaselArt() {
  const fur = '#C98A4B', deep = '#9A6232', cream = '#FFF3DC', straw = '#E8C47A', vest = '#3F6E7C', tail = new Path2D('M268 404 Q356 420 372 344 Q384 284 346 250 Q330 238 322 254 Q344 292 322 330 Q302 358 262 356Z');
  return stickerOf({
    parts: [{ path: tail, fill: fur }, { path: blob(164, 440, 34, 17, 2), fill: deep }, { path: blob(236, 440, 34, 17, 3), fill: deep }, { path: blob(200, 356, 82, 92, 4, 0, .016), fill: fur }, { path: blob(118, 214, 25, 27, 2), fill: fur }, { path: blob(282, 214, 25, 27, 3), fill: fur }, { path: blob(200, 254, 98, 82, 5, 0, .014), fill: fur }, { path: new Path2D('M148 176 Q148 92 200 88 Q252 92 252 176Z'), fill: straw }, { path: blob(200, 178, 134, 21, 2, 0, .01), fill: straw }, { path: blob(138, 146, 21, 20, 3, 0, .05), fill: '#FFFDF6' }, { path: blob(262, 146, 21, 20, 6, 0, .05), fill: '#FFFDF6' }, { path: new Path2D('M52 346 L70 318 L164 372 L146 402Z'), fill: '#F6EBD0' }],
    top: [],
    marks(g) {
      /* 꼬리 끝 */
      g.save(); g.clip(tail); g.fillStyle = '#5E3E28'; g.fill(blob(344, 262, 46, 34, 3)); g.restore(); line(g, [[292, 388], [326, 376], [344, 346]], 4, deep);
      /* 배와 쪽빛 배자 */
      g.fillStyle = cream; g.fill(blob(200, 378, 46, 62, 2)); fillInk(g, new Path2D('M150 298 Q118 346 128 412 Q148 424 170 418 Q168 352 186 306Z'), vest, 5); fillInk(g, new Path2D('M250 298 Q282 346 272 412 Q252 424 230 418 Q232 352 214 306Z'), vest, 5); line(g, [[166, 310], [156, 360], [154, 412]], 3.5, '#8FC0C4'); line(g, [[234, 310], [244, 360], [246, 412]], 3.5, '#8FC0C4'); [[178, 352], [222, 352]].forEach(([x, y]) => fillInk(g, blob(x, y, 6, 6, 1), '#F2CF77', 3));
      /* 얼굴: 밝은 주둥이와 실눈썹, 능청스러운 웃음 */
      g.fillStyle = deep; g.fill(blob(118, 214, 12, 14, 2)); g.fill(blob(282, 214, 12, 14, 3)); g.fillStyle = cream; g.fill(blob(200, 290, 64, 42, 3)); [[-1, 150], [1, 250]].forEach(([q, x]) => { g.fillStyle = cream; g.fill(blob(x + q * 2, 232, 23, 11, 2, q * .25)); }); face(g, 200, 252, 46, 'none');
      fillInk(g, blob(200, 272, 15, 11, 2), '#4A2E22', 3); g.fillStyle = 'rgba(255,255,255,.7)'; g.fill(blob(195, 268, 4, 3, 1)); line(g, [[200, 284], [200, 292]], 4.5); g.strokeStyle = '#4A372B'; g.lineWidth = 5; g.stroke(new Path2D('M172 290 Q184 308 200 293 Q218 312 238 284')); [[-1, 284], [-1, 298], [1, 284], [1, 298]].forEach(([q, y]) => line(g, [[200 + q * 66, y], [200 + q * 102, y + (y > 290 ? 8 : -5)]], 3.2, '#7A5236'));
      /* 패랭이의 대나무 결과 솜 */
      line(g, [[152, 164], [200, 172], [248, 164]], 9, '#3A2E2A'); [[176, 98, 170, 156], [200, 92, 200, 160], [224, 98, 230, 156]].forEach(([a, b, c, d]) => line(g, [[a, b], [c, d]], 3.2, '#B98E3E')); [[84, 180, 124, 190], [276, 190, 316, 180], [150, 194, 250, 194]].forEach(([a, b, c, d]) => line(g, [[a, b], [c, d]], 3.2, '#B98E3E')); [[138, 146], [262, 146]].forEach(([x, y]) => { line(g, [[x - 9, y + 3], [x - 2, y + 9]], 3, '#CFC6B6'); line(g, [[x + 2, y - 8], [x + 10, y - 3]], 3, '#CFC6B6'); }); line(g, [[142, 196], [150, 236], [176, 318]], 3.4, '#C2453A'); line(g, [[258, 196], [250, 236], [224, 318]], 3.4, '#C2453A');
      /* 옆구리에 낀 족자와 손 */
      fillInk(g, poly([[86, 330], [112, 344], [94, 375], [68, 361]]), '#C2453A', 4); fillInk(g, blob(56, 330, 10, 17, 2, -.52), '#8A5A38', 4); fillInk(g, blob(158, 390, 10, 17, 2, -.52), '#8A5A38', 4); fillInk(g, blob(130, 360, 22, 19, 4), fur, 5); line(g, [[116, 356], [110, 363]], 3.5); line(g, [[122, 372], [116, 378]], 3.5); fillInk(g, blob(288, 352, 20, 22, 3), fur, 5); line(g, [[296, 340], [304, 334]], 3.5); line(g, [[300, 352], [309, 350]], 3.5);
    }
  });
}
