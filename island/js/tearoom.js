/* 솔방울 찻집 일손 돕기: 하루 한 번, 손님 다섯 명의 차를 만들어요. 주민마다 좋아하는 차가 늘 똑같아서, 외워 두면 단골이 돼요.
   처음 온 날은 다 말해 주고, 두 번째에는 반만, 그다음부터는 "늘 마시던 걸로!" */
import { VILLAGERS } from '../../js/config.js';
import { ITEMS, ISLAND } from './data.js';
import { icon } from './icons.js';
import { save, touch } from './save.js';
import { dayNo } from './trip.js';
import { roll } from './weather.js';
import { CUPS } from './trinkets.js';
import { el, btn, head, won, josa } from './panels.js';

export const TEAS = [['솔잎차', '#8FAF5A', '초록 숲 냄새'], ['귤차', '#F2A33C', '새콤달콤'], ['보리차', '#B5793C', '구수한 맛'], ['장미차', '#E58AA0', '꽃밭 한 모금'], ['코코아', '#7A4A32', '달콤 쌉싸름']];
const STEEP = ['연하게', '알맞게', '진하게'], TOPS = ['계피', '민트 잎', '우유 거품', '귤 조각', '쿠키'], ZONES = [[.2, .4], [.47, .67], [.75, .95]], HONEY = ['꿀은 빼고', '꿀 한 숟갈', '꿀 두 숟갈', '꿀 세 숟갈'];
/* [차, 꿀, 우리기, 고명, 처음 하는 말, 끝말] */
const TASTE = { bear: [2, 3, 1, 4, '안녕! 나는', '부탁해. 꿀은 꼭!'], bunny: [3, 1, 0, 1, '깡충! 나는', '주세요!'], cat: [4, 2, 1, 2, '냐옹.', '달라냥.'], penguin: [0, 0, 2, 1, '펭! 나는', '부탁해, 펭!'], sheep: [3, 2, 1, 2, '메에~ 저는', '주세요오.'], squirrel: [2, 1, 2, 4, '콩콩! 저는', '부탁드려요!'], owl: [0, 1, 2, 0, '부엉. 나는', '부탁하네.'], capybara: [1, 2, 0, 3, '저는요오,', '주세요오.'], beaver: [2, 0, 2, 0, '뚝딱! 나는', '부탁해!'], rooster: [1, 1, 1, 4, '꼬끼오! 나는', '부탁해!'] };
const USUAL = { bear: '늘 마시던 걸로 부탁해. 알지?', bunny: '깡충! 늘 마시던 거!', cat: '늘 그거 달라냥.', penguin: '펭! 늘 마시던 걸로!', sheep: '메에~ 늘 마시던 거요오.', squirrel: '콩콩! 늘 그걸로 주세요!', owl: '부엉. 늘 마시던 걸로 하지.', capybara: '늘 마시던 걸로요오.', beaver: '뚝딱! 늘 그거!', rooster: '꼬끼오! 늘 마시던 걸로!' };
const THANKS = [['...음, 이것도 새로운 맛이네요.', '다음에는 더 맛있게 부탁해요!'], ['따뜻해서 좋아요!', '조금 다르지만 맛있어요!'], ['거의 완벽해요!', '아주 맛있어요!'], ['바로 이 맛이에요!', '완벽해요! 눈이 번쩍 뜨였어요!']];
export const TEAROOM = { guests: 5, pay: 10, cloth: 'teakerchief', hook: 'apronhook', need: 7, regular: 3 };

/* 이틀에 한 번씩 열 명이 모두 와요 */
export function guestsOf(day) { const ids = Object.keys(TASTE), half = Math.floor(day / 2), list = ids.map((id, i) => [roll(half * 31 + i * 7), id]).sort((a, b) => a[0] - b[0]).map((q) => q[1]); return list.slice((day % 2) * 5, (day % 2) * 5 + 5); }
const orderOf = (id, seen) => { const [t, h, s, p, a, b] = TASTE[id]; return !seen ? `${a} ${josa(TEAS[t][0], '을', '를')} ${STEEP[s]} 우려서, ${HONEY[h]}${h ? ' 넣고' : ''}, 위에 ${josa(TOPS[p], '을', '를')} 올려 ${b}` : seen === 1 ? `${a} ${TEAS[t][0]}에 ${josa(TOPS[p], '을', '를')} 올려 ${b} 나머지는 기억하지?`.replace('기억하지?', /요|려/.test(b) ? '기억하시죠?' : '기억하지?') : USUAL[id]; };

export function createTearoom({ panels, audio, coins, gain, note, face }) {
  let G = null, tick = 0;
  const M = () => save.met, done = () => M()['tea:d'] === dayNo(), love = (id) => Math.min(TEAROOM.regular, M()[`tc:${id}`] || 0);

  /* ---------- 잔 그림 ---------- */
  function cup(c, q, t = 0) {
    const g = c.getContext('2d'), W = c.width, H = c.height; g.clearRect(0, 0, W, H); g.save(); g.scale(W / 200, H / 200); g.lineJoin = 'round'; g.lineCap = 'round'; const ink = '#4A372B', line = (w = 4) => { g.strokeStyle = ink; g.lineWidth = w; g.stroke(); };
    g.fillStyle = 'rgba(90,60,30,.14)'; g.beginPath(); g.ellipse(100, 178, 72, 10, 0, 0, 7); g.fill(); g.fillStyle = '#FFFDF6'; g.beginPath(); g.ellipse(96, 168, 66, 13, 0, 0, 7); g.fill(); line(); g.beginPath(); g.ellipse(152, 112, 20, 22, 0, 0, 7); g.lineWidth = 15; g.strokeStyle = ink; g.stroke(); g.lineWidth = 8; g.strokeStyle = '#F6D9A8'; g.stroke();
    g.beginPath(); g.moveTo(42, 82); g.quadraticCurveTo(46, 164, 78, 166); g.lineTo(114, 166); g.quadraticCurveTo(146, 164, 150, 82); g.closePath(); g.fillStyle = '#F6D9A8'; g.fill(); line(); g.beginPath(); g.ellipse(96, 82, 54, 15, 0, 0, 7); g.fillStyle = '#FFF6E4'; g.fill(); line();
    if (q.tea !== null) { const [, col] = TEAS[q.tea]; g.save(); g.beginPath(); g.ellipse(96, 84, 47, 11, 0, 0, 7); g.clip(); g.fillStyle = col; g.globalAlpha = q.steep === null ? .55 : [.6, .82, 1][q.steep]; g.fillRect(0, 60, 200, 60); g.restore(); }
    for (let i = 0; i < (q.honey || 0); i++) { g.fillStyle = '#FFC94A'; g.beginPath(); g.ellipse(74 + i * 22, 88, 8, 3, 0, 0, 7); g.fill(); }
    if (q.top !== null) { g.save(); g.translate(96, 78); [() => { [-10, 8].forEach((x, i) => { g.save(); g.translate(x, -4); g.rotate(i ? .5 : -.4); g.fillStyle = '#B5713C'; g.beginPath(); g.roundRect(-4, -24, 9, 34, 4); g.fill(); line(3); g.restore(); }); }, () => [-.7, .7].forEach((a) => { g.save(); g.rotate(a); g.fillStyle = '#5DB56B'; g.beginPath(); g.ellipse(0, -13, 8, 17, 0, 0, 7); g.fill(); line(3); g.beginPath(); g.moveTo(0, -2); g.lineTo(0, -24); line(2); g.restore(); }), () => { g.fillStyle = '#FFFDF6'; [[-22, 2, 15], [0, -6, 20], [22, 2, 15]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); line(3); }); g.beginPath(); g.ellipse(0, 7, 34, 8, 0, 0, 7); g.fill(); }, () => { g.fillStyle = '#F9A13B'; g.beginPath(); g.arc(0, -4, 19, Math.PI, 0); g.closePath(); g.fill(); line(3); [-.9, 0, .9].forEach((a) => { g.beginPath(); g.moveTo(0, -5); g.lineTo(Math.sin(a) * 15, -5 - Math.cos(a) * 15); g.strokeStyle = '#FFE2B0'; g.lineWidth = 3; g.stroke(); }); }, () => { g.fillStyle = '#E3B071'; g.beginPath(); g.arc(2, -8, 18, 0, 7); g.fill(); line(3); g.fillStyle = '#6B4226'; [[-5, -14], [8, -12], [2, -2]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }); }][q.top](); g.restore(); }
    if (q.steep !== null) { g.strokeStyle = 'rgba(150,130,110,.5)'; g.lineWidth = 5; [66, 96, 126].forEach((x, i) => { g.beginPath(); g.moveTo(x, 50); g.bezierCurveTo(x - 9 + Math.sin(t + i) * 5, 38, x + 9, 26, x + Math.sin(t + i) * 6, 12); g.stroke(); }); } g.restore();
  }

  /* ---------- 일하기 ---------- */
  const fresh = () => ({ tea: null, honey: 0, steep: null, top: null, over: false }), id = () => G.list[G.n];
  function start() { clearInterval(tick); G = { list: guestsOf(dayNo()), n: 0, stars: 0, log: [], q: fresh(), step: 0, peek: false }; audio.paper(); page(); }
  const pick = (names, key, extra) => el('div', 'tr-picks', names.map((t, i) => { const b = el('button', `tr-pick${G.q[key] === i ? ' on' : ''}`, extra ? extra(i) : null, el('b', '', t)); b.type = 'button'; b.addEventListener('click', () => { G.q[key] = i; audio.pop(); page(); }); return b; }));
  function steeper() {
    const mark = el('i'), box = el('div', 'tr-steep', ...ZONES.map(([a, b], i) => Object.assign(el('span', '', STEEP[i]), { style: `left:${a * 100}%;width:${(b - a) * 100}%` })), mark), go = btn('찻잎 꺼내기!', 'green big', () => stop()); let v = 0, last = performance.now();
    clearInterval(tick); tick = setInterval(() => { const now = performance.now(); v += Math.min(.1, (now - last) / 1000) / 3.4; last = now; mark.style.left = `${Math.min(100, v * 100)}%`; if (!box.isConnected) { clearInterval(tick); return; } if (v >= 1) { G.q.over = true; stop(); } }, 30);
    const stop = () => { clearInterval(tick); const near = ZONES.map(([a, b], i) => [Math.abs(v - (a + b) / 2), i]).sort((a, b) => a[0] - b[0])[0][1], hit = ZONES.findIndex(([a, b]) => v >= a && v <= b); G.q.steep = hit < 0 ? near : hit; G.q.miss = hit < 0; audio[hit < 0 ? 'nibble' : 'pick'](); G.step = 3; page(hit < 0 ? '앗, 조금 어긋났어요!' : `${STEEP[hit]} 잘 우러났어요!`); };
    return [box, el('div', 'foot', go)];
  }
  function serve() {
    clearInterval(tick); const w = id(), [t, h, s, p] = TASTE[w], q = G.q, hit = [q.tea === t, q.honey === h, q.steep === s && !q.miss, q.top === p].filter(Boolean).length, stars = Math.max(0, hit - 1), m = M(), perfect = hit === 4 && !G.peek; m[`tv:${w}`] = (m[`tv:${w}`] || 0) + 1; G.stars += stars; let gift = false;
    if (perfect && (m[`tc:${w}`] || 0) < TEAROOM.regular) { m[`tc:${w}`] = (m[`tc:${w}`] || 0) + 1; if (m[`tc:${w}`] === TEAROOM.regular) { gift = true; gain(`cup${w}`); } } touch(); audio[stars > 2 ? 'fanfare' : stars ? 'pick' : 'nibble']();
    G.log.push({ w, stars, perfect, gift }); G.said = { w, stars, hit, perfect, gift, peek: G.peek, wrong: [[q.tea !== t, '차'], [q.honey !== h, '꿀'], [q.steep !== s || q.miss, '우리는 시간'], [q.top !== p, '고명']].filter((x) => x[0]).map((x) => x[1]) }; G.step = 9; page();
  }
  function next() { G.n++; G.q = fresh(); G.step = 0; G.peek = false; G.said = null; if (G.n < G.list.length) { audio.paper(); page(); } else end(); }
  function end() {
    const m = M(), pay = G.stars * TEAROOM.pay, first = !m.teas; m['tea:d'] = dayNo(); m.teas = (m.teas || 0) + 1; if (pay) coins(pay); const got = []; if (first) got.push(TEAROOM.cloth); if (m.teas === TEAROOM.need) got.push(TEAROOM.hook); got.forEach((i) => gain(i)); touch(); audio.fanfare(); const { stars, log } = G; G = null;
    panels.show('tearoom', { over: { stars, log, pay, got } });
  }

  const hearts = (w) => el('span', 'tr-love', '♥'.repeat(love(w)) + '♡'.repeat(TEAROOM.regular - love(w)));
  function book() { return el('div', 'tr-book', Object.keys(TASTE).map((w) => { const n = love(w), seen = M()[`tv:${w}`]; return el('div', n >= TEAROOM.regular ? 'on' : seen ? '' : 'far', face(w, 42), el('b', '', VILLAGERS[w].name), hearts(w), n >= TEAROOM.regular ? icon(`cup${w}`, 30) : null); })); }
  function page(arg) {
    const said = typeof arg === 'string' ? arg : '';
    if (!G) {
      const o = arg && arg.over; if (o) { panels.fill(...head('오늘의 일손 끝!', '...고마워. 덕분에 한숨 돌렸어.'), el('div', 'mill-result', el('strong', '', `별 ${o.stars}개`), el('p', '', `손님 다섯 분에게 차를 드렸어요`), o.pay ? el('p', '', `품삯으로 ${ISLAND.coin} ${o.pay}개를 받았어요`) : null, o.got.map((i) => el('p', 'won', icon(i, 44), `${josa(ITEMS[i].name, '을', '를')} 받았어요!`)), o.log.filter((q) => q.gift).map((q) => el('p', 'won', icon(`cup${q.w}`, 44), `${josa(VILLAGERS[q.w].name, '이', '가')} 단골이 됐어요!`))), el('span', 'lbl top', '단골 수첩'), book(), el('p', 'hint', '내일은 다른 손님 다섯 분이 와요. 좋아하는 차를 외워 두세요!')); return; }
      const names = guestsOf(dayNo()).map((w) => VILLAGERS[w].name).join(', ');
      panels.fill(...head('찻집 일손 돕기', done() ? '...오늘은 다 했어. 내일 또 부탁해.' : '...손님이 다섯 분이나 와. 도와줄래?'), done() ? null : el('div', 'foot', btn('앞치마 두르기', 'green', start)), el('p', 'hint', done() ? '날마다 한 번 도울 수 있어요.' : `오늘의 손님: ${names}. 주문을 잘 듣고 찻잎, 꿀, 우리는 시간, 고명을 맞춰요.`), el('span', 'lbl top', '단골 수첩'), book(), el('p', 'hint', `한 친구의 차를 도치에게 묻지 않고 세 번 꼭 맞히면 단골이 되고, 그 친구만의 찻잔을 받아요. 지금까지 ${M().teas || 0}번 도왔어요.${(M().teas || 0) < TEAROOM.need ? ` ${TEAROOM.need}번 도우면 ${josa(ITEMS[TEAROOM.hook].name, '을', '를')} 줘요.` : ''}`)); return;
    }
    const w = id(), q = G.q, seen = M()[`tv:${w}`] || 0, c = el('canvas', 'tr-cup'); c.width = c.height = 320; cup(c, q);
    const ready = [q.tea !== null, true, q.steep !== null, q.top !== null], STEPS = ['찻잎 고르기', '꿀 넣기', '우려내기', '고명 올리기'], s = G.said;
    const talk_ = s ? THANKS[s.stars][(G.n + s.hit) % 2] : orderOf(w, seen), work = s ? el('div', 'tr-after', el('p', 'stars', '★'.repeat(s.stars) + '☆'.repeat(3 - s.stars)), s.wrong.length ? el('p', '', `${s.wrong.join(', ')} 취향이 조금 달랐어요.`) : el('p', '', s.peek ? '꼭 맞았어요! 다음에는 묻지 않고 맞혀 봐요.' : love(w) >= TEAROOM.regular ? '단골의 차를 완벽하게 기억하고 있네요!' : `단골까지 ${TEAROOM.regular - love(w)}번 남았어요.`), s.gift ? el('p', 'won', icon(`cup${w}`, 54), `${josa(ITEMS[`cup${w}`].name, '을', '를')} 받았어요!`) : null, el('div', 'foot', btn(G.n < 4 ? '다음 손님' : '마치기', 'green', next)))
      : el('div', 'tr-work', el('b', 'tr-step', `${G.step + 1}. ${STEPS[G.step]}`), G.step === 0 ? pick(TEAS.map((t) => t[0]), 'tea', (i) => Object.assign(el('i', 'leaf'), { style: `background:${TEAS[i][1]}` })) : G.step === 1 ? pick(['빼기', '한 숟갈', '두 숟갈', '세 숟갈'], 'honey') : G.step === 2 ? steeper() : pick(TOPS, 'top'),
        G.step === 2 ? null : el('div', 'foot', G.step ? btn('앞으로', 'plain', () => { if (G.step === 3) { G.q.steep = null; G.q.miss = false; } G.step--; audio.pop(); page(); }) : null, G.step < 3 ? Object.assign(btn('다음', 'green', () => { G.step++; audio.pop(); page(); }), { disabled: !ready[G.step] }) : Object.assign(btn('차 드리기', 'green', serve), { disabled: !ready[3] })));
    panels.fill(...head('솔방울 찻집', said || `손님 ${G.n + 1} / ${G.list.length} · 별 ${G.stars}개`), el('div', 'tr', el('div', 'tr-guest', face(w, 74), el('div', 'tr-say', el('b', '', VILLAGERS[w].name, hearts(w)), el('p', '', talk_))), el('div', 'tr-table', c, work)),
      !s && seen ? el('p', 'hint', G.peek ? `도치의 쪽지: ${orderOf(w, 0)}` : el('button', 'tr-peek', '도치에게 살짝 물어보기'), G.peek ? null : ' (별은 받지만 단골 도장은 못 받아요)') : null);
    const ask = document.querySelector('.tr-peek'); if (ask) { ask.type = 'button'; ask.addEventListener('click', () => { G.peek = true; audio.paper(); page(); }); }
    if (s && s.stars > 1) { let t = 0; clearInterval(tick); tick = setInterval(() => { if (!c.isConnected) { clearInterval(tick); return; } cup(c, q, t += .12); }, 50); }
  }
  panels.add('tearoom', page);
  return { open() { if (!G) { panels.show('tearoom'); return; } panels.show('tearoom'); }, done, get game() { return G; }, taste: TASTE };
}
