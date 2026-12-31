/* 새해 꾸밈과 이벤트: 광장의 2027 조형물, 복주머니, 새해 인사, 불꽃놀이, 0시 카운트다운. season.js의 날짜에만 불러요 */
import { Kit, rect, textPlane } from '../../js/paper.js';
import { PAPER } from '../../js/config.js';
import { NEWYEAR_GIFT, NEWYEAR_TALK, NEWYEAR_AT, today } from './season.js';
import { ISLAND, ITEMS, RESIDENTS } from './data.js';
import { save, touch, addItem } from './save.js';
import { live } from './net.js';
import { PLACE, state } from './land.js';
import { pouch } from './furniture.js';

const HALF = Math.PI / 2, SNOW = '#FFFDF6', C = { bucket: 'crayon' }, P = PLACE.plaza, FIRE = [PAPER.red, PAPER.yellow, PAPER.sky, PAPER.green, PAPER.pink, '#FFFDF6'];
/* 굵은 색종이 숫자: 켜는 막대 (위, 오른쪽 위, 오른쪽 아래, 아래, 왼쪽 아래, 왼쪽 위, 가운데) */
const BARS = { 0: 'abcdef', 2: 'abged', 7: 'abc' }, BAR = { a: [0, 1.62, 1], b: [.36, 1.24], c: [.36, .5], d: [0, .13, 1], e: [-.36, .5], f: [-.36, 1.24], g: [0, .87, 1] };
function numeral(k, ch, x, color, tilt) {
  k.push([x, .34, 0], [0, 0, tilt]);
  [...BARS[ch]].forEach((b) => { const [bx, by, flat] = BAR[b]; k.box(flat ? 1.1 : .38, flat ? .38 : .98, .3, SNOW, { p: [bx, by, -.05] }).box(flat ? .98 : .26, flat ? .26 : .86, .34, color, { p: [bx, by, 0], ...C }); }); k.pop();
}
/* 청사초롱 */
const lantern = (k, x, y, z, s = 1) => k.push([x, y, z]).cyl(.15 * s, .15 * s, .2 * s, '#E8483C', { p: [0, .1 * s, 0], n: 8, bucket: 'glow' }).cyl(.15 * s, .15 * s, .16 * s, '#4C8AC8', { p: [0, -.08 * s, 0], n: 8, bucket: 'glow' }).cyl(.17 * s, .17 * s, .04 * s, PAPER.yellow, { p: [0, .21 * s, 0], n: 8 }).cyl(.17 * s, .17 * s, .04 * s, PAPER.yellow, { p: [0, -.17 * s, 0], n: 8 }).stick([0, -.18 * s, 0], [0, -.36 * s, 0], .022 * s, PAPER.yellow).pop();
function strung(k, a, b, n, sag) { let q = a; for (let i = 1; i <= n; i++) { const t = i / n, p = a.map((v, j) => v + (b[j] - v) * t); p[1] -= Math.sin(t * Math.PI) * sag; k.stick(q, p, .018, PAPER.bark); if (i < n) lantern(k, p[0], p[1] - .26, p[2], .8); q = p; } }
/* 수건으로 양머리를 한 종이 양 */
function sheep(k, x, z, a) {
  k.push([x, 0, z], [0, a, 0]); [[-.2, .16], [.2, .16], [-.2, -.16], [.2, -.16]].forEach(([p, q]) => k.cyl(.06, .06, .3, '#5B4636', { p: [p, .15, q], n: 7 }));
  k.ball(.46, SNOW, { p: [0, .62, -.04], s: [1, .86, .9], n: 13, m: 10, bucket: 'snow' }); for (let i = 0; i < 9; i++) { const q = i / 9 * 6.28; k.ball(.17, SNOW, { p: [Math.cos(q) * .4, .62 + Math.sin(q) * .32, .12], n: 8, m: 6, bucket: 'snow' }); }
  k.ball(.3, '#FBE3CF', { p: [0, 1.04, .26], s: [1, .95, .8], n: 13, m: 10 }); [-1, 1].forEach((q) => k.ball(.035, '#3B2A1E', { p: [q * .11, 1.07, .49], n: 6, m: 5 }).ball(.05, '#F9A9BE', { p: [q * .18, .97, .45], s: [1, .6, .5], n: 6, m: 5 }));
  k.cyl(.33, .32, .17, '#FFE9A8', { p: [0, 1.25, .22], n: 15, ...C }).box(.62, .04, .02, PAPER.red, { p: [0, 1.25, .54] }); [-1, 1].forEach((q) => k.ring(.12, .075, '#FFE9A8', { p: [q * .37, 1.24, .24], r: [0, HALF * .55 * q, 0], n: 14, ...C }).ball(.07, '#F2CF75', { p: [q * .39, 1.24, .26], n: 7, m: 5 })); k.pop();
}

export function decorateNewYear(scene, land) {
  const k = new Kit(), texts = [], round = (x, z, r) => land.colliders.push({ x, z, r });
  const text = (t, w, x, y, z, o) => { const m = textPlane(t, w, { font: '"Single Day"', weight: 400, color: '#B33429', ...o }); m.position.set(x, y, z); texts.push(m); };
  k.push([P.x, 0, P.z]);
  k.cyl(2.75, 2.85, .3, '#F0D9A8', { p: [0, .15, 0], s: [1, 1, .42], n: 26, bucket: 'kraft' }).cyl(2.6, 2.6, .06, SNOW, { p: [0, .32, 0], s: [1, 1, .4], n: 26 });
  ['2', '0', '2', '7'].forEach((c, i) => numeral(k, c, -1.85 + i * 1.23, [PAPER.red, '#F5A623', PAPER.green, '#4C8AC8'][i], [.05, -.03, .03, -.05][i]));
  sheep(k, -2.95, .95, .3); k.push([2.95, 0, .95], [0, -.2, 0], 1.7); pouch(k); k.pop();
  /* 새해 인사 현수막과 청사초롱 */
  [-3.6, 3.6].forEach((x) => k.cyl(.07, .1, 3.7, PAPER.bark, { p: [x, 1.85, -.75], n: 8, bucket: 'kraft' }).ball(.14, PAPER.yellow, { p: [x, 3.76, -.75], n: 9, m: 7 })); k.sheet(rect(6.9, .74), '#E8483C', { t: .06, p: [0, 2.78, -.7], ...C }).sheet(rect(6.6, .52), '#FFF6E4', { t: .05, p: [0, 2.89, -.65] });
  [[-5.4, 1.7], [5.4, 1.7]].forEach(([x, z]) => { k.cyl(.06, .09, 2.9, PAPER.bark, { p: [x, 1.45, z], n: 8, bucket: 'kraft' }).ball(.12, PAPER.yellow, { p: [x, 2.95, z], n: 8, m: 6 }); strung(k, [Math.sign(x) * 3.6, 3.5, -.75], [x, 2.8, z], 4, .3); }); k.pop();
  text('2027 새해 복 많이 받으세요', 5.9, P.x, 3.15, P.z - .58, { w: 1024, h: 90, size: 74 });
  const g = k.build(); g.add(...texts); g.traverse((o) => { o.frustumCulled = false; }); scene.add(g);
  land.colliders.push({ x: P.x, z: P.z, hx: 2.7, hz: .95, a: 0 }); [[-2.95, .95, .5], [2.95, .95, .5], [-3.6, -.75, .15], [3.6, -.75, .15], [-5.4, 1.7, .15], [5.4, 1.7, .15]].forEach(([x, z, r]) => round(P.x + x, P.z + z, r));
  state.props.push([P.x, P.z, 6, 3, '2027 조형물 자리예요']);
}

export function createNewYear({ audio, bits, coins, note, tip, talk, scene_, player, pos, panels, where, look }) {
  const met = (k) => save.met[`ny27-${k}`], mark = (k) => { save.met[`ny27-${k}`] = 1; touch(); }, greeted = () => Object.keys(RESIDENTS).filter(met).length;
  const { hat, coins: [lo, hi], greet, need, prize, prizeCoins } = NEWYEAR_GIFT; let firedAt = -1e9;
  /* 광장 위로 쏘는 종이 불꽃. 건물 안에서는 안 보여요 */
  function fireworks(n = 7) {
    if (where()) return; for (let i = 0; i < n; i++) setTimeout(() => {
      if (where()) return; const x = P.x + (Math.random() - .5) * 11, z = P.z - 2 - Math.random() * 4, y = 4 + Math.random() * 1.7; audio.puff(); for (let j = 0; j < 5; j++) bits.add([x, .6 + j * .25, z], [0, y * 1.5, 0], '#FFE27A', { life: .62, size: .9, gravity: 2 });
      setTimeout(() => { if (where()) return; audio.boom(); const a = FIRE[Math.floor(Math.random() * FIRE.length)], b = FIRE[Math.floor(Math.random() * FIRE.length)]; bits.burst([x, y, z], 44, [a, b, '#FFFDF6'], { speed: 3.6, up: .5, gravity: 1.3, life: 1.8, size: 1.9 }); }, 620);
    }, i * 460);
  }
  const leftText = () => { const s = Math.floor((NEWYEAR_AT - Date.now()) / 1000); return s > 0 ? `2027년까지 ${s >= 3600 ? `${Math.floor(s / 3600)}시간 ` : ''}${Math.floor(s % 3600 / 60)}분 남았어요!` : '2027년 양의 해가 밝았어요!'; };
  async function open() {
    const day = `day-${today()}`; let pick = null;
    await scene_({ x: P.x, z: P.z + 1.4, far: true }, async () => {
      pick = await talk.say('2027 광장', [leftText(), met(day) ? '오늘 복주머니는 열었어요. 내일 또 하나 생겨요!' : '복주머니가 불룩해요. 무엇이 들어 있을까요?'], [...(met(day) ? [] : [['bag', '복주머니 열기']]), ['fire', '불꽃놀이 하기'], ['wish', '새해 소원 쓰기'], ['no', '다음에']]);
    });
    if (pick === 'wish') panels.show('board'); if (pick === 'fire') shoot();
    if (pick === 'bag') {
      const n = lo + Math.floor(Math.random() * ((hi - lo) / 10 + 1)) * 10, first = !save.stash[hat]; mark(day); if (first) { addItem(hat); save.seen[hat] = save.seen[hat] || { n: 1, max: 0 }; if (!save.wear.head) save.wear.head = hat; note(hat, '양머리를 받았어요!'); }
      coins(n); touch(); look(); audio.fanfare(); player().hop(.9, true); bits.burst([pos.x, 2.6, pos.z], 50, FIRE, { speed: 3.6, life: 1.7 }); tip(`새해 복 많이 받으세요! 복주머니에서 ${ISLAND.coin} ${n}개가 나왔어요${first ? '. 양머리는 가방에서 쓰고 벗어요' : ''}`, 5200);
    }
  }
  function shoot() { const t = performance.now(); if (t - firedAt < 9000) { tip('폭죽을 다시 채우는 중이에요. 조금만 기다려 주세요!'); return; } firedAt = t; player().hop(.8, true); fireworks(); live.send('fire', {}); }
  /* 주민에게 새해 인사: 한 명에 한 번, 다 모으면 상품 */
  const canGreet = (id) => !met(id) && (id === 'squirrel' ? save.kit : save.met[id]);
  async function hello(id, n) {
    n.hop(.8, true); player().hop(.5); await scene_({ x: (n.spot.x + pos.x) / 2, z: (n.spot.z + pos.z) / 2 - (id === 'squirrel' ? .8 : 0) }, () => talk.say(id, NEWYEAR_TALK[id])); if (met(id)) return; mark(id); coins(greet); audio.coin(); note('coin', `세뱃돈 ${greet}개`);
    const c = greeted(); if (c < need || met('prize')) { tip(met('prize') ? `새해 인사를 ${c}명에게 했어요!` : `새해 인사 ${c} / ${need}명! 다 하면 선물이 있어요`, 3600); return; }
    mark('prize'); addItem(prize); save.seen[prize] = { n: 1, max: 0 }; coins(prizeCoins); audio.fanfare(); note(prize, `${ITEMS[prize].name}을 받았어요!`); tip(`${need}명에게 새해 인사를 했어요! ${ITEMS[prize].name}와 ${ISLAND.coin} ${prizeCoins}개를 받았어요`, 5600); bits.burst([pos.x, 2.6, pos.z], 50, FIRE, { speed: 3.6, life: 1.7 });
  }
  /* 0시 카운트다운: 섬에 있는 모두가 함께 봐요 */
  const big = document.createElement('div'); big.className = 'mill-shout ny-count'; big.setAttribute('aria-live', 'polite'); big.hidden = true; document.body.append(big); let shown = '';
  if (NEWYEAR_AT > Date.now()) {
    const timer = setInterval(() => {
      const s = Math.ceil((NEWYEAR_AT - Date.now()) / 1000); if (s > 10) return; const text = s > 0 ? String(s) : '2027!'; if (text === shown) return; shown = text; big.hidden = false; big.textContent = text;
      if (s > 0) { audio.pop(); return; } clearInterval(timer); audio.melody('G4:1 C5:1 E5:1 G5:2 E5:1 G5:3', .18, 'triangle', .4); fireworks(16); tip('새해 복 많이 받으세요! 광장에 새 복주머니가 생겼어요', 7000); setTimeout(() => { big.hidden = true; }, 4200);
    }, 200);
  }
  return { spot: { x: P.x, z: P.z + .9, h: 2.6, r: 3.3, weak: true, get label() { return met(`day-${today()}`) ? '2027 광장 구경하기' : '복주머니 열어 보기'; }, run: open }, canGreet, hello, fireworks, greeted };
}
