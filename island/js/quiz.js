/* 주말 퀴즈 대회: 한국사 퀴즈, 우리말 겨루기, 그림자 맞히기. 모두 같은 열 문제를 한 번만 풀어요.
   대결 시간에는 광장의 무대에서 다 같이 풀고(quizshow.js) 2점을 더 받아요. 이 파일은 문제와 점수, 그리고 혼자 푸는 창이에요.
   놓치면 그날 밤 12시까지 혼자 풀어도 순위에 올라요. 지난 주말의 문제는 금요일까지 상품만 받으며 풀 수 있어요.
   점수는 (맞힌 수 + 참석 점수) × 1000 + 빠르기(0~999)로 올려요. 그래서 같은 점수면 빨리 푼 친구가 앞이에요
   적는 곳: save.contest.qz[날짜] = { k 종목, i 푼 문제 수, c 맞힌 수, l 빠르기, t 지금 문제를 연 때, v 대결 시간에 참석, x 다 풀었는지 } */
import { CAST } from '../../js/config.js';
import { CONTEST, ITEMS } from './data.js';
import { HISTORY } from './history.js';
import { KOREA, WORDS } from './quizbank.js';
import { icon } from './icons.js';
import { save, touch } from './save.js';
import { live } from './net.js';
import { clockNow, kday } from './weather.js';
import { MATCH, START, nowMs, weekOf, opensAt, hourOf, hourName } from './weekend.js';
import { el, btn, head } from './panels.js';

const MIN = 6e4, N = MATCH.count, SEC = MATCH.sec;
/* 모두에게 같은 순서가 나오는 주사위 */
export const dice = (seed) => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const mix = (list, r) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const mixBy = mix;
const bare = (t) => t.replace(/[\s·]/g, '');
function bank(k) { if (k === 'word') return WORDS; const had = new Set(KOREA.map((q) => bare(q[1][0]))); return [...KOREA, ...Object.values(HISTORY).flatMap((h) => h.quiz).filter((q) => !had.has(bare(q[1][0])))]; }
/* 그림자: 물건마다 그림자가 뚜렷이 다른 것만 골라요 */
const SHADE = [['furn', 3], ['prop', 3], ['water', 1], ['bug', 1], ['food', 1], ['old', 1]];
function shades(r) {
  const of = (g) => Object.keys(ITEMS).filter((id) => { const q = ITEMS[id]; if (q.cased || q.limited || /^(fig|cup)/.test(id)) return false; return g === 'water' ? ['river', 'pond', 'sea'].includes(q.kind) : g === 'old' ? ['fossil', 'crop', 'fruit'].includes(q.kind) : g === 'furn' || g === 'prop' ? q.kind === 'decor' && !q.wall && (g === 'prop') === (q.group === 'prop') : q.kind === g; });
  const list = SHADE.flatMap(([g, n]) => { const all = mix(of(g), r); return all.slice(0, n).map((id, i) => ['이 그림자의 주인은?', [id, ...all.slice(n + i * 3, n + i * 3 + 3)].map((q) => ITEMS[q].name), ITEMS[id].note || `${ITEMS[id].name}의 그림자였어요!`, id]); }); return mix(list, r);
}
/* 그날의 열 문제. 문제집을 한 바퀴 다 돌 때까지는 같은 문제가 안 나와요 */
export function quizOf(k, day) {
  const w = weekOf(day) - START; if (k === 'shade') return shades(dice(w * 7919 + 77));
  const all = bank(k), turns = Math.floor(all.length / N), at = ((w % turns) + turns) % turns; return mix(all, dice((k === 'hist' ? 1446 : 1443) + Math.floor(w / turns) * 31)).slice(at * N, at * N + N);
}
export const pointsOf = (q) => (q ? q.c + (q.v ? MATCH.bonus : 0) : 0), scoreOf = (q) => (q && q.x ? Math.max(1, pointsOf(q) * 1000 + Math.min(999, Math.round(q.l))) : 0);
export const quizRec = (day) => (save.contest.qz || {})[day] || null;
/* before 대결 전 · lobby 무대가 열림 · live 시간이 됐고 첫 문제를 기다림 · solo 혼자 풀기 · past 지난 대회 */
export function phaseOf(day) { const t = nowMs(), o = opensAt(day); return kday() > day ? 'past' : t < o - MATCH.lobby * MIN ? 'before' : t < o ? 'lobby' : t < o + MATCH.gather * MIN ? 'live' : 'solo'; }

/* kindOf(day) 그날의 종목 · finish(day) 다 풀었을 때 (상품과 순위표는 contest.js). 받은 상품을 알려 줄 말을 돌려줘요 · stage(day) 무대에 오르기 */
export function createQuiz({ panels, audio, kindOf, finish, stage }) {
  let day = '', list = [], order = [], timer = 0, shown = null, answered = false, last = '', prize = ''; const rivals = new Map();
  const rec = () => quizRec(day), kind = () => (rec() ? rec().k : kindOf(day)), info = () => CONTEST[kind()], mmss = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return s >= 3600 ? `${Math.floor(s / 3600)}시간 ${Math.floor(s % 3600 / 60)}분` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const face = (w, s = 34) => Object.assign(new Image(s, s), { src: CAST[w].src, alt: '' });

  /* ---------- 함께 푸는 친구 ---------- */
  const shout = () => { const q = rec(); live.send('quiz', { d: day, n: q ? q.i : -1, c: q ? q.c : 0 }); };
  function hear(p, m) { if (m.t !== 'quiz') return false; if (m.d !== kday() || !Number.isInteger(m.n) || m.n < -1 || m.n > N || !Number.isInteger(m.c) || m.c < 0 || m.c > N) return true; rivals.set(p.id, { w: p.who, name: p.name, n: m.n, c: m.c, at: performance.now() }); strip(); return true; }
  function strip() {
    const box = document.getElementById('qzWith'); if (!box) return; for (const [id, r] of rivals) if (performance.now() - r.at > 45000) rivals.delete(id);
    box.hidden = !rivals.size; box.replaceChildren(...[...rivals.values()].map((r) => el('span', '', face(r.w), `${r.name} ${r.n < 0 ? '기다리는 중' : r.n >= N ? `다 풀었어요 (${r.c}개)` : `${r.n + 1}번 문제 · ${r.c}개`}`)));
  }
  const crew = () => { const b = el('div', 'qz-with'); b.id = 'qzWith'; b.hidden = true; return b; };
  function draw(...x) { panels.fill(...x); strip(); if (!timer) timer = setInterval(tick, 200); }

  /* ---------- 시작하기 전 ---------- */
  const how = () => el('ul', 'ct-rules', el('li', '', `${N}문제! 혼자 풀 때는 한 문제에 ${SEC}초이고, 기회는 한 번이에요.`), el('li', '', `대결 시간에는 광장의 무대에서 다 같이 풀고 ${MATCH.bonus}점을 더 받아요. ${MATCH.gather}분 동안 기다렸다가 첫 문제를 내요.`), el('li', '', '못 왔다면 그날 밤 12시까지 혼자 풀어도 순위에 올라요.'), el('li', '', '점수가 같으면 빨리 맞힌 친구가 앞이에요.'));
  function door() {
    const t = info(), p = phaseOf(day), h = hourName(hourOf(day)); last = p;
    const big = (a, b, cls = '') => el('div', `qz-door ${cls}`, icon(t.icon, 92), el('strong', '', a), b ? Object.assign(el('b', '', b), { id: 'qzLeft' }) : null);
    const body = p === 'before' ? [big(`오늘 ${h}에 만나요!`, mmss(opensAt(day) - nowMs())), el('p', 'hint', `${MATCH.lobby}분 전에 광장의 무대가 열려요.`)] : p === 'lobby' || p === 'live' ? [big('광장의 무대가 열렸어요!', `첫 문제까지 ${mmss(opensAt(day) + MATCH.gather * MIN - nowMs())}`, 'soon'), el('div', 'btns', btn(`무대에 오르기 (+${MATCH.bonus}점)`, 'green', () => { panels.close(); stage(day); }))]
        : p === 'solo' ? [big('혼자 풀기', ''), el('p', 'hint', '대결 시간은 지났지만 오늘 밤 12시까지 순위에 올라요.'), el('div', 'btns', btn('시작하기', 'green', begin))] : [big('지난 문제 풀기', ''), el('p', 'hint', '순위에는 오르지 않지만 참가상은 받을 수 있어요.'), el('div', 'btns', btn('시작하기', 'green', begin))];
    draw(...head(t.name, t.about), crew(), ...body, el('span', 'lbl top', '이렇게 겨뤄요'), how(), el('div', 'btns', btn('대회장으로', 'plain', () => { audio.paper(); panels.show('contest'); })));
  }
  function begin() { if (rec()) return; const p = phaseOf(day); if (p === 'before' || p === 'lobby') return; save.contest.qz[day] = { k: kindOf(day), i: 0, c: 0, l: 0, t: 0, v: 0, x: 0 }; audio.fanfare(); ask(); }

  /* ---------- 문제 풀기 ---------- */
  function ask() {
    const q = rec(); if (!q) return; if (!list.length) list = quizOf(q.k, day); if (q.i >= N) { over(); return; } const fresh = !q.t; if (fresh) { q.t = clockNow(); touch(); } answered = false; shown = q.i; shout();
    const [text, opts, why, pic] = list[q.i]; if (fresh || order.at !== q.i) { order = mix(opts, Math.random); order.at = q.i; }
    const say = el('p', 'quiz-why'), box = el('div', 'opts'), foot = el('div', 'acts'), art = pic && el('div', 'qz-shade', icon(pic, 132)); say.hidden = true;
    const settle = (pick) => {
      if (answered || q.i !== shown) return; answered = true; const left = Math.max(0, SEC - (clockNow() - q.t) / 1000), ok = pick === opts[0];
      if (ok) { q.c++; q.l = Math.min(999, q.l + left / SEC * 99.9); } q.i++; q.t = 0; touch(); [...box.children].forEach((b) => { b.disabled = true; if (b.textContent === opts[0]) b.classList.add('yes'); else if (b.textContent === pick) b.classList.add('no'); }); if (ok) audio.coin(); else audio.nibble(); if (art) art.classList.add('lit');
      say.replaceChildren(el('b', '', ok ? '맞았어요! ' : pick === null ? `시간이 다 됐어요. 정답은 "${opts[0]}". ` : `정답은 "${opts[0]}". `), why); say.hidden = false; const next = btn(q.i < N ? '다음 문제' : '결과 보기', 'green', () => { audio.paper(); ask(); document.getElementById('modalBody').scrollTop = 0; }); foot.append(next); next.focus({ preventScroll: true }); shout(); next.scrollIntoView({ block: 'nearest' });
    };
    order.forEach((o) => box.append(btn(o, 'plain opt', () => settle(o)))); ask.settle = settle;
    const bar = el('div', 'thinbar qz-time', Object.assign(el('i'), { id: 'qzBar' }));
    draw(...head(info().name), crew(), el('div', 'quiz-q', el('span', 'when', `문제 ${q.i + 1} / ${N} · 맞힌 문제 ${q.c}${q.v ? ` · 참석 +${MATCH.bonus}점` : ''}`), bar, el('h3', '', text), art || null, box, say), foot);
  }
  /* 다 풀었으면 상품을 받고 순위표에 올려요. 무대의 마지막 장면에서도 불러요 */
  function complete(d = day) { const q = quizRec(d); if (!q || q.x || q.i < N) return; q.x = 1; touch(); prize = finish(d, q) || ''; }
  function over() {
    const q = rec(), t = info(); if (!q.x) { complete(); audio.fanfare(); shout(); } const said = prize, today = day === kday(); prize = '';
    draw(...head(`${pointsOf(q)}점!`, said || (today ? '순위는 대회장에서 볼 수 있어요.' : '지난 문제도 끝까지 풀었어요.')), crew(), el('div', 'qz-door', icon(t.icon, 92), el('strong', '', `${N}문제 중 ${q.c}개를 맞혔어요`), q.v ? el('b', '', `대결 시간에 참석해서 +${MATCH.bonus}점`) : null, el('span', '', `빠르기 점수 ${Math.round(q.l)}`)), el('div', 'btns', btn(today ? '순위 보기' : '대회장으로', 'green', () => { audio.paper(); panels.show('contest'); })));
  }
  function tick() {
    if (!panels.is('quiz')) { clearInterval(timer); timer = 0; shown = null; return; } const q = rec();
    if (!q) { const p = phaseOf(day), left = document.getElementById('qzLeft'); if (p !== last) { door(); return; } if (left) left.textContent = p === 'before' ? mmss(opensAt(day) - nowMs()) : `첫 문제까지 ${mmss(opensAt(day) + MATCH.gather * MIN - nowMs())}`; return; }
    if (!q.x && q.t && !answered && shown === q.i) { const s = SEC - (clockNow() - q.t) / 1000, bar = document.getElementById('qzBar'); if (bar) { bar.style.width = `${Math.max(0, s / SEC * 100)}%`; bar.classList.toggle('hot', s < 6); } if (s <= 0) ask.settle(null); }
  }
  function page(arg = {}) {
    if (arg.day && arg.day !== day) { day = arg.day; list = []; order = []; } if (!day || !kind() || !info().quiz) { panels.show('contest'); return; } const q = rec();
    if (!q) door(); else if (q.x) over(); else if (q.t || q.i >= N) ask(); else draw(...head(info().name, '풀던 문제가 남아 있어요.'), crew(), el('div', 'qz-door', icon(info().icon, 92), el('strong', '', `${q.i + 1}번 문제부터`)), el('div', 'btns', btn('이어서 풀기', 'green', ask)));
  }
  panels.add('quiz', page);
  return { open: (d) => { audio.paper(); panels.show('quiz', { day: d }); }, hear, complete };
}
