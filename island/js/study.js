/* 역사관의 창: 한 시대 배우기, 한눈에 보는 연표, 역사 퀴즈와 연표 놀이. 내용은 history.js */
import { ITEMS, ISLAND, TOWN } from './data.js';
import { HISTORY, ERAS, EVENTS, STUDY, nextEra } from './history.js';
import { icon } from './icons.js';
import { save, touch, countOf } from './save.js';
import { world } from './net.js';

const mix = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

/* ui: panels.js의 el, btn, head, show · on: 다 배웠을 때, 걸어갈 때 */
export function createStudy({ el, btn, head, show, top, audio, coins, goal, onStamp, onGoEra, onGoRelics, close, setPage, tip }) {
  const no = (e) => ERAS.indexOf(e) + 1, got = (e) => !!save.study.done[e], count = () => ERAS.filter(got).length;
  const stamp = (cls = '') => el('span', `seal ${cls}`, el('b', '', '참'), '잘했어요');
  let now = null;       /* 배우는 중: { e, step, quiz, miss } */

  /* 문제 하나. 틀리면 다시 고를 수 있고, 맞히면 까닭을 보여 줘요 */
  function ask([text, opts, why], onRight, onWrong, once) {
    const say = el('p', 'quiz-why'), box = el('div', 'opts'), right = opts[0]; let over = false; say.hidden = true;
    mix(opts).forEach((o) => { const b = btn(o, 'plain opt', () => {
      if (over) return; const ok = o === right; b.classList.add(ok ? 'yes' : 'no');
      if (ok) { over = true; audio.coin(); say.replaceChildren(el('b', '', '맞았어요! '), why); } else { audio.nibble(); b.disabled = true; if (once) { over = true; [...box.children].find((q) => q.textContent === right).classList.add('yes'); say.replaceChildren(el('b', '', `정답은 "${right}". `), why); } else say.replaceChildren(el('b', '', '아쉬워요! '), '다시 골라 보세요.'); }
      say.hidden = false; if (over) { [...box.children].forEach((q) => { q.disabled = true; }); (ok ? onRight : onWrong)(); } else onWrong();
    }); box.append(b); });
    return el('div', 'quiz-q', el('h3', '', text), box, say);
  }

  /* ---------- 한 시대 배우기 ---------- */
  function lesson(e, step) {
    if (!HISTORY[e]) return; setPage('lesson'); const h = HISTORY[e], nCard = h.cards.length, all = nCard + 2 + h.quiz.length; if (!now || now.e !== e || !step) now = { e, step: step || 0, miss: 0 }; now.step = step || 0; const s = now.step;
    const bar = el('div', 'steps', Array.from({ length: all }, (_, i) => el('i', i < s ? 'done' : i === s ? 'on' : ''))); bar.setAttribute('role', 'img'); bar.setAttribute('aria-label', `${all}장 가운데 ${s + 1}장`);
    const go = (to) => { audio.paper(); lesson(e, to); top(); }, prev = s > 0 && btn('이전', 'plain', () => go(s - 1)), next = (label = '다음') => btn(label, 'green', () => go(s + 1)); let body, foot;
    if (s < nCard) { const [ic, when, title, text] = h.cards[s]; body = el('div', 'story', el('div', 'pic', ic ? icon(ic, 132) : el('span', 'year', when)), el('div', '', ic ? el('span', 'when', when) : null, el('h3', '', title), el('p', '', text))); foot = [prev, next()]; }
    else if (s === nCard) { body = el('div', 'story why-card', el('div', 'pic', el('span', 'year ask-mark', '왜?')), el('div', '', el('h3', '', '왜 그랬을까?'), el('p', '', h.why))); foot = [prev, next()]; }
    else if (s === nCard + 1) { const n = nextEra(e); body = el('div', '', el('div', 'link-card', el('span', 'chip', h.name), el('i', '', '→'), el('span', 'chip next', n ? HISTORY[n].name : '우리의 내일')), el('p', 'link-text', h.so[1]), relics(e)); foot = [prev, next('퀴즈 풀기')]; }
    else if (s < all) { const i = s - nCard - 2, f = el('div', 'acts'); body = ask(h.quiz[i], () => f.append(i + 1 < h.quiz.length ? next('다음 문제') : btn('도장 받기', '', () => { audio.paper(); finish(e); top(); })), () => { now.miss++; }); body.prepend(el('span', 'when', `문제 ${i + 1} / ${h.quiz.length}`)); show(...head(`${no(e)}. ${h.name}`, h.when), bar, body, f); return; }
    show(...head(`${no(e)}. ${h.name}`, s ? h.when : `${h.when} · ${h.ask}`), bar, body, el('div', 'acts', foot));
  }
  /* 이 시대의 유물: 수집품관에 있는지 보여 주고 바로 보러 가요 */
  function relics(e) {
    const ids = HISTORY[e].relics, here = ids.filter((id) => world.museum[id]).length;
    return el('section', 'book', el('h3', '', `이 시대의 수집품 ${here} / ${ids.length}`), el('div', 'book-grid', ids.map((id) => { const m = world.museum[id]; return el('div', `page${m ? '' : ' unknown'}`, icon(id, 58), el('b', '', ITEMS[id].name), el('span', '', m ? `${m.n}님` : countOf(id) ? '가지고 있어요' : '찾는 중')); })), museumOpen() ? el('div', 'acts', btn('수집품관에서 보기', 'plain', () => { close(); onGoRelics(e); })) : null);
  }
  const museumOpen = () => [...world.things.values()].some((t) => t.k === 'site' && t.data.f === 'museum' && t.data.paid >= TOWN.museum.cost);
  function finish(e) {
    setPage('lesson'); const h = HISTORY[e], first = !got(e), n = nextEra(e); let whole = false;
    if (first) { save.study.done[e] = 1; if (count() === ERAS.length && !save.study.all) { save.study.all = 1; whole = true; } touch(); coins(STUDY.stamp + (whole ? STUDY.all : 0)); goal('study'); onStamp(e); } audio.fanfare();
    show(...head(`${h.name} 도장 쾅!`, whole ? `열다섯 시대를 모두 배웠어요. 이제 역사 박사예요! ${ISLAND.coin} ${STUDY.all}개를 더 받았어요.` : `모은 도장 ${count()} / ${ERAS.length}${first ? ` · ${ISLAND.coin} ${STUDY.stamp}개를 받았어요` : ''}`), el('div', 'stamp-big', stamp('big')), el('p', 'link-text', now && now.miss ? '틀린 문제도 끝까지 풀어서 더 잘 기억할 거예요!' : '한 번에 다 맞혔어요! 대단해요.'),
      el('div', 'acts', n ? btn(`다음 시대: ${HISTORY[n].name}`, 'green', () => { close(); onGoEra(n); }) : null, btn('수집품 보러 가기', 'plain', () => { close(); onGoRelics(e); }), btn('연표 보기', 'plain', () => { audio.paper(); timeline(); top(); })));
  }

  /* ---------- 한눈에 보는 연표: 두 역사관이 한 줄로 이어져요 ---------- */
  function timeline(hall) {
    setPage('timeline'); const row = (e) => { const h = HISTORY[e], b = el('button', `era${got(e) ? ' done' : ''}`, el('span', 'no', got(e) ? stamp() : String(no(e))), el('span', 'txt', el('b', '', h.name), el('small', '', h.when), el('em', '', h.so[0]))); b.type = 'button'; b.style.setProperty('--era', h.color); b.addEventListener('click', () => { audio.paper(); lesson(e, 0); top(); }); return b; };
    show(...head('한눈에 보는 우리 역사', `도장 ${count()} / ${ERAS.length} · 시대를 누르면 바로 배울 수 있어요.`), el('div', 'acts', btn('역사 퀴즈', '', () => { audio.paper(); exam(); top(); }), btn('연표 놀이', 'plain', () => { audio.paper(); order(); top(); })),
      ...[['korea', '한국사관'], ['modern', '근현대사관']].map(([k, name]) => el('section', `timeline${hall && hall !== k ? '' : ' here'}`, el('h3', '', name), ERAS.filter((e) => HISTORY[e].hall === k).map(row))));
  }

  /* ---------- 역사 퀴즈: 섞어서 열 문제. 하루 한 번 상품 ---------- */
  function exam() {
    setPage('exam'); const can = save.study.day !== dayKey();
    show(...head('역사 퀴즈', `섞어서 열 문제! 여덟 개를 넘게 맞히면 하루에 한 번 ${ISLAND.coin} ${STUDY.daily}개를 드려요.`), el('p', 'link-text', save.study.best ? `최고 기록은 ${save.study.best}개예요. ${can ? '' : '오늘 상품은 받았어요.'}` : '아직 기록이 없어요. 시대를 배우고 오면 훨씬 쉬워요!'), el('div', 'acts', btn('시작하기', 'green', () => { audio.paper(); run(mix(ERAS.flatMap((e) => HISTORY[e].quiz)).slice(0, 10), 0, 0); }), btn('연표 놀이', 'plain', () => { audio.paper(); order(); top(); }), btn('연표 보기', 'plain', () => { audio.paper(); timeline(); top(); })));
  }
  function run(list, i, score) {
    setPage('exam'); top();
    if (i >= list.length) {
      const win = score >= STUDY.pass, prize = win && save.study.day !== dayKey(), best = score > save.study.best; if (best) save.study.best = score; if (prize) { save.study.day = dayKey(); coins(STUDY.daily); } touch(); if (win) audio.fanfare(); else audio.paper();
      show(...head(`열 문제 중 ${score}개!`, prize ? `${ISLAND.coin} ${STUDY.daily}개를 받았어요!` : win ? '훌륭해요! 오늘 상품은 이미 받았어요.' : '여덟 개까지 조금만 더! 배운 뒤 다시 도전해요.'), el('div', 'stamp-big', win ? stamp('big') : el('span', 'year', `${score}`)), best ? el('p', 'link-text', '새 최고 기록이에요!') : null, el('div', 'acts', btn('다시 풀기', 'green', exam), btn('연표 보기', 'plain', () => { timeline(); top(); }))); return;
    }
    const f = el('div', 'acts'), more = (n) => f.append(btn(i + 1 < list.length ? '다음 문제' : '결과 보기', 'green', () => { audio.paper(); run(list, i + 1, n); })), q = ask(list[i], () => more(score + 1), () => more(score), true); q.prepend(el('span', 'when', `문제 ${i + 1} / ${list.length} · 맞힌 문제 ${score}`)); show(...head('역사 퀴즈'), q, f);
  }

  /* ---------- 연표 놀이: 먼저 일어난 일부터 누르기 ---------- */
  function order() {
    setPage('order'); const start = Math.floor(Math.random() * 4), five = Array.from({ length: 5 }, (_, i) => EVENTS[start + i * 4 + Math.floor(Math.random() * 3)]), sorted = [...five].sort((a, b) => a[0] - b[0]); let at = 0, miss = 0;
    const done = el('ol', 'line-up'), box = el('div', 'opts'), f = el('div', 'acts'), msg = el('p', 'hint', '가장 먼저 일어난 일을 눌러 보세요.');
    mix(five).forEach((v) => { const b = btn(v[1], 'plain opt', () => { if (v !== sorted[at]) { miss++; audio.nibble(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); msg.textContent = '그보다 먼저 일어난 일이 있어요.'; return; }
      at++; audio.pop(); b.remove(); done.append(el('li', '', el('b', '', v[2] || `${v[0]}년`), v[1])); msg.textContent = at < 5 ? '좋아요! 그다음은?' : miss ? `완성! ${miss}번 헷갈렸어요.` : '한 번도 안 틀리고 완성했어요!'; if (at === 5) { audio.fanfare(); f.append(btn('한 판 더', 'green', () => { order(); top(); }), btn('연표 보기', 'plain', () => { timeline(); top(); })); } }); box.append(b); });
    show(...head('연표 놀이', '섞인 다섯 가지 일을 일어난 순서대로 이어요.'), done, box, msg, f);
  }
  return { lesson: (e) => lesson(e, 0), timeline, exam, order };
}
