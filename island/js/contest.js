/* 주말 대회와 대회장. 토요일과 일요일에 무엇을 겨루는지는 평일에 투표로 정해요 (weekend.js).
   낚시와 곤충은 그날 잡은 것 가운데 서로 다른 몇 가지의 크기를 mm로 더해 겨루고 신청은 필요 없어요. 퀴즈 대회의 문제와 점수는 quiz.js에 있어요.
   상품은 data.js의 CONTEST를 고치면 돼요 */
import { Kit, rect, textPlane } from '../../js/paper.js';
import { CAST, PAPER } from '../../js/config.js';
import { CONTEST, ITEMS, WATERS, ISLAND } from './data.js';
import { icon } from './icons.js';
import { save, touch } from './save.js';
import { me, sendContest, readContest } from './net.js';
import { kday, dowOf } from './weather.js';
import { MATCH, START, choices, thisWeek, voteOpen, votesOf, voteOf, result, castVote, hourOf, hourName, opensAt, nowMs } from './weekend.js';
import { createQuizShow, buildPlazaStage, endAt } from './quizshow.js';
import { createQuiz, quizRec, scoreOf, pointsOf, phaseOf } from './quiz.js';
import { share, loadShare, penName } from './share.js';
import { kindOf, waterOf, dayName, remember, champions, winnerFrame } from './winners.js';
import { inCase } from './champs.js';
import { PLACE, state } from './land.js';
import { MORE } from './furniture.js';
import { el, btn, head, won, josa } from './panels.js';

const AT = { x: PLACE.plaza.x - 3.9, z: PLACE.plaza.z - 3.9 };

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

/* invite: 퀴즈 대결이 시작될 때 참석할지 물어보는 카드 · canAsk: 지금 물어봐도 되는지 · env: 무대가 쓰는 것 (quizshow.js) · scene: 섬 */
export function createContest({ audio, coins, gain, panels, tip, trophies, invite, canAsk, env, scene }) {
  const C = () => save.contest, kind = () => kindOf(kday()), text = (k, s) => CONTEST[k].text(s), isQuiz = (k) => !!k && !!CONTEST[k].quiz;
  const total = () => (isQuiz(kind()) ? scoreOf(quizRec(kday())) : Object.values(C().best).reduce((a, b) => a + b, 0));
  const quiz = createQuiz({ panels, audio, kindOf, finish, stage: (d) => show.open(d) }), plaza = buildPlazaStage(scene);
  const show = createQuizShow({ ...env, audio, tip, kindOf, done: quiz.complete, resume: quiz.open });
  let ranks = null, loading = false, tab = 'today', sending = false, timer = 0, state_ = 'ok';
  /* 날이 바뀌면 오늘의 기록을 새로 시작해요 */
  function fresh() { const d = kday(); if (C().day !== d) { C().day = d; C().best = {}; C().sent = 0; C().done = 0; } return d; }
  const fits_ = (id) => { const k = kind(); return k === 'fish' ? ITEMS[id].kind === waterOf(kday()) : k === 'bug' && ITEMS[id].kind === 'bug'; };
  /* 퀴즈를 다 풀었을 때: 참가상과 기념품. 오늘 것이면 순위표에도 올려요 */
  function finish(day, q) {
    fresh(); const t = CONTEST[q.k], c = C(); coins(CONTEST.join); let said = `참가상 ${ISLAND.coin} ${CONTEST.join}개`; if (!c.gift[q.k]) { c.gift[q.k] = 1; gain(t.gift); said += `와 ${josa(ITEMS[t.gift].name, '을', '를')}`; } else said += '를'; said += ' 받았어요!';
    if (day === kday()) { c.top[q.k] = Math.max(c.top[q.k] || 0, scoreOf(q)); later(200); } touch(); return said;
  }
  /* 방금 잡은 것. 기록이 좋아지면 알려 줄 말을 돌려줘요 */
  function record(id, mm) {
    const k = kind(); if (!k || isQuiz(k) || !mm || !fits_(id)) return null; fresh();
    const c = C(), was = total(), list = { ...c.best }; list[id] = Math.max(list[id] || 0, mm);
    c.best = Object.fromEntries(Object.entries(list).sort((a, b) => b[1] - a[1]).slice(0, CONTEST[k].best)); const now = total(), n = Object.keys(c.best).length; if (now <= was) return null;
    c.top[k] = Math.max(c.top[k] || 0, now); let said = `${CONTEST[k].name} 기록 ${text(k, now)}!${n < CONTEST[k].best ? ` (${n} / ${CONTEST[k].best}가지)` : ''}`;
    if (n === CONTEST[k].best && !c.done) { c.done = 1; coins(CONTEST.join); said = `${CONTEST[k].best}가지를 다 채웠어요! 참가상 ${ISLAND.coin} ${CONTEST.join}개`; if (!c.gift[k]) { c.gift[k] = 1; gain(CONTEST[k].gift); said += `와 ${josa(ITEMS[CONTEST[k].gift].name, '을', '를')} 받았어요`; } }
    touch(); later(3000); return said;
  }
  const later = (ms) => { clearTimeout(timer); timer = setTimeout(send, ms); };
  async function send() {
    const k = kind(), day = fresh(); if (!k || sending) return; const score = total(); if (!score || score <= C().sent) return;
    sending = true; state_ = 'send'; const r = await sendContest(day, score, isQuiz(k) ? CONTEST[k].cup : Object.entries(C().best).sort((a, b) => b[1] - a[1])[0][0]); sending = false; state_ = r || 'offline';
    if (r === 'ok') { if (C().day === day) { C().sent = score; touch(); } if (total() > score) later(11000); await load(); } else if (r === 'slow') later(11000); else if (r === 'offline') later(45000); else if (panels.is('contest')) page();
  }
  async function load() { loading = true; const r = await readContest(); loading = false; if (r && typeof r === 'object') { ranks = r; remember(r); } else if (!ranks) ranks = null; panels.redraw('contest'); return r; }
  /* 지난 대회 상품: 3주 안에 와서 받아요 */
  const waiting = () => (ranks ? ranks.prizes.filter((p) => !C().got[p.d] && kindOf(p.d)) : []);
  function claim(p) {
    const k = kindOf(p.d), c = C(); if (c.got[p.d]) return; c.got[p.d] = 1; c.got = Object.fromEntries(Object.keys(c.got).sort().slice(-20).map((d) => [d, 1])); coins(CONTEST.rank[p.r - 1]); audio.fanfare(); let said = `${ISLAND.coin} ${CONTEST.rank[p.r - 1]}개를 받았어요!`;
    if (p.r === 1) { if (!c.cup[k]) { c.cup[k] = 1; gain(CONTEST[k].cup); } said += ` ${inCase()}`; } touch(); page(said);
  }
  const about = (d) => { const k = kindOf(d); return k === 'fish' ? `${WATERS[waterOf(d)]} ${CONTEST.fish.name}` : CONTEST[k].name; };
  const face = (w, s = 30) => Object.assign(new Image(s, s), { src: CAST[w].src, alt: penName(w) });

  /* ---------- 투표: 월요일부터 금요일까지 ---------- */
  let pick = null, hour = 0;
  function ballot() {
    if (!voteOpen()) return null; const w = thisWeek(), had = voteOf(save.who), r = result(w), all = votesOf(w); if (!pick) { pick = had ? [...had.k] : []; hour = had ? had.h : 0; }
    const same = had && had.h === hour && had.k.length === pick.length && had.k.every((k) => pick.includes(k)), sat = 6 - dowOf(kday());
    const fans = (test) => { const l = all.filter(test); return el('span', 'vt-fans', l.length ? l.map((v) => face(v.who)) : el('small', '', '0표')); };
    const card = (k) => { const on = pick.includes(k), b = el('button', `vt-card${on ? ' on' : ''}`, icon(CONTEST[k].icon, 64), el('b', '', CONTEST[k].name), el('small', '', CONTEST[k].about), fans((v) => v.k.includes(k))); b.type = 'button'; b.setAttribute('aria-pressed', String(on)); b.addEventListener('click', () => { if (on) pick = pick.filter((q) => q !== k); else pick = [...pick, k].slice(-2); audio.pop(); keep(); }); return b; };
    const time = (h) => { const b = el('button', `tab${hour === h ? ' on' : ''}`, hourName(h), fans((v) => v.h === h)); b.type = 'button'; b.setAttribute('aria-pressed', String(hour === h)); b.addEventListener('click', () => { hour = h; audio.pop(); keep(); }); return b; };
    const go = btn(had ? '바꿔서 투표하기' : '투표하기', 'green', () => { castVote(pick, hour); audio.fanfare(); page('투표했어요! 금요일까지 바꿀 수 있어요.'); }); go.disabled = pick.length !== 2 || !hour || !!same;
    return el('section', 'vt-box', el('h3', '', '이번 주말 대회를 정해요'), el('p', 'hint', `하고 싶은 대회 2가지를 골라 주세요. ${sat === 1 ? '오늘 밤 12시에' : `${sat}일 뒤 토요일에`} 표가 많은 것부터 토요일, 일요일 대회가 돼요.`), el('div', 'vt-cards', choices(w).map(card)),
      el('span', 'lbl', '퀴즈 대결 시간'), el('div', 'tabs vt-hours', [...MATCH.hours].sort((a, b) => a - b).map(time)), el('div', 'btns', go),
      el('p', 'vt-now', r.n ? `지금은 토요일 ${CONTEST[r.order[0]].name}, 일요일 ${CONTEST[r.order[1]].name}, 대결 시간은 ${hourName(r.hour)}` : share.ready ? '아직 아무도 투표하지 않았어요. 첫 표를 넣어 보세요!' : '친구들 표를 가져오는 중이에요...'), el('p', 'hint', '표가 같으면 왼쪽에 있는 대회가 먼저예요.'));
  }
  const keep = () => { const body = document.getElementById('modalBody'), y = body.scrollTop; page(); body.scrollTop = y; };
  /* ---------- 퀴즈 대회 ---------- */
  function quizCard(k, day) {
    const q = quizRec(day), p = phaseOf(day), t = CONTEST[k], place = ranks && C().sent ? ranks.today.findIndex((r) => r.o === me.id) + 1 : 0, h = hourName(hourOf(day));
    return el('div', 'ct-card', el('b', '', q && q.x ? `오늘의 내 점수 ${pointsOf(q)}점` : `${h} 대결!`), el('div', 'ct-quiz', icon(t.icon, 72), el('p', '', q && q.x ? `${MATCH.count}문제 중 ${q.c}개${q.v ? ` + 참석 ${MATCH.bonus}점` : ''}${state_ === 'send' ? ' · 순위표에 올리는 중...' : state_ === 'none' ? ' · 순위표를 준비하고 있어요.' : state_ === 'offline' ? ' · 연결이 되면 순위표에 다시 올릴게요.' : place ? ` · 지금 ${place}등이에요!` : ''}`
      : q ? '풀던 문제가 남아 있어요.' : p === 'before' ? `시간에 맞춰 오면 ${MATCH.bonus}점을 더 받아요. 못 오면 나중에 혼자 풀어도 돼요.` : p === 'lobby' || p === 'live' ? `광장의 무대가 열렸어요! 지금 오르면 ${MATCH.bonus}점을 더 받아요.` : '오늘 밤 12시까지 혼자 풀어도 순위에 올라요.')), q && q.x ? null : el('div', 'btns', btn(q ? '이어서 풀기' : p === 'before' ? '미리 둘러보기' : p === 'solo' ? '혼자 풀기' : '무대에 오르기', 'green', () => { if (!q && show.canJoin(day)) { panels.close(); show.open(day); } else quiz.open(day); })));
  }
  /* 지난 주말에 못 푼 퀴즈 */
  const missed = () => (voteOpen() ? [1, 2, 3, 4, 5, 6].map((n) => kday(n)).filter((d) => [6, 0].includes(dowOf(d)) && isQuiz(kindOf(d)) && !(quizRec(d) || {}).x) : []);
  function mine(k) {
    if (isQuiz(k)) return quizCard(k, kday());
    const best = Object.entries(C().day === kday() ? C().best : {}), n = CONTEST[k].best, place = ranks && C().sent ? ranks.today.findIndex((r) => r.o === me.id) + 1 : 0;
    return el('div', 'ct-card', el('b', '', `오늘의 내 기록 ${best.length ? text(k, total()) : ''}`), el('div', 'ct-slots', Array.from({ length: n }, (_, i) => { const [id, s] = best[i] || []; return el('div', id ? 'on' : '', id ? icon(id, 52) : el('i', '', '?'), el('span', '', id ? text(k, s) : '비었어요')); })),
      el('p', 'hint', !best.length ? k === 'fish' ? `오늘 ${WATERS[waterOf(kday())]}에서 물고기를 낚으면 저절로 기록돼요!` : '오늘 곤충을 잡으면 저절로 기록돼요!' : state_ === 'send' ? '순위표에 올리는 중...' : state_ === 'none' ? '순위표를 준비하고 있어요. 기록은 잘 남아 있어요.' : state_ === 'offline' ? '연결이 되면 순위표에 다시 올릴게요.' : place ? `지금 ${place}등이에요! 더 큰 것을 잡으면 기록이 바뀌어요.` : '더 큰 것을 잡으면 기록이 바뀌어요.'));
  }
  function table(k) {
    const names = [...(k ? [['today', '오늘 순위']] : []), ...(ranks ? ranks.last.map((l, i) => [`last${i}`, `${dayName(l.d)} ${CONTEST[kindOf(l.d)].short}`]) : [])]; if (!names.length) return [el('p', 'hint', loading ? '순위표를 가져오는 중이에요...' : '아직 지난 대회 기록이 없어요. 이번 주말에 첫 주인공이 돼 보세요!')];
    if (!names.some(([q]) => q === tab)) tab = names[0][0]; const old = tab === 'today' ? null : ranks.last[Number(tab.slice(4))], list = old ? old.rows : ranks && ranks.today, kk = old ? kindOf(old.d) : k;
    const tabs = el('div', 'tabs', names.map(([q, t]) => { const b = el('button', `tab${tab === q ? ' on' : ''}`, t); b.type = 'button'; b.setAttribute('aria-pressed', String(tab === q)); b.addEventListener('click', () => { tab = q; audio.pop(); page(); }); return b; }));
    if (!list) return [tabs, el('p', 'hint', loading ? '순위표를 가져오는 중이에요...' : '순위표를 아직 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요.')];
    return [tabs, list.length ? el('ol', 'ranks', list.map((r, i) => el('li', r.o === me.id ? 'mine' : '', el('i', `no n${i + 1}`, String(i + 1)), Object.assign(new Image(36, 36), { src: CAST[r.w].src, alt: '' }), el('b', '', r.n), r.i && !isQuiz(kk) ? icon(r.i, 34) : null, el('span', '', isQuiz(kk) ? el('small', '', `빠르기 ${r.s % 1000}`) : null, text(kk, r.s))))) : el('p', 'hint', '아직 아무도 없어요. 첫 번째 주인공이 돼 보세요!')];
  }
  function page(said) {
    const k = kind(), c = C();
    const next = k && dowOf(kday()) === 6 ? kday(-1) : null, old = missed(), wall = champions(), soon = k ? [] : thisWeek() >= START ? result(thisWeek()).order.slice(0, 2) : ['fish', 'bug'];
    panels.fill(...head('주말 대회', said || (k ? `오늘은 ${CONTEST[k].name}! 밤 12시에 끝나요.` : '종목은 친구들 투표로 정해요. 누구나 참가할 수 있어요!')),
      waiting().map((p) => { const q = kindOf(p.d); return el('div', 'good', icon(p.r === 1 ? CONTEST[q].cup : 'coin', 52), el('div', '', el('b', '', `${dayName(p.d)} ${CONTEST[q].name} ${p.r}등`), el('p', '', p.r === 1 ? `${ISLAND.coin} ${CONTEST.rank[0]}개 + ${ITEMS[CONTEST[q].cup].name}` : `${ISLAND.coin} ${CONTEST.rank[p.r - 1]}개`)), btn('받기', 'green', () => claim(p))); }),
      k ? mine(k) : ballot(),
      old.map((d) => el('div', 'good go', icon(CONTEST[kindOf(d)].icon, 50), el('div', '', el('b', '', `${dayName(d)} ${CONTEST[kindOf(d)].name}`), el('p', '', '혼자 풀고 참가상을 받아요. 순위에는 오르지 않아요.')), btn('풀기', 'green', () => quiz.open(d)))),
      next ? el('div', 'good go', icon(CONTEST[kindOf(next)].icon, 50), el('div', '', el('b', '', `${dayName(next)} 일요일`), el('p', '', `${about(next)}${isQuiz(kindOf(next)) ? ` · ${hourName(hourOf(next))} 대결` : ''}`)), el('span', 'ct-left', '내일!')) : k ? el('p', 'hint', '내일부터 다음 주말 대회를 투표해요!') : null,
      el('div', 'win-wall', wall.filter((q) => q.d || q.k === k || soon.includes(q.k)).map(winnerFrame)), el('div', 'btns', btn('지난 1등 모두 보기', 'plain', () => trophies({ tab: k || (wall[0].d ? wall[0].k : 'fish') }))),
      table(k),
      el('span', 'lbl top', '이렇게 겨뤄요'), el('ul', 'ct-rules', el('li', '', `퀴즈: 모두 같은 ${MATCH.count}문제를 풀어요. 대결 시간에는 광장의 무대에서 다 같이 풀고 ${MATCH.bonus}점을 더 받아요. 놓치면 밤 12시까지 혼자 풀어도 돼요.`), el('li', '', `낚시: 그날 정해진 물에서 낚은 서로 다른 물고기 ${CONTEST.fish.best}가지의 크기를 더해요. 물은 주마다 바뀌어요.`), el('li', '', `곤충: 서로 다른 곤충 ${CONTEST.bug.best}가지의 크기를 더해요. 대회 날에는 곤충이 더 자주 나와요.`)),
      el('span', 'lbl top', '상품'), el('div', 'medals ct-prizes', [[CONTEST[k || 'fish'].cup, '1등', `${CONTEST.rank[0]} + 트로피`], ['coin', '2등 · 3등', `${CONTEST.rank[1]} · ${CONTEST.rank[2]}`], [CONTEST[k || 'fish'].gift, '참가상', `${CONTEST.join} + 기념품`]].map(([i, a, b]) => el('div', '', icon(i, 46), el('b', '', a), el('span', '', b)))),
      el('p', 'hint', `참가상은 기록을 다 채우거나 문제를 다 풀면 바로 받아요. 순위 상품은 대회가 끝난 뒤 3주 안에 여기서 받아요.${Object.keys(c.top).length ? ` 내 최고: ${Object.entries(c.top).map(([q, s]) => `${CONTEST[q].short} ${text(q, s)}`).join(', ')}` : ''}`));
  }
  /* 퀴즈 대결 시간이 되면 섬 어디에 있든 물어봐요. 기다리는 때와 시작한 때에 한 번씩 */
  const asked = new Set();
  setInterval(async () => {
    const day = kday(), k = kind(); plaza.visible = isQuiz(k) && nowMs() > opensAt(day) - MATCH.lobby * 6e4 && nowMs() < endAt(day); if (!isQuiz(k) || quizRec(day) || panels.is('quiz') || show.on) return; const p = phaseOf(day), key = day + p; if (p !== 'lobby' && p !== 'live' || asked.has(key) || !canAsk()) return; asked.add(key);
    const go = await invite(p === 'lobby' ? `${Math.max(1, Math.ceil((opensAt(day) - nowMs()) / 6e4))}분 뒤에 ${CONTEST[k].name} 대결이 시작돼요! 광장의 무대로 갈까요?` : `${CONTEST[k].name} 대결이 곧 시작돼요! 지금 무대에 오르면 ${MATCH.bonus}점을 더 받아요.`); if (go === true) { if (!show.open(day)) quiz.open(day); } else if (go === 'off') asked.delete(key);
  }, 4000);
  panels.add('contest', page);
  /* 섬에 들어왔을 때: 지난 상품과 오늘의 대회를 알려요 */
  async function hello() { const k = kind(); later(1500); await load(); if (waiting().length) tip('지난 대회 상품이 기다려요! 광장의 대회장으로 오세요', 6000); else if (k) tip(isQuiz(k) ? (quizRec(kday()) || {}).x ? '오늘 대회는 다 풀었어요! 순위는 대회장에서 볼 수 있어요' : `오늘은 ${CONTEST[k].name} 날! ${{ before: `${hourName(hourOf(kday()))}에 대결해요. 시간에 맞춰 오면 ${MATCH.bonus}점 더!`, solo: '대회장에서 밤 12시까지 풀 수 있어요' }[phaseOf(kday())] || '대결이 곧 시작돼요!'}` : `오늘은 ${CONTEST[k].name} 날! ${k === 'fish' ? `${josa(WATERS[waterOf(kday())], '이', '가')} 대회장이에요` : '곤충이 많이 나와요'}`, 6000); else if (voteOpen() && share.ready && !voteOf(save.who)) tip('주말 대회를 투표로 정해요! 광장의 대회장에서 2가지를 골라 주세요', 6000); }
  /* 대회를 맡은 주민의 말 */
  const SAY = () => ({ fish: `펭! 오늘은 낚시 대회야! ${WATERS[waterOf(kday())]}에서 큰 놈으로 ${CONTEST.fish.best}가지 낚아 봐!`, bug: `오늘은 곤충 대회야, 깡충! 서로 다른 곤충 ${CONTEST.bug.best}가지, 클수록 좋아!`, hist: `허허, 오늘은 한국사 퀴즈 날이라네. ${hourName(hourOf(kday()))}에 대결하니 역사관에서 미리 공부해 두게.`, word: `꼬끼오! 오늘은 우리말 겨루기야! ${hourName(hourOf(kday()))} 대결, 기자의 이름을 걸고 지켜볼게!`, shade: `오늘은 그림자 맞히기 날이다냥. ${hourName(hourOf(kday()))}에 대결한다냥. 내 그림자는 안 나온다냥.` });
  return { kind, record, hello, waiting, load, send, quiz, show, plaza, hear(p, m) { if (!quiz.hear(p, m)) return false; if (m.d === kday()) show.hear(p, m); return true; }, talk: (id) => { const k = kind(); return k ? CONTEST[k].host === id ? [SAY()[k]] : null : id === 'squirrel' && voteOpen() && !voteOf(save.who) ? ['콩콩! 이번 주말 대회를 투표로 정하고 있어요. 광장의 대회장에서 하고 싶은 것 두 가지를 골라 주세요!'] : null; },
    spot: { x: AT.x, z: AT.z + 1.35, h: 2.7, r: 1.7, label: '주말 대회 보기', run() { pick = null; loadShare().then(() => { if (pick && !pick.length) pick = null; panels.redraw('contest'); }); state_ = state_ === 'send' && !sending ? 'ok' : state_; panels.show('contest'); load(); send(); } } };
}
