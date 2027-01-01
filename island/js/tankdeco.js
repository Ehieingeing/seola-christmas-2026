/* 수조 꾸미기: 셋이서 솔방울을 모아 수조마다 장식을 놓아요. 다 모이면 모두의 수족관에 나타나요.
   보탠 만큼은 캐릭터마다 자기 공책(share.js의 deco)에 적고, 셋의 것을 더해서 모인 수를 세요. 그래서 따로 서버를 고칠 일이 없어요 */
import * as THREE from 'three';
import { Kit, circle } from '../../js/paper.js';
import { save, touch } from './save.js';
import { bookOf, share, jot, penName, loadShare } from './share.js';
import { WHO } from './mail.js';
import { el, btn, won, josa, head } from './panels.js';
import { icon, photo } from './icons.js';

const HALF = Math.PI / 2, TAU = Math.PI * 2, SNOW = '#FFFDF6', GOLD = '#E6B94F';
const C = { bucket: 'crayon' }, G = { bucket: 'glow' }, N = { bucket: 'snow' }, AU = { bucket: 'glow' };

export const TRIM = {
  castle: { name: '산호성', tank: 'sea', hall: 'aquarium', where: '바다 수조', cost: 6000, note: '산호와 조개로 지은 성이에요. 창마다 따뜻한 불이 켜져요.' },
  sub: { name: '꼬마 잠수정', tank: 'sea', hall: 'aquarium', where: '바다 수조', cost: 5000, note: '불을 켜고 바다 수조 끝에서 끝까지 천천히 돌아다녀요.' },
  crystal: { name: '숨 쉬는 수정', tank: 'river', hall: 'aquarium:fresh', where: '강 수조', cost: 4000, note: '강바닥에서 돋아난 수정이 숨을 쉬듯 반짝여요.' },
  lotuslamp: { name: '연꽃 등불', tank: 'pond', hall: 'aquarium:fresh', where: '연못 수조', cost: 4000, note: '연꽃 모양 등불 다섯 개가 물속을 둥실둥실 떠다녀요.' },
  pearl: { name: '춤추는 진주조개', tank: 'reef', hall: 'aquarium:reef', where: '산호 수조', cost: 4000, note: '커다란 조개 셋이 번갈아 입을 열고 진주를 보여 줘요.' },
  jellylight: { name: '해파리 등불', tank: 'deep', hall: 'aquarium:deep', where: '깊은 바다 수조', cost: 5000, note: '캄캄한 바다를 해파리 다섯 마리가 환하게 밝혀요.' }
};
const paidBy = (id, who) => Math.max(bookOf(who).deco[id] || 0, who === save.who ? save.met[`trim:${id}`] || 0 : 0);
export const paid = (id) => Math.min(TRIM[id].cost, WHO.reduce((n, w) => n + paidBy(id, w), 0)), done = (id) => paid(id) >= TRIM[id].cost;
/* 방을 다시 그려야 하는지 견주는 말 */
export const trimKey = (hall) => Object.keys(TRIM).filter((id) => TRIM[id].hall === hall && done(id)).join();

/* ---------- 모양: 발치가 0이고 앞은 +z ---------- */
/* 부채꼴 조개껍데기 */
const scallop = (r, n = 9) => { const p = [[-.16 * r, 0], [.16 * r, 0]]; for (let i = 0; i <= n * 2; i++) { const a = -.12 + i / (n * 2) * (Math.PI + .24), q = r * (i % 2 ? 1 : .93); p.push([Math.cos(a) * q, .1 * r + Math.sin(a) * q * .92]); } return p; };
const ribs = (k, r, c, z) => [-.9, -.55, -.2, .2, .55, .9].forEach((a) => k.stick([Math.sin(a) * .12 * r, .1 * r, z], [Math.sin(a) * r * .86, .1 * r + Math.cos(a) * r * .8, z], .022 * r, c, { n: 5, ...C }));
function tower(k, x, z, r, h, body, roof, trim) {
  k.cyl(r, r * 1.12, h, body, { p: [x, h / 2, z], n: 16, ...C }).cyl(r * 1.24, r * 1.1, .16, trim, { p: [x, h, z], n: 16, ...C }).solid(new THREE.ConeGeometry(r * 1.2, r * 2.5, 16), roof, { p: [x, h + .08 + r * 1.25, z], ...C }).ball(r * .2, '#FFF4FA', { p: [x, h + .12 + r * 2.6, z], n: 9, m: 7, ...G });
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.ball(r * .2, trim, { p: [x + Math.cos(a) * r * 1.16, h + .16, z + Math.sin(a) * r * 1.16], n: 7, m: 5, ...C }); }
}
const win = (k, x, y, z, w, h) => k.sheet([[-w / 2, 0], [w / 2, 0], [w / 2, h * .6], [w * .3, h * .9], [0, h], [-w * .3, h * .9], [-w / 2, h * .6]], GOLD, { t: .05, p: [x, y, z], wobble: 0, ...AU }).sheet([[-w * .36, .05], [w * .36, .05], [w * .36, h * .58], [w * .2, h * .8], [0, h * .88], [-w * .2, h * .8], [-w * .36, h * .58]], '#FFEFA8', { t: .05, p: [x, y, z + .02], wobble: 0, ...G });
const twig = (k, x, y, z, s, c, d) => [[-.5, .5], [0, .78], [.46, .56]].forEach(([a, l], i) => { const tx = x + Math.sin(a) * l * s, ty = y + Math.cos(a) * l * s; k.stick([x, y, z], [tx, ty, z + (i - 1) * .05], .07 * s, c, { n: 6, ...C }).ball(.095 * s, d, { p: [tx, ty, z + (i - 1) * .05], n: 7, m: 5, ...C }).stick([x + (tx - x) * .55, y + (ty - y) * .55, z], [x + (tx - x) * .55 + .2 * s * (i - .8), y + (ty - y) * .55 + .24 * s, z], .05 * s, c, { n: 5, ...C }).ball(.075 * s, d, { p: [x + (tx - x) * .55 + .2 * s * (i - .8), y + (ty - y) * .55 + .24 * s, z], n: 6, m: 5, ...C }); });
const SHAPE = {
  castle(k) {
    const A = '#F7A8B8', B = '#FBC7D0', D = '#B98FE8', E = '#9C7FE0', T = '#FFF1E0';
    k.ball(1, '#8FA0BC', { p: [-.7, .05, 0], s: [1.5, .5, 1], n: 12, m: 8, ...N }).ball(.9, '#9FB0C8', { p: [.9, .02, .05], s: [1.4, .46, 1], n: 12, m: 8, ...N });
    k.box(2.5, 1.7, 1, B, { p: [0, 1.15, 0], ...C }); for (let i = 0; i < 6; i++) k.box(.26, .24, 1.06, i % 2 ? T : A, { p: [-1.05 + i * .42, 2.1, 0], ...C });
    tower(k, -1.32, .1, .46, 2.5, A, D, T); tower(k, 1.32, .1, .46, 2.15, A, D, T); tower(k, 0, -.1, .58, 3.25, B, E, T); tower(k, -.72, .3, .28, 2.75, T, '#F58FB0', A); tower(k, .74, .3, .28, 2.45, T, '#F58FB0', A);
    win(k, 0, 2.3, .5, .4, .62); win(k, -1.32, 1.5, .6, .3, .5); win(k, 1.32, 1.3, .6, .3, .5); [-.62, .62].forEach((x) => win(k, x, 1.2, .52, .3, .46));
    k.sheet([[-.42, 0], [.42, 0], [.42, .6], [.26, .92], [0, 1.04], [-.26, .92], [-.42, .6]], GOLD, { t: .1, p: [0, .3, .52], wobble: 0, ...AU }).sheet([[-.33, 0], [.33, 0], [.33, .56], [.2, .8], [0, .92], [-.2, .8], [-.33, .56]], '#8A5BB8', { t: .1, p: [0, .3, .55], wobble: 0, ...C }); k.push([0, 1.36, .58]); k.sheet(scallop(.34), SNOW, { t: .07, ...C }); ribs(k, .34, '#F7A8B8', .05); k.pop();
    twig(k, -1.9, .3, .35, 1, '#F58F7A', '#FFC2A8'); twig(k, 1.95, .28, .35, .9, '#F7B23C', '#FFDB7A'); twig(k, -.95, .35, .62, .55, '#5CC9B8', '#A6EBDD'); twig(k, 1, .33, .62, .5, '#F58FB0', '#FFC9DA');
  },
  /* 성이 앞쪽 산호에 가리지 않게 올려 두는 바위 언덕 */
  mound(k) { [[-1.3, .3, .85, '#7F90B4'], [1.25, .28, .8, '#8C9CBF'], [0, .36, 1.05, '#94A4C6'], [-2, .05, .5, '#8FA0BC'], [2, .05, .48, '#7F90B4']].forEach(([x, y, r, c]) => k.ball(r, c, { p: [x, y, 0], s: [1.25, .8, .8], n: 11, m: 8, ...N })); },
  sub(k) {
    const R = '#F0705E', W = SNOW, Y = '#FFCF33'; k.ball(.5, R, { s: [1.75, 1, 1], n: 20, m: 14, ...C }).ring(.49, .045, W, { p: [.12, 0, 0], r: [0, HALF, 0], n: 28, ...C }).ring(.43, .035, W, { p: [-.45, 0, 0], r: [0, HALF, 0], n: 26, ...C }).cyl(.24, .28, .34, R, { p: [.1, .55, 0], n: 14, ...C }).cyl(.29, .29, .06, Y, { p: [.1, .73, 0], n: 14, ...C });
    k.stick([.18, .72, 0], [.18, 1.02, 0], .045, '#5B6070', { n: 7 }).stick([.18, 1.02, 0], [.36, 1.02, 0], .045, '#5B6070', { n: 7 }).cyl(.07, .07, .05, '#BFEFFF', { p: [.38, 1.02, 0], r: [0, 0, HALF], n: 9, ...G });
    [[.48, .17], [.06, .19], [-.34, .17]].forEach(([x, r]) => [1, -1].forEach((q) => { const z = Math.sqrt(Math.max(.02, .25 * (1 - (x / .875) ** 2))) * q; k.ring(r, .035, Y, { p: [x, .05, z * .98], n: 18, ...C }).sheet(circle(r, 16), '#FFF1A8', { t: .03, p: [x, .05, z * .97], wobble: 0, ...G }); }));
    k.ball(.13, '#FFF3B0', { p: [.87, -.04, 0], n: 10, m: 8, ...G }).ring(.14, .035, Y, { p: [.84, -.04, 0], r: [0, HALF, 0], n: 16, ...C }); [1, -1].forEach((q) => k.sheet([[0, 0], [-.42, .34 * q], [-.5, .3 * q], [-.3, 0]], W, { t: .06, p: [-.62, .02, 0], wobble: 0, ...C }));
    k.cyl(.07, .05, .2, '#5B6070', { p: [-.94, 0, 0], r: [0, 0, HALF], n: 8 });
  },
  screw(k) { [0, 1, 2].forEach((i) => k.sheet([[-.05, 0], [.05, 0], [.13, .24], [0, .32], [-.1, .24]], '#FFCF33', { t: .04, r: [i / 3 * TAU, HALF, 0], wobble: 0, ...C })); k.ball(.07, '#E6B94F', { n: 8, m: 6, ...C }); },
  crystal(k) {
    k.ball(.7, '#7F93B8', { p: [0, 0, 0], s: [1.6, .42, 1], n: 11, m: 8, ...N });
    [[0, 0, .3, 1.9, 0, '#9BE7F0'], [-.48, .05, .22, 1.3, .3, '#C5A8F5'], [.46, .02, .24, 1.45, -.24, '#F7B5DB'], [-.85, .12, .16, .85, .55, '#9BE7F0'], [.86, .1, .17, .9, -.5, '#B6F0D8'], [-.2, .3, .15, .8, .12, '#F7B5DB'], [.24, .32, .17, 1, -.1, '#C5A8F5']].forEach(([x, z, r, h, a, c]) => { k.push([x, .1, z], [0, 0, a]); k.cyl(r, r * .8, h, c, { p: [0, h / 2, 0], n: 6, ...G }).solid(new THREE.ConeGeometry(r, r * 1.5, 6), '#F4FEFF', { p: [0, h + r * .74, 0], ...G }).box(.03, h * .8, .02, '#FFFFFF', { p: [-r * .3, h * .5, r * .84], ...G }); k.pop(); });
  },
  glint(k) { k.sheet([[0, .2], [.035, .035], [.2, 0], [.035, -.035], [0, -.2], [-.035, -.035], [-.2, 0], [-.035, .035]], '#FFFFFF', { t: .02, wobble: 0, ...G }); },
  lotuslamp(k) {
    k.cyl(.62, .5, .07, '#5DB862', { p: [0, .04, 0], n: 20, ...C }); [[.33, .2, 8, .75, '#F79FC0'], [.22, .3, 7, .5, '#FBC9DA'], [.11, .36, 5, .26, '#FFF1F6']].forEach(([r, h, n, t, c], j) => { for (let i = 0; i < n; i++) { const a = (i + j * .5) / n * TAU; k.ball(.17, c, { p: [Math.cos(a) * r, h, Math.sin(a) * r], r: [Math.sin(a) * t, 0, -Math.cos(a) * t], s: [.72, 1.75, .5], n: 9, m: 7, ...G }); } }); k.ball(.14, '#FFF0A0', { p: [0, .5, 0], n: 10, m: 8, ...G });
  },
  shell(k) { k.ball(.72, '#8FA0BC', { p: [0, -.5, -.1], s: [1.5, .8, 1.1], n: 12, m: 8, ...N }); k.push([0, .06, -.55], [HALF - .1, 0, 0]); k.sheet(scallop(1.05), '#F5A9C0', { t: .14, edge: '#FBD3DE', ...C }); k.pop(); k.ball(.6, '#FBE3EA', { p: [0, .08, 0], s: [1.25, .16, .75], n: 14, m: 7, ...C }); },
  lid(k) { k.push([0, 0, 0], [HALF, 0, 0]); k.sheet(scallop(1.05), '#F79FBC', { t: .12, edge: '#FBD3DE', ...C }); ribs(k, 1.05, '#FFFDF6', .08); ribs(k, 1.05, '#FFFDF6', -.08); k.pop(); },
  gem(k) { k.ball(.27, '#FFF7FB', { n: 18, m: 13, ...G }).ball(.08, '#FFFFFF', { p: [-.1, .11, .2], n: 8, m: 6, ...G }).ring(.36, .012, '#FFE9F4', { n: 24, ...G }); },
  jellylight(k) {
    k.solid(new THREE.SphereGeometry(.42, 18, 8, 0, TAU, 0, HALF), '#BFA9FF', { ...G }).cyl(.42, .36, .08, '#E9DDFF', { p: [0, -.04, 0], n: 18, ...G }).ball(.2, '#FFF7C9', { p: [0, .1, 0], n: 11, m: 8, ...G }); [[.2, .2], [-.18, .25], [.02, .31]].forEach(([x, y]) => k.ball(.05, '#FFFFFF', { p: [x, y, .3], n: 7, m: 5, ...G }));
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.sheet([[-.045, 0], [.045, 0], [.07, -.28], [-.02, -.55], [-.07, -.85], [-.03, -.5], [-.08, -.22]], i % 2 ? '#9FE8FF' : '#E9DDFF', { t: .02, p: [Math.cos(a) * .27, -.05, Math.sin(a) * .27], r: [0, -a, 0], wobble: 0, ...G }); }
  }
};
/* 사진(thumbs.js)으로 찍을 때의 모습 */
export function trimShape(k, id) { if (id === 'sub') { SHAPE.sub(k); k.push([-1.06, 0, 0]); SHAPE.screw(k); k.pop(); } else if (id === 'pearl') { SHAPE.shell(k); k.push([0, .12, -.55], [-.75, 0, 0]); SHAPE.lid(k); k.pop(); k.push([0, .36, .05]); SHAPE.gem(k); k.pop(); } else SHAPE[id](k); }

/* ---------- 수조에 놓기. put(모양, x, y, z, 크기) → 움직일 수 있는 조각. 매 순간 부를 함수를 돌려줘요 ---------- */
const SET = {
  castle(put) { const g = put('castle', -4.35, 1.75, -11.4, 1.3), m = put('mound', -4.35, .66, -11.3, 1.3); g.scale.z = .5; m.scale.z = .6; },
  sub(put) {
    const g = put('sub', 0, 7, -10.35, .92), s = put('screw', -1.06, 0, 0, 1, g); let way = 1, face = 0;
    return (t) => { const x = Math.sin(t * .055) * 16.5, v = Math.cos(t * .055); way = v > 0 ? 1 : -1; const q = clamp(v * 7, -1, 1); face = way > 0 ? (1 - Math.abs(q)) * HALF : Math.PI - (1 - Math.abs(q)) * HALF; g.position.set(x, 7 + Math.sin(t * .5) * .16, -10.35); g.rotation.set(0, face, Math.sin(t * .5 + 1) * .05); s.rotation.x = t * 7; };
  },
  crystal(put) {
    put('crystal', -2.1, 1.28, -9.05, 1); put('crystal', -12.6, 1.62, -9.1, .78); const stars = [[-2.5, 2.9, .24], [-1.6, 2.4, .2], [-2.1, 3.5, .3], [-1.1, 1.9, .18], [-12.9, 2.7, .2], [-12.2, 3.2, .25]].map(([x, y, s], i) => [put('glint', x, y, -8.55, s * 4), s * 4, i * 1.7]);
    return (t) => stars.forEach(([g, s, ph]) => { g.scale.setScalar(Math.max(.001, s * Math.max(0, Math.sin(t * 1.3 + ph)) ** 3)); g.rotation.z = t * .3 + ph; });
  },
  lotuslamp(put) { const list = [[-.9, 1.9, .8], [1.2, 3.1, .3], [-1.3, 4.3, -.4], [.8, 5.3, .9], [-.2, 6.3, -.2]].map(([x, y, z], i) => [put('lotuslamp', 11.2 + x, y, -4.9 + z, .95), y, 11.2 + x, i * 1.9]); return (t) => list.forEach(([g, y, x, ph]) => { g.position.y = y + Math.sin(t * .42 + ph) * .3; g.position.x = x + Math.sin(t * .23 + ph * 2) * .22; g.rotation.y = t * .16 + ph; g.rotation.z = Math.sin(t * .5 + ph) * .08; }); },
  pearl(put) {
    const list = [[0, 2.75, -1.75, 1.3, 0], [-3.5, 2.05, -1.7, .9, 2.1], [3.5, 2.05, -1.7, .9, 4.2]].map(([x, y, z, s, ph]) => { const g = put('shell', x, y, z, s); g.rotation.y = -x * .1; return [put('lid', 0, .12, -.55, 1, g), put('gem', 0, .36, .05, 1, g), ph]; });
    return (t) => list.forEach(([lid, gem, ph]) => { const o = smooth(clamp(Math.sin(t * .55 + ph) * 1.6 + .55, 0, 1)); lid.rotation.x = -.06 - o * .95; gem.position.y = .22 + o * .2 + Math.sin(t * 1.4 + ph) * .03 * o; gem.scale.setScalar(.55 + o * .5); gem.rotation.z = t * .3; });
  },
  jellylight(put) { const list = [[-1.5, 7.2, .9], [1.6, 6.1, 1], [-.4, 8.3, .2], [-1.9, 4.9, .6], [1.1, 7.9, -.3]].map(([x, y, z], i) => [put('jellylight', x, y, -3.6 + z, .8 + (i % 2) * .22), x, y, i * 1.37, .8 + (i % 2) * .22]); return (t) => list.forEach(([g, x, y, ph, s]) => { const q = Math.sin(t * 1.5 + ph); g.position.set(x + Math.sin(t * .2 + ph) * .3, y + Math.sin(t * .35 + ph) * .38 + q * .05, g.position.z); g.scale.set(s * (1 + q * .07), s * (1 - q * .09), s * (1 + q * .07)); }); }
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = (t) => t * t * (3 - 2 * t);
/* wet(kit): 물속 조각으로 만들기 · keep(조각): 수조에 넣기 (aquakit.js) */
export function setTrims(hall, wet, keep) {
  const moves = Object.keys(TRIM).filter((id) => TRIM[id].hall === hall && done(id)).map((id) => SET[id]((part, x, y, z, s = 1, on) => { const k = new Kit(); SHAPE[part](k); const g = wet(k); g.position.set(x, y, z); g.scale.setScalar(s); g.traverse((o) => { o.frustumCulled = false; }); if (on) on.add(g); else keep(g); return g; })).filter(Boolean);
  return moves.length ? (t) => moves.forEach((fn) => fn(t)) : null;
}

/* ---------- 바루와 이야기하거나 수조를 보다가 여는 창 ---------- */
/* drawn(id): 방금 완성됐을 때 */
export function createTrims({ panels, audio, coins, tip, drawn }) {
  let kind = null, working = false; const bar = (n, all) => { const i = el('i'); i.style.width = `${Math.min(100, n / all * 100)}%`; return el('div', 'bar', i, el('span', '', `${won(n)} / ${won(all)}`)); };
  async function give(id, n) {
    if (working) return; working = true; await loadShare(); const left = TRIM[id].cost - paid(id), k = Math.min(n, left, save.coins);
    if (!share.ready || share.off || k <= 0) { working = false; audio.nibble(); page(k <= 0 && left <= 0 ? '방금 친구가 마저 모아서 완성됐어요!' : '지금은 연결이 안 돼요. 잠시 뒤에 다시 해 주세요.'); return; }
    const all = paidBy(id, save.who) + k; coins(-k); save.met[`trim:${id}`] = all; touch(); jot((d) => { d.deco[id] = Math.max(d.deco[id] || 0, all); }, true); working = false;
    if (done(id)) { save.met[`trimx:${id}`] = 1; touch(); audio.fanfare(); panels.close(); drawn(id); return; } audio.coin(); page(`고마워요! ${TRIM[id].name}까지 ${won(TRIM[id].cost - paid(id))}개 남았어요.`);
  }
  function page(arg) {
    let said = ''; if (arg && typeof arg === 'object') kind = arg.tank || null; else said = arg || ''; if (!share.ready) loadShare().then(() => { if (panels.is('trims')) page(); });
    const list = Object.entries(TRIM).sort(([a, p], [b, q]) => (q.tank === kind) - (p.tank === kind) || done(a) - done(b)), n = list.filter(([id]) => done(id)).length;
    panels.fill(...head('수조 꾸미기', said || `셋이서 모은 솔방울로 수조를 꾸며요. 다 모이면 바로 물속에 나타나요! (${n} / ${list.length})`), share.off && !share.ready ? el('p', 'hint warn', '지금은 연결이 안 돼요. 잠시 뒤에 다시 열어 주세요.') : null, el('div', 'purse', '내 솔방울', icon('coin', 22), won(save.coins)),
      el('div', 'shop-list', list.map(([id, t]) => {
        const ok = done(id), left = t.cost - paid(id), by = WHO.map((w) => [penName(w), paidBy(id, w)]).filter(([, v]) => v).map(([name, v]) => `${name} ${won(v)}`).join(' · '), most = Math.min(left, save.coins);
        return el('div', `good${ok ? ' has' : ''}`, photo(`trim:${id}`, 76), el('div', '', el('b', '', t.name, el('small', 'first', t.where)), el('p', '', t.note), ok ? null : bar(paid(id), t.cost), by ? el('p', 'hint', by) : null, ok || !share.ready ? null : most > 0 ? el('div', 'btns', [100, 1000, most].filter((v, i, a) => v <= most && a.indexOf(v) === i).map((v) => btn(`${won(v)}개 보태기`, 'green', () => give(id, v)))) : el('span', 'hint', '솔방울이 없어요')), ok ? el('span', 'done-tag', '완성!') : null);
      })));
  }
  panels.add('trims', page);
  return {
    /* 친구가 완성한 장식을 수족관에 들어왔을 때 한 번 알려 줘요 */
    news(hall) { const id = Object.keys(TRIM).find((q) => TRIM[q].hall === hall && done(q) && !save.met[`trimx:${q}`]); if (!id) return false; save.met[`trimx:${id}`] = 1; touch(); audio.fanfare(); tip(`새 소식! ${TRIM[id].where}에 ${josa(TRIM[id].name, '이', '가')} 생겼어요. 셋이서 모은 솔방울로 꾸몄어요!`, 6000); return true; },
    /* 내가 낸 만큼이 공책에서 사라졌으면 (옛 화면이 덮어썼을 때) 다시 적어요 */
    mend() { if (!share.ready || !save.who) return; const book = bookOf(save.who).deco, lost = Object.keys(TRIM).filter((id) => (save.met[`trim:${id}`] || 0) > (book[id] || 0)); if (lost.length) jot((d) => lost.forEach((id) => { d.deco[id] = Math.max(d.deco[id] || 0, save.met[`trim:${id}`] || 0); })); }
  };
}
