/* 마을사무소의 종이섬 은행 기계(ATM): 모양과 화면. 돈을 세는 규칙은 bank.js */
import { CAST } from '../../js/config.js';
import { rect } from '../../js/paper.js';
import { ISLAND } from './data.js';
import { icon } from './icons.js';
import { save } from './save.js';
import { WHO, nameOfWho } from './mail.js';
import { BANK, bankOpen, openGift, settle, passbook, putMoney, takeMoney, wire, dealings, watchBank, checkBank } from './bank.js';
import { el, btn, head, won, ago } from './panels.js';

const K = { bucket: 'kraft' }, C = { bucket: 'crayon' }, FONT = { font: '"Single Day"', weight: 400 };
/* 기계: 민트색 몸통, 비스듬한 화면과 글자판, 지폐가 삐죽 나온 틈, 머리 위의 솔방울 */
export function atmMachine(k, names, x, z) {
  k.push([x, 0, z]);
  k.box(1.06, .1, .66, '#8C5E3C', { p: [0, .05, 0], ...K }).box(.96, .86, .56, '#58B99A', { p: [0, .53, 0], ...C }).box(.96, .72, .3, '#58B99A', { p: [0, 1.3, -.13], ...C }).box(1.08, .1, .62, '#FFF8E6', { p: [0, .98, .03] });
  /* 화면 */
  k.sheet(rect(.8, .5), '#FFF8E6', { t: .05, p: [0, 1.11, .03], wobble: 0 }).sheet(rect(.68, .38), '#1F4B74', { t: .04, p: [0, 1.17, .08], wobble: 0 });
  /* 글자판과 초록 단추 */
  for (let i = 0; i < 9; i++) k.box(.075, .035, .06, '#8E94A8', { p: [-.3 + (i % 3) * .1, 1.045, -.0 + Math.floor(i / 3) * .085 + .07] }); [['#E8685C', .07], ['#F2C14B', .155], ['#5DB56B', .24]].forEach(([q, zz]) => k.box(.13, .035, .06, q, { p: [.06, 1.045, zz] }));
  /* 카드 넣는 곳과 돈 나오는 곳 */
  k.box(.2, .05, .05, '#3B2A1E', { p: [.32, 1.045, .15] }).box(.13, .012, .1, '#F58FB0', { p: [.32, 1.085, .17], r: [-.5, 0, 0] });
  k.sheet(rect(.62, .2), '#3B8F75', { t: .04, p: [0, .6, .285], wobble: 0 }).box(.48, .05, .03, '#2B3A33', { p: [0, .7, .33] }); [['#CFE6B8', -.07, .08], ['#F6E2A2', .05, -.05]].forEach(([q, xx, r]) => k.box(.3, .012, .17, q, { p: [xx, .7, .38], r: [.3, r, 0] }));
  k.sheet(rect(.56, .24), '#FFF8E6', { t: .03, p: [0, .28, .285], wobble: 0 });
  /* 간판과 솔방울 */
  k.sheet(rect(1.12, .32), '#F2C14B', { t: .1, p: [0, 1.66, .0] }).sheet(rect(1, .22), '#FFF8E6', { t: .05, p: [0, 1.71, .07], wobble: 0 }); [-.5, .5].forEach((q) => k.ball(.05, '#E8685C', { p: [q, 2, .06], n: 8, m: 6, ...C }));
  k.ball(.16, '#B97B47', { p: [0, 2.1, .02], s: [.85, 1.1, .85], n: 11, m: 8, ...K }); [0, 1, 2].forEach((i) => k.ring(.125 - i * .028, .022, '#8C5E3C', { p: [0, 2.05 + i * .075, .02], r: [Math.PI / 2, 0, 0], n: 14, ...K }));
  k.pop(); names.push(['종이섬 은행', .9, x, 1.825, z + .15, { size: 78, color: '#2F7F68', ...FONT }], ['저금 · 이체', .64, x, 1.36, z + .145, { w: 300, size: 62, color: '#FFE9A3', ...FONT }], ['이자 3%', .5, x, .4, z + .345, { w: 220, size: 66, color: '#B33429', ...FONT }]);
}

const span = (ms) => { const h = Math.ceil(ms / 36e5), d = Math.floor(h / 24); return d ? `${d}일${h % 24 ? ` ${h % 24}시간` : ''}` : h > 1 ? `${h}시간` : '한 시간 안'; };
const SAY = { in: '안녕하세요! 종이섬 은행이에요.', out: '얼마를 찾으실래요?', send: '친구가 지금 섬에 없어도 도착해요.', log: '친구와 주고받은 이체예요.' }, COIN = ISLAND.coin;

export function createAtm({ panels, audio, coins, tip, note, busy }) {
  const st = { tab: 'in', n: 0, to: null, memo: '', from: 'hand', sure: false }; let sending = false;
  const face = (w, s) => Object.assign(new Image(s, s), { src: CAST[w].src, alt: '', className: 'atm-face' });
  const again = (said) => { if (panels.is('atm')) panels.redraw('atm', { said }); };
  const go = (tab) => { Object.assign(st, { tab, n: 0, sure: false }); audio.paper(); again(); };
  const paid = (got) => { audio.coin(); return `이자 ${won(got)}${COIN}이 통장에 들어왔어요!`; };

  const thanks = (n) => { audio.fanfare(); return `은행 개설 기념으로 통장에 ${won(n)}${COIN}을 넣어 드렸어요!`; };
  function book() {
    const b = passbook(), live = bankOpen();
    return el('div', 'atm-book', el('div', 'sum', el('span', '', '내 통장'), el('b', '', icon('coin', 34), won(b.sum))),
      el('p', '', !live ? '지금은 섬과 연결이 끊겨 있어요.' : b.sum || b.next ? el('span', '', '다음 이자 ', el('em', '', b.next ? `약 ${won(b.next)}개` : '아직 없음'), ` · ${span(b.left)}${b.left > 36e5 ? ' 뒤' : ''}`) : `${BANK.days}일마다 이자 ${Math.round(BANK.rate * 100)}%가 붙어요`),
      el('p', 'in', `가진 ${COIN} ${won(save.coins)}개${b.paid ? ` · 지금까지 받은 이자 ${won(b.paid)}개` : ''}`));
  }
  /* 얼마나: 숫자 칸과 더하기 단추. 치는 동안 화면을 새로 그리지 않아서 글자판이 닫히지 않아요 */
  function amount(top, label, act, low = 1) {
    const input = el('input'); input.type = 'text'; input.inputMode = 'numeric'; input.autocomplete = 'off'; input.maxLength = 9; input.placeholder = '0'; input.setAttribute('aria-label', `${COIN} 몇 개`); st.n = Math.min(st.n, top);
    const b = btn('', 'green', () => { if (st.n >= low && st.n <= top) act(st.n); }), set = (n, typed) => { st.n = Math.max(0, Math.min(top, n)); if (!typed || n > top) input.value = st.n ? won(st.n) : ''; b.textContent = label(st.n); b.disabled = st.n < low; plus.forEach(([p, v]) => { p.disabled = v ? st.n + v > top : top < low || st.n === top; }); zero.disabled = !st.n; };
    const plus = [10, 100, 1000, 0].map((v) => [btn(v ? `+${won(v)}` : '전부', 'plain', () => { audio.pop(); set(v ? st.n + v : top); }), v]), zero = btn('지우기', 'plain', () => { audio.paper(); set(0); });
    input.addEventListener('input', () => set(Number(input.value.replace(/\D/g, '')) || 0, true)); input.addEventListener('blur', () => set(st.n)); input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); input.blur(); } });
    set(st.n); return [el('div', 'atm-amount', icon('coin', 34), input, el('span', '', '개')), el('div', 'atm-plus', plus.map(([p]) => p), zero), el('div', 'foot', b)];
  }
  const FAIL = { offline: '연결이 잠깐 끊겼어요. 솔방울은 그대로예요. 조금 뒤에 다시 해 주세요.', short: `${COIN}이 모자라요.`, no: '다시 한번 해 주세요.' };

  function saving() {
    const put = st.tab === 'in', top = put ? save.coins : passbook().sum;
    if (!bankOpen()) return [el('p', 'hint', FAIL.offline)]; if (!top) return [el('p', 'hint', put ? `넣을 ${COIN}이 없어요. 물고기나 열매를 모아 곰실 상점에 팔면 생겨요!` : '통장이 비어 있어요. 먼저 넣어 주세요!')];
    return amount(top, (n) => (n ? `${won(n)}개 ${put ? '저금하기' : '찾기'}` : put ? '저금하기' : '찾기'), (n) => {
      const r = (put ? putMoney : takeMoney)(n, coins); if (r !== 'ok') { audio.nibble(); again(FAIL[r]); return; } audio.coin(); st.n = 0; again(put ? `${won(n)}개를 저금했어요!` : `${won(n)}개를 찾았어요!`);
    });
  }
  function sendTab() {
    const mates = WHO.filter((w) => w !== save.who); if (!mates.includes(st.to)) st.to = null; if (!bankOpen()) return [el('p', 'hint', FAIL.offline)]; const sum = passbook().sum, top = Math.min(BANK.max, st.from === 'bank' ? sum : save.coins);
    if (st.sure) return [el('div', 'atm-sure', face(st.to, 64), el('p', '', el('b', '', nameOfWho(st.to)), '님에게'), el('strong', '', icon('coin', 34), `${won(st.n)}개`), st.memo ? el('p', 'memo', `"${st.memo}"`) : null, el('p', 'hint', `${st.from === 'bank' ? '통장' : `가진 ${COIN}`}에서 나가요. 보낸 뒤에는 되돌릴 수 없어요.`)),
      el('div', 'foot', btn('보내기', 'green', send), btn('고치기', 'plain', () => { st.sure = false; audio.paper(); again(); }))];
    const pill = (on, fn, ...kids) => { const b = el('button', `pill${on ? ' on' : ''}`, ...kids); b.type = 'button'; b.setAttribute('aria-pressed', String(on)); b.addEventListener('click', () => { fn(); audio.pop(); again(); }); return b; };
    const memo = el('input'); memo.type = 'text'; memo.maxLength = BANK.memo; memo.placeholder = '한마디 (안 써도 돼요)'; memo.value = st.memo; memo.setAttribute('aria-label', '한마디'); memo.addEventListener('input', () => { st.memo = memo.value; });
    return [el('div', 'row-wrap to', el('span', 'lbl', '받는 친구'), mates.map((w) => pill(st.to === w, () => { st.to = w; }, face(w, 38), nameOfWho(w)))),
      el('div', 'row-wrap to', el('span', 'lbl', '어디에서'), pill(st.from === 'hand', () => { st.from = 'hand'; }, `가진 것 ${won(save.coins)}`), pill(st.from === 'bank', () => { st.from = 'bank'; }, `통장 ${won(sum)}`)),
      el('div', 'rename atm-memo', memo), top < BANK.min ? el('p', 'hint', `여기에는 보낼 ${COIN}이 모자라요. ${BANK.min}개부터 보낼 수 있어요.`) : amount(top, (n) => (n >= BANK.min ? `${won(n)}개 보내기` : `${BANK.min}개부터 보낼 수 있어요`), () => { if (!st.to) { audio.nibble(); again('받는 친구를 골라 주세요!'); return; } st.memo = st.memo.trim(); st.sure = true; audio.paper(); again(); }, BANK.min)];
  }
  async function send() {
    if (sending) return; sending = true; const { to, n, memo, from } = st, name = nameOfWho(to), r = await busy(() => wire(to, n, memo, from, coins)); sending = false; if (r === 'busy') return; st.sure = false;
    if (r === 'ok' || r === 'later') { Object.assign(st, { n: 0, memo: '', tab: 'log' }); audio[r === 'ok' ? 'fanfare' : 'paper'](); }
    else audio.nibble();
    const said = r === 'ok' ? `${name}님에게 ${won(n)}개를 보냈어요!` : r === 'later' ? '연결이 끊겨서 잠깐 기다리고 있어요. 이어지면 저절로 보내져요.' : r === 'many' ? `${name}님이 아직 안 받은 이체가 ${BANK.wait}건이에요. 받은 다음에 또 보내 주세요.` : FAIL[r];
    if (panels.is('atm')) again(said); else tip(said, 4500);
  }
  function log() {
    const list = dealings().slice(0, 30); if (!list.length) return [el('p', 'hint', '아직 주고받은 이체가 없어요.')];
    return [el('div', 'atm-log', list.map((q) => { const w = q.way === 'in' ? q.by : q.to; return el('div', q.way, face(w, 40), el('div', '', el('b', '', q.way === 'in' ? `${nameOfWho(w)}님이 보냄` : `${nameOfWho(w)}님에게`), q.m ? el('p', '', `"${q.m}"`) : null, el('small', '', `${ago(q.at)}${q.way === 'in' ? '' : q.wait ? ' · 보내는 중' : q.done ? ' · 받았어요' : ' · 아직 안 들어왔어요'}`)), el('strong', '', `${q.way === 'in' ? '+' : '−'}${won(q.c)}`)); }))];
  }
  panels.add('atm', (arg) => {
    const o = arg && typeof arg === 'object' ? arg : {}; if (o.tab) Object.assign(st, { tab: o.tab, n: 0, sure: false }); else if (!('said' in o)) Object.assign(st, { tab: 'in', n: 0, sure: false });
    const gift = openGift(), got = settle(), tabs = [['in', '넣기'], ['out', '찾기'], ['send', '이체'], ['log', '내역']];
    panels.fill(...head('종이섬 은행', gift ? thanks(gift) : got ? paid(got) : o.said || SAY[st.tab]), book(), el('div', 'tabs', tabs.map(([id, name]) => { const t = el('button', `tab${st.tab === id ? ' on' : ''}`, name); t.type = 'button'; t.setAttribute('aria-pressed', String(st.tab === id)); t.addEventListener('click', () => go(id)); return t; })),
      ...(st.tab === 'send' ? sendTab() : st.tab === 'log' ? log() : saving()).flat(),
      st.tab === 'in' || st.tab === 'out' ? el('p', 'hint', `${BANK.days}일마다 이자 ${Math.round(BANK.rate * 100)}%가 통장에 쌓여요. 중간에 넣거나 찾은 ${COIN}은 통장에 있던 시간만큼 이자를 쳐요. 언제든 찾을 수 있어요.`) : null);
  });

  /* ---------- 친구가 보낸 솔방울이 들어왔을 때 ---------- */
  const typing = () => { const a = document.activeElement; return !!a && a.tagName === 'INPUT'; }, redraw = () => { if (!typing() && !sending && !st.sure) again(); };
  let free = () => true;
  watchBank((list, first) => {
    const all = list.reduce((t, q) => t + q.c, 0); coins(all); audio.coin(); note('coin', `${COIN} ${won(all)}개`);
    const q = list.sort((a, b) => b.c - a.c)[0], names = [...new Set(list.map((m) => nameOfWho(m.by)))], text = list.length > 1 ? `${names.join(', ')}님이 이체 ${list.length}건으로 ${COIN} ${won(all)}개를 보냈어요!` : `${names[0]}님이 ${COIN} ${won(all)}개를 보냈어요!${q.m ? ` "${q.m}"` : ''}`;
    const say = () => { if (!free()) { setTimeout(say, 1500); return; } audio.coin(); tip(text, 6000); }; setTimeout(say, first ? 10500 : 200);
  }, redraw);
  return {
    ready(fn) { free = fn; },
    /* 섬에 들어왔을 때: 개설 기념 선물이나 이자가 들어왔으면 알려 주고, 온 이체를 받아요 */
    arrive() {
      checkBank(); setTimeout(() => {
        const gift = openGift(), got = settle(), text = gift ? `종이섬 은행이 문을 열었어요! 기념으로 내 통장에 ${COIN} ${won(gift)}개를 넣어 드렸어요. 마을사무소에서 찾을 수 있어요` : got ? `저금한 ${COIN}에 이자 ${won(got)}개가 붙었어요! 통장에 쌓아 두었어요` : ''; if (!text) return; if (gift) note('coin', `통장에 ${won(gift)}개`);
        const say = () => { if (!free()) { setTimeout(say, 1500); return; } audio[gift ? 'fanfare' : 'coin'](); tip(text, gift ? 7000 : 5500); }; say();
      }, 20500);
    }
  };
}
