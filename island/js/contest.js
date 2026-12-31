/* 주말 대회: 토요일은 낚시, 일요일은 곤충. 그날 잡은 것 가운데 서로 다른 몇 가지의 크기를 더해 겨뤄요. 신청은 필요 없어요.
   요일과 상품은 data.js의 CONTEST를 고치면 돼요. 기록은 모두 mm로 세요 */
import { Kit, rect, textPlane } from '../../js/paper.js';
import { CAST, PAPER } from '../../js/config.js';
import { CONTEST, ITEMS, WATERS, ISLAND } from './data.js';
import { icon } from './icons.js';
import { save, touch } from './save.js';
import { me, sendContest, readContest } from './net.js';
import { kday, dowOf } from './weather.js';
import { PLACE, state } from './land.js';
import { MORE } from './furniture.js';
import { el, btn, head, won, josa } from './panels.js';

const AT = { x: PLACE.plaza.x - 3.9, z: PLACE.plaza.z - 3.9 }, KINDS = ['fish', 'bug'];
export const kindOf = (day) => KINDS.find((k) => CONTEST[k].day === dowOf(day)) || null;
/* 낚시 대회의 물은 주마다 바뀌어요 */
export const waterOf = (day) => CONTEST.waters[Math.floor((Date.parse(day) / 864e5 + 3) / 7) % CONTEST.waters.length];

/* 광장 한쪽의 대회장: 줄무늬 천막과 트로피 */
export function buildBooth(scene, land) {
  const k = new Kit(), { x, z } = AT, C = { bucket: 'crayon' }, K = { bucket: 'kraft' }; k.push([x, 0, z]);
  [[-1.15, -.55], [1.15, -.55], [-1.15, .5], [1.15, .5]].forEach(([a, b]) => k.cyl(.055, .07, 2.1, PAPER.bark, { p: [a, 1.05, b], n: 8, ...K }));
  for (let i = 0; i < 7; i++) { const c = i % 2 ? '#FFFDF6' : '#4C8AC8', a = -1.2 + i * .4; k.sheet(rect(.4, 1.42), c, { t: .05, p: [a, 2.02, .66], r: [-1.18, 0, 0], wobble: 0 }).sheet([[-.2, 0], [.2, 0], [.2, -.2], [.1, -.29], [0, -.32], [-.1, -.29], [-.2, -.2]], c, { t: .05, p: [a, 2.05, .66], wobble: 0 }); }
  k.box(2.1, .62, .6, '#E3B982', { p: [0, .31, .1], ...K }).box(2.24, .08, .74, '#C98A4B', { p: [0, .66, .1], ...K }).sheet(rect(1.62, .42), '#FFF6E4', { t: .04, p: [0, .1, .42] });
  k.push([-.62, .7, .1], [0, .2, 0], .62); MORE.fishcup(k); k.pop(); k.push([.62, .7, .1], [0, -.2, 0], .62); MORE.bugcup(k); k.pop(); k.pop();
  const g = k.build(), m = textPlane('주말 대회', 1.5, { w: 384, h: 110, size: 86, color: '#2F6FB0', font: '"Single Day"', weight: 400 }); m.position.set(x, .32, z + .47); g.add(m); g.traverse((o) => { o.frustumCulled = false; }); scene.add(g);
  land.colliders.push({ x, z: z + .05, hx: 1.25, hz: .55, a: 0 }); state.props.push([x, z + .6, 1.7, 1.6, '대회장 앞은 비워 주세요']);
}

export function createContest({ audio, coins, gain, panels, tip }) {
  const C = () => save.contest, total = () => Object.values(C().best).reduce((a, b) => a + b, 0), kind = () => kindOf(kday()), text = (k, s) => CONTEST[k].text(s);
  let ranks = null, loading = false, tab = 'today', sending = false, timer = 0, state_ = 'ok';
  /* 날이 바뀌면 오늘의 기록을 새로 시작해요 */
  function fresh() { const d = kday(); if (C().day !== d) { C().day = d; C().best = {}; C().sent = 0; C().done = 0; } return d; }
  const fits_ = (id) => { const k = kind(); return k === 'fish' ? ITEMS[id].kind === waterOf(kday()) : k === 'bug' && ITEMS[id].kind === 'bug'; };
  /* 방금 잡은 것. 기록이 좋아지면 알려 줄 말을 돌려줘요 */
  function record(id, mm) {
    const k = kind(); if (!k || !mm || !fits_(id)) return null; fresh();
    const c = C(), was = total(), list = { ...c.best }; list[id] = Math.max(list[id] || 0, mm);
    c.best = Object.fromEntries(Object.entries(list).sort((a, b) => b[1] - a[1]).slice(0, CONTEST[k].best)); const now = total(), n = Object.keys(c.best).length; if (now <= was) return null;
    c.top[k] = Math.max(c.top[k] || 0, now); let said = `${CONTEST[k].name} 기록 ${text(k, now)}!${n < CONTEST[k].best ? ` (${n} / ${CONTEST[k].best}가지)` : ''}`;
    if (n === CONTEST[k].best && !c.done) { c.done = 1; coins(CONTEST.join); said = `${CONTEST[k].best}가지를 다 채웠어요! 참가상 ${ISLAND.coin} ${CONTEST.join}개`; if (!c.gift[k]) { c.gift[k] = 1; gain(CONTEST[k].gift); said += `와 ${josa(ITEMS[CONTEST[k].gift].name, '을', '를')} 받았어요`; } }
    touch(); later(3000); return said;
  }
  const later = (ms) => { clearTimeout(timer); timer = setTimeout(send, ms); };
  async function send() {
    const k = kind(), day = kday(); if (!k || C().day !== day || sending) return; const score = total(); if (!score || score <= C().sent) return;
    sending = true; state_ = 'send'; const r = await sendContest(day, score, Object.entries(C().best).sort((a, b) => b[1] - a[1])[0][0]); sending = false; state_ = r || 'offline';
    if (r === 'ok') { if (C().day === day) { C().sent = score; touch(); } if (total() > score) later(11000); await load(); } else if (r === 'slow') later(11000); else if (r === 'offline') later(45000); else if (panels.is('contest')) page();
  }
  async function load() { loading = true; const r = await readContest(); loading = false; if (r && typeof r === 'object') ranks = r; else if (!ranks) ranks = null; panels.redraw('contest'); return r; }
  /* 지난 대회 상품: 3주 안에 와서 받아요 */
  const waiting = () => (ranks ? ranks.prizes.filter((p) => !C().got[p.d] && kindOf(p.d)) : []);
  function claim(p) {
    const k = kindOf(p.d), c = C(); if (c.got[p.d]) return; c.got[p.d] = 1; c.got = Object.fromEntries(Object.keys(c.got).sort().slice(-20).map((d) => [d, 1])); coins(CONTEST.rank[p.r - 1]); audio.fanfare(); let said = `${ISLAND.coin} ${CONTEST.rank[p.r - 1]}개를 받았어요!`;
    if (p.r === 1 && !c.cup[k]) { c.cup[k] = 1; gain(CONTEST[k].cup); said = `${josa(ITEMS[CONTEST[k].cup].name, '과', '와')} ${said}`; } touch(); page(said);
  }
  const dayName = (d) => { const [, m, q] = d.split('-').map(Number); return `${m}월 ${q}일`; }, about = (d) => { const k = kindOf(d); return k === 'fish' ? `${WATERS[waterOf(d)]} 낚시` : '곤충'; };
  /* 다가오는 대회: [며칠 뒤, 날짜] */
  const coming = () => [0, 1, 2, 3, 4, 5, 6, 7].map((n) => [n, kday(-n)]).filter(([, d]) => kindOf(d));
  function mine(k) {
    const best = Object.entries(C().day === kday() ? C().best : {}), n = CONTEST[k].best, place = ranks && C().sent ? ranks.today.findIndex((r) => r.o === me.id) + 1 : 0;
    return el('div', 'ct-card', el('b', '', `오늘의 내 기록 ${best.length ? text(k, total()) : ''}`), el('div', 'ct-slots', Array.from({ length: n }, (_, i) => { const [id, s] = best[i] || []; return el('div', id ? 'on' : '', id ? icon(id, 52) : el('i', '', '?'), el('span', '', id ? text(k, s) : '비었어요')); })),
      el('p', 'hint', !best.length ? k === 'fish' ? `오늘 ${WATERS[waterOf(kday())]}에서 물고기를 낚으면 저절로 기록돼요!` : '오늘 곤충을 잡으면 저절로 기록돼요!' : state_ === 'send' ? '순위표에 올리는 중...' : state_ === 'none' ? '순위표를 준비하고 있어요. 기록은 잘 남아 있어요.' : state_ === 'offline' ? '연결이 되면 순위표에 다시 올릴게요.' : place ? `지금 ${place}등이에요! 더 큰 것을 잡으면 기록이 바뀌어요.` : '더 큰 것을 잡으면 기록이 바뀌어요.'));
  }
  function table(k) {
    const names = [...(k ? [['today', '오늘 순위']] : []), ...(ranks ? ranks.last.map((l, i) => [`last${i}`, `${dayName(l.d)} ${kindOf(l.d) === 'fish' ? '낚시' : '곤충'}`]) : [])]; if (!names.length) return [el('p', 'hint', loading ? '순위표를 가져오는 중이에요...' : '아직 지난 대회 기록이 없어요. 이번 주말에 첫 주인공이 돼 보세요!')];
    if (!names.some(([q]) => q === tab)) tab = names[0][0]; const old = tab === 'today' ? null : ranks.last[Number(tab.slice(4))], list = old ? old.rows : ranks && ranks.today, kk = old ? kindOf(old.d) : k;
    const tabs = el('div', 'tabs', names.map(([q, t]) => { const b = el('button', `tab${tab === q ? ' on' : ''}`, t); b.type = 'button'; b.setAttribute('aria-pressed', String(tab === q)); b.addEventListener('click', () => { tab = q; audio.pop(); page(); }); return b; }));
    if (!list) return [tabs, el('p', 'hint', loading ? '순위표를 가져오는 중이에요...' : '순위표를 아직 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요.')];
    return [tabs, list.length ? el('ol', 'ranks', list.map((r, i) => el('li', r.o === me.id ? 'mine' : '', el('i', `no n${i + 1}`, String(i + 1)), Object.assign(new Image(36, 36), { src: CAST[r.w].src, alt: '' }), el('b', '', r.n), r.i ? icon(r.i, 34) : null, el('span', '', text(kk, r.s))))) : el('p', 'hint', '아직 아무도 없어요. 첫 번째 주인공이 돼 보세요!')];
  }
  function page(said) {
    const k = kind(), c = C();
    panels.fill(...head('주말 대회', said || (k ? `오늘은 ${CONTEST[k].name}! 밤 12시에 끝나요.` : '토요일은 낚시, 일요일은 곤충! 신청하지 않아도 저절로 참가해요.')),
      waiting().map((p) => { const q = kindOf(p.d); return el('div', 'good', icon(p.r === 1 ? CONTEST[q].cup : 'coin', 52), el('div', '', el('b', '', `${dayName(p.d)} ${q === 'fish' ? '낚시' : '곤충'} 대회 ${p.r}등`), el('p', '', p.r === 1 && !c.cup[q] ? `${ISLAND.coin} ${CONTEST.rank[0]}개 + ${ITEMS[CONTEST[q].cup].name}` : `${ISLAND.coin} ${CONTEST.rank[p.r - 1]}개`)), btn('받기', 'green', () => claim(p))); }),
      k ? mine(k) : null,
      coming().filter(([n]) => n || !k).slice(0, 2).map(([n, d]) => el('div', 'good go', icon(CONTEST[kindOf(d)].icon, 50), el('div', '', el('b', '', `${dayName(d)} ${kindOf(d) === 'fish' ? '토요일' : '일요일'}`), el('p', '', `${about(d)} 대회`)), el('span', 'ct-left', n === 1 ? '내일!' : `${n}일 뒤`))),
      table(k),
      el('span', 'lbl top', '이렇게 겨뤄요'), el('ul', 'ct-rules', el('li', '', `낚시: 그날 정해진 물에서 낚은 서로 다른 물고기 ${CONTEST.fish.best}가지의 크기를 더해요. 물은 주마다 바뀌어요.`), el('li', '', `곤충: 서로 다른 곤충 ${CONTEST.bug.best}가지의 크기를 더해요. 일요일에는 곤충이 더 자주 나와요.`), el('li', '', '날씨와 밤에만 나오는 친구들 가운데 큰 것이 많아요!')),
      el('span', 'lbl top', '상품'), el('div', 'medals ct-prizes', [['fishcup', '1등', `${CONTEST.rank[0]} + 트로피`], ['coin', '2등 · 3등', `${CONTEST.rank[1]} · ${CONTEST.rank[2]}`], ['rodrack', '참가상', `${CONTEST.join} + 기념품`]].map(([i, a, b]) => el('div', '', icon(k === 'bug' ? { fishcup: 'bugcup', rodrack: 'bugcase' }[i] || i : i, 46), el('b', '', a), el('span', '', b)))),
      el('p', 'hint', `참가상은 기록을 ${CONTEST.fish.best}가지(곤충은 ${CONTEST.bug.best}가지) 다 채우면 바로 받아요. 순위 상품은 대회가 끝난 뒤 3주 안에 여기서 받아요.${c.top.fish || c.top.bug ? ` 내 최고: ${[c.top.fish && `낚시 ${text('fish', c.top.fish)}`, c.top.bug && `곤충 ${text('bug', c.top.bug)}`].filter(Boolean).join(', ')}` : ''}`));
  }
  panels.add('contest', page);
  /* 섬에 들어왔을 때: 지난 상품과 오늘의 대회를 알려요 */
  async function hello() { const k = kind(); later(1500); await load(); if (waiting().length) tip('지난 대회 상품이 기다려요! 광장의 대회장으로 오세요', 6000); else if (k) tip(`오늘은 ${CONTEST[k].name} 날! ${k === 'fish' ? `${josa(WATERS[waterOf(kday())], '이', '가')} 대회장이에요` : '곤충이 많이 나와요'}`, 6000); }
  return { kind, record, hello, waiting, load, send, talk: (id) => { const k = kind(); return k && CONTEST[k].host === id ? [k === 'fish' ? `펭! 오늘은 낚시 대회야! ${WATERS[waterOf(kday())]}에서 큰 놈으로 ${CONTEST.fish.best}가지 낚아 봐!` : `오늘은 곤충 대회야, 깡충! 서로 다른 곤충 ${CONTEST.bug.best}가지, 클수록 좋아!`] : null; },
    spot: { x: AT.x, z: AT.z + 1.35, h: 2.7, r: 1.7, label: '주말 대회 보기', run() { state_ = state_ === 'send' && !sending ? 'ok' : state_; panels.show('contest'); load(); send(); } } };
}
