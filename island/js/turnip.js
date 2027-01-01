/* 순무 장사: 일요일에 두더지 두둑에게 사서, 월요일부터 토요일까지 곰실 상점에 팔아요. 다음 일요일이 되면 시들어요.
   값은 한국 날짜로 정해져서 모두에게 같아요 (서버가 필요 없어요). 오전과 오후, 일주일에 열두 번 바뀌어요.
   산 개수와 판 개수를 met에 따로 세요. 둘 다 늘기만 하는 수라서, 기기 두 대의 기록이 합쳐져도 한 번 판 순무를 또 팔 수 없어요 */
import { VILLAGERS } from '../../js/config.js';
import { ISLAND } from './data.js';
import { icon } from './icons.js';
import { save, touch } from './save.js';
import { world } from './net.js';
import { clockNow, roll } from './weather.js';
import { Sticker } from '../../js/actors.js';
import { AT, buildStall, moleArt } from './turnipart.js';
import { el, btn, head, won, josa } from './panels.js';

/* 한 번에 사고파는 묶음, 한 주에 살 수 있는 개수 */
export const TURNIP = { pack: 10, max: 60 };
const KST = 9 * 3600e3, SALT = 98, DAYS = ['일', '월', '화', '수', '목', '금', '토'], HALVES = ['오전', '오후'];

/* ---------- 값 ---------- */
/* week: 그 주 일요일의 날 번호 · slot: 월요일 오전이 0, 토요일 오후가 11, 일요일은 -1 */
export function slotAt(ms) { const t = ms + KST, day = Math.floor(t / 864e5), dow = (day + 4) % 7; return { day, dow, week: day - dow, slot: dow ? (dow - 1) * 2 + (t % 864e5 >= 432e5 ? 1 : 0) : -1 }; }
/* 한 주의 값: 출렁출렁(wave) · 작은 산(hill) · 껑충(peak) · 내리막(fall) */
export function weekOf(week) {
  const r = (i) => roll(week * SALT + i), buy = 90 + Math.floor(r(0) * 21), k = r(1), kind = k < .34 ? 'wave' : k < .64 ? 'hill' : k < .8 ? 'peak' : 'fall', from = 2 + Math.floor(r(2) * 5), rate = []; let q = .96 - r(3) * .12;
  for (let i = 0; i < 12; i++) {
    const j = r(10 + i), n = i - from;
    if (kind === 'wave') { const up = (Math.floor((i + Math.floor(r(4) * 3)) / 2)) % 2; rate.push(up ? 1.04 + j * .3 : .68 + j * .22); continue; }
    if (kind === 'hill' && n >= 0 && n < 5) { rate.push([1.02, 1.22, 1.42 + r(5) * .3, 1.3, 1.05][n] + (j - .5) * .08); continue; }
    if (kind === 'peak' && n >= 0 && n < 5) { rate.push([1.1, 1.6, 2.2 + r(5) * .6, 1.7, 1.15][n] + (j - .5) * .1); continue; }
    if (n === 5 && kind !== 'fall') q = .62 + j * .12; rate.push(q); q -= .025 + j * .035;
  }
  return { buy, kind, price: rate.map((v) => Math.max(20, Math.round(buy * v))) };
}
/* 날마다 하나씩 도는 소문: 내일 오를지 내릴지. 네 번에 세 번쯤 맞아요 */
const SAYS = {
  bunny: ['깡충! 내일은 순무 값이 뛸 것 같아! 내 귀가 쫑긋했거든.', '내일은 값이 내려갈 것 같아. 당근이었으면 안 내렸을 텐데.'],
  penguin: ['펭! 찌가 쑥 들어가는 꿈을 꿨어. 내일은 오른다, 펭!', '펭... 내일은 값이 미끄러질 것 같아. 얼음처럼 쭈욱.'],
  cat: ['냐옹. 내일은 오를 것 같으니까 그냥 낮잠이나 자면 된다냥.', '내일은 내릴 것 같다냥. 나라면 오늘 팔고 생선 산다냥.'],
  sheep: ['메에~ 꽃들판에 좋은 바람이 불어. 내일은 오르려나 봐!', '메에... 구름이 낮게 깔렸어. 내일은 내릴 것 같아.']
};
export function rumor(day, week) {
  const n = day - week; if (n < 1) return null; const who = Object.keys(SAYS)[Math.floor(roll(day * 13 + 5) * 4)];
  if (n === 6) return { who, text: '내일이 되면 순무가 다 시든대! 남은 건 오늘 꼭 팔아!' };
  const p = weekOf(week).price, up = Math.max(p[n * 2], p[n * 2 + 1]) > p[n * 2 - 1], right = roll(day * 13 + 6) < .75; return { who, text: SAYS[who][up === right ? 0 : 1] };
}

/* ---------- 섬에서 ---------- */
export function createTurnip({ scene, land, panels, audio, bits, coins, tip, note, talk, scene_, pos, cast, shopping, toShop }) {
  const now = () => slotAt(clockNow() + (world.mode === 'shared' ? world.skew * 1000 : 0)), M = () => save.met, key = (k, w) => `tn:${k}:${w}`, stall = buildStall(scene, land), C = ISLAND.coin;
  const bought = (w) => M()[key('b', w)] || 0, sold = (w) => M()[key('s', w)] || 0, left = (w) => Math.max(0, bought(w) - sold(w)), have = () => { const t = now(); return t.slot < 0 && !bought(t.week) ? 0 : left(t.week); };
  let want = 0, shown = '', pick = null, mole = null, seen = '', look = 0;
  const stamp = (t) => `${t.week}:${t.slot}`;

  function buy(n) {
    const t = now(), { buy: cost } = weekOf(t.week); if (t.slot >= 0) { page('오늘은 살 수 없어요. 일요일에 다시 오세요!'); return; }
    n = Math.min(n, TURNIP.max - bought(t.week)); if (n < TURNIP.pack) return; if (save.coins < cost * n) { audio.nibble(); page(`${C}이 ${won(cost * n - save.coins)}개 모자라요.`); return; }
    M()[key('b', t.week)] = bought(t.week) + n; touch(); coins(-cost * n); audio.pick(); note('turnip', `순무 ${n}개를 샀어요!`); want = 0; page(`순무 ${n}개를 ${won(cost * n)}${C}에 샀어요. 내일부터 곰실 상점에서 팔 수 있어요!`);
  }
  function sell(n) {
    const t = now(); if (t.slot < 0 || stamp(t) !== shown) { audio.pop(); page('방금 값이 바뀌었어요! 새 값을 보고 정해 주세요.'); return; }
    const w = weekOf(t.week), p = w.price[t.slot]; n = Math.min(n, left(t.week)); if (n < 1) return;
    M()[key('s', t.week)] = sold(t.week) + n; M()[key('g', t.week)] = (M()[key('g', t.week)] || 0) + n * p; const win = M()[key('g', t.week)] - sold(t.week) * w.buy; if (win > (M()['tn:top'] || 0)) M()['tn:top'] = win;
    touch(); coins(n * p); audio.coin(); const d = (p - w.buy) * n; if (d >= 1500) { audio.fanfare(); bits.burst([pos.x, 2, pos.z], 26, ['#FFE27A', '#FFFDF6', '#E3A6CF'], { speed: 2.4, up: 2.4 }); }
    want = 0; page(`순무 ${n}개를 ${won(n * p)}${C}에 팔았어요! ${d > 0 ? `산 값보다 ${won(d)}개 벌었어요.` : d < 0 ? `산 값보다 ${won(-d)}개 밑졌어요. 다음엔 오를 거예요!` : '산 값 그대로예요.'}`);
  }

  /* ---------- 시세 그래프: 누르거나 올리면 그때 값을 읽어 줘요 ---------- */
  const NS = 'http://www.w3.org/2000/svg', s = (tag, a, ...kids) => { const e = document.createElementNS(NS, tag); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); e.append(...kids); return e; };
  function chart(week, upto, title) {
    const w = weekOf(week), W = 360, H = 176, L = 34, R = 8, T = 14, B = 26, list = w.price.slice(0, upto + 1), top = Math.max(150, Math.ceil(Math.max(...list, w.buy) / 50) * 50 + 10), x = (i) => L + (i + .5) * (W - L - R) / 12, y = (v) => T + (1 - v / top) * (H - T - B);
    const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, class: 'tn-chart', role: 'group', 'aria-label': title }), step = top > 220 ? 100 : 50, read = el('p', 'tn-read'), at = Math.min(pick === null ? upto : pick, upto), dots = [], cross = s('line', { y1: T, y2: H - B, class: 'cross' });
    for (let v = 0; v < top; v += step) svg.append(s('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), class: v ? 'grid' : 'base' }), s('text', { x: L - 6, y: y(v) + 4.5, 'text-anchor': 'end' }, String(v)));
    DAYS.slice(1).forEach((d, i) => svg.append(s('text', { x: (x(i * 2) + x(i * 2 + 1)) / 2, y: H - 7, 'text-anchor': 'middle', class: !title.startsWith('지난') && i === Math.floor(upto / 2) ? 'day on' : 'day' }, d)));
    svg.append(cross, s('line', { x1: L, x2: W - R, y1: y(w.buy), y2: y(w.buy), class: 'paid' }), s('polyline', { points: list.map((v, i) => `${x(i)},${y(v)}`).join(' '), class: 'run' }));
    list.forEach((v, i) => { const d = s('circle', { cx: x(i), cy: y(v), r: 4.5 }); dots.push(d); svg.append(d); });
    const show = (i) => { dots.forEach((d, j) => { d.setAttribute('class', j === i ? 'on' : ''); d.setAttribute('r', j === i ? 7 : 4.5); }); cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); read.replaceChildren(`${DAYS[1 + (i >> 1)]}요일 ${HALVES[i % 2]} `, el('b', '', `${list[i]}${C}`), ` · 일요일 값(${w.buy})${list[i] === w.buy ? '과 같아요' : `보다 ${Math.abs(list[i] - w.buy)} ${list[i] > w.buy ? '높아요' : '낮아요'}`}`); };
    list.forEach((v, i) => { const hit = s('rect', { x: x(i) - (W - L - R) / 24, y: T, width: (W - L - R) / 12, height: H - T - 2, fill: 'transparent', tabindex: 0, role: 'button', 'aria-label': `${DAYS[1 + (i >> 1)]}요일 ${HALVES[i % 2]} ${v}${C}` }); ['pointerenter', 'focus', 'click'].forEach((k) => hit.addEventListener(k, () => { pick = i; show(i); })); svg.append(hit); });
    show(at); return el('section', 'tn-box', el('span', 'lbl', title), svg, el('p', 'tn-key', el('i', ''), '일요일 값'), read);
  }

  /* ---------- 창 ---------- */
  function stepper(max, go, label, first = max) {
    const P = TURNIP.pack; want = Math.max(P, Math.min(want || first, max)); const b = btn('', 'green', () => go(want)), n = el('b', ''), minus = btn('−', 'plain pm', () => turn(-P)), plus = btn('+', 'plain pm', () => turn(P)), all = btn('전부', 'plain', () => { want = max; audio.pop(); draw(); });
    const draw = () => { n.textContent = `${want}개`; b.textContent = label(want); minus.disabled = want <= P; plus.disabled = all.disabled = want >= max; }, turn = (d) => { want = Math.max(P, Math.min(max, want + d)); audio.pop(); draw(); };
    minus.setAttribute('aria-label', `${P}개 덜`); plus.setAttribute('aria-label', `${P}개 더`); draw(); return el('div', 'tn-step', el('div', 'step', minus, n, plus), all, b);
  }
  function page(said) {
    if (typeof said !== 'string') { said = ''; want = 0; pick = null; } const t = now(), w = weekOf(t.week), mine = left(t.week), got = bought(t.week); shown = stamp(t);
    if (t.slot < 0) {
      const room = TURNIP.max - got, can = Math.min(room, Math.floor(save.coins / w.buy / TURNIP.pack) * TURNIP.pack);
      panels.fill(...head('순무 장사', said || '오늘은 일요일, 순무 사는 날이에요! 밤 12시까지 살 수 있어요.'),
        el('div', 'tn-now', icon('turnip', 72), el('div', '', el('span', '', '오늘 사는 값'), el('b', '', icon('coin', 30), String(w.buy)), el('span', '', `이번 주에 ${got}개 샀어요 (${TURNIP.max}개까지)`))),
        can >= TURNIP.pack ? stepper(can, buy, (n) => `${n}개 사기 (${won(n * w.buy)})`, TURNIP.pack) : el('p', 'hint', room < TURNIP.pack ? '이번 주에 살 수 있는 만큼 다 샀어요. 내일부터 값을 지켜보세요!' : `${C}이 모자라요. 10개를 사려면 ${won(w.buy * TURNIP.pack)}개가 있어야 해요.`), rules(), chart(t.week - 7, 11, '지난주 순무 값'));
      return;
    }
    const p = w.price[t.slot], was = t.slot ? w.price[t.slot - 1] : w.buy, d = p - was, r = rumor(t.day, t.week), at = shopping();
    panels.fill(...head('순무 시세', said || (mine ? '비쌀 때 팔아요. 일요일이 되면 시들어요!' : '값은 날마다 오전과 오후에 바뀌어요.')),
      el('div', 'tn-now', icon('turnip', 72), el('div', '', el('span', '', `${DAYS[t.dow]}요일 ${HALVES[t.slot % 2]} 값`), el('b', '', icon('coin', 30), String(p), el('em', d > 0 ? 'up' : d < 0 ? 'down' : '', d ? `${d > 0 ? '▲' : '▼'} ${Math.abs(d)}` : '그대로')), mine ? el('span', '', `내 순무 ${mine}개 · 팔면 ${won(mine * p)} (${p >= w.buy ? '+' : '−'}${won(Math.abs(p - w.buy) * mine)})`) : el('span', '', got ? '이번 주 순무는 다 팔았어요' : '이번 주에는 순무를 안 샀어요'))),
      mine ? (at ? stepper(mine, sell, (n) => `${n}개 팔기 (${won(n * p)})`) : el('div', 'good go', icon('coin', 44), el('div', '', el('p', '', '순무는 곰실 상점에서 사 줘요.')), btn('팔러 가기', 'green', () => { panels.close(); toShop(() => panels.show('turnip')); }))) : el('p', 'hint', '일요일마다 상점 앞 큰길 아래 장터에 순무 장수 두둑이 와요. 그때 사 두면 돼요!'),
      chart(t.week, t.slot, '이번 주 순무 값'), r ? el('div', 'tn-say', el('b', '', VILLAGERS[r.who].name), el('p', '', r.text)) : null, mine ? el('p', 'hint', '소문은 네 번에 세 번쯤 맞아요.') : rules());
  }
  const rules = () => el('ul', 'ct-rules', el('li', '', `일요일에 ${TURNIP.pack}개씩, 한 주에 ${TURNIP.max}개까지 사요.`), el('li', '', '월요일부터 토요일까지 곰실 상점에서 팔아요. 값은 낮 12시와 밤 12시에 바뀌어요.'), el('li', '', '산 값보다 쌀 때도 있고, 아주 가끔 두 배 넘게 뛰기도 해요.'), el('li', '', '다음 일요일이 되면 남은 순무는 시들어요.'));
  panels.add('turnip', page);

  /* ---------- 두둑 ---------- */
  const FIRST = ['안녕! 난 두둑. 밭두둑 할 때 두둑, 주머니가 두둑할 때도 두둑이야!', '땅속에서 캔 순무를 일요일마다 팔러 와. 사 두었다가 월요일부터 토요일 사이에 곰실 상점에 팔면 돼.', '값은 오전 오후로 바뀌어. 쌀 땐 참고, 비쌀 때 파는 거지! 다음 일요일이 되면 시들어 버리니까 그것만 조심해.'];
  const CHAT = [['불로소득 아니냐고? 천만에! 날마다 시세판까지 걸어가야 하니까 발로소득이야!'], ['땅속은 겨울에도 따뜻해. 대신 휴대폰이 안 터져.'], ['욕심부리다가 토요일 밤에 운 친구를 여럿 봤어. 나도 그중 하나고.'], ['순무를 한 번에 다 팔지 말고 나눠 팔아 봐. 마음이 편하거든.'], ['이 안전모? 땅 위로 나올 때 머리를 자주 부딪혀서 써.'], ['순무 김치 먹어 봤어? 안 팔리면 그거라도 담가야지, 뭐.']];
  async function moleTalk() {
    mole.hop(.6); await scene_({ x: (AT.mole.x + pos.x) / 2, z: (AT.mole.z + pos.z) / 2 }, async () => {
      const first = !M().mole; if (first) { await talk.say('mole', FIRST); M().mole = 1; touch(); } const w = weekOf(now().week);
      const a = await talk.say('mole', [`오늘 순무는 하나에 ${w.buy}${C}! ${first ? '첫 장사 한번 해 볼래?' : w.buy < 97 ? '오늘은 싸게 가져왔어!' : w.buy > 104 ? '이번 주는 좀 비싸. 그래도 알이 꽉 찼어!' : '몇 개 줄까?'}`], [['buy', '순무 볼래요'], ['how', '다시 설명해 줘요'], ['chat', '얘기하자'], ['bye', '다음에']]);
      if (a === 'buy') panels.show('turnip'); if (a === 'how') await talk.say('mole', FIRST.slice(1)); if (a === 'chat') await talk.say('mole', CHAT[Math.floor(Math.random() * CHAT.length)]);
    });
  }
  const spots = [{ x: AT.board.x, z: AT.board.z + .85, h: 2.3, r: 1.35, label: '순무 시세 보기', run: () => panels.show('turnip') }, { x: AT.mole.x, z: AT.mole.z, h: 2.15 + AT.step, r: 1.75, label: '두둑에게 말 걸기', on: () => now().slot < 0, run: moleTalk }];

  /* 지난주에 못 판 순무: 한 번만 알려 주고, 오래된 기록은 지워요 */
  function wither() {
    const t = now(), old = Object.keys(M()).filter((k) => /^tn:[bsg]:\d+$/.test(k) && Number(k.slice(5)) < t.week), n = [...new Set(old.map((k) => Number(k.slice(5))))].filter((w) => w > (M()['tn:x'] || 0)).reduce((a, w) => a + left(w), 0);
    if (!old.length) return 0; M()['tn:x'] = Math.max(M()['tn:x'] || 0, ...old.map((k) => Number(k.slice(5)))); old.forEach((k) => { delete M()[k]; }); touch(); return n;
  }
  const news = () => { const t = now(), n = have(), w = weekOf(t.week); return t.slot < 0 ? '오늘은 일요일! 상점 앞 큰길 아래 장터에 순무 장수 두둑이 왔어요' : !n ? '' : t.dow === 6 ? `오늘이 지나면 순무가 시들어요! 남은 순무 ${n}개, 지금 값은 ${w.price[t.slot]}${C}이에요` : `순무 값이 나왔어요! 지금 하나에 ${w.price[t.slot]}${C}이에요 (산 값 ${w.buy})`; };
  function tell() { const n = wither(), t = news(); if (n) tip(`지난주에 못 판 순무 ${n}개가 시들었어요. 두둑이 밭 거름으로 가져갔어요`, 6000); else if (t) tip(t, 5600); }

  return {
    spots, page, have, tell, news,
    arrive() { mole = new Sticker('mole', moleArt()); cast.push(mole); scene.add(mole.root); mole.root.position.set(AT.mole.x, AT.step, AT.mole.z); },
    update(dt, clock, free) {
      if (mole && mole.root.visible) { const d = Math.hypot(pos.x - AT.mole.x, pos.z - AT.mole.z); mole.lookX = d < 3 ? Math.max(-1, Math.min(1, (pos.x - AT.mole.x) / 2.4)) * .4 : 0; if (talk.open && document.getElementById('talkName').textContent === VILLAGERS.mole.name && document.getElementById('talkNext').hidden) mole.talking = .12; mole.update(dt, 0, 0, clock); }
      if (clock < look) return; look = clock + 2; const t = now(), k = stamp(t); if (k === seen) return; const first = !seen; seen = k; const w = weekOf(t.week);
      stall.set(t.slot < 0 ? { sunday: true, price: w.buy } : { price: w.price[t.slot], diff: w.price[t.slot] - (t.slot ? w.price[t.slot - 1] : w.buy), half: HALVES[t.slot % 2] }); if (mole) mole.root.visible = t.slot < 0;
      if (!first) { if (panels.is('turnip')) page('순무 값이 새로 나왔어요!'); else if (free) tell(); }
    }
  };
}
